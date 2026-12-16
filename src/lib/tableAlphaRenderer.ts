import { getTableSummary } from "./studioEngine";
import type { DataVizSpec } from "./types";

export type AlphaTableOrientation = "16:9" | "9:16";
export type AlphaTableStyle = "glass-dark" | "glass-light" | "minimal-transparent";

export interface TableAlphaRenderOptions {
  orientation: AlphaTableOrientation;
  style: AlphaTableStyle;
  durationSec: number;
  showProgressBars: boolean;
  onProgress: (pct: number) => void;
  signal?: AbortSignal;
}

export interface RenderedTableAlphaVideo {
  blobUrl: string;
  mimeType: string;
  fileExtension: string;
  width: number;
  height: number;
  durationSec: number;
  sizeBytes: number;
  supportsAlphaCodec: boolean;
}

export interface TableAnimationFrameState {
  headerProgress: number;
  rowProgresses: number[];
  footerProgress: number;
}

function easeOutCubic(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - clamped, 3);
}

/**
 * Returns true 1080p Full HD dimensions for landscape (1920x1080) or vertical (1080x1920).
 */
export function getAlphaCanvasDimensions(orientation: AlphaTableOrientation): {
  width: number;
  height: number;
} {
  return orientation === "9:16"
    ? { width: 1080, height: 1920 }
    : { width: 1920, height: 1080 };
}

/**
 * Pure animation timeline math for staggered 1080p table reveals (header -> rows -> totals).
 */
export function computeTableAnimationState(
  elapsedSec: number,
  durationSec: number,
  rowCount: number
): TableAnimationFrameState {
  const t = Math.max(0, elapsedSec);
  const safeRows = Math.max(1, rowCount);
  const headerProgress = easeOutCubic(t / 0.55);

  // Stagger rows evenly across the first ~45% of the video so the table stays crisp & readable
  const introBudget = Math.min(Math.max(1.2, durationSec * 0.45), safeRows * 0.34 + 0.5);
  const stepDelay = safeRows > 1 ? Math.min(0.28, (introBudget - 0.55) / safeRows) : 0;

  const rowProgresses: number[] = [];
  for (let i = 0; i < safeRows; i++) {
    const start = 0.35 + i * stepDelay;
    rowProgresses.push(easeOutCubic((t - start) / 0.52));
  }

  const footerStart = 0.45 + safeRows * stepDelay;
  const footerProgress = easeOutCubic((t - footerStart) / 0.48);

  return { headerProgress, rowProgresses, footerProgress };
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

/**
 * Draws the structured data table onto a 100% transparent alpha canvas (zero opaque outer backdrop).
 */
export function paintAlphaTableFrame(
  ctx: CanvasRenderingContext2D,
  spec: DataVizSpec,
  width: number,
  height: number,
  style: AlphaTableStyle,
  showProgressBars: boolean,
  anim: TableAnimationFrameState
) {
  // CRITICAL: Clear entire frame to RGBA(0,0,0,0) so the alpha channel stays 100% transparent!
  ctx.clearRect(0, 0, width, height);

  const isVertical = height > width;
  const rows = spec.rows.slice(0, 10);
  const summary = getTableSummary(rows);
  const maxVal = Math.max(1, summary.maxValue);
  const unitSuffix = spec.unit ? (spec.unit === "%" ? "%" : ` ${spec.unit}`) : "";

  const isLight = style === "glass-light";
  const isMinimal = style === "minimal-transparent";

  const palette = {
    cardBg: isMinimal
      ? "rgba(0,0,0,0)"
      : isLight
        ? "rgba(255, 255, 255, 0.90)"
        : "rgba(11, 15, 23, 0.80)",
    cardBorder: isMinimal
      ? "rgba(255,255,255,0)"
      : isLight
        ? "rgba(15, 23, 42, 0.14)"
        : "rgba(255, 255, 255, 0.18)",
    headerBg: isMinimal
      ? "rgba(56, 189, 248, 0.22)"
      : isLight
        ? "rgba(15, 23, 42, 0.06)"
        : "rgba(255, 255, 255, 0.08)",
    rowDivider: isLight ? "rgba(15, 23, 42, 0.10)" : "rgba(255, 255, 255, 0.14)",
    titleText: isLight ? "#0F172A" : "#FFFFFF",
    subText: isLight ? "#475569" : "#CBD5E1",
    bodyText: isLight ? "#0F172A" : "#F8FAFC",
    mutedText: isLight ? "#475569" : "#94A3B8",
    accent: isLight ? "#0284C7" : "#38BDF8",
    accentSecondary: isLight ? "#D97706" : "#FACC15",
    barTrack: isLight ? "rgba(15, 23, 42, 0.10)" : "rgba(255, 255, 255, 0.14)",
  };

  // Layout geometry scaled cleanly for 1920x1080 or 1080x1920
  const padX = isVertical ? 64 : 140;
  const tableW = width - padX * 2;
  const titleBlockH = isVertical ? 148 : 132;
  const colHeadH = isVertical ? 68 : 62;
  const rowH = isVertical
    ? Math.min(118, Math.max(82, Math.floor(880 / Math.max(1, rows.length))))
    : Math.min(92, Math.max(66, Math.floor(470 / Math.max(1, rows.length))));
  const footerH = isVertical ? 82 : 74;
  const innerPad = isVertical ? 40 : 48;
  const cardH = innerPad * 2 + titleBlockH + colHeadH + rows.length * rowH + footerH;
  const cardX = padX;
  const cardY = Math.max(48, Math.round((height - cardH) / 2));

  // Drop shadow on text when in minimal 100%-transparent mode so text pops on ANY video background
  const applyTextShadow = () => {
    if (isMinimal) {
      ctx.shadowColor = "rgba(0, 0, 0, 0.85)";
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 3;
    } else {
      ctx.shadowColor = "transparent";
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
    }
  };

  // Outer card frame (translucent alpha glass OR completely transparent in minimal mode)
  ctx.save();
  ctx.globalAlpha = anim.headerProgress;
  if (!isMinimal) {
    drawRoundedRect(ctx, cardX, cardY, tableW, cardH, 28);
    ctx.fillStyle = palette.cardBg;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = palette.cardBorder;
    ctx.stroke();
  }

  const contentX = cardX + innerPad;
  const contentW = tableW - innerPad * 2;
  const headerSlideY = (1 - anim.headerProgress) * 24;

  // Title + Subtitle
  applyTextShadow();
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = palette.accent;
  ctx.font = `700 ${isVertical ? 22 : 20}px 'JetBrains Mono', monospace`;
  ctx.fillText("1080P HD · ALPHA", contentX, cardY + innerPad + 22 + headerSlideY);

  ctx.fillStyle = palette.titleText;
  ctx.font = `800 ${isVertical ? 44 : 46}px Outfit, sans-serif`;
  ctx.fillText(spec.title || "Tabela de Dados", contentX, cardY + innerPad + 76 + headerSlideY, contentW);

  if (spec.subtitle) {
    ctx.fillStyle = palette.subText;
    ctx.font = `500 ${isVertical ? 24 : 24}px 'DM Sans', sans-serif`;
    ctx.fillText(spec.subtitle, contentX, cardY + innerPad + 114 + headerSlideY, contentW);
  }

  // Column Header Bar
  const colHeadY = cardY + innerPad + titleBlockH + headerSlideY;
  drawRoundedRect(ctx, contentX, colHeadY, contentW, colHeadH, 12);
  ctx.fillStyle = palette.headerBg;
  ctx.fill();

  const col1X = contentX + 24;
  const col2X = contentX + contentW * (showProgressBars ? 0.68 : 0.72);
  const col3X = contentX + contentW - 24;

  ctx.fillStyle = palette.subText;
  ctx.font = `700 ${isVertical ? 22 : 22}px Outfit, sans-serif`;
  ctx.textAlign = "left";
  ctx.fillText(spec.columns[0].toUpperCase(), col1X, colHeadY + colHeadH * 0.63, contentW * 0.44);
  ctx.textAlign = "right";
  ctx.fillText(spec.columns[1].toUpperCase(), col2X, colHeadY + colHeadH * 0.63, contentW * 0.22);
  ctx.fillText(spec.columns[2].toUpperCase(), col3X, colHeadY + colHeadH * 0.63, contentW * 0.22);
  ctx.restore();

  // Animated Rows
  let curY = cardY + innerPad + titleBlockH + colHeadH;
  rows.forEach((row, idx) => {
    const p = anim.rowProgresses[idx] ?? 1;
    if (p <= 0.01) {
      curY += rowH;
      return;
    }

    ctx.save();
    ctx.globalAlpha = p;
    const slideX = (1 - p) * -32;

    // Subtle divider line
    ctx.strokeStyle = palette.rowDivider;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(contentX, curY + rowH);
    ctx.lineTo(contentX + contentW, curY + rowH);
    ctx.stroke();

    applyTextShadow();
    const textY = curY + (showProgressBars ? rowH * 0.46 : rowH * 0.62);

    // Label
    ctx.textAlign = "left";
    ctx.fillStyle = palette.bodyText;
    ctx.font = `700 ${isVertical ? 28 : 28}px 'DM Sans', sans-serif`;
    ctx.fillText(row.label, col1X + slideX, textY, contentW * 0.46);

    // Animated Primary Value
    const animatedPrimary = Math.round(row.primary * p * 10) / 10;
    const animatedSecondary = Math.round(row.secondary * p * 10) / 10;

    ctx.textAlign = "right";
    ctx.fillStyle = palette.accent;
    ctx.font = `700 ${isVertical ? 30 : 30}px 'JetBrains Mono', monospace`;
    ctx.fillText(`${animatedPrimary}${unitSuffix}`, col2X, textY);

    ctx.fillStyle = palette.mutedText;
    ctx.font = `600 ${isVertical ? 26 : 26}px 'JetBrains Mono', monospace`;
    ctx.fillText(`${animatedSecondary}${unitSuffix}`, col3X, textY);

    // Optional animated mini bar inside the row
    if (showProgressBars) {
      const barY = curY + rowH * 0.68;
      const barMaxW = contentW - 48;
      const barH = isVertical ? 12 : 10;
      const fillW = Math.max(6, (row.primary / maxVal) * barMaxW * p);

      ctx.shadowBlur = 0;
      drawRoundedRect(ctx, col1X, barY, barMaxW, barH, barH / 2);
      ctx.fillStyle = palette.barTrack;
      ctx.fill();

      drawRoundedRect(ctx, col1X, barY, fillW, barH, barH / 2);
      ctx.fillStyle = idx === 0 ? palette.accentSecondary : palette.accent;
      ctx.fill();
    }

    ctx.restore();
    curY += rowH;
  });

  // Animated Total Footer
  if (anim.footerProgress > 0.01) {
    ctx.save();
    ctx.globalAlpha = anim.footerProgress;
    const fSlideY = (1 - anim.footerProgress) * 16;
    const footerY = curY + 12 + fSlideY;

    drawRoundedRect(ctx, contentX, footerY, contentW, footerH - 12, 14);
    ctx.fillStyle = palette.headerBg;
    ctx.fill();

    applyTextShadow();
    const fy = footerY + (footerH - 12) * 0.64;
    ctx.textAlign = "left";
    ctx.fillStyle = palette.titleText;
    ctx.font = `800 ${isVertical ? 26 : 26}px Outfit, sans-serif`;
    ctx.fillText(`TOTAL (${rows.length} LINHAS)`, col1X, fy);

    ctx.textAlign = "right";
    ctx.fillStyle = palette.accentSecondary;
    ctx.font = `800 ${isVertical ? 30 : 30}px 'JetBrains Mono', monospace`;
    ctx.fillText(
      `${Math.round(summary.primaryTotal * anim.footerProgress * 10) / 10}${unitSuffix}`,
      col2X,
      fy
    );

    ctx.fillStyle = palette.subText;
    ctx.font = `700 ${isVertical ? 26 : 26}px 'JetBrains Mono', monospace`;
    ctx.fillText(
      `${Math.round(summary.secondaryTotal * anim.footerProgress * 10) / 10}${unitSuffix}`,
      col3X,
      fy
    );

    ctx.restore();
  }
}

/**
 * Exports a razor-sharp 1080p PNG of the table with a 100% transparent Alpha channel.
 */
export async function exportTableAlphaPng(
  spec: DataVizSpec,
  orientation: AlphaTableOrientation,
  style: AlphaTableStyle,
  showProgressBars: boolean
): Promise<string> {
  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready.catch(() => {});
  }
  const { width, height } = getAlphaCanvasDimensions(orientation);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) {
    throw new Error("Não foi possível criar o canvas Alpha 1080p.");
  }

  paintAlphaTableFrame(ctx, spec, width, height, style, showProgressBars, {
    headerProgress: 1,
    rowProgresses: spec.rows.map(() => 1),
    footerProgress: 1,
  });

  return canvas.toDataURL("image/png");
}

function pickAlphaVideoMime(): { mimeType: string; ext: string; supportsAlpha: boolean } {
  if (typeof MediaRecorder === "undefined") {
    throw new Error("Seu navegador não suporta geração de vídeo via MediaRecorder.");
  }
  // VP8 inside WebM is the most reliable native RGBA Alpha-channel MediaRecorder codec in Chromium
  // (VP9 alpha in MediaRecorder can drop visible frames on transparent canvases in some Chromium builds).
  const candidates = [
    { mimeType: "video/webm;codecs=vp8", ext: "webm", supportsAlpha: true },
    { mimeType: "video/webm;codecs=vp9", ext: "webm", supportsAlpha: true },
    { mimeType: "video/webm", ext: "webm", supportsAlpha: true },
  ];
  for (const c of candidates) {
    if (MediaRecorder.isTypeSupported(c.mimeType)) {
      return c;
    }
  }
  return { mimeType: "", ext: "webm", supportsAlpha: false };
}

/**
 * Renders a 1080p Full HD (1920x1080 or 1080x1920) animated WebM video of the table
 * with a real transparent Alpha channel so editors can overlay it onto any background.
 */
export async function renderTableAlphaVideo(
  spec: DataVizSpec,
  options: TableAlphaRenderOptions
): Promise<RenderedTableAlphaVideo> {
  const { orientation, style, durationSec, showProgressBars, onProgress, signal } = options;

  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready.catch(() => {});
  }

  const { width, height } = getAlphaCanvasDimensions(orientation);
  const targetSec = Math.max(3, Math.min(20, durationSec));
  const fps = 30;
  const frameIntervalMs = 1000 / fps;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) {
    throw new Error("Não foi possível inicializar o canvas Alpha 1080p.");
  }

  const { mimeType, ext, supportsAlpha } = pickAlphaVideoMime();
  const stream = canvas.captureStream(fps);
  const recorderOptions: MediaRecorderOptions = mimeType
    ? { mimeType, videoBitsPerSecond: 6_500_000 }
    : { videoBitsPerSecond: 6_500_000 };
  const recorder = new MediaRecorder(stream, recorderOptions);

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  return new Promise<RenderedTableAlphaVideo>((resolve, reject) => {
    let rafId = 0;
    let finished = false;
    const startMs = performance.now();
    let lastDrawMs = 0;
    let lastPct = -1;

    const cleanup = () => {
      if (rafId) cancelAnimationFrame(rafId);
      stream.getTracks().forEach((t) => t.stop());
    };

    const stopRec = () => {
      if (recorder.state !== "inactive") recorder.stop();
    };

    const onAbort = () => {
      if (finished) return;
      finished = true;
      cleanup();
      stopRec();
      reject(new Error("Renderização da tabela Alpha cancelada."));
    };

    if (signal) {
      if (signal.aborted) {
        onAbort();
        return;
      }
      signal.addEventListener("abort", onAbort, { once: true });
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
        width,
        height,
        durationSec: targetSec,
        sizeBytes: blob.size,
        supportsAlphaCodec: supportsAlpha,
      });
    };

    recorder.onerror = () => {
      if (finished) return;
      finished = true;
      cleanup();
      reject(new Error("Falha ao gravar o vídeo 1080p Alpha da tabela."));
    };

    // Start at 0.22s offset so frame 0 already shows the crisp translucent table header (never an empty blank poster frame)
    paintAlphaTableFrame(
      ctx,
      spec,
      width,
      height,
      style,
      showProgressBars,
      computeTableAnimationState(0.22, targetSec, spec.rows.length)
    );
    const videoTrack = stream.getVideoTracks()[0] as MediaStreamTrack & {
      requestFrame?: () => void;
    };
    videoTrack?.requestFrame?.();
    recorder.start(250);

    const tick = (now: number) => {
      if (finished) return;
      const elapsedSec = (now - startMs) / 1000;

      if (elapsedSec >= targetSec) {
        paintAlphaTableFrame(
          ctx,
          spec,
          width,
          height,
          style,
          showProgressBars,
          computeTableAnimationState(targetSec, targetSec, spec.rows.length)
        );
        videoTrack?.requestFrame?.();
        onProgress(99);
        stopRec();
        return;
      }

      if (now - lastDrawMs >= frameIntervalMs) {
        lastDrawMs = now;
        paintAlphaTableFrame(
          ctx,
          spec,
          width,
          height,
          style,
          showProgressBars,
          computeTableAnimationState(elapsedSec + 0.22, targetSec, spec.rows.length)
        );
        videoTrack?.requestFrame?.();
        const pct = Math.min(98, Math.round((elapsedSec / targetSec) * 100));
        if (pct !== lastPct) {
          lastPct = pct;
          onProgress(pct);
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
  });
}
