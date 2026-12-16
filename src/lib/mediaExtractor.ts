import {
  detectSilenceJumpCuts,
  detectVocalExcitementPeaks,
  downsampleBuffer,
  encodeMonoWavPcm16,
  type SilenceJumpCutAnalysis,
} from "./audioAnalysis";
import { MAX_SOCIAL_CLIP_SECONDS } from "./studioEngine";

export interface ExtractedVideoMedia {
  durationSec: number;
  rawDurationSec: number;
  audioBase64: string | null;
  audioMimeType: string | null;
  energyPeaksSec: number[];
  silenceAnalysis?: SilenceJumpCutAnalysis;
  keyframes: Array<{ mimeType: string; data: string; timestampSec: number }>;
}

function uint8ToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

async function extractVideoKeyframes(
  objectUrl: string,
  clampedDurationSec: number
): Promise<Array<{ mimeType: string; data: string; timestampSec: number }>> {
  return new Promise((resolve) => {
    const vid = document.createElement("video");
    vid.muted = true;
    vid.playsInline = true;
    vid.preload = "auto";
    vid.src = objectUrl;

    const frames: Array<{ mimeType: string; data: string; timestampSec: number }> = [];
    const targetPoints = [
      Math.max(0.2, Math.min(clampedDurationSec * 0.35, clampedDurationSec - 0.1)),
    ];
    let idx = 0;
    let settled = false;

    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeout);
      vid.src = "";
      resolve(frames);
    };

    const captureCurrent = () => {
      try {
        if (vid.videoWidth > 0 && vid.videoHeight > 0) {
          const canvas = document.createElement("canvas");
          const targetW = 360;
          canvas.width = targetW;
          canvas.height = Math.round((vid.videoHeight / vid.videoWidth) * targetW);
          const ctx = canvas.getContext("2d");
          if (ctx) {
            ctx.drawImage(vid, 0, 0, canvas.width, canvas.height);
            const dataUrl = canvas.toDataURL("image/jpeg", 0.72);
            const base64 = dataUrl.split(",")[1];
            if (base64) {
              frames.push({
                mimeType: "image/jpeg",
                data: base64,
                timestampSec: Math.round(vid.currentTime * 10) / 10,
              });
            }
          }
        }
      } catch {
        // ignore frame draw failure
      }
      idx++;
      if (idx < targetPoints.length) {
        vid.currentTime = Math.min(Math.max(0.1, clampedDurationSec - 0.1), targetPoints[idx]);
      } else {
        finish();
      }
    };

    const timeout = window.setTimeout(finish, 4000);
    vid.onloadeddata = () => {
      vid.currentTime = Math.max(0, targetPoints[0]);
    };
    vid.onseeked = () => captureCurrent();
    vid.onerror = () => finish();
  });
}

async function probeVideoDuration(objectUrl: string): Promise<number> {
  return new Promise((resolve) => {
    const probe = document.createElement("video");
    probe.preload = "metadata";
    const timeout = window.setTimeout(() => {
      probe.src = "";
      resolve(30);
    }, 3500);

    probe.onloadedmetadata = () => {
      window.clearTimeout(timeout);
      const d = Number.isFinite(probe.duration) && probe.duration > 0 ? probe.duration : 30;
      probe.src = "";
      resolve(d);
    };
    probe.onerror = () => {
      window.clearTimeout(timeout);
      resolve(30);
    };
    probe.src = objectUrl;
  });
}

/**
 * Extracts up to 60 seconds of 16kHz mono WAV audio, vocal excitement peak timestamps,
 * and a representative keyframe directly from an uploaded video file in the browser.
 */
export async function extractMediaFromVideoFile(file: File): Promise<ExtractedVideoMedia> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const rawDurationSec = await probeVideoDuration(objectUrl);
    // Keep exact fractional duration up to 60s so audio timestamps stay 1:1 with the real video
    let exactClipSec = Math.min(
      MAX_SOCIAL_CLIP_SECONDS,
      Math.max(1, Math.round(rawDurationSec * 10) / 10)
    );

    let audioBase64: string | null = null;
    let audioMimeType: string | null = null;
    let energyPeaksSec: number[] = [];
    let silenceAnalysis: SilenceJumpCutAnalysis | undefined;

    try {
      const arrayBuffer = await file.arrayBuffer();
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

      if (AudioCtx) {
        const audioCtx = new AudioCtx();
        try {
          const decoded = await audioCtx.decodeAudioData(arrayBuffer.slice(0));
          // Use the decoded audio buffer's exact duration when available (more accurate than WebM container metadata!)
          if (Number.isFinite(decoded.duration) && decoded.duration > 0.3) {
            exactClipSec = Math.min(
              MAX_SOCIAL_CLIP_SECONDS,
              Math.round(decoded.duration * 10) / 10
            );
          }

          const maxSamples = Math.min(
            decoded.length,
            Math.floor(decoded.sampleRate * MAX_SOCIAL_CLIP_SECONDS)
          );

          // Mix down to mono
          const mono = new Float32Array(maxSamples);
          const channelCount = decoded.numberOfChannels;
          for (let ch = 0; ch < channelCount; ch++) {
            const chData = decoded.getChannelData(ch);
            for (let i = 0; i < maxSamples; i++) {
              mono[i] += chData[i] / channelCount;
            }
          }

          // Downsample speech audio cleanly so even 60s clips stay compact (< 1.3 MB base64)
          // and upload/transcribe quickly without hitting proxy payload or timeout limits.
          const targetRate = exactClipSec > 30 ? 8000 : 12000;
          const downsampled = downsampleBuffer(mono, decoded.sampleRate, targetRate);
          const peaks = detectVocalExcitementPeaks(downsampled, targetRate, 6);
          energyPeaksSec = peaks.map((p) => p.second);
          silenceAnalysis = detectSilenceJumpCuts(downsampled, targetRate, {
            minSilenceSec: 0.45,
            breathMarginSec: 0.1,
          });

          const wavBytes = encodeMonoWavPcm16(downsampled, targetRate);
          audioBase64 = uint8ToBase64(wavBytes);
          audioMimeType = "audio/wav";
        } finally {
          await audioCtx.close().catch(() => {});
        }
      }
    } catch {
      // Fallback: if browser couldn't decode audio track (e.g. exotic codec) and file is <= 6MB, send raw video directly
      if (file.size <= 6 * 1024 * 1024) {
        const buf = new Uint8Array(await file.arrayBuffer());
        audioBase64 = uint8ToBase64(buf);
        audioMimeType = file.type || "video/mp4";
      }
    }

    const keyframes = await extractVideoKeyframes(objectUrl, exactClipSec);

    return {
      durationSec: exactClipSec,
      rawDurationSec: Number.isFinite(rawDurationSec) ? rawDurationSec : exactClipSec,
      audioBase64,
      audioMimeType,
      energyPeaksSec,
      silenceAnalysis,
      keyframes,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
