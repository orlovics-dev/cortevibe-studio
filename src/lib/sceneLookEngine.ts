import type {
  LightingPresetId,
  LutPresetId,
  ScenarioPresetId,
  SceneLookSettings,
} from "./types";

export interface LightingPreset {
  id: LightingPresetId;
  name: string;
  shortDesc: string;
  swatchGradient: string;
  /** CSS gradient overlay representing light beams / flares / stage spots */
  cssOverlay: string;
  blendMode: "screen" | "soft-light" | "overlay" | "normal";
  /** Subtle ambient tint that wraps edges of subject into the lighting */
  rimGlowCss: string;
}

export interface LutPreset {
  id: LutPresetId;
  name: string;
  shortDesc: string;
  swatchColors: [string, string, string];
  /** CSS & Canvas 2D filter string applied to BOTH scenario & subject to unify the grade */
  cssFilter: string;
  /** Subtle color-grading wash composited over the merged scene */
  gradeOverlayCss: string;
  gradeBlendMode: "soft-light" | "overlay" | "color" | "multiply" | "normal";
  gradeOpacity: number;
  /** RGB tint for Canvas 2D compositing (used in 1080p video & PNG export) */
  canvasGradeColor: string;
  canvasGradeComposite: GlobalCompositeOperation;
}

export interface ScenarioPreset {
  id: ScenarioPresetId;
  name: string;
  shortDesc: string;
  swatchCss: string;
  /** Recommended LUT that harmonizes subject into this scenario */
  recommendedLutId?: LutPresetId;
  /** Recommended lighting that matches this scenario */
  recommendedLightingId?: LightingPresetId;
}

export const DEFAULT_SCENE_LOOK: SceneLookSettings = {
  lightingId: "nenhuma",
  lightingIntensity: 75,
  lutId: "natural",
  lutIntensity: 65,
  cutoutEnabled: false,
  scenarioId: "original",
  scenarioOverlayOpacity: 35,
  customScenarioUrl: null,
  scenarioBlurPx: 2,
  cutoutSensitivity: 55,
  cutoutOutline: "none",
};

export const LIGHTING_PRESETS: LightingPreset[] = [
  {
    id: "nenhuma",
    name: "Original",
    shortDesc: "Sem luz adicional",
    swatchGradient: "linear-gradient(135deg, #1E293B, #0F172A)",
    cssOverlay: "none",
    blendMode: "normal",
    rimGlowCss: "none",
  },
  {
    id: "arco-poetico",
    name: "Luz de Arco Poético",
    shortDesc: "Brilho lilás-dourado etéreo no topo",
    swatchGradient: "linear-gradient(135deg, #FDE68A 0%, #F5D0FE 50%, #312E81 100%)",
    cssOverlay:
      "radial-gradient(ellipse 95% 65% at 22% 8%, rgba(254, 240, 138, 0.56) 0%, rgba(245, 208, 254, 0.34) 42%, rgba(49, 46, 129, 0.0) 78%), radial-gradient(circle at 86% 84%, rgba(232, 121, 249, 0.28) 0%, rgba(0, 0, 0, 0) 58%)",
    blendMode: "screen",
    rimGlowCss: "inset 0 0 65px rgba(245, 208, 254, 0.25)",
  },
  {
    id: "cinema",
    name: "Luz de Cinema",
    shortDesc: "Anamórfica azul-petróleo e âmbar lateral",
    swatchGradient: "linear-gradient(135deg, #0EA5E9 0%, #0F172A 52%, #F59E0B 100%)",
    cssOverlay:
      "radial-gradient(ellipse 68% 85% at 6% 42%, rgba(14, 165, 233, 0.44) 0%, rgba(14, 165, 233, 0) 68%), radial-gradient(ellipse 62% 75% at 96% 52%, rgba(245, 158, 11, 0.48) 0%, rgba(245, 158, 11, 0) 68%), linear-gradient(180deg, rgba(2, 6, 23, 0.28) 0%, transparent 32%, transparent 72%, rgba(2, 6, 23, 0.45) 100%)",
    blendMode: "screen",
    rimGlowCss: "inset 0 0 70px rgba(14, 165, 233, 0.22)",
  },
  {
    id: "contraste-sol",
    name: "Luz de Contraste de Sol",
    shortDesc: "Raio solar quente e brilho dourado forte",
    swatchGradient: "linear-gradient(135deg, #FEF08A 0%, #F59E0B 48%, #0284C7 100%)",
    cssOverlay:
      "radial-gradient(circle at 86% 12%, rgba(254, 249, 195, 0.82) 0%, rgba(250, 204, 21, 0.48) 28%, rgba(245, 158, 11, 0.16) 56%, rgba(0, 0, 0, 0) 80%), linear-gradient(215deg, rgba(254, 240, 138, 0.35) 0%, rgba(254, 240, 138, 0) 48%)",
    blendMode: "screen",
    rimGlowCss: "inset -18px 18px 60px rgba(250, 204, 21, 0.28)",
  },
  {
    id: "palco",
    name: "Luz de Palco",
    shortDesc: "Canhão superior dourado e feixe de auditório",
    swatchGradient: "linear-gradient(180deg, #FDE047 0%, #B45309 45%, #090C12 100%)",
    cssOverlay:
      "conic-gradient(from 156deg at 50% -10%, rgba(253, 224, 71, 0) 0deg, rgba(254, 240, 138, 0.46) 24deg, rgba(250, 204, 21, 0.22) 48deg, rgba(253, 224, 71, 0) 72deg), radial-gradient(ellipse 75% 45% at 88% 82%, rgba(245, 158, 11, 0.42) 0%, rgba(0, 0, 0, 0) 68%)",
    blendMode: "screen",
    rimGlowCss: "inset 0 18px 70px rgba(250, 204, 21, 0.24)",
  },
  {
    id: "estudio-neon",
    name: "Luz de Estúdio Neon",
    shortDesc: "Recorte ciano e contorno magenta de estúdio",
    swatchGradient: "linear-gradient(135deg, #22D3EE 0%, #0F172A 50%, #EC4899 100%)",
    cssOverlay:
      "radial-gradient(ellipse 55% 80% at 4% 48%, rgba(34, 211, 238, 0.46) 0%, rgba(0, 0, 0, 0) 65%), radial-gradient(ellipse 55% 80% at 96% 45%, rgba(236, 72, 153, 0.44) 0%, rgba(0, 0, 0, 0) 65%)",
    blendMode: "screen",
    rimGlowCss: "inset 0 0 60px rgba(34, 211, 238, 0.2)",
  },
];

export const LUT_PRESETS: LutPreset[] = [
  {
    id: "natural",
    name: "Natural",
    shortDesc: "Cores originais sem sobreposição",
    swatchColors: ["#334155", "#64748B", "#CBD5E1"],
    cssFilter: "none",
    gradeOverlayCss: "none",
    gradeBlendMode: "normal",
    gradeOpacity: 0,
    canvasGradeColor: "rgba(0,0,0,0)",
    canvasGradeComposite: "source-over",
  },
  {
    id: "cinema-teal-orange",
    name: "Cinema Teal & Orange",
    shortDesc: "Sobreposição suave azul-petróleo e âmbar",
    swatchColors: ["#0E7490", "#1E293B", "#EA580C"],
    cssFilter: "none",
    gradeOverlayCss:
      "linear-gradient(135deg, rgba(14, 116, 144, 0.36) 0%, rgba(15, 23, 42, 0.08) 50%, rgba(234, 88, 12, 0.30) 100%)",
    gradeBlendMode: "soft-light",
    gradeOpacity: 0.65,
    canvasGradeColor: "rgba(14, 116, 144, 0.24)",
    canvasGradeComposite: "soft-light",
  },
  {
    id: "arco-poetico-pastel",
    name: "Arco Poético Pastel",
    shortDesc: "Sobreposição suave em lilás e creme quente",
    swatchColors: ["#6366F1", "#F5D0FE", "#FEF3C7"],
    cssFilter: "none",
    gradeOverlayCss:
      "linear-gradient(160deg, rgba(254, 243, 199, 0.34) 0%, rgba(245, 208, 254, 0.28) 55%, rgba(99, 102, 241, 0.22) 100%)",
    gradeBlendMode: "soft-light",
    gradeOpacity: 0.62,
    canvasGradeColor: "rgba(245, 208, 254, 0.24)",
    canvasGradeComposite: "soft-light",
  },
  {
    id: "sol-vibrante",
    name: "Sol Vibrante",
    shortDesc: "Sobreposição dourada quente e luminosa",
    swatchColors: ["#0284C7", "#FACC15", "#F97316"],
    cssFilter: "none",
    gradeOverlayCss:
      "linear-gradient(200deg, rgba(250, 204, 21, 0.30) 0%, rgba(249, 115, 22, 0.16) 48%, rgba(2, 132, 199, 0.16) 100%)",
    gradeBlendMode: "soft-light",
    gradeOpacity: 0.60,
    canvasGradeColor: "rgba(250, 204, 21, 0.22)",
    canvasGradeComposite: "soft-light",
  },
  {
    id: "palco-dourado",
    name: "Palco Dourado",
    shortDesc: "Sobreposição âmbar editorial para palestras",
    swatchColors: ["#1C1917", "#B45309", "#FACC15"],
    cssFilter: "none",
    gradeOverlayCss:
      "linear-gradient(125deg, rgba(28, 25, 23, 0.22) 0%, rgba(180, 83, 9, 0.26) 62%, rgba(250, 204, 21, 0.30) 100%)",
    gradeBlendMode: "soft-light",
    gradeOpacity: 0.66,
    canvasGradeColor: "rgba(217, 119, 6, 0.24)",
    canvasGradeComposite: "soft-light",
  },
  {
    id: "urbano-contraste",
    name: "Urbano Contraste",
    shortDesc: "Sobreposição fria fosca com contraste limpo",
    swatchColors: ["#0F172A", "#475569", "#EF4444"],
    cssFilter: "none",
    gradeOverlayCss:
      "linear-gradient(180deg, rgba(15, 23, 42, 0.34) 0%, rgba(71, 85, 105, 0.14) 55%, rgba(239, 68, 68, 0.14) 100%)",
    gradeBlendMode: "soft-light",
    gradeOpacity: 0.62,
    canvasGradeColor: "rgba(30, 41, 59, 0.26)",
    canvasGradeComposite: "soft-light",
  },
  {
    id: "editorial-pb",
    name: "P&B Editorial",
    shortDesc: "Monocromático limpo estilo revista",
    swatchColors: ["#09090B", "#71717A", "#FAFAFA"],
    cssFilter: "grayscale(1) contrast(1.08)",
    gradeOverlayCss: "none",
    gradeBlendMode: "normal",
    gradeOpacity: 0,
    canvasGradeColor: "rgba(0,0,0,0)",
    canvasGradeComposite: "source-over",
  },
];

export const SCENARIO_PRESETS: ScenarioPreset[] = [
  {
    id: "original",
    name: "Cenário Original",
    shortDesc: "Mantém o fundo real do vídeo ou foto",
    swatchCss: "linear-gradient(135deg, #1E293B, #0F172A)",
  },
  {
    id: "palco-dourado",
    name: "Palco Dourado",
    shortDesc: "Auditório com holofotes âmbar e bokeh quente",
    swatchCss:
      "radial-gradient(circle at 50% 18%, #FDE047 0%, #92400E 38%, #120F0D 82%)",
    recommendedLightingId: "palco",
    recommendedLutId: "palco-dourado",
  },
  {
    id: "estudio-podcast",
    name: "Estúdio Podcast",
    shortDesc: "Painel acústico escuro com LEDs azul e quente",
    swatchCss:
      "radial-gradient(circle at 18% 28%, #0284C7 0%, transparent 55%), radial-gradient(circle at 84% 72%, #D97706 0%, transparent 55%), linear-gradient(180deg, #090D16 0%, #111827 100%)",
    recommendedLightingId: "estudio-neon",
    recommendedLutId: "cinema-teal-orange",
  },
  {
    id: "cinema-noturno",
    name: "Cinema Noturno",
    shortDesc: "Horizonte azul-petróleo com luzes bokeh de cidade",
    swatchCss:
      "radial-gradient(circle at 78% 24%, #F59E0B 0%, transparent 32%), radial-gradient(circle at 22% 65%, #0EA5E9 0%, transparent 45%), linear-gradient(180deg, #020617 0%, #0F2942 55%, #090D16 100%)",
    recommendedLightingId: "cinema",
    recommendedLutId: "cinema-teal-orange",
  },
  {
    id: "por-do-sol",
    name: "Pôr do Sol Dourado",
    shortDesc: "Céu aberto vibrante com horizonte solar",
    swatchCss:
      "radial-gradient(circle at 80% 18%, #FEF08A 0%, #F59E0B 34%, transparent 64%), linear-gradient(180deg, #0369A1 0%, #38BDF8 40%, #F59E0B 82%, #7C2D12 100%)",
    recommendedLightingId: "contraste-sol",
    recommendedLutId: "sol-vibrante",
  },
  {
    id: "arco-poetico-ceu",
    name: "Céu Arco Poético",
    shortDesc: "Crepúsculo lilás, pêssego e luz etérea",
    swatchCss:
      "radial-gradient(circle at 24% 20%, #FEF08A 0%, transparent 45%), linear-gradient(160deg, #312E81 0%, #A855F7 46%, #FDBA74 96%)",
    recommendedLightingId: "arco-poetico",
    recommendedLutId: "arco-poetico-pastel",
  },
  {
    id: "estudio-clean",
    name: "Estúdio Minimal",
    shortDesc: "Fundo arquitetônico claro suave para tutoriais",
    swatchCss:
      "radial-gradient(circle at 50% 25%, #F8FAFC 0%, #CBD5E1 62%, #94A3B8 100%)",
    recommendedLightingId: "nenhuma",
    recommendedLutId: "natural",
  },
  {
    id: "transparente",
    name: "Alpha Transparente",
    shortDesc: "Remove o fundo totalmente (ideal para PNG)",
    swatchCss:
      "repeating-conic-gradient(#334155 0% 25%, #1E293B 0% 50%) 50% / 12px 12px",
  },
];

export function getLightingPresetById(id?: LightingPresetId): LightingPreset {
  return LIGHTING_PRESETS.find((l) => l.id === id) ?? LIGHTING_PRESETS[0];
}

export function getLutPresetById(id?: LutPresetId): LutPreset {
  return LUT_PRESETS.find((l) => l.id === id) ?? LUT_PRESETS[0];
}

export function getScenarioPresetById(id?: ScenarioPresetId): ScenarioPreset {
  return SCENARIO_PRESETS.find((s) => s.id === id) ?? SCENARIO_PRESETS[0];
}

export function isScenarioReplaced(look?: SceneLookSettings): boolean {
  if (!look || !look.cutoutEnabled) return false;
  if (look.scenarioId === "original") return false;
  if (look.scenarioId === "custom" && !look.customScenarioUrl) return false;
  return true;
}

/**
 * Returns true when a scenario/ambiance preset is applied as a clean non-destructive overlay
 * over the intact video/photo (zero chroma cutout artifacts!).
 */
export function isScenarioOverlayActive(look?: SceneLookSettings): boolean {
  if (!look || look.cutoutEnabled) return false;
  if (look.scenarioId === "original" || look.scenarioId === "transparente") return false;
  if (look.scenarioId === "custom" && !look.customScenarioUrl) return false;
  return true;
}

/**
 * Computes a safe CSS / Canvas2D filter string (grayscale-only for P&B; all color LUTs use clean
 * non-destructive color overlays to guarantee zero chromatic glitches on skin tones).
 */
export function buildLutFilterString(lutId?: LutPresetId): string {
  const lut = getLutPresetById(lutId);
  return lut.cssFilter;
}

/**
 * Draws a rich procedural studio/cinema/sunset scenario onto a Canvas 2D context
 * (used for both 1080p HD Video Export and Social Card PNG Export — zero CORS issues!).
 */
export function paintScenarioBackdropCanvas(
  ctx: CanvasRenderingContext2D,
  scenarioId: ScenarioPresetId,
  width: number,
  height: number,
  customImg?: HTMLImageElement | null,
  blurPx = 0
): void {
  ctx.save();
  if (blurPx > 0 && scenarioId !== "transparente") {
    ctx.filter = `blur(${blurPx}px)`;
  }

  if (scenarioId === "transparente") {
    ctx.clearRect(0, 0, width, height);
    ctx.restore();
    return;
  }

  if (scenarioId === "custom" && customImg && customImg.naturalWidth > 0) {
    const imgRatio = customImg.naturalWidth / customImg.naturalHeight;
    const canvasRatio = width / height;
    const pad = blurPx * 2;
    let drawW = width + pad * 2;
    let drawH = height + pad * 2;
    if (imgRatio > canvasRatio) {
      drawW = drawH * imgRatio;
    } else {
      drawH = drawW / imgRatio;
    }
    const dx = (width - drawW) / 2;
    const dy = (height - drawH) / 2;
    ctx.drawImage(customImg, dx, dy, drawW, drawH);
    ctx.restore();
    return;
  }

  // Helper to paint atmospheric bokeh orbs
  const drawBokeh = (
    orbs: Array<{ x: number; y: number; r: number; color: string }>
  ) => {
    for (const o of orbs) {
      const g = ctx.createRadialGradient(
        width * o.x,
        height * o.y,
        0,
        width * o.x,
        height * o.y,
        width * o.r
      );
      g.addColorStop(0, o.color);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
    }
  };

  switch (scenarioId) {
    case "palco-dourado": {
      const bg = ctx.createLinearGradient(0, 0, 0, height);
      bg.addColorStop(0, "#1C140B");
      bg.addColorStop(0.45, "#2E1C0A");
      bg.addColorStop(1, "#0B0907");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      // Overhead auditorium spotlight cone
      ctx.save();
      const beam = ctx.createLinearGradient(width * 0.5, 0, width * 0.5, height * 0.85);
      beam.addColorStop(0, "rgba(254, 240, 138, 0.58)");
      beam.addColorStop(0.5, "rgba(245, 158, 11, 0.18)");
      beam.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(width * 0.34, 0);
      ctx.lineTo(width * 0.66, 0);
      ctx.lineTo(width * 0.96, height * 0.88);
      ctx.lineTo(width * 0.04, height * 0.88);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      drawBokeh([
        { x: 0.16, y: 0.28, r: 0.24, color: "rgba(250, 204, 21, 0.22)" },
        { x: 0.84, y: 0.32, r: 0.28, color: "rgba(245, 158, 11, 0.26)" },
        { x: 0.78, y: 0.78, r: 0.36, color: "rgba(217, 119, 6, 0.28)" },
      ]);
      break;
    }

    case "estudio-podcast": {
      const bg = ctx.createLinearGradient(0, 0, 0, height);
      bg.addColorStop(0, "#070B14");
      bg.addColorStop(0.5, "#0F172A");
      bg.addColorStop(1, "#070A10");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      // Subtle vertical acoustic studio slats
      ctx.fillStyle = "rgba(255, 255, 255, 0.035)";
      const slatCount = 18;
      const slatStep = width / slatCount;
      for (let i = 0; i < slatCount; i++) {
        ctx.fillRect(i * slatStep + slatStep * 0.2, 0, slatStep * 0.45, height);
      }

      // Studio practical LED light strips & glows
      drawBokeh([
        { x: 0.14, y: 0.32, r: 0.42, color: "rgba(14, 165, 233, 0.34)" },
        { x: 0.86, y: 0.62, r: 0.42, color: "rgba(245, 158, 11, 0.30)" },
        { x: 0.5, y: 0.15, r: 0.35, color: "rgba(56, 189, 248, 0.14)" },
      ]);
      break;
    }

    case "cinema-noturno": {
      const bg = ctx.createLinearGradient(0, 0, width, height);
      bg.addColorStop(0, "#030712");
      bg.addColorStop(0.5, "#0B2239");
      bg.addColorStop(1, "#090D16");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      drawBokeh([
        { x: 0.22, y: 0.36, r: 0.38, color: "rgba(14, 165, 233, 0.32)" },
        { x: 0.8, y: 0.25, r: 0.22, color: "rgba(245, 158, 11, 0.42)" },
        { x: 0.72, y: 0.64, r: 0.16, color: "rgba(251, 146, 60, 0.28)" },
        { x: 0.35, y: 0.74, r: 0.25, color: "rgba(56, 189, 248, 0.22)" },
      ]);
      break;
    }

    case "por-do-sol": {
      const bg = ctx.createLinearGradient(0, 0, 0, height);
      bg.addColorStop(0, "#0369A1");
      bg.addColorStop(0.36, "#38BDF8");
      bg.addColorStop(0.68, "#F59E0B");
      bg.addColorStop(1, "#451A03");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      drawBokeh([
        { x: 0.78, y: 0.22, r: 0.46, color: "rgba(254, 249, 195, 0.78)" },
        { x: 0.24, y: 0.56, r: 0.38, color: "rgba(251, 191, 36, 0.34)" },
      ]);
      break;
    }

    case "arco-poetico-ceu": {
      const bg = ctx.createLinearGradient(0, 0, width * 0.4, height);
      bg.addColorStop(0, "#1E1B4B");
      bg.addColorStop(0.45, "#7E22CE");
      bg.addColorStop(0.82, "#F472B6");
      bg.addColorStop(1, "#FDBA74");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      drawBokeh([
        { x: 0.22, y: 0.16, r: 0.44, color: "rgba(254, 240, 138, 0.52)" },
        { x: 0.78, y: 0.46, r: 0.38, color: "rgba(245, 208, 254, 0.36)" },
      ]);
      break;
    }

    case "estudio-clean": {
      const bg = ctx.createRadialGradient(
        width * 0.5,
        height * 0.3,
        width * 0.05,
        width * 0.5,
        height * 0.5,
        height * 0.85
      );
      bg.addColorStop(0, "#F8FAFC");
      bg.addColorStop(0.55, "#CBD5E1");
      bg.addColorStop(1, "#64748B");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);
      break;
    }

    default: {
      ctx.fillStyle = "#080B11";
      ctx.fillRect(0, 0, width, height);
    }
  }

  ctx.restore();
}

/**
 * Paints the selected Lighting Preset and LUT unifying color grade onto a Canvas 2D frame
 * so exported 1080p HD videos and Social Card PNGs match the live preview faithfully!
 */
export function paintLightingAndLutCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  look?: SceneLookSettings
): void {
  if (!look) return;

  // 1. Clean non-destructive LUT color-grade overlay (no chromatic distortion)
  const lut = getLutPresetById(look.lutId);
  const lutScale = Math.max(0.15, Math.min(1, (look.lutIntensity ?? 65) / 100));
  if (lut.id !== "natural" && lut.gradeOpacity > 0) {
    ctx.save();
    ctx.globalCompositeOperation = lut.canvasGradeComposite;
    ctx.globalAlpha = lut.gradeOpacity * lutScale;
    ctx.fillStyle = lut.canvasGradeColor;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  // 2. Lighting Preset beams, sun flares, cinema rim lights, or stage spotlight
  const intensity = Math.max(0.15, Math.min(1, (look.lightingIntensity ?? 75) / 100));
  if (look.lightingId === "nenhuma") return;

  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.globalAlpha = intensity;

  switch (look.lightingId) {
    case "arco-poetico": {
      const g1 = ctx.createRadialGradient(
        width * 0.2,
        height * 0.1,
        0,
        width * 0.2,
        height * 0.1,
        width * 0.9
      );
      g1.addColorStop(0, "rgba(254, 240, 138, 0.58)");
      g1.addColorStop(0.45, "rgba(245, 208, 254, 0.34)");
      g1.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, width, height);

      const g2 = ctx.createRadialGradient(
        width * 0.85,
        height * 0.82,
        0,
        width * 0.85,
        height * 0.82,
        width * 0.65
      );
      g2.addColorStop(0, "rgba(232, 121, 249, 0.3)");
      g2.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, width, height);
      break;
    }

    case "cinema": {
      const leftCyan = ctx.createRadialGradient(
        width * 0.04,
        height * 0.42,
        0,
        width * 0.04,
        height * 0.42,
        width * 0.72
      );
      leftCyan.addColorStop(0, "rgba(14, 165, 233, 0.48)");
      leftCyan.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = leftCyan;
      ctx.fillRect(0, 0, width, height);

      const rightAmber = ctx.createRadialGradient(
        width * 0.96,
        height * 0.52,
        0,
        width * 0.96,
        height * 0.52,
        width * 0.68
      );
      rightAmber.addColorStop(0, "rgba(245, 158, 11, 0.50)");
      rightAmber.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = rightAmber;
      ctx.fillRect(0, 0, width, height);
      break;
    }

    case "contraste-sol": {
      const sun = ctx.createRadialGradient(
        width * 0.86,
        height * 0.12,
        0,
        width * 0.86,
        height * 0.12,
        width * 0.92
      );
      sun.addColorStop(0, "rgba(254, 249, 195, 0.84)");
      sun.addColorStop(0.3, "rgba(250, 204, 21, 0.46)");
      sun.addColorStop(0.6, "rgba(245, 158, 11, 0.16)");
      sun.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = sun;
      ctx.fillRect(0, 0, width, height);
      break;
    }

    case "palco": {
      const spot = ctx.createLinearGradient(width * 0.5, 0, width * 0.5, height * 0.8);
      spot.addColorStop(0, "rgba(254, 240, 138, 0.56)");
      spot.addColorStop(0.55, "rgba(250, 204, 21, 0.2)");
      spot.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = spot;
      ctx.beginPath();
      ctx.moveTo(width * 0.36, 0);
      ctx.lineTo(width * 0.64, 0);
      ctx.lineTo(width * 0.95, height * 0.85);
      ctx.lineTo(width * 0.05, height * 0.85);
      ctx.closePath();
      ctx.fill();

      const goldSpill = ctx.createRadialGradient(
        width * 0.9,
        height * 0.84,
        0,
        width * 0.9,
        height * 0.84,
        width * 0.7
      );
      goldSpill.addColorStop(0, "rgba(245, 158, 11, 0.45)");
      goldSpill.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = goldSpill;
      ctx.fillRect(0, 0, width, height);
      break;
    }

    case "estudio-neon": {
      const cyan = ctx.createRadialGradient(
        width * 0.02,
        height * 0.46,
        0,
        width * 0.02,
        height * 0.46,
        width * 0.65
      );
      cyan.addColorStop(0, "rgba(34, 211, 238, 0.48)");
      cyan.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = cyan;
      ctx.fillRect(0, 0, width, height);

      const magenta = ctx.createRadialGradient(
        width * 0.98,
        height * 0.44,
        0,
        width * 0.98,
        height * 0.44,
        width * 0.65
      );
      magenta.addColorStop(0, "rgba(236, 72, 153, 0.44)");
      magenta.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = magenta;
      ctx.fillRect(0, 0, width, height);
      break;
    }
  }

  ctx.restore();
}
