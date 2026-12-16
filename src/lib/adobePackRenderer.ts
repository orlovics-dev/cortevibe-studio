/**
 * 1080p Full HD Motion Graphics Canvas Renderer for After Effects / Premiere Template Packs.
 * Drives both live animated preview and real 1080p `.webm` video export with user-edited
 * texts, colors, and swapped images.
 */
import type { AdobePackTemplate } from "./adobePackEngine";

export function getPackDimensions(aspect: AdobePackTemplate["aspectRatio"]): {
  width: number;
  height: number;
} {
  if (aspect === "16:9") return { width: 1920, height: 1080 };
  if (aspect === "1:1") return { width: 1080, height: 1080 };
  return { width: 1080, height: 1920 };
}

function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 4
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
      if (lines.length >= maxLines - 1) break;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, maxLines);
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  zoom = 1
) {
  if (!img.complete || img.naturalWidth === 0) return;
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const boxRatio = w / h;
  let drawW = w;
  let drawH = h;
  if (imgRatio > boxRatio) {
    drawH = h * zoom;
    drawW = drawH * imgRatio;
  } else {
    drawW = w * zoom;
    drawH = drawW / imgRatio;
  }
  const dx = x + (w - drawW) / 2;
  const dy = y + (h - drawH) / 2;
  ctx.drawImage(img, dx, dy, drawW, drawH);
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
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export function paintAdobePackFrame(
  ctx: CanvasRenderingContext2D,
  template: AdobePackTemplate,
  imagesByFieldId: Record<string, HTMLImageElement>,
  width: number,
  height: number,
  timeSec: number
) {
  const dur = Math.max(2, template.durationSec);
  const progress = Math.max(0, Math.min(1, timeSec / dur));
  const intro1 = easeOutCubic(timeSec / 0.7);
  const intro2 = easeOutCubic((timeSec - 0.25) / 0.75);
  const intro3 = easeOutCubic((timeSec - 0.55) / 0.75);
  const intro4 = easeOutCubic((timeSec - 0.9) / 0.75);
  const scale = width / 1080;

  const textFields = template.fields.filter((f) => f.kind === "text" || f.kind === "textarea");
  const imageFields = template.fields.filter((f) => f.kind === "image");
  const colorField = template.fields.find((f) => f.kind === "color");

  const accent = colorField?.value || template.accentColor || "#FACC15";
  const primaryImg = imageFields[0] ? imagesByFieldId[imageFields[0].id] : undefined;
  const secondaryImg = imageFields[1] ? imagesByFieldId[imageFields[1].id] : undefined;

  // Map ordered text fields smartly without duplicating the same field across tag & headline
  const usedIds = new Set<string>();
  const claimByKey = (regex: RegExp) => {
    const match = textFields.find(
      (f) => !usedIds.has(f.id) && (regex.test(f.id) || regex.test(f.label) || regex.test(f.sourceKey))
    );
    if (match) usedIds.add(match.id);
    return match;
  };
  const claimNext = () => {
    const next = textFields.find((f) => !usedIds.has(f.id));
    if (next) usedIds.add(next.id);
    return next;
  };

  const headlineField =
    claimByKey(/headline|titulo|nome|chamada|frase|title/i) ?? claimNext();
  const subtitleField =
    claimByKey(/subtitle|subtitulo|cargo|local|assinatura|oferta|desc/i) ?? claimNext();
  const tagField =
    claimByKey(/tag|selo|data|serie|label|kicker/i) ?? claimNext();
  const ctaField =
    claimByKey(/cta|rodape|botao|aviso|link/i) ?? claimNext();

  const headlineText = headlineField?.value ?? template.name;
  const subtitleText = subtitleField?.value ?? "";
  const tagText = tagField?.value ?? "";
  const ctaText = ctaField?.value ?? "";

  // 1. Background Base + Swapped Image with smooth AE Ken Burns camera motion
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#090D16";
  ctx.fillRect(0, 0, width, height);

  if (primaryImg) {
    ctx.save();
    drawCoverImage(ctx, primaryImg, 0, 0, width, height, 1.02 + progress * 0.08);
    ctx.restore();
  }

  // 2. Layout-specific motion graphics composition
  if (template.layoutStyle === "palestrante-lower") {
    // Subtle cinema gradient bottom
    const grad = ctx.createLinearGradient(0, height * 0.45, 0, height);
    grad.addColorStop(0, "rgba(8, 12, 22, 0.05)");
    grad.addColorStop(0.6, "rgba(8, 12, 22, 0.55)");
    grad.addColorStop(1, "rgba(8, 12, 22, 0.92)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Top-left live tag badge
    if (tagText) {
      ctx.save();
      ctx.globalAlpha = intro1;
      const badgeX = 64 * scale;
      const badgeY = 56 * scale + (1 - intro1) * -20 * scale;
      ctx.font = `700 ${Math.round(24 * scale)}px Outfit, sans-serif`;
      const tw = ctx.measureText(tagText.toUpperCase()).width;
      drawRoundedRect(ctx, badgeX, badgeY, tw + 44 * scale, 48 * scale, 10 * scale);
      ctx.fillStyle = "rgba(11, 15, 23, 0.82)";
      ctx.fill();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2.5 * scale;
      ctx.stroke();
      ctx.fillStyle = accent;
      ctx.fillText(tagText.toUpperCase(), badgeX + 22 * scale, badgeY + 32 * scale);
      ctx.restore();
    }

    // Animated Lower Third bar
    const boxW = width * 0.72;
    const boxH = 190 * scale;
    const boxX = 64 * scale + (1 - intro2) * -80 * scale;
    const boxY = height - boxH - 64 * scale;

    ctx.save();
    ctx.globalAlpha = intro2;
    drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 18 * scale);
    ctx.fillStyle = "rgba(11, 15, 23, 0.88)";
    ctx.fill();

    // Vertical accent motion strip
    drawRoundedRect(ctx, boxX, boxY, 14 * scale, boxH * intro1, 7 * scale);
    ctx.fillStyle = accent;
    ctx.fill();

    // Optional secondary image / avatar / logo slot
    let textStartX = boxX + 42 * scale;
    if (secondaryImg && secondaryImg.complete && secondaryImg.naturalWidth > 0) {
      const thumbSize = 124 * scale;
      const thumbX = boxX + 34 * scale;
      const thumbY = boxY + (boxH - thumbSize) / 2;
      ctx.save();
      drawRoundedRect(ctx, thumbX, thumbY, thumbSize, thumbSize, 14 * scale);
      ctx.clip();
      drawCoverImage(ctx, secondaryImg, thumbX, thumbY, thumbSize, thumbSize, 1.02);
      ctx.restore();
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3 * scale;
      drawRoundedRect(ctx, thumbX, thumbY, thumbSize, thumbSize, 14 * scale);
      ctx.stroke();
      textStartX = thumbX + thumbSize + 28 * scale;
    }

    const availW = boxX + boxW - textStartX - 30 * scale;
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `800 ${Math.round(52 * scale)}px Outfit, sans-serif`;
    const headLines = wrapTextLines(ctx, headlineText.toUpperCase(), availW, 2);
    headLines.forEach((line, i) => {
      ctx.fillText(line, textStartX, boxY + (74 + i * 54) * scale);
    });

    if (subtitleText) {
      ctx.globalAlpha = intro3;
      ctx.fillStyle = accent;
      ctx.font = `600 ${Math.round(28 * scale)}px "DM Sans", sans-serif`;
      const subLines = wrapTextLines(ctx, subtitleText, availW, 2);
      subLines.forEach((line, i) => {
        ctx.fillText(line, textStartX, boxY + (134 + i * 34) * scale);
      });
    }
    ctx.restore();
    return;
  }

  if (template.layoutStyle === "abertura-evento") {
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, "rgba(8, 11, 18, 0.72)");
    grad.addColorStop(0.5, "rgba(8, 11, 18, 0.42)");
    grad.addColorStop(1, "rgba(8, 11, 18, 0.90)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    ctx.textAlign = "center";
    const cx = width / 2;

    if (tagText) {
      ctx.save();
      ctx.globalAlpha = intro1;
      ctx.font = `800 ${Math.round(42 * scale)}px Outfit, sans-serif`;
      const tw = ctx.measureText(tagText.toUpperCase()).width + 64 * scale;
      drawRoundedRect(ctx, cx - tw / 2, height * 0.14, tw, 76 * scale, 12 * scale);
      ctx.fillStyle = accent;
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.fillText(tagText.toUpperCase(), cx, height * 0.14 + 52 * scale);
      ctx.restore();
    }

    ctx.save();
    ctx.globalAlpha = intro2;
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `400 ${Math.round(176 * scale)}px "Bebas Neue", Impact, sans-serif`;
    const bigLines = wrapTextLines(ctx, headlineText.toUpperCase(), width * 0.86, 3);
    const baseY = height * 0.46 - ((bigLines.length - 1) * 165 * scale) / 2 + (1 - intro2) * 40 * scale;
    bigLines.forEach((line, i) => {
      ctx.shadowColor = "rgba(0,0,0,0.85)";
      ctx.shadowBlur = 24 * scale;
      ctx.fillText(line, cx, baseY + i * 168 * scale);
    });
    ctx.restore();

    if (subtitleText) {
      ctx.save();
      ctx.globalAlpha = intro3;
      ctx.fillStyle = "#E2E8F0";
      ctx.font = `600 ${Math.round(40 * scale)}px "DM Sans", sans-serif`;
      const subLines = wrapTextLines(ctx, subtitleText, width * 0.82, 2);
      subLines.forEach((line, i) => {
        ctx.fillText(line, cx, height * 0.77 + i * 50 * scale);
      });
      ctx.restore();
    }

    if (ctaText) {
      ctx.save();
      ctx.globalAlpha = intro4;
      ctx.fillStyle = accent;
      ctx.font = `800 ${Math.round(34 * scale)}px Outfit, sans-serif`;
      ctx.fillText(ctaText.toUpperCase(), cx, height * 0.89);
      ctx.restore();
    }

    ctx.textAlign = "left";
    return;
  }

  if (template.layoutStyle === "destaque-editorial") {
    const grad = ctx.createLinearGradient(0, 0, width, 0);
    grad.addColorStop(0, "rgba(10, 14, 22, 0.10)");
    grad.addColorStop(0.45, "rgba(10, 14, 22, 0.78)");
    grad.addColorStop(1, "rgba(10, 14, 22, 0.96)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    const colX = width * 0.44;
    const colW = width * 0.50;

    if (tagText) {
      ctx.save();
      ctx.globalAlpha = intro1;
      ctx.fillStyle = accent;
      ctx.font = `700 ${Math.round(28 * scale)}px Outfit, sans-serif`;
      ctx.fillText(tagText.toUpperCase(), colX, height * 0.24);
      ctx.restore();
    }

    ctx.save();
    ctx.globalAlpha = intro2;
    ctx.fillStyle = accent;
    ctx.font = `800 ${Math.round(110 * scale)}px Outfit, sans-serif`;
    ctx.fillText("“", colX, height * 0.34);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = `700 ${Math.round(48 * scale)}px Outfit, sans-serif`;
    const quoteLines = wrapTextLines(ctx, headlineText, colW, 5);
    const startY = height * 0.40 + (1 - intro2) * 28 * scale;
    quoteLines.forEach((line, i) => {
      ctx.fillText(line, colX, startY + i * 62 * scale);
    });
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = intro3;
    ctx.fillStyle = accent;
    ctx.fillRect(colX, height * 0.78, 120 * scale * intro3, 6 * scale);
    if (subtitleText) {
      ctx.fillStyle = "#E2E8F0";
      ctx.font = `700 ${Math.round(28 * scale)}px Outfit, sans-serif`;
      ctx.fillText(subtitleText.toUpperCase(), colX, height * 0.84);
    }
    ctx.restore();
    return;
  }

  // Default: "reels-produto" (9:16 energetic AE promo/template card)
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, "rgba(9, 13, 22, 0.55)");
  grad.addColorStop(0.45, "rgba(9, 13, 22, 0.25)");
  grad.addColorStop(1, "rgba(9, 13, 22, 0.94)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  const padX = 76 * scale;
  const maxW = width - padX * 2;

  // Animated top accent line + tag pill
  ctx.save();
  ctx.globalAlpha = intro1;
  ctx.fillStyle = accent;
  ctx.fillRect(padX, 110 * scale, 160 * scale * intro1, 8 * scale);
  if (tagText) {
    ctx.font = `800 ${Math.round(34 * scale)}px Outfit, sans-serif`;
    ctx.fillStyle = accent;
    ctx.fillText(tagText.toUpperCase(), padX, 174 * scale);
  }
  ctx.restore();

  // Optional secondary media thumbnail card top-right
  if (secondaryImg && secondaryImg.complete && secondaryImg.naturalWidth > 0) {
    const thumbW = 240 * scale;
    const thumbH = 240 * scale;
    const tx = width - padX - thumbW;
    const ty = 110 * scale;
    ctx.save();
    ctx.globalAlpha = intro2;
    drawRoundedRect(ctx, tx, ty, thumbW, thumbH, 24 * scale);
    ctx.clip();
    drawCoverImage(ctx, secondaryImg, tx, ty, thumbW, thumbH, 1.03);
    ctx.restore();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4 * scale;
    drawRoundedRect(ctx, tx, ty, thumbW, thumbH, 24 * scale);
    ctx.stroke();
  }

  // Main Headline block (lower-middle dynamic reveal)
  ctx.save();
  ctx.globalAlpha = intro2;
  ctx.fillStyle = "#FFFFFF";
  ctx.shadowColor = "rgba(0,0,0,0.85)";
  ctx.shadowBlur = 20 * scale;
  ctx.font = `900 ${Math.round(88 * scale)}px Outfit, sans-serif`;
  const headLines = wrapTextLines(ctx, headlineText.toUpperCase(), maxW, 4);
  const headY = height * 0.56 + (1 - intro2) * 48 * scale;
  headLines.forEach((line, i) => {
    ctx.fillStyle = i === headLines.length - 1 ? accent : "#FFFFFF";
    ctx.fillText(line, padX, headY + i * 96 * scale);
  });
  ctx.restore();

  // Subtitle
  if (subtitleText) {
    ctx.save();
    ctx.globalAlpha = intro3;
    ctx.fillStyle = "#E2E8F0";
    ctx.font = `500 ${Math.round(42 * scale)}px "DM Sans", sans-serif`;
    const subLines = wrapTextLines(ctx, subtitleText, maxW, 3);
    const subY = headY + headLines.length * 96 * scale + 28 * scale;
    subLines.forEach((line, i) => {
      ctx.fillText(line, padX, subY + i * 54 * scale);
    });
    ctx.restore();
  }

  // Animated CTA strip at bottom
  if (ctaText) {
    ctx.save();
    ctx.globalAlpha = intro4;
    ctx.font = `800 ${Math.round(38 * scale)}px Outfit, sans-serif`;
    const ctaW = Math.min(maxW, ctx.measureText(ctaText.toUpperCase()).width + 80 * scale);
    const ctaH = 92 * scale;
    const ctaY = height - 180 * scale + (1 - intro4) * 32 * scale;
    drawRoundedRect(ctx, padX, ctaY, ctaW, ctaH, 16 * scale);
    ctx.fillStyle = accent;
    ctx.fill();
    ctx.fillStyle = "#090D16";
    ctx.fillText(ctaText.toUpperCase(), padX + 40 * scale, ctaY + 60 * scale);
    ctx.restore();
  }
}

export async function renderAdobePackVideo1080p(
  template: AdobePackTemplate,
  imagesByFieldId: Record<string, HTMLImageElement>,
  onProgress?: (pct: number) => void
): Promise<{ blob: Blob; url: string; fileName: string; width: number; height: number }> {
  const { width, height } = getPackDimensions(template.aspectRatio);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D indisponível para renderização.");

  const mimeCandidates = [
    "video/webm;codecs=vp9",
    "video/webm;codecs=vp8",
    "video/webm",
  ];
  const mimeType =
    typeof MediaRecorder !== "undefined"
      ? mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || "video/webm"
      : "video/webm";

  const stream = canvas.captureStream(30);
  const recorder = new MediaRecorder(stream, {
    mimeType,
    videoBitsPerSecond: 6_500_000,
  });

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  const durationMs = Math.max(3000, Math.min(15000, template.durationSec * 1000));

  return new Promise((resolve, reject) => {
    recorder.onerror = () => reject(new Error("Falha ao gravar o vídeo 1080p do modelo."));
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: mimeType });
      const url = URL.createObjectURL(blob);
      const safeName = template.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      resolve({
        blob,
        url,
        fileName: `${safeName || "modelo-ae"}-${width}x${height}.webm`,
        width,
        height,
      });
    };

    recorder.start(150);
    const startTs = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTs;
      const pct = Math.min(100, Math.round((elapsed / durationMs) * 100));
      onProgress?.(pct);
      paintAdobePackFrame(ctx, template, imagesByFieldId, width, height, elapsed / 1000);
      if (elapsed < durationMs) {
        requestAnimationFrame(step);
      } else {
        onProgress?.(100);
        recorder.stop();
      }
    };

    requestAnimationFrame(step);
  });
}
