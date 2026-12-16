import {
  getAlphaCanvasDimensions,
  type AlphaTableOrientation,
} from "./tableAlphaRenderer";

export type ChartMotionModelId =
  | "revelacao-barras"
  | "traco-horizontal"
  | "giro-radial"
  | "fatiado-colunas"
  | "foco-cinema"
  | "batida-ritmo";

export type ChartMotionBackdrop = "alpha" | "dark" | "light";

export interface ChartMotionModel {
  id: ChartMotionModelId;
  name: string;
  editingModelTag: string;
  description: string;
  accentHex: string;
}

export interface ChartMotionFrameState {
  revealProgress: number;
  scale: number;
  translateX: number;
  translateY: number;
  rotateDeg: number;
  sweepPos: number; // 0..1 scanning beam / sheen progress
  pulseFactor: number; // 0..1 rhythmic beat accent
  sliceProgresses: number[]; // 5 staggered vertical slices
}

export interface ChartMotionPaintOptions {
  modelId: ChartMotionModelId;
  backdrop: ChartMotionBackdrop;
  removeWhiteBg: boolean;
  headline?: string;
}

export interface ChartMotionRenderOptions extends ChartMotionPaintOptions {
  orientation: AlphaTableOrientation;
  durationSec: number;
  onProgress: (pct: number) => void;
  signal?: AbortSignal;
}

export interface RenderedChartMotionVideo {
  blobUrl: string;
  mimeType: string;
  fileExtension: string;
  width: number;
  height: number;
  durationSec: number;
  sizeBytes: number;
  supportsAlphaCodec: boolean;
  modelName: string;
}

export const CHART_MOTION_MODELS: ChartMotionModel[] = [
  {
    id: "revelacao-barras",
    name: "Subida de Barras",
    editingModelTag: "Tutorial · Didático",
    description: "Revela o gráfico de baixo para cima com feixe luminoso e acomodação suave.",
    accentHex: "#38BDF8",
  },
  {
    id: "traco-horizontal",
    name: "Traço Contínuo",
    editingModelTag: "Storytelling · Narrativa",
    description: "Desenha o gráfico da esquerda para a direita com cursor luminoso acompanhando a curva.",
    accentHex: "#22D3EE",
  },
  {
    id: "fatiado-colunas",
    name: "Colunas em Cascata",
    editingModelTag: "Explicação Rápida",
    description: "Divide o gráfico pronto em 5 faixas verticais que sobem em sequência ritmada.",
    accentHex: "#FACC15",
  },
  {
    id: "giro-radial",
    name: "Abertura Radial 360°",
    editingModelTag: "Podcast · Pizza/Rosca",
    description: "Abre o gráfico em varredura circular estilo relógio, ideal para pizza e rosca.",
    accentHex: "#A855F7",
  },
  {
    id: "foco-cinema",
    name: "Zoom Cinema",
    editingModelTag: "Palestra · Autoridade",
    description: "Aproximação cinematográfica suave com flutuação leve e brilho diagonal.",
    accentHex: "#F59E0B",
  },
  {
    id: "batida-ritmo",
    name: "Pulso com Ritmo",
    editingModelTag: "Cortes com Ritmo",
    description: "Entrada enérgica com impacto, micro-pulso contínuo e varredura de destaque.",
    accentHex: "#34D399",
  },
];

export function getChartMotionModelById(id: ChartMotionModelId): ChartMotionModel {
  return CHART_MOTION_MODELS.find((m) => m.id === id) ?? CHART_MOTION_MODELS[0];
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t: number): number {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
}

function easeOutBack(t: number): number {
  const c = clamp01(t);
  const c1 = 1.45;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
}

/**
 * Pure deterministic animation solver for uploaded ready-made charts across all 6 motion models.
 */
export function computeChartMotionState(
  elapsedSec: number,
  durationSec: number,
  modelId: ChartMotionModelId
): ChartMotionFrameState {
  const safeDur = Math.max(2, durationSec);
  const t = Math.max(0, Math.min(safeDur, elapsedSec));
  const norm = t / safeDur;

  const revealWindow = Math.min(2.2, safeDur * 0.42);
  const rawReveal = clamp01(t / revealWindow);
  const revealProgress = easeOutCubic(rawReveal);

  // 5 staggered slices for "fatiado-colunas"
  const sliceCount = 5;
  const sliceProgresses: number[] = [];
  for (let i = 0; i < sliceCount; i++) {
    const start = i * 0.16;
    const local = clamp01((t - start) / 0.72);
    sliceProgresses.push(easeOutCubic(local));
  }

  let scale = 1;
  let translateX = 0;
  let translateY = 0;
  let rotateDeg = 0;
  let sweepPos = clamp01((t - 0.15) / (revealWindow + 0.5));
  let pulseFactor = 0;

  switch (modelId) {
    case "revelacao-barras": {
      scale = 0.96 + 0.04 * revealProgress + Math.sin(norm * Math.PI) * 0.012;
      translateY = (1 - revealProgress) * 28;
      sweepPos = revealProgress;
      break;
    }
    case "traco-horizontal": {
      scale = 0.98 + 0.03 * norm;
      translateX = (1 - revealProgress) * -18;
      sweepPos = revealProgress;
      break;
    }
    case "fatiado-colunas": {
      scale = 0.97 + 0.03 * easeOutCubic(clamp01(t / 1.4));
      sweepPos = clamp01(t / 1.8);
      break;
    }
    case "giro-radial": {
      const pop = easeOutBack(clamp01(t / 1.1));
      scale = 0.86 + 0.14 * pop + Math.sin(t * 1.6) * 0.012;
      rotateDeg = (1 - revealProgress) * -10;
      sweepPos = revealProgress;
      break;
    }
    case "foco-cinema": {
      scale = 0.94 + 0.11 * easeOutCubic(norm);
      translateY = Math.sin(t * 1.4) * 10 + (1 - revealProgress) * 22;
      rotateDeg = Math.sin(t * 0.85) * 0.8;
      sweepPos = clamp01(((t - 0.8) % 3.2) / 1.6);
      break;
    }
    case "batida-ritmo": {
      const entry = easeOutBack(clamp01(t / 0.65));
      const beatWave = Math.pow(Math.max(0, Math.sin(t * Math.PI * 2.2)), 4);
      pulseFactor = beatWave;
      scale = 0.82 + 0.18 * entry + beatWave * 0.035;
      translateY = (1 - clamp01(t / 0.55)) * 34 - beatWave * 6;
      rotateDeg = Math.sin(t * Math.PI * 1.1) * 1.1;
      sweepPos = (t * 0.55) % 1;
      break;
    }
  }

  return {
    revealProgress,
    scale,
    translateX,
    translateY,
    rotateDeg,
    sweepPos,
    pulseFactor,
    sliceProgresses,
  };
}

/**
 * Removes near-white background pixels from an RGBA buffer so charts exported from Excel/Canva/Slides
 * can float transparently over videos in Alpha mode. Pure function for easy unit testing.
 */
export function stripNearWhitePixels(rgba: Uint8ClampedArray, threshold = 238): Uint8ClampedArray {
  const out = new Uint8ClampedArray(rgba);
  const softRange = 24;
  const softStart = Math.max(0, threshold - softRange);

  for (let i = 0; i < out.length; i += 4) {
    const r = out[i];
    const g = out[i + 1];
    const b = out[i + 2];
    const a = out[i + 3];
    if (a === 0) continue;

    const minCh = Math.min(r, g, b);
    const maxCh = Math.max(r, g, b);
    const chroma = maxCh - minCh;

    // Only strip neutral light/white pixels (low saturation) so colored yellow/cyan bars stay 100% opaque
    if (minCh >= threshold && chroma <= 18) {
      out[i + 3] = 0;
    } else if (minCh >= softStart && chroma <= 22) {
      const ratio = (threshold - minCh) / softRange;
      out[i + 3] = Math.round(a * clamp01(ratio));
    }
  }
  return out;
}

/**
 * Prepares an offscreen canvas of the uploaded chart image with optional white-background cutout.
 */
export function prepareChartSourceCanvas(
  sourceImg: HTMLImageElement,
  removeWhiteBg: boolean
): HTMLCanvasElement {
  const w = Math.max(1, sourceImg.naturalWidth || sourceImg.width || 1200);
  const h = Math.max(1, sourceImg.naturalHeight || sourceImg.height || 800);
  const maxDim = 1920;
  const ratio = Math.min(1, maxDim / Math.max(w, h));
  const cw = Math.max(1, Math.round(w * ratio));
  const ch = Math.max(1, Math.round(h * ratio));

  const off = document.createElement("canvas");
  off.width = cw;
  off.height = ch;
  const octx = off.getContext("2d", { alpha: true });
  if (!octx) return off;

  octx.clearRect(0, 0, cw, ch);
  octx.drawImage(sourceImg, 0, 0, cw, ch);

  if (removeWhiteBg) {
    try {
      const imgData = octx.getImageData(0, 0, cw, ch);
      const stripped = stripNearWhitePixels(imgData.data);
      imgData.data.set(stripped);
      octx.putImageData(imgData, 0, 0);
    } catch {
      // Ignore tainted canvas errors if any
    }
  }
  return off;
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
 * Paints a single animated frame of an uploaded ready-made chart onto a 1080p Canvas.
 */
export function paintUploadedChartMotionFrame(
  ctx: CanvasRenderingContext2D,
  chartSource: CanvasImageSource,
  sourceW: number,
  sourceH: number,
  width: number,
  height: number,
  options: ChartMotionPaintOptions,
  state: ChartMotionFrameState
) {
  const model = getChartMotionModelById(options.modelId);
  const isVertical = height > width;

  // 1. Backdrop (100% transparent RGBA when backdrop === "alpha")
  ctx.clearRect(0, 0, width, height);
  if (options.backdrop === "dark") {
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, "#090D16");
    grad.addColorStop(1, "#131C2E");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  } else if (options.backdrop === "light") {
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, "#F8FAFC");
    grad.addColorStop(1, "#E2E8F0");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  }

  // Fit uploaded chart comfortably inside safe margins
  const marginX = isVertical ? 68 : 130;
  const topReserve = options.headline?.trim() ? (isVertical ? 190 : 136) : isVertical ? 120 : 88;
  const bottomReserve = isVertical ? 120 : 84;
  const maxW = width - marginX * 2;
  const maxH = height - topReserve - bottomReserve;

  const imgRatio = Math.max(0.2, sourceW / Math.max(1, sourceH));
  let drawW = maxW;
  let drawH = drawW / imgRatio;
  if (drawH > maxH) {
    drawH = maxH;
    drawW = drawH * imgRatio;
  }

  const centerX = width / 2;
  const centerY = topReserve + maxH / 2;

  // Optional clean title badge above chart
  if (options.headline?.trim()) {
    ctx.save();
    const titleAlpha = clamp01(state.revealProgress * 1.4);
    ctx.globalAlpha = titleAlpha;
    const titleY = topReserve - (isVertical ? 54 : 38) + (1 - titleAlpha) * 16;
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.font = `800 ${isVertical ? 44 : 42}px Outfit, sans-serif`;
    if (options.backdrop === "alpha") {
      ctx.shadowColor = "rgba(0,0,0,0.85)";
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 3;
    }
    ctx.fillStyle = options.backdrop === "light" ? "#0F172A" : "#FFFFFF";
    ctx.fillText(options.headline.trim(), centerX, titleY, width - marginX * 2);
    ctx.restore();
  }

  // 2. Animated Chart Transform & Motion Reveal
  ctx.save();
  ctx.translate(centerX + state.translateX, centerY + state.translateY);
  ctx.rotate((state.rotateDeg * Math.PI) / 180);
  ctx.scale(state.scale, state.scale);

  const halfW = drawW / 2;
  const halfH = drawH / 2;

  // Subtle card frame & shadow behind the chart (only when background wasn't stripped to floating alpha)
  if (!options.removeWhiteBg) {
    ctx.save();
    ctx.globalAlpha = clamp01(state.revealProgress * 1.5);
    ctx.shadowColor = "rgba(0, 0, 0, 0.42)";
    ctx.shadowBlur = 32;
    ctx.shadowOffsetY = 14;
    drawRoundedRect(ctx, -halfW - 14, -halfH - 14, drawW + 28, drawH + 28, 22);
    ctx.fillStyle =
      options.backdrop === "light" ? "rgba(255,255,255,0.94)" : "rgba(15,23,42,0.72)";
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 2;
    ctx.strokeStyle =
      options.backdrop === "light" ? "rgba(15,23,42,0.12)" : "rgba(255,255,255,0.18)";
    ctx.stroke();
    ctx.restore();
  }

  // Apply model-specific reveal geometry
  if (options.modelId === "fatiado-colunas") {
    const slices = state.sliceProgresses.length;
    const srcSliceW = sourceW / slices;
    const dstSliceW = drawW / slices;

    for (let i = 0; i < slices; i++) {
      const p = state.sliceProgresses[i];
      if (p <= 0.01) continue;
      const sx = i * srcSliceW;
      const dx = -halfW + i * dstSliceW;
      const dyOffset = (1 - p) * 70;
      const revealH = drawH * p;
      const srcRevealH = sourceH * p;

      ctx.save();
      ctx.globalAlpha = clamp01(p * 1.25);
      drawRoundedRect(ctx, -halfW, -halfH, drawW, drawH, 16);
      ctx.clip();
      ctx.drawImage(
        chartSource,
        sx,
        sourceH - srcRevealH,
        srcSliceW,
        srcRevealH,
        dx,
        halfH - revealH + dyOffset * 0.25,
        dstSliceW + 1,
        revealH
      );
      ctx.restore();
    }
  } else {
    ctx.save();
    drawRoundedRect(ctx, -halfW, -halfH, drawW, drawH, 16);
    ctx.clip();

    if (options.modelId === "revelacao-barras") {
      const revH = drawH * Math.max(0.02, state.revealProgress);
      ctx.beginPath();
      ctx.rect(-halfW, halfH - revH, drawW, revH);
      ctx.clip();
      ctx.drawImage(chartSource, -halfW, -halfH, drawW, drawH);

      // Luminous rising scan line
      if (state.revealProgress < 0.99) {
        const lineY = halfH - revH;
        const beamGrad = ctx.createLinearGradient(0, lineY, 0, lineY + 34);
        beamGrad.addColorStop(0, model.accentHex);
        beamGrad.addColorStop(1, "rgba(56,189,248,0)");
        ctx.fillStyle = beamGrad;
        ctx.fillRect(-halfW, lineY, drawW, 34);
      }
    } else if (options.modelId === "traco-horizontal") {
      const revW = drawW * Math.max(0.02, state.revealProgress);
      ctx.beginPath();
      ctx.rect(-halfW, -halfH, revW, drawH);
      ctx.clip();
      ctx.drawImage(chartSource, -halfW, -halfH, drawW, drawH);

      // Vertical luminous trace cursor
      if (state.revealProgress < 0.99) {
        const cursorX = -halfW + revW;
        const beamGrad = ctx.createLinearGradient(cursorX - 42, 0, cursorX, 0);
        beamGrad.addColorStop(0, "rgba(34,211,238,0)");
        beamGrad.addColorStop(1, "rgba(34,211,238,0.65)");
        ctx.fillStyle = beamGrad;
        ctx.fillRect(cursorX - 42, -halfH, 42, drawH);

        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(cursorX - 3, -halfH, 4, drawH);
      }
    } else if (options.modelId === "giro-radial") {
      const radius = Math.hypot(halfW, halfH) + 20;
      const startAngle = -Math.PI / 2;
      const endAngle = startAngle + Math.PI * 2 * Math.max(0.02, state.revealProgress);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, radius, startAngle, endAngle);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(chartSource, -halfW, -halfH, drawW, drawH);
    } else {
      // foco-cinema & batida-ritmo
      ctx.globalAlpha = clamp01(state.revealProgress * 1.4);
      ctx.drawImage(chartSource, -halfW, -halfH, drawW, drawH);

      // Diagonal specular sheen sweep across chart
      const sheenX = -halfW - 140 + (drawW + 280) * state.sweepPos;
      const sheenGrad = ctx.createLinearGradient(sheenX - 80, -halfH, sheenX + 80, halfH);
      sheenGrad.addColorStop(0, "rgba(255,255,255,0)");
      sheenGrad.addColorStop(0.5, "rgba(255,255,255,0.22)");
      sheenGrad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = sheenGrad;
      ctx.fillRect(-halfW, -halfH, drawW, drawH);
    }

    ctx.restore();
  }

  // Rhythmic border glow on beat for batida-ritmo
  if (options.modelId === "batida-ritmo" && state.pulseFactor > 0.05) {
    ctx.save();
    ctx.globalAlpha = state.pulseFactor * 0.75;
    ctx.strokeStyle = model.accentHex;
    ctx.lineWidth = 4;
    drawRoundedRect(ctx, -halfW - 6, -halfH - 6, drawW + 12, drawH + 12, 18);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

function pickMotionVideoMime(useAlpha: boolean): {
  mimeType: string;
  ext: string;
  supportsAlpha: boolean;
} {
  if (typeof MediaRecorder === "undefined") {
    throw new Error("Seu navegador não suporta exportação de vídeo via MediaRecorder.");
  }
  const candidates = useAlpha
    ? [
        { mimeType: "video/webm;codecs=vp8", ext: "webm", supportsAlpha: true },
        { mimeType: "video/webm;codecs=vp9", ext: "webm", supportsAlpha: true },
        { mimeType: "video/webm", ext: "webm", supportsAlpha: true },
      ]
    : [
        { mimeType: "video/webm;codecs=vp9", ext: "webm", supportsAlpha: false },
        { mimeType: "video/webm;codecs=vp8", ext: "webm", supportsAlpha: false },
        { mimeType: "video/webm", ext: "webm", supportsAlpha: false },
      ];

  for (const c of candidates) {
    if (MediaRecorder.isTypeSupported(c.mimeType)) return c;
  }
  return { mimeType: "", ext: "webm", supportsAlpha: false };
}

/**
 * Renders an uploaded ready-made chart into a smooth 1080p Full HD animated video
 * following the user's selected motion model.
 */
export async function renderUploadedChartMotionVideo(
  sourceImg: HTMLImageElement,
  options: ChartMotionRenderOptions
): Promise<RenderedChartMotionVideo> {
  const { orientation, durationSec, modelId, backdrop, removeWhiteBg, headline, onProgress, signal } =
    options;

  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready.catch(() => {});
  }

  const { width, height } = getAlphaCanvasDimensions(orientation);
  const targetSec = Math.max(3, Math.min(20, durationSec));
  const fps = 30;
  const frameIntervalMs = 1000 / fps;
  const isAlpha = backdrop === "alpha";
  const preparedSource = prepareChartSourceCanvas(sourceImg, removeWhiteBg);
  const model = getChartMotionModelById(modelId);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { alpha: isAlpha });
  if (!ctx) {
    throw new Error("Não foi possível iniciar o canvas 1080p para animar o gráfico.");
  }

  const { mimeType, ext, supportsAlpha } = pickMotionVideoMime(isAlpha);
  const stream = canvas.captureStream(fps);
  const recorderOptions: MediaRecorderOptions = mimeType
    ? { mimeType, videoBitsPerSecond: 6_500_000 }
    : { videoBitsPerSecond: 6_500_000 };
  const recorder = new MediaRecorder(stream, recorderOptions);

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  return new Promise<RenderedChartMotionVideo>((resolve, reject) => {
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
      reject(new Error("Renderização do gráfico animado cancelada."));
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
        modelName: model.name,
      });
    };

    recorder.onerror = () => {
      if (finished) return;
      finished = true;
      cleanup();
      reject(new Error("Falha ao gravar o vídeo animado do gráfico."));
    };

    const paintOpts: ChartMotionPaintOptions = {
      modelId,
      backdrop,
      removeWhiteBg,
      headline,
    };

    const videoTrack = stream.getVideoTracks()[0] as MediaStreamTrack & {
      requestFrame?: () => void;
    };

    paintUploadedChartMotionFrame(
      ctx,
      preparedSource,
      preparedSource.width,
      preparedSource.height,
      width,
      height,
      paintOpts,
      computeChartMotionState(0.18, targetSec, modelId)
    );
    videoTrack?.requestFrame?.();
    recorder.start(250);

    const tick = (now: number) => {
      if (finished) return;
      const elapsedSec = (now - startMs) / 1000;

      if (elapsedSec >= targetSec) {
        paintUploadedChartMotionFrame(
          ctx,
          preparedSource,
          preparedSource.width,
          preparedSource.height,
          width,
          height,
          paintOpts,
          computeChartMotionState(targetSec, targetSec, modelId)
        );
        videoTrack?.requestFrame?.();
        onProgress(99);
        stopRec();
        return;
      }

      if (now - lastDrawMs >= frameIntervalMs) {
        lastDrawMs = now;
        paintUploadedChartMotionFrame(
          ctx,
          preparedSource,
          preparedSource.width,
          preparedSource.height,
          width,
          height,
          paintOpts,
          computeChartMotionState(elapsedSec + 0.18, targetSec, modelId)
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
