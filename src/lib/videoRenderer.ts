import { getLetteringById } from "./catalog";
import {
  MAX_SOCIAL_CLIP_SECONDS,
  buildVideoRenderScript,
  resolveEffectiveHighlights,
  splitHighlightPhrase,
  type VideoRenderCue,
} from "./studioEngine";
import {
  createSubjectMaskBuffers,
  drawSubjectCutout,
} from "./subjectSegmentation";
import {
  buildLutFilterString,
  isScenarioOverlayActive,
  isScenarioReplaced,
  paintLightingAndLutCanvas,
  paintScenarioBackdropCanvas,
} from "./sceneLookEngine";
import type {
  BehindTextMotion,
  CutoutOutlineStyle,
  EditingModel,
  HighlightPhrase,
  LetteringStyle,
  LetteringStyleId,
  SceneLookSettings,
  TextLayerMode,
  TimelineCut,
  VideoExportResolution,
} from "./types";

export interface RenderEditedVideoOptions {
  model: EditingModel;
  letteringId: LetteringStyleId;
  customFontFamily?: string;
  highlights: HighlightPhrase[];
  transcript?: string;
  cuts: TimelineCut[];
  videoUrl: string | null;
  author: string;
  durationSec: number;
  syncOffsetSec?: number;
  resolution?: VideoExportResolution;
  textLayerMode?: TextLayerMode;
  behindMotion?: BehindTextMotion;
  cutoutSensitivity?: number;
  cutoutOutline?: CutoutOutlineStyle;
  sceneLook?: SceneLookSettings;
  onProgress: (pct: number) => void;
  signal?: AbortSignal;
}

export interface RenderedVideoResult {
  blobUrl: string;
  mimeType: string;
  fileExtension: string;
  durationSec: number;
  sizeBytes: number;
  width: number;
  height: number;
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const candidate = line ? `${line} ${w}` : w;
    if (ctx.measureText(candidate).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function splitTwoBands(phrase: string, highlightWords: string): { top: string; bottom: string } {
  const clean = phrase.trim();
  const hl = highlightWords.trim();
  if (hl) {
    const idx = clean.toLowerCase().indexOf(hl.toLowerCase());
    if (idx > 0) {
      const top = clean.slice(0, idx).trim();
      const bottom = clean.slice(idx).trim();
      if (top && bottom) return { top, bottom };
    }
  }
  const words = clean.split(/\s+/);
  if (words.length <= 1) return { top: clean, bottom: "" };
  const mid = Math.max(1, Math.floor(words.length / 2));
  return {
    top: words.slice(0, mid).join(" "),
    bottom: words.slice(mid).join(" "),
  };
}

function splitThreeBands(
  phrase: string,
  highlightWords: string
): { top: string; middle: string; bottom: string } {
  const clean = phrase.trim();
  const hl = highlightWords.trim();
  if (hl) {
    const idx = clean.toLowerCase().indexOf(hl.toLowerCase());
    if (idx >= 0) {
      const top = clean.slice(0, idx).trim();
      const middle = clean.slice(idx, idx + hl.length).trim();
      const bottom = clean.slice(idx + hl.length).trim();
      if (top || bottom) return { top, middle, bottom };
    }
  }
  const words = clean.split(/\s+/);
  if (words.length <= 1) return { top: "", middle: clean, bottom: "" };
  if (words.length === 2) return { top: words[0], middle: words[1], bottom: "" };
  const c1 = Math.max(1, Math.floor(words.length / 3));
  const c2 = Math.max(c1 + 1, Math.ceil((words.length * 2) / 3));
  return {
    top: words.slice(0, c1).join(" "),
    middle: words.slice(c1, c2).join(" "),
    bottom: words.slice(c2).join(" "),
  };
}

function splitStackedRows(phrase: string, maxRows = 3): string[] {
  const words = phrase.trim().split(/\s+/).filter(Boolean);
  if (words.length <= maxRows) return words;
  const rows: string[] = [];
  const perRow = Math.ceil(words.length / maxRows);
  for (let i = 0; i < words.length; i += perRow) {
    rows.push(words.slice(i, i + perRow).join(" "));
  }
  return rows;
}

function drawCurvedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  baseY: number,
  arcWidth: number,
  arcLift: number,
  color: string
) {
  if (!text) return;
  const chars = Array.from(text);
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const totalW = widths.reduce((a, b) => a + b, 0);
  const spanW = Math.min(arcWidth, Math.max(140, totalW));
  let accW = 0;

  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  for (let i = 0; i < chars.length; i++) {
    const chW = widths[i];
    const t = totalW > 0 ? (accW + chW / 2) / totalW : 0.5;
    accW += chW;
    // Quadratic bezier arch: P0=(-spanW/2, 0), P1=(0, -arcLift), P2=(spanW/2, -arcLift*0.18)
    const x0 = -spanW / 2;
    const y0 = 0;
    const x1 = 0;
    const y1 = -arcLift;
    const x2 = spanW / 2;
    const y2 = -arcLift * 0.16;

    const u = 1 - t;
    const x = centerX + u * u * x0 + 2 * u * t * x1 + t * t * x2;
    const y = baseY + u * u * y0 + 2 * u * t * y1 + t * t * y2;

    const dx = 2 * u * (x1 - x0) + 2 * t * (x2 - x1);
    const dy = 2 * u * (y1 - y0) + 2 * t * (y2 - y1);
    const angle = Math.atan2(dy, dx);

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillText(chars[i], 0, 0);
    ctx.restore();
  }
  ctx.textBaseline = "alphabetic";
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Não foi possível carregar a imagem base do vídeo."));
    img.src = src;
  });
}

function loadVideo(src: string): Promise<HTMLVideoElement> {
  return new Promise((resolve, reject) => {
    const vid = document.createElement("video");
    vid.crossOrigin = "anonymous";
    vid.muted = false;
    vid.volume = 1;
    vid.playsInline = true;
    vid.preload = "auto";
    const onReady = () => {
      vid.removeEventListener("canplay", onReady);
      vid.removeEventListener("loadeddata", onReady);
      resolve(vid);
    };
    vid.addEventListener("canplay", onReady, { once: true });
    vid.addEventListener("loadeddata", onReady, { once: true });
    vid.onerror = () => reject(new Error("Não foi possível carregar o arquivo de vídeo enviado."));
    vid.src = src;
    vid.load();
  });
}

function pickSupportedRecorderMime(hasAudio: boolean): { mimeType: string; ext: string } {
  if (typeof MediaRecorder === "undefined") {
    throw new Error("Seu navegador não suporta geração de vídeo via MediaRecorder.");
  }
  const candidates = hasAudio
    ? [
        { mimeType: "video/webm;codecs=vp8,opus", ext: "webm" },
        { mimeType: "video/webm;codecs=h264,opus", ext: "webm" },
        { mimeType: "video/webm;codecs=vp9,opus", ext: "webm" },
        { mimeType: "video/webm", ext: "webm" },
        { mimeType: "video/mp4", ext: "mp4" },
      ]
    : [
        { mimeType: "video/webm;codecs=vp8", ext: "webm" },
        { mimeType: "video/webm;codecs=h264", ext: "webm" },
        { mimeType: "video/webm;codecs=vp9", ext: "webm" },
        { mimeType: "video/webm", ext: "webm" },
        { mimeType: "video/mp4", ext: "mp4" },
      ];

  for (const c of candidates) {
    if (MediaRecorder.isTypeSupported(c.mimeType)) {
      return c;
    }
  }
  return { mimeType: "", ext: "webm" };
}

interface PreparedCue extends VideoRenderCue {
  lines: string[];
  lowerHighlight: string;
  twoBands: { top: string; bottom: string };
  threeBands: { top: string; middle: string; bottom: string };
  stacked3: string[];
  stacked4: string[];
}

function drawStyledCanvasCue(
  ctx: CanvasRenderingContext2D,
  cue: PreparedCue,
  lettering: LetteringStyle,
  author: string,
  width: number,
  height: number,
  yOffset: number,
  phraseFont: string,
  phraseFontSize: number,
  customFontFamily?: string
) {
  const cx = width / 2;
  const midY = height * 0.56 + yOffset;
  ctx.shadowColor = "rgba(0,0,0,0.75)";
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 4;
  const cf = customFontFamily?.trim();
  const fam = (fallback: string) => (cf ? `'${cf}', ${fallback}` : fallback);

  switch (lettering.fontStyle) {
    case "mogrt-marca-texto": {
      const segs = splitHighlightPhrase(cue.phrase, cue.highlightWords);
      const baseFont = `600 36px ${fam("'DM Sans', sans-serif")}`;
      const hlFont = `italic 700 38px ${fam("'Times New Roman', 'Playfair Display', Georgia, serif")}`;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      const rows = cue.lines;
      let y = midY - ((rows.length - 1) * 54) / 2;
      for (const line of rows) {
        const lineSegs = splitHighlightPhrase(line, cue.highlightWords);
        let totalW = 0;
        const measured = lineSegs.map((s) => {
          ctx.font = s.highlighted ? hlFont : baseFont;
          const w = ctx.measureText(s.text).width + (s.highlighted ? 16 : 0);
          totalW += w;
          return { ...s, w };
        });
        let x = Math.max(36, cx - totalW / 2);
        for (const item of measured) {
          ctx.font = item.highlighted ? hlFont : baseFont;
          if (item.highlighted) {
            ctx.save();
            ctx.shadowColor = "rgba(225,29,72,0.55)";
            ctx.shadowBlur = 16;
            ctx.fillStyle = "#E11D48";
            ctx.fillRect(x, y - 24, item.w, 48);
            ctx.restore();
            ctx.fillStyle = "#FFFFFF";
            ctx.fillText(item.text, x + 8, y + 1);
          } else {
            ctx.fillStyle = "#FFFFFF";
            ctx.fillText(item.text, x, y + 1);
          }
          x += item.w;
        }
        y += 54;
      }
      void segs;
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      return;
    }

    case "mogrt-circulo-caneta": {
      const baseFont = `600 36px ${fam("'DM Sans', sans-serif")}`;
      const hlFont = `italic 700 38px ${fam("'Times New Roman', 'Playfair Display', Georgia, serif")}`;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      const rows = cue.lines;
      let y = midY - ((rows.length - 1) * 58) / 2;
      for (const line of rows) {
        const lineSegs = splitHighlightPhrase(line, cue.highlightWords);
        let totalW = 0;
        const measured = lineSegs.map((s) => {
          ctx.font = s.highlighted ? hlFont : baseFont;
          const w = ctx.measureText(s.text).width + (s.highlighted ? 22 : 0);
          totalW += w;
          return { ...s, w };
        });
        let x = Math.max(36, cx - totalW / 2);
        for (const item of measured) {
          ctx.font = item.highlighted ? hlFont : baseFont;
          ctx.fillStyle = "#FFFFFF";
          if (item.highlighted) {
            ctx.fillText(item.text, x + 11, y + 1);
            ctx.save();
            ctx.shadowBlur = 0;
            ctx.strokeStyle = "#EF4444";
            ctx.lineWidth = 4.2;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.ellipse(x + item.w / 2, y, item.w / 2 + 4, 27, -0.04, 0, Math.PI * 2.08);
            ctx.stroke();
            ctx.restore();
          } else {
            ctx.fillText(item.text, x, y + 1);
          }
          x += item.w;
        }
        y += 58;
      }
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      return;
    }

    case "mogrt-moderno-wide": {
      const { top, bottom } = cue.twoBands;
      const wideFont = fam("'Hanson Bold', 'Syne', sans-serif");
      ctx.textAlign = "center";
      ctx.save();
      ctx.shadowBlur = 0;
      ctx.font = `800 34px ${wideFont}`;
      ctx.strokeStyle = "rgba(255,255,255,0.38)";
      ctx.lineWidth = 1.6;
      ctx.strokeText((top || cue.phrase).toUpperCase(), cx, midY - 62, width - 64);
      ctx.restore();
      if (top) {
        ctx.font = `800 44px ${wideFont}`;
        ctx.fillStyle = "#FFFFFF";
        ctx.fillText(top.toUpperCase(), cx, midY - 12, width - 64);
      }
      if (bottom) {
        ctx.font = `800 50px ${wideFont}`;
        ctx.fillStyle = "#F97316";
        ctx.fillText(bottom.toUpperCase(), cx, midY + 46, width - 64);
      }
      return;
    }

    case "mogrt-typo-pop": {
      const { top, bottom } = cue.twoBands;
      ctx.textAlign = "center";
      if (top) {
        ctx.save();
        ctx.translate(cx, midY - 16);
        ctx.transform(1, 0, -0.14, 1, 0, 0);
        ctx.font = `italic 900 58px ${fam("'Montserrat', 'Bebas Neue', sans-serif")}`;
        ctx.fillStyle = "#F59E0B";
        ctx.fillText(top.toUpperCase(), 0, 0, width - 80);
        ctx.restore();
      }
      if (bottom) {
        const subText = bottom.toUpperCase();
        ctx.font = `700 24px ${fam("'Roboto', 'Montserrat', sans-serif")}`;
        const tw = Math.min(width - 100, ctx.measureText(subText).width);
        ctx.save();
        ctx.fillStyle = "rgba(0,0,0,0.62)";
        ctx.fillRect(cx - tw / 2 - 18, midY + 14, tw + 36, 40);
        ctx.strokeStyle = "rgba(255,255,255,0.22)";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(cx - tw / 2 - 18, midY + 14, tw + 36, 40);
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#FFFFFF";
        ctx.textBaseline = "middle";
        ctx.fillText(subText, cx, midY + 35, width - 110);
        ctx.restore();
        ctx.textBaseline = "alphabetic";
      }
      return;
    }

    case "mogrt-minimal-verde": {
      ctx.font = `800 42px ${fam("'Montserrat', sans-serif")}`;
      ctx.textAlign = "center";
      let y = midY - ((cue.lines.length - 1) * 52) / 2;
      for (const line of cue.lines) {
        const hasHl =
          cue.lowerHighlight.length > 0 && line.toLowerCase().includes(cue.lowerHighlight);
        ctx.fillStyle = hasHl ? "#34D399" : "#FFFFFF";
        ctx.fillText(line, cx, y, width - 72);
        y += 52;
      }
      ctx.save();
      ctx.shadowColor = "rgba(52,211,153,0.75)";
      ctx.shadowBlur = 14;
      ctx.fillStyle = "#34D399";
      ctx.fillRect(cx - 56, y - 18, 112, 5);
      ctx.restore();
      return;
    }

    case "mogrt-rgb-glitch": {
      ctx.font = `900 54px ${fam("'Uni Sans', 'Montserrat', sans-serif")}`;
      ctx.textAlign = "center";
      const rows = cue.stacked3;
      let y = midY - ((rows.length - 1) * 62) / 2;
      rows.forEach((row) => {
        const upper = row.toUpperCase();
        ctx.save();
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#FF2A6D";
        ctx.fillText(upper, cx - 4, y, width - 70);
        ctx.fillStyle = "#05D9E8";
        ctx.fillText(upper, cx + 4, y, width - 70);
        ctx.restore();
        ctx.fillStyle = "#FFFFFF";
        ctx.fillText(upper, cx, y, width - 70);
        y += 62;
      });
      return;
    }

    case "mogrt-caixa-minimal": {
      const { top, bottom } = cue.twoBands;
      const objFont = fam("'Objective', 'Plus Jakarta Sans', 'Montserrat', sans-serif");
      ctx.textAlign = "center";
      ctx.save();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      ctx.fillRect(cx - 90, midY - 68, 180, 2);
      ctx.restore();
      if (top) {
        ctx.font = `700 28px ${objFont}`;
        ctx.fillStyle = "#FFFFFF";
        ctx.fillText(top.toUpperCase(), cx, midY - 22, width - 80);
      }
      if (bottom) {
        const upper = bottom.toUpperCase();
        ctx.font = `800 34px ${objFont}`;
        const tw = Math.min(width - 100, ctx.measureText(upper).width);
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(cx - tw / 2 - 22, midY + 4, tw + 44, 52);
        ctx.save();
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#0B0F17";
        ctx.textBaseline = "middle";
        ctx.fillText(upper, cx, midY + 31, width - 110);
        ctx.restore();
        ctx.textBaseline = "alphabetic";
      }
      ctx.save();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      ctx.fillRect(cx - 90, midY + 74, 180, 2);
      ctx.restore();
      return;
    }

    case "mogrt-neon-laser": {
      ctx.font = `900 46px ${fam("'Montserrat', sans-serif")}`;
      ctx.textAlign = "center";
      let y = midY - ((cue.lines.length - 1) * 56) / 2;
      for (const line of cue.lines) {
        const upper = line.toUpperCase();
        const hasHl =
          cue.lowerHighlight.length > 0 && line.toLowerCase().includes(cue.lowerHighlight);
        ctx.save();
        ctx.shadowColor = hasHl ? "#38BDF8" : "#A855F7";
        ctx.shadowBlur = 24;
        ctx.shadowOffsetY = 0;
        ctx.fillStyle = hasHl ? "#7DD3FC" : "#FFFFFF";
        ctx.fillText(upper, cx, y, width - 70);
        ctx.restore();
        y += 56;
      }
      const laserGrad = ctx.createLinearGradient(cx - 150, y, cx + 150, y);
      laserGrad.addColorStop(0, "rgba(56,189,248,0)");
      laserGrad.addColorStop(0.35, "#38BDF8");
      laserGrad.addColorStop(0.65, "#C084FC");
      laserGrad.addColorStop(1, "rgba(192,132,252,0)");
      ctx.save();
      ctx.shadowColor = "#38BDF8";
      ctx.shadowBlur = 16;
      ctx.fillStyle = laserGrad;
      ctx.fillRect(cx - 150, y - 16, 300, 4);
      ctx.restore();
      return;
    }

    case "faixa-recorte": {
      const { top, bottom } = cue.twoBands;
      ctx.font = "400 48px 'Anton', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      // Faint outline echo
      ctx.save();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "rgba(255,255,255,0.28)";
      ctx.lineWidth = 2;
      ctx.strokeText((top || cue.phrase).toUpperCase(), cx, midY - 78, width - 80);
      ctx.restore();

      const drawStrip = (text: string, y: number, bg: string) => {
        if (!text) return;
        const upper = text.toUpperCase();
        const tw = Math.min(width - 100, ctx.measureText(upper).width);
        ctx.save();
        ctx.translate(cx, y);
        ctx.rotate(-0.035);
        ctx.fillStyle = bg;
        ctx.fillRect(-tw / 2 - 22, -30, tw + 44, 60);
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#1D4ED8";
        ctx.fillText(upper, 0, 2, width - 110);
        ctx.restore();
      };
      drawStrip(top, midY - 22, "#FFFFFF");
      drawStrip(bottom, midY + 42, "#FACC15");
      ctx.textBaseline = "alphabetic";
      return;
    }

    case "cartaz-gigante": {
      ctx.font = "400 108px 'Bebas Neue', sans-serif";
      ctx.textAlign = "center";
      const rows = cue.stacked3;
      let y = midY - ((rows.length - 1) * 96) / 2;
      rows.forEach((row, i) => {
        ctx.fillStyle = i === rows.length - 1 ? "#FFFFFF" : "#E7E5E4";
        ctx.fillText(row.toUpperCase(), cx, y, width - 64);
        y += 96;
      });
      return;
    }

    case "contraste-sol": {
      const { top, bottom } = cue.twoBands;
      ctx.textAlign = "left";
      if (top) {
        ctx.font = "900 50px Outfit, sans-serif";
        ctx.fillStyle = "#FFFFFF";
        ctx.fillText(top.toUpperCase(), 48, midY - 24, width - 96);
      }
      if (bottom) {
        ctx.font = "900 64px Outfit, sans-serif";
        ctx.fillStyle = "#FACC15";
        ctx.fillText(bottom.toUpperCase(), 92, midY + 44, width - 130);
      }
      return;
    }

    case "eco-contorno": {
      ctx.font = "400 44px 'Anton', sans-serif";
      const rows = cue.stacked4;
      let y = midY - ((rows.length - 1) * 54) / 2;
      rows.forEach((row, idx) => {
        const upper = row.toUpperCase();
        const isHl =
          (cue.lowerHighlight && row.toLowerCase().includes(cue.lowerHighlight)) ||
          (!cue.lowerHighlight && idx % 2 === 1);
        const maxHalfW = width / 2 - 42;
        ctx.save();
        ctx.shadowBlur = 0;
        ctx.textAlign = "right";
        ctx.strokeStyle = "rgba(255,255,255,0.88)";
        ctx.lineWidth = 1.8;
        ctx.strokeText(upper, cx - 8, y, maxHalfW);
        ctx.restore();
        ctx.textAlign = "left";
        ctx.fillStyle = isHl ? "#FACC15" : "#FFFFFF";
        ctx.fillText(upper, cx + 8, y, maxHalfW);
        y += 54;
      });
      ctx.textAlign = "center";
      return;
    }

    case "mix-editorial": {
      const { top, middle, bottom } = cue.threeBands;
      ctx.textAlign = "center";
      if (top) {
        ctx.font = "900 42px Outfit, sans-serif";
        ctx.fillStyle = "#FFFFFF";
        ctx.fillText(top.toUpperCase(), cx, midY - 56, width - 84);
      }
      if (middle) {
        ctx.font = "italic 700 66px 'Playfair Display', Georgia, serif";
        ctx.fillStyle = "#EC4899";
        ctx.fillText(middle, cx, midY + 8, width - 84);
      }
      if (bottom) {
        ctx.font = "900 46px Outfit, sans-serif";
        ctx.fillStyle = "#FACC15";
        ctx.fillText(bottom.toUpperCase(), cx, midY + 66, width - 84);
      }
      return;
    }

    case "fita-urbana": {
      const { top, middle, bottom } = cue.threeBands;
      ctx.textAlign = "center";
      if (top) {
        ctx.font = "400 64px 'Anton', sans-serif";
        ctx.fillStyle = "#EF4444";
        ctx.fillText(top.toUpperCase(), cx, midY - 46, width - 80);
      }
      if (bottom) {
        ctx.font = "400 64px 'Anton', sans-serif";
        ctx.fillStyle = "#EF4444";
        ctx.fillText(bottom.toUpperCase(), cx, midY + 64, width - 80);
      }
      if (middle) {
        ctx.font = "700 48px 'Caveat', cursive";
        const tw = Math.min(width - 120, ctx.measureText(middle).width);
        ctx.save();
        ctx.translate(cx, midY + 2);
        ctx.rotate(-0.05);
        ctx.fillStyle = "#09090B";
        ctx.fillRect(-tw / 2 - 26, -30, tw + 52, 58);
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#FFFFFF";
        ctx.textBaseline = "middle";
        ctx.fillText(middle, 0, 2, width - 140);
        ctx.restore();
        ctx.textBaseline = "alphabetic";
      }
      return;
    }

    case "contorno-urbano": {
      const { top, bottom } = cue.twoBands;
      ctx.font = "400 62px 'Anton', sans-serif";
      ctx.textAlign = "center";
      if (top) {
        ctx.save();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 2.6;
        ctx.strokeText(top.toUpperCase(), cx, midY - 16, width - 76);
        ctx.restore();
      }
      if (bottom) {
        ctx.fillStyle = "#FFFFFF";
        ctx.fillText(bottom.toUpperCase(), cx, midY + 50, width - 76);
      }
      return;
    }

    case "serifa-script": {
      const { top, bottom } = cue.twoBands;
      ctx.textAlign = "center";
      if (top) {
        ctx.font = "700 46px 'Playfair Display', Georgia, serif";
        ctx.fillStyle = "#FEF08A";
        ctx.fillText(top, cx, midY - 18, width - 80);
      }
      if (bottom) {
        ctx.font = "400 76px 'Great Vibes', cursive";
        ctx.fillStyle = "#FFFBEB";
        ctx.fillText(bottom, cx, midY + 50, width - 76);
      }
      return;
    }

    case "cinema-retorno": {
      const { top, middle, bottom } = cue.threeBands;
      ctx.textAlign = "center";
      if (top) {
        ctx.font = "600 22px Outfit, sans-serif";
        ctx.fillStyle = "#E2E8F0";
        ctx.fillText(top.toUpperCase().split("").join(" "), cx, midY - 68, width - 80);
      }
      const hero = (middle || top || cue.phrase).toUpperCase();
      ctx.font = "400 108px 'Bebas Neue', sans-serif";
      const splitAt = Math.max(1, Math.ceil(hero.length / 2));
      const leftPart = hero.slice(0, splitAt);
      const rightPart = hero.slice(splitAt);
      const leftW = ctx.measureText(leftPart).width;
      const rightW = ctx.measureText(rightPart).width;
      const totalW = leftW + rightW;
      const startX = cx - totalW / 2;
      ctx.textAlign = "left";
      ctx.fillStyle = "#FACC15";
      ctx.fillText(leftPart, startX, midY + 22);
      ctx.fillStyle = "#FFFFFF";
      ctx.fillText(rightPart, startX + leftW, midY + 22);
      ctx.textAlign = "center";
      if (bottom) {
        ctx.font = "600 22px Outfit, sans-serif";
        ctx.fillStyle = "#E2E8F0";
        ctx.fillText(bottom.toUpperCase().split("").join(" "), cx, midY + 66, width - 80);
      }
      return;
    }

    case "arco-poetico": {
      const { top, bottom } = cue.twoBands;
      ctx.font = "700 44px 'Caveat', cursive";
      if (top && bottom) {
        drawCurvedText(ctx, top, cx, midY - 8, width - 90, 68, "#FFFFFF");
        drawCurvedText(ctx, bottom, cx, midY + 54, width - 100, 52, "#FDE047");
      } else {
        drawCurvedText(ctx, cue.phrase, cx, midY + 20, width - 80, 74, "#FFFFFF");
      }
      return;
    }

    case "tarja-cinema": {
      const { top, bottom } = cue.twoBands;
      ctx.font = "400 56px 'Anton', sans-serif";
      ctx.textAlign = "center";
      if (top) {
        ctx.fillStyle = "#FFFFFF";
        ctx.fillText(top.toUpperCase(), cx, midY - 22, width - 80);
      }
      if (bottom) {
        const upper = bottom.toUpperCase();
        const tw = Math.min(width - 100, ctx.measureText(upper).width);
        ctx.save();
        ctx.translate(cx, midY + 34);
        ctx.rotate(-0.02);
        ctx.fillStyle = "#B91C1C";
        ctx.fillRect(-tw / 2 - 22, -32, tw + 44, 62);
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#FFFFFF";
        ctx.textBaseline = "middle";
        ctx.fillText(upper, 0, 2, width - 110);
        ctx.restore();
        ctx.textBaseline = "alphabetic";
      }
      return;
    }

    case "manuscrito-suave": {
      ctx.font = "700 58px 'Caveat', cursive";
      ctx.textAlign = "center";
      let y = midY - ((cue.lines.length - 1) * 58) / 2;
      for (const line of cue.lines) {
        const hasHl =
          cue.lowerHighlight.length > 0 && line.toLowerCase().includes(cue.lowerHighlight);
        ctx.fillStyle = hasHl ? "#F5D0FE" : "#FFFFFF";
        ctx.fillText(line, cx, y, width - 80);
        y += 58;
      }
      // Delicate hand-drawn underline flourish
      ctx.save();
      ctx.strokeStyle = "#F5D0FE";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx - 125, y - 34);
      ctx.quadraticCurveTo(cx - 10, y - 48, cx + 125, y - 38);
      ctx.stroke();
      ctx.restore();
      return;
    }

    case "poster-vazado": {
      const { top, bottom } = cue.twoBands;
      ctx.textAlign = "center";
      if (top) {
        ctx.font = "400 84px 'Bebas Neue', sans-serif";
        ctx.fillStyle = "#FFFFFF";
        ctx.fillText(top.toUpperCase(), cx, midY - 12, width - 70);
      }
      if (bottom) {
        ctx.font = "400 106px 'Bebas Neue', sans-serif";
        ctx.fillStyle = "rgba(255,255,255,0.12)";
        ctx.fillText(bottom.toUpperCase(), cx, midY + 76, width - 70);
        ctx.save();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 2.6;
        ctx.strokeText(bottom.toUpperCase(), cx, midY + 76, width - 70);
        ctx.restore();
      }
      return;
    }

    default: {
      // 6 classic styles
      const isEditorialLeft =
        lettering.fontStyle === "editorial-gold" || lettering.fontStyle === "clean-studio";
      const textX = isEditorialLeft ? 46 : cx;
      ctx.textAlign = isEditorialLeft ? "left" : "center";

      let cursorY =
        lettering.fontStyle === "editorial-gold"
          ? height * 0.58 + yOffset
          : height * 0.55 + yOffset;

      if (lettering.fontStyle === "editorial-gold") {
        ctx.fillStyle = lettering.highlightColor;
        ctx.font = "800 92px Outfit, sans-serif";
        ctx.fillText("“", textX, cursorY);
        cursorY += 36;
      }

      ctx.font = phraseFont;
      for (const line of cue.lines) {
        const hasHighlight =
          cue.lowerHighlight.length > 0 && line.toLowerCase().includes(cue.lowerHighlight);
        ctx.fillStyle = hasHighlight ? lettering.highlightColor : lettering.textColor;
        ctx.fillText(line, textX, cursorY);
        cursorY += phraseFontSize * 1.18;
      }

      if (author && lettering.fontStyle === "editorial-gold") {
        cursorY += 14;
        ctx.fillStyle = lettering.highlightColor;
        ctx.fillRect(textX, cursorY, 76, 4);
        cursorY += 32;
        ctx.fillStyle = "#E2E8F0";
        ctx.font = "700 20px Outfit, sans-serif";
        ctx.fillText(author.toUpperCase(), textX, cursorY);
      }
    }
  }
}

function drawBehindKineticCanvasText(
  ctx: CanvasRenderingContext2D,
  cue: PreparedCue,
  lettering: LetteringStyle,
  motion: BehindTextMotion,
  currentSec: number,
  logicalW: number,
  logicalH: number
) {
  const cleanPhrase = cue.phrase.trim().toUpperCase();
  if (!cleanPhrase) return;

  const accent = lettering.highlightColor === "#FFFFFF" ? "#FACC15" : lettering.highlightColor;
  const displayFont =
    lettering.fontStyle === "cartaz-gigante" ||
    lettering.fontStyle === "cinema-retorno" ||
    lettering.fontStyle === "poster-vazado"
      ? "'Bebas Neue', sans-serif"
      : lettering.fontStyle === "serifa-script" || lettering.fontStyle === "mix-editorial"
        ? "'Playfair Display', Georgia, serif"
        : "'Anton', sans-serif";

  ctx.save();
  ctx.textBaseline = "middle";

  if (motion === "marquee") {
    const unit = `${cleanPhrase}  •  `;
    ctx.font = `400 108px ${displayFont}`;
    const unitW = Math.max(240, ctx.measureText(unit).width);
    const speedPxPerSec = 135;

    const drawRow = (y: number, dir: 1 | -1, mode: "outline" | "accent" | "white", size: number) => {
      ctx.font = `400 ${size}px ${displayFont}`;
      const rowUnitW = Math.max(220, ctx.measureText(unit).width);
      const shift = ((currentSec * speedPxPerSec) % rowUnitW) * dir;
      ctx.textAlign = "left";
      for (let x = -rowUnitW * 2 + shift; x < logicalW + rowUnitW; x += rowUnitW) {
        if (mode === "outline") {
          ctx.strokeStyle = "rgba(255,255,255,0.85)";
          ctx.lineWidth = 2.6;
          ctx.strokeText(unit, x, y);
        } else {
          ctx.fillStyle = mode === "accent" ? accent : "rgba(255,255,255,0.92)";
          ctx.shadowColor = "rgba(0,0,0,0.55)";
          ctx.shadowBlur = 14;
          ctx.fillText(unit, x, y);
        }
      }
    };

    const centerY = logicalH * 0.48;
    drawRow(centerY - 112, -1, "outline", 96);
    drawRow(centerY, 1, "accent", 118);
    drawRow(centerY + 114, -1, "white", 98);
    ctx.restore();
    return;
  }

  // Float or Pulse stacked giant text behind subject
  const rows = cue.stacked3;
  const waveY = motion === "float" ? Math.sin(currentSec * 1.9) * 18 : 0;
  const pulseScale = motion === "pulse" ? 1 + Math.sin(currentSec * 3.1) * 0.055 : 1;

  ctx.translate(logicalW / 2, logicalH * 0.48 + waveY);
  ctx.scale(pulseScale, pulseScale);
  ctx.textAlign = "center";
  ctx.font = `400 118px ${displayFont}`;

  let y = -((rows.length - 1) * 106) / 2;
  rows.forEach((row, idx) => {
    const upper = row.toUpperCase();
    const isHl =
      cue.lowerHighlight.length > 0 && row.toLowerCase().includes(cue.lowerHighlight);
    if (idx === 0 && rows.length >= 3) {
      ctx.strokeStyle = "rgba(255,255,255,0.9)";
      ctx.lineWidth = 3;
      ctx.strokeText(upper, 0, y, logicalW - 44);
    } else {
      ctx.shadowColor = "rgba(0,0,0,0.65)";
      ctx.shadowBlur = 18;
      ctx.fillStyle = isHl ? accent : "#FFFFFF";
      ctx.fillText(upper, 0, y, logicalW - 44);
    }
    y += 106;
  });

  ctx.restore();
}

/**
 * Renders a smooth vertical 9:16 edited video (1080x1920 Full HD or 720x1280 HD @ 25fps)
 * applying the chosen model's pacing, timeline cuts, lettering typography, and optional
 * behind-subject moving text with live foreground subject cutout.
 */
export async function renderEditedVideo(
  options: RenderEditedVideoOptions
): Promise<RenderedVideoResult> {
  const {
    model,
    letteringId,
    customFontFamily,
    highlights,
    transcript = "",
    cuts,
    videoUrl,
    author,
    durationSec,
    syncOffsetSec = 0,
    resolution = "1080p",
    textLayerMode = "front",
    behindMotion = "marquee",
    cutoutSensitivity = 55,
    cutoutOutline = "none",
    sceneLook,
    onProgress,
    signal,
  } = options;

  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready.catch(() => {});
  }

  let sourceVideo: HTMLVideoElement | null = null;
  let sourceImage: HTMLImageElement | null = null;
  let customScenarioImage: HTMLImageElement | null = null;

  if (videoUrl) {
    sourceVideo = await loadVideo(videoUrl);
    sourceVideo.currentTime = 0;
  } else {
    sourceImage = await loadImage(model.previewImage);
  }

  if (sceneLook?.scenarioId === "custom" && sceneLook.customScenarioUrl) {
    try {
      customScenarioImage = await loadImage(sceneLook.customScenarioUrl);
    } catch {
      customScenarioImage = null;
    }
  }

  const realVideoDuration =
    sourceVideo && Number.isFinite(sourceVideo.duration) && sourceVideo.duration > 0.4
      ? Math.min(MAX_SOCIAL_CLIP_SECONDS, sourceVideo.duration)
      : null;

  const targetSec = Math.min(
    MAX_SOCIAL_CLIP_SECONDS,
    Math.max(
      1,
      realVideoDuration !== null ? Math.min(durationSec, realVideoDuration) : durationSec
    )
  );

  const lettering = getLetteringById(letteringId);
  const isFast = model.id === "cortes-com-ritmo" || model.id === "explicacao-rapida";
  const guaranteedHighlights = resolveEffectiveHighlights(
    highlights,
    transcript,
    model,
    targetSec,
    lettering.sampleText,
    lettering.sampleHighlight
  );
  const rawCues = buildVideoRenderScript(guaranteedHighlights, cuts, targetSec, isFast, syncOffsetSec);

  const width = resolution === "1080p" ? 1080 : 720;
  const height = resolution === "1080p" ? 1920 : 1280;
  const logicalW = 640;
  const logicalH = 1136;
  const scaleX = width / logicalW;
  const scaleY = height / logicalH;
  const targetFps = 25;
  const frameIntervalMs = 1000 / targetFps;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) {
    throw new Error("Não foi possível inicializar o canvas de vídeo.");
  }

  const scenarioReplaced = isScenarioReplaced(sceneLook);
  const scenarioOverlayActive = isScenarioOverlayActive(sceneLook);
  const effectiveCutoutSensitivity = sceneLook?.cutoutSensitivity ?? cutoutSensitivity;
  const effectiveCutoutOutline = sceneLook?.cutoutOutline ?? cutoutOutline;
  const lutFilter = buildLutFilterString(sceneLook?.lutId);

  const maskBuffers =
    textLayerMode === "behind" || scenarioReplaced
      ? createSubjectMaskBuffers(width, height, 144, 256)
      : null;

  // Pre-render the scenario canvas once (for clean overlay OR opt-in cutout replacement)
  let cachedBackdropCanvas: HTMLCanvasElement | null = null;
  if ((scenarioReplaced || scenarioOverlayActive) && sceneLook) {
    cachedBackdropCanvas = document.createElement("canvas");
    cachedBackdropCanvas.width = width;
    cachedBackdropCanvas.height = height;
    const bctx = cachedBackdropCanvas.getContext("2d");
    if (bctx) {
      paintScenarioBackdropCanvas(
        bctx,
        sceneLook.scenarioId,
        width,
        height,
        customScenarioImage,
        sceneLook.scenarioBlurPx ?? 0
      );
    }
  }

  const scrim = ctx.createLinearGradient(0, 0, 0, height);
  scrim.addColorStop(0, "rgba(8, 11, 17, 0.45)");
  scrim.addColorStop(0.35, "rgba(8, 11, 17, 0.12)");
  scrim.addColorStop(0.7, "rgba(8, 11, 17, 0.58)");
  scrim.addColorStop(1, "rgba(8, 11, 17, 0.88)");

  const phraseFontSize =
    lettering.fontStyle === "bold-condensed" || lettering.fontStyle === "block-impact" ? 48 : 42;
  const phraseFont =
    lettering.fontStyle === "italic-serif"
      ? `italic 700 ${phraseFontSize}px 'Playfair Display', Georgia, serif`
      : lettering.fontStyle === "classic-serif"
        ? `700 ${phraseFontSize}px 'Playfair Display', Georgia, serif`
        : lettering.fontStyle === "manuscrito-suave"
          ? `700 54px 'Caveat', cursive`
          : `800 ${phraseFontSize}px Outfit, sans-serif`;
  const maxTextW = logicalW - 92;

  ctx.font = phraseFont;
  const preparedCues: PreparedCue[] = rawCues.map((cue) => {
    const phraseText =
      lettering.fontStyle === "bold-condensed" || lettering.fontStyle === "block-impact"
        ? cue.phrase.toUpperCase()
        : cue.phrase;
    const segments = splitHighlightPhrase(phraseText, cue.highlightWords);
    const fullText = segments.map((s) => s.text).join("");
    return {
      ...cue,
      lines: wrapTextLines(ctx, fullText, maxTextW),
      lowerHighlight: cue.highlightWords.trim().toLowerCase(),
      twoBands: splitTwoBands(cue.phrase, cue.highlightWords),
      threeBands: splitThreeBands(cue.phrase, cue.highlightWords),
      stacked3: splitStackedRows(cue.phrase, 3),
      stacked4: splitStackedRows(cue.phrase, 4),
    };
  });

  const canvasStream = canvas.captureStream(targetFps);
  const combinedTracks: MediaStreamTrack[] = [...canvasStream.getVideoTracks()];

  let audioCtx: AudioContext | null = null;
  let hasAudioTrack = false;

  if (sourceVideo) {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        audioCtx = new AudioCtx();
        if (audioCtx.state === "suspended") {
          await audioCtx.resume();
        }
        const mediaSource = audioCtx.createMediaElementSource(sourceVideo);
        const dest = audioCtx.createMediaStreamDestination();
        const silentGain = audioCtx.createGain();
        silentGain.gain.value = 0;
        mediaSource.connect(dest);
        mediaSource.connect(silentGain);
        silentGain.connect(audioCtx.destination);
        const audioTracks = dest.stream.getAudioTracks();
        if (audioTracks.length > 0) {
          audioTracks.forEach((track) => combinedTracks.push(track));
          hasAudioTrack = true;
        }
      }
    } catch {
      sourceVideo.muted = true;
    }
  }

  const { mimeType, ext } = pickSupportedRecorderMime(hasAudioTrack);
  const stream = new MediaStream(combinedTracks);

  const videoBitsPerSecond = resolution === "1080p" ? 6_000_000 : 3_200_000;
  const recorderOptions: MediaRecorderOptions = mimeType
    ? { mimeType, videoBitsPerSecond, audioBitsPerSecond: 128_000 }
    : { videoBitsPerSecond };
  const recorder = new MediaRecorder(stream, recorderOptions);

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) {
      chunks.push(ev.data);
    }
  };

  const drawFrame = (currentSec: number) => {
    const activeCue =
      preparedCues.find((c) => currentSec >= c.startSec - 0.04 && currentSec < c.endSec) ?? null;

    let zoom = 1.0;
    let localProgress = 0;
    if (activeCue) {
      const cueSpan = Math.max(0.4, activeCue.endSec - activeCue.startSec);
      localProgress = Math.max(0, Math.min(1, (currentSec - activeCue.startSec) / cueSpan));
      zoom = activeCue.zoomFrom + (activeCue.zoomTo - activeCue.zoomFrom) * localProgress;
    }

    ctx.fillStyle = "#080B11";
    ctx.fillRect(0, 0, width, height);

    const canDrawVideo = sourceVideo !== null && sourceVideo.readyState >= 2;
    const mediaSource = canDrawVideo ? sourceVideo : sourceImage;
    const mediaW = canDrawVideo
      ? sourceVideo!.videoWidth || width
      : sourceImage?.width || width;
    const mediaH = canDrawVideo
      ? sourceVideo!.videoHeight || height
      : sourceImage?.height || height;
    const mediaRatio = mediaW / mediaH;
    const canvasRatio = width / height;

    let drawW = width;
    let drawH = height;
    if (mediaRatio > canvasRatio) {
      drawH = height * zoom;
      drawW = drawH * mediaRatio;
    } else {
      drawW = width * zoom;
      drawH = drawW / mediaRatio;
    }
    const dx = (width - drawW) / 2;
    const dy = (height - drawH) / 2;

    if (mediaSource) {
      ctx.save();
      if (lutFilter !== "none") {
        ctx.filter = lutFilter;
      }

      if (scenarioReplaced && cachedBackdropCanvas) {
        // Draw replaced scenario backdrop with LUT filter applied
        ctx.drawImage(cachedBackdropCanvas, 0, 0, width, height);
      } else {
        // Draw original scene with LUT filter applied
        ctx.drawImage(mediaSource, dx, dy, drawW, drawH);
      }
      ctx.restore();
    }

    ctx.fillStyle = scrim;
    ctx.fillRect(0, 0, width, height);

    const entryEase = activeCue ? Math.min(1, localProgress * 6) : 1;
    const yOffset = (1 - entryEase) * 18;

    // 1. If text goes behind the subject, paint kinetic behind-text BEFORE the cutout subject
    if (activeCue && textLayerMode === "behind" && mediaSource && maskBuffers) {
      ctx.save();
      ctx.scale(scaleX, scaleY);
      ctx.globalAlpha = Math.max(0.3, entryEase);
      drawBehindKineticCanvasText(
        ctx,
        activeCue,
        lettering,
        behindMotion,
        currentSec,
        logicalW,
        logicalH
      );
      ctx.restore();
    }

    // 2. Paint foreground cutout subject whenever scenario is replaced OR text is behind the subject
    if ((scenarioReplaced || textLayerMode === "behind") && mediaSource && maskBuffers) {
      ctx.save();
      if (lutFilter !== "none") {
        ctx.filter = lutFilter;
      }
      drawSubjectCutout(
        ctx,
        mediaSource,
        width,
        height,
        dx,
        dy,
        drawW,
        drawH,
        effectiveCutoutSensitivity,
        effectiveCutoutOutline,
        maskBuffers
      );
      ctx.restore();
    }

    // 2.5. Clean non-destructive Scenario Overlay (default mode — zero chromatic cutout holes!)
    if (scenarioOverlayActive && cachedBackdropCanvas && sceneLook) {
      ctx.save();
      ctx.globalCompositeOperation = "soft-light";
      ctx.globalAlpha = Math.max(0.12, Math.min(0.75, (sceneLook.scenarioOverlayOpacity ?? 35) / 100));
      ctx.drawImage(cachedBackdropCanvas, 0, 0, width, height);
      ctx.restore();
    }

    // 3. Paint clean non-destructive Lighting & LUT color overlay
    paintLightingAndLutCanvas(ctx, width, height, sceneLook);

    // 4. Paint front lettering cleanly on top of lighting & grade
    if (activeCue && textLayerMode === "front") {
      ctx.save();
      ctx.scale(scaleX, scaleY);
      ctx.globalAlpha = Math.max(0.25, entryEase);
      drawStyledCanvasCue(
        ctx,
        activeCue,
        lettering,
        author,
        logicalW,
        logicalH,
        yOffset,
        phraseFont,
        phraseFontSize,
        customFontFamily
      );
      ctx.restore();
    }

    const overallPct = Math.min(1, currentSec / targetSec);
    const barH = Math.round(height * 0.006);
    ctx.fillStyle = "rgba(255,255,255,0.2)";
    ctx.fillRect(0, height - barH, width, barH);
    ctx.fillStyle = model.accentHex;
    ctx.fillRect(0, height - barH, width * overallPct, barH);
  };

  if (sourceVideo) {
    try {
      await sourceVideo.play();
    } catch {
      sourceVideo.muted = true;
      await sourceVideo.play().catch(() => {});
    }
  }

  return new Promise<RenderedVideoResult>((resolve, reject) => {
    let rafId = 0;
    let finished = false;
    const startWallMs = performance.now();
    let lastDrawMs = 0;
    let lastProgressPct = -1;

    const cleanup = () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (sourceVideo) {
        sourceVideo.pause();
      }
      stream.getTracks().forEach((t) => t.stop());
      if (audioCtx) {
        audioCtx.close().catch(() => {});
      }
    };

    const stopRecording = () => {
      if (recorder.state !== "inactive") {
        recorder.stop();
      }
    };

    const handleAbort = () => {
      if (finished) return;
      finished = true;
      cleanup();
      stopRecording();
      reject(new Error("Geração do vídeo cancelada."));
    };

    if (signal) {
      if (signal.aborted) {
        handleAbort();
        return;
      }
      signal.addEventListener("abort", handleAbort, { once: true });
    }

    recorder.onstop = () => {
      if (finished) return;
      finished = true;
      cleanup();
      const blob = new Blob(chunks, { type: mimeType || "video/webm" });
      const blobUrl = URL.createObjectURL(blob);
      onProgress(100);
      resolve({
        blobUrl,
        mimeType: blob.type || "video/webm",
        fileExtension: ext,
        durationSec: Math.round(targetSec * 10) / 10,
        sizeBytes: blob.size,
        width,
        height,
      });
    };

    recorder.onerror = () => {
      if (finished) return;
      finished = true;
      cleanup();
      reject(new Error("Falha ao gravar o vídeo editado no navegador."));
    };

    if (sourceVideo) {
      sourceVideo.onended = () => {
        if (finished) return;
        drawFrame(targetSec);
        onProgress(99);
        stopRecording();
      };
    }

    drawFrame(0);
    recorder.start(1000);

    const step = (now: number) => {
      if (finished) return;

      const currentSec =
        sourceVideo && !sourceVideo.ended
          ? sourceVideo.currentTime
          : (now - startWallMs) / 1000;

      const wallElapsedSec = (now - startWallMs) / 1000;

      if (
        currentSec >= targetSec ||
        (sourceVideo?.ended ?? false) ||
        wallElapsedSec >= targetSec + 3
      ) {
        drawFrame(Math.min(targetSec, currentSec));
        onProgress(99);
        stopRecording();
        return;
      }

      if (now - lastDrawMs >= frameIntervalMs) {
        lastDrawMs = now;
        drawFrame(currentSec);
        const pct = Math.min(98, Math.round((currentSec / targetSec) * 100));
        if (pct !== lastProgressPct) {
          lastProgressPct = pct;
          onProgress(pct);
        }
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
  });
}
