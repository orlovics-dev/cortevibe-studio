import type { CutoutOutlineStyle, LetteringStyleId } from "./types";

const BEHIND_TEXT_DEFAULT_STYLES = new Set<LetteringStyleId>([
  "faixa-recorte",
  "cartaz-gigante",
  "eco-contorno",
  "poster-vazado",
  "cinema-retorno",
  "contorno-urbano",
  "tarja-cinema",
]);

/**
 * Returns true for templates that naturally shine with kinetic text behind the subject.
 */
export function supportsBehindSubjectByDefault(letteringId: LetteringStyleId): boolean {
  return BEHIND_TEXT_DEFAULT_STYLES.has(letteringId);
}

/**
 * Computes a smooth foreground alpha matte (0 = background, 255 = subject) from RGBA pixels
 * using border-sampled background color distance + edge-connected BFS flood-fill + 3x3 feathering.
 * Pure & deterministic — runs in ~2ms on a 160x284 mask buffer and works on any studio photo or video frame.
 */
export function computeForegroundAlphaMask(
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
  sensitivity = 55
): Uint8ClampedArray {
  const total = width * height;
  const alpha = new Uint8ClampedArray(total);
  alpha.fill(255);

  if (width < 8 || height < 8 || rgba.length < total * 4) {
    return alpha;
  }

  // 1. Sample representative background colors along top, left, and right perimeter
  const samples: Array<[number, number, number]> = [];
  const stepX = Math.max(1, Math.floor(width / 12));
  const stepY = Math.max(1, Math.floor(height / 14));

  const pushSample = (x: number, y: number) => {
    const off = (y * width + x) * 4;
    samples.push([rgba[off], rgba[off + 1], rgba[off + 2]]);
  };

  for (let x = 0; x < width; x += stepX) {
    pushSample(x, 1);
    pushSample(x, Math.min(height - 1, 4));
  }
  const sideLimitY = Math.floor(height * 0.72);
  for (let y = 0; y < sideLimitY; y += stepY) {
    pushSample(1, y);
    pushSample(width - 2, y);
  }

  // Clamp sensitivity [10..95] -> higher sensitivity cuts away more background cleanly
  const sens = Math.max(10, Math.min(95, sensitivity));
  const baseThreshold = 20 + sens * 0.68;
  const baseThresholdSq = baseThreshold * baseThreshold;

  // Define a tight inner portrait spine prior (center face + upper chest)
  // so dark hair or dark clothing on a dark studio backdrop stays intact,
  // while cutting cleanly around shoulders and removing busy backgrounds without a dome halo!
  const getPortraitCoreFactor = (x: number, y: number): number => {
    const ux = x / width;
    const uy = y / height;

    // Tight inner head/face ellipse (centered around x=0.50, y=0.43)
    const hx = (ux - 0.5) / 0.13;
    const hy = (uy - 0.43) / 0.14;
    const headDist = hx * hx + hy * hy;

    // Tight inner torso/chest spine (centered around x=0.50, y=0.58..1.0)
    const sx = (ux - 0.5) / 0.21;
    const sy = Math.min(0, (uy - 0.88) / 0.30);
    const torsoDist = uy > 0.55 ? sx * sx + sy * sy : 99;

    const minDist = Math.min(headDist, torsoDist);
    if (minDist <= 0.65) return 0; // Inner face & chest core
    if (minDist <= 1.35) {
      // Smooth ramp from 0.22 -> 1.0 so there is never a hard geometric dome edge
      const t = (minDist - 0.65) / 0.7;
      return 0.22 + t * 0.78;
    }
    return 1.0; // Open background region
  };

  const isBgLike = (x: number, y: number): boolean => {
    const coreFactor = getPortraitCoreFactor(x, y);
    if (coreFactor === 0) return false;

    const off = (y * width + x) * 4;
    const r = rgba[off];
    const g = rgba[off + 1];
    const b = rgba[off + 2];

    let minDistSq = Number.POSITIVE_INFINITY;
    for (let i = 0; i < samples.length; i++) {
      const dr = r - samples[i][0];
      const dg = g - samples[i][1];
      const db = b - samples[i][2];
      const dSq = dr * dr + dg * dg + db * db;
      if (dSq < minDistSq) minDistSq = dSq;
    }

    const effectiveSq = baseThresholdSq * coreFactor;
    return minDistSq <= effectiveSq;
  };

  // 2. Flood-fill background strictly from image borders (keeps interior clothing/eyes intact!)
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const trySeed = (x: number, y: number) => {
    const idx = y * width + x;
    if (visited[idx]) return;
    if (isBgLike(x, y)) {
      visited[idx] = 1;
      alpha[idx] = 0;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < width; x++) {
    trySeed(x, 0);
    trySeed(x, 1);
  }
  for (let y = 0; y < Math.floor(height * 0.78); y++) {
    trySeed(0, y);
    trySeed(width - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % width;
    const y = (idx - x) / width;

    if (x > 0) {
      const n = idx - 1;
      if (!visited[n] && isBgLike(x - 1, y)) {
        visited[n] = 1;
        alpha[n] = 0;
        queue[tail++] = n;
      }
    }
    if (x + 1 < width) {
      const n = idx + 1;
      if (!visited[n] && isBgLike(x + 1, y)) {
        visited[n] = 1;
        alpha[n] = 0;
        queue[tail++] = n;
      }
    }
    if (y > 0) {
      const n = idx - width;
      if (!visited[n] && isBgLike(x, y - 1)) {
        visited[n] = 1;
        alpha[n] = 0;
        queue[tail++] = n;
      }
    }
    if (y + 1 < height) {
      const n = idx + width;
      if (!visited[n] && isBgLike(x, y + 1)) {
        visited[n] = 1;
        alpha[n] = 0;
        queue[tail++] = n;
      }
    }
  }

  // 3. Soft 2-pass 3x3 feathering so subject hair & shoulder edges blend seamlessly over behind-text
  const featherOnce = (src: Uint8ClampedArray): Uint8ClampedArray => {
    const dst = new Uint8ClampedArray(total);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        let sum = 0;
        let count = 0;
        for (let dy = -1; dy <= 1; dy++) {
          const yy = y + dy;
          if (yy < 0 || yy >= height) continue;
          for (let dx = -1; dx <= 1; dx++) {
            const xx = x + dx;
            if (xx < 0 || xx >= width) continue;
            sum += src[yy * width + xx];
            count++;
          }
        }
        dst[y * width + x] = Math.round(sum / count);
      }
    }
    return dst;
  };

  return featherOnce(featherOnce(alpha));
}

export interface SubjectMaskBuffers {
  maskCanvas: HTMLCanvasElement;
  maskCtx: CanvasRenderingContext2D;
  workCanvas: HTMLCanvasElement;
  workCtx: CanvasRenderingContext2D;
  fullCanvas: HTMLCanvasElement;
  fullCtx: CanvasRenderingContext2D;
}

export function createSubjectMaskBuffers(
  destW = 1080,
  destH = 1920,
  maskW = 144,
  maskH = 256
): SubjectMaskBuffers {
  const maskCanvas = document.createElement("canvas");
  maskCanvas.width = maskW;
  maskCanvas.height = maskH;
  const maskCtx = maskCanvas.getContext("2d", { willReadFrequently: true })!;

  const workCanvas = document.createElement("canvas");
  workCanvas.width = maskW;
  workCanvas.height = maskH;
  const workCtx = workCanvas.getContext("2d", { willReadFrequently: true })!;

  const fullCanvas = document.createElement("canvas");
  fullCanvas.width = destW;
  fullCanvas.height = destH;
  const fullCtx = fullCanvas.getContext("2d")!;

  return { maskCanvas, maskCtx, workCanvas, workCtx, fullCanvas, fullCtx };
}

/**
 * Draws the alpha-cutout foreground subject from a cover-fitted image/video directly onto `targetCtx`.
 * Used both in the live Studio player overlay and in the 1080p HD video exporter.
 */
export function drawSubjectCutout(
  targetCtx: CanvasRenderingContext2D,
  source: HTMLImageElement | HTMLVideoElement,
  destW: number,
  destH: number,
  dx: number,
  dy: number,
  drawW: number,
  drawH: number,
  sensitivity: number,
  outline: CutoutOutlineStyle,
  buffers: SubjectMaskBuffers
): void {
  const { maskCanvas, maskCtx, workCanvas, workCtx, fullCanvas, fullCtx } = buffers;
  const mw = maskCanvas.width;
  const mh = maskCanvas.height;

  if (fullCanvas.width !== destW || fullCanvas.height !== destH) {
    fullCanvas.width = destW;
    fullCanvas.height = destH;
  }

  const scaleX = mw / destW;
  const scaleY = mh / destH;

  workCtx.clearRect(0, 0, mw, mh);
  workCtx.drawImage(source, dx * scaleX, dy * scaleY, drawW * scaleX, drawH * scaleY);

  const imgData = workCtx.getImageData(0, 0, mw, mh);
  const alphaMask = computeForegroundAlphaMask(imgData.data, mw, mh, sensitivity);

  const maskImg = maskCtx.createImageData(mw, mh);
  const out = maskImg.data;
  for (let i = 0; i < alphaMask.length; i++) {
    const a = alphaMask[i];
    const p = i * 4;
    out[p] = imgData.data[p];
    out[p + 1] = imgData.data[p + 1];
    out[p + 2] = imgData.data[p + 2];
    out[p + 3] = a;
  }
  maskCtx.putImageData(maskImg, 0, 0);

  if (outline !== "none") {
    const outlineColor = outline === "yellow" ? "#FACC15" : "#FFFFFF";
    const px = Math.max(3, Math.round(destW * 0.008));
    targetCtx.save();
    targetCtx.filter = `drop-shadow(${px}px 0 0 ${outlineColor}) drop-shadow(-${px}px 0 0 ${outlineColor}) drop-shadow(0 -${px}px 0 ${outlineColor})`;
    targetCtx.drawImage(maskCanvas, 0, 0, destW, destH);
    targetCtx.restore();
  }

  fullCtx.clearRect(0, 0, destW, destH);
  fullCtx.globalCompositeOperation = "source-over";
  fullCtx.drawImage(source, dx, dy, drawW, drawH);
  fullCtx.globalCompositeOperation = "destination-in";
  fullCtx.imageSmoothingEnabled = true;
  fullCtx.imageSmoothingQuality = "high";
  fullCtx.drawImage(maskCanvas, 0, 0, destW, destH);
  fullCtx.globalCompositeOperation = "source-over";

  targetCtx.drawImage(fullCanvas, 0, 0, destW, destH);
}
