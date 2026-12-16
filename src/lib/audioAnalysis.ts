/**
 * Pure audio signal processing helpers (100% browser + Node unit-testable):
 * - Downsamples PCM Float32 buffers to 16kHz mono
 * - Encodes 16-bit PCM WAV with standard 44-byte RIFF header for Gemini audio transcription
 * - Detects vocal energy / excitement peaks (seconds where the speaker raises energy/emphasis)
 */

export function downsampleBuffer(
  samples: Float32Array,
  inputSampleRate: number,
  targetSampleRate = 16000
): Float32Array {
  if (targetSampleRate >= inputSampleRate || samples.length === 0) {
    return samples;
  }
  const ratio = inputSampleRate / targetSampleRate;
  const newLength = Math.max(1, Math.floor(samples.length / ratio));
  const result = new Float32Array(newLength);

  let offsetResult = 0;
  let offsetBuffer = 0;
  while (offsetResult < result.length) {
    const nextOffsetBuffer = Math.min(samples.length, Math.round((offsetResult + 1) * ratio));
    let accum = 0;
    let count = 0;
    for (let i = offsetBuffer; i < nextOffsetBuffer; i++) {
      accum += samples[i];
      count++;
    }
    result[offsetResult] = count > 0 ? accum / count : 0;
    offsetResult++;
    offsetBuffer = nextOffsetBuffer;
  }
  return result;
}

export function encodeMonoWavPcm16(samples: Float32Array, sampleRate: number): Uint8Array {
  const numSamples = samples.length;
  const dataByteLength = numSamples * 2;
  const buffer = new ArrayBuffer(44 + dataByteLength);
  const view = new DataView(buffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, "RIFF");
  view.setUint32(4, 36 + dataByteLength, true);
  writeString(8, "WAVE");
  writeString(12, "fmt ");
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // Audio format = PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // Byte rate = sampleRate * 1 * 16/8
  view.setUint16(32, 2, true); // Block align
  view.setUint16(34, 16, true); // Bits per sample
  writeString(36, "data");
  view.setUint32(40, dataByteLength, true);

  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
    offset += 2;
  }

  return new Uint8Array(buffer);
}

export interface VocalExcitementPeak {
  second: number;
  energyRatio: number;
}

/**
 * Computes per-second RMS energy across the audio track and returns the top
 * distinct timestamps where the character's voice shows spikes in volume/excitement.
 */
export function detectVocalExcitementPeaks(
  samples: Float32Array,
  sampleRate: number,
  maxPeaks = 6
): VocalExcitementPeak[] {
  if (samples.length === 0 || sampleRate <= 0) return [];
  const totalSeconds = Math.floor(samples.length / sampleRate);
  if (totalSeconds <= 0) return [];

  const energies: number[] = [];
  for (let sec = 0; sec < totalSeconds; sec++) {
    const start = sec * sampleRate;
    const end = Math.min(samples.length, start + sampleRate);
    let sumSq = 0;
    for (let i = start; i < end; i++) {
      sumSq += samples[i] * samples[i];
    }
    energies.push(Math.sqrt(sumSq / Math.max(1, end - start)));
  }

  const avgEnergy =
    energies.reduce((acc, v) => acc + v, 0) / Math.max(1, energies.length);
  if (avgEnergy <= 1e-5) return [];

  const candidates = energies
    .map((e, sec) => ({ second: sec, energyRatio: Math.round((e / avgEnergy) * 100) / 100 }))
    .sort((a, b) => b.energyRatio - a.energyRatio);

  // Pick non-adjacent peaks (at least 3 seconds apart) for varied highlight moments
  const selected: VocalExcitementPeak[] = [];
  for (const c of candidates) {
    if (selected.length >= maxPeaks) break;
    if (selected.every((p) => Math.abs(p.second - c.second) >= 3)) {
      selected.push(c);
    }
  }

  return selected.sort((a, b) => a.second - b.second);
}

export interface SpeechJumpSegment {
  startSec: number;
  endSec: number;
}

export interface SilenceJumpCutAnalysis {
  segments: SpeechJumpSegment[];
  totalDurationSec: number;
  totalSilenceRemovedSec: number;
  speechRatio: number;
}

/**
 * Clean-room RMS silence detector for raw video audio.
 * Scans 50ms windows, removes empty pauses longer than `minSilenceSec`,
 * and preserves a natural breathing margin (`breathMarginSec`, default 0.1s total
 * split across each cut boundary) so syllables are never clipped.
 */
export function detectSilenceJumpCuts(
  samples: Float32Array,
  sampleRate: number,
  options?: {
    minSilenceSec?: number;
    breathMarginSec?: number;
    thresholdRatio?: number;
  }
): SilenceJumpCutAnalysis {
  if (samples.length === 0 || sampleRate <= 0) {
    return {
      segments: [],
      totalDurationSec: 0,
      totalSilenceRemovedSec: 0,
      speechRatio: 1,
    };
  }

  const totalDurationSec = Math.round((samples.length / sampleRate) * 100) / 100;
  const minSilenceSec = options?.minSilenceSec ?? 0.45;
  const halfBreathSec = (options?.breathMarginSec ?? 0.1) / 2;
  const thresholdRatio = options?.thresholdRatio ?? 0.22;

  const frameSec = 0.05;
  const frameSamples = Math.max(1, Math.floor(sampleRate * frameSec));
  const frameCount = Math.max(1, Math.ceil(samples.length / frameSamples));
  const frameRms: number[] = new Array(frameCount);

  for (let f = 0; f < frameCount; f++) {
    const start = f * frameSamples;
    const end = Math.min(samples.length, start + frameSamples);
    let sumSq = 0;
    for (let i = start; i < end; i++) {
      sumSq += samples[i] * samples[i];
    }
    frameRms[f] = Math.sqrt(sumSq / Math.max(1, end - start));
  }

  // Adaptive threshold based on upper-quartile speech energy
  const sortedRms = [...frameRms].sort((a, b) => a - b);
  const peakRef = sortedRms[Math.min(sortedRms.length - 1, Math.floor(sortedRms.length * 0.85))] ?? 0;
  if (peakRef <= 1e-4) {
    return {
      segments: [{ startSec: 0, endSec: totalDurationSec }],
      totalDurationSec,
      totalSilenceRemovedSec: 0,
      speechRatio: 1,
    };
  }

  const silenceThreshold = Math.max(0.006, peakRef * thresholdRatio);
  const minSilentFrames = Math.max(1, Math.round(minSilenceSec / frameSec));

  // Identify silent runs long enough to cut
  const silentMask = new Array<boolean>(frameCount).fill(false);
  let runStart = -1;
  for (let f = 0; f <= frameCount; f++) {
    const isQuiet = f < frameCount && frameRms[f] < silenceThreshold;
    if (isQuiet && runStart === -1) {
      runStart = f;
    } else if (!isQuiet && runStart !== -1) {
      if (f - runStart >= minSilentFrames) {
        for (let k = runStart; k < f; k++) {
          silentMask[k] = true;
        }
      }
      runStart = -1;
    }
  }

  // Convert non-silent runs into speech segments with natural breath padding
  const rawSegments: SpeechJumpSegment[] = [];
  let segStart = -1;
  for (let f = 0; f <= frameCount; f++) {
    const isSpeech = f < frameCount && !silentMask[f];
    if (isSpeech && segStart === -1) {
      segStart = f;
    } else if (!isSpeech && segStart !== -1) {
      const startSec = Math.max(0, Math.round((segStart * frameSec - halfBreathSec) * 100) / 100);
      const endSec = Math.min(
        totalDurationSec,
        Math.round((f * frameSec + halfBreathSec) * 100) / 100
      );
      if (endSec - startSec >= 0.25) {
        rawSegments.push({ startSec, endSec });
      }
      segStart = -1;
    }
  }

  if (rawSegments.length === 0) {
    return {
      segments: [{ startSec: 0, endSec: totalDurationSec }],
      totalDurationSec,
      totalSilenceRemovedSec: 0,
      speechRatio: 1,
    };
  }

  // Merge segments whose breath margins overlap or sit within 0.08s
  const merged: SpeechJumpSegment[] = [rawSegments[0]];
  for (let i = 1; i < rawSegments.length; i++) {
    const prev = merged[merged.length - 1];
    const curr = rawSegments[i];
    if (curr.startSec <= prev.endSec + 0.08) {
      prev.endSec = Math.max(prev.endSec, curr.endSec);
    } else {
      merged.push({ ...curr });
    }
  }

  const keptSec = merged.reduce((sum, s) => sum + (s.endSec - s.startSec), 0);
  const removedSec = Math.max(0, Math.round((totalDurationSec - keptSec) * 100) / 100);
  const speechRatio = totalDurationSec > 0 ? Math.min(1, Math.round((keptSec / totalDurationSec) * 100) / 100) : 1;

  return {
    segments: merged,
    totalDurationSec,
    totalSilenceRemovedSec: removedSec,
    speechRatio,
  };
}

