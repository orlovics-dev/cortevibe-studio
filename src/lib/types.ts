export type UserPlan = "free" | "pro" | "agency";

export type AppSection = "modelos" | "agente" | "estudio" | "card" | "graficos" | "pacotes";

export type ModelCategory =
  | "Todos"
  | "Grátis (6)"
  | "Templates de Texto (13)"
  | "Pro (+50)"
  | "Ritmo"
  | "Autoridade"
  | "Didático"
  | "Narrativa";

export type LetteringStyleId =
  | "palestra-ouro"
  | "sequence-editorial"
  | "impacto-amarelo"
  | "estrategista"
  | "storytelling-classico"
  | "minimalista-limpo"
  | "faixa-recorte"
  | "cartaz-gigante"
  | "contraste-sol"
  | "eco-contorno"
  | "mix-editorial"
  | "fita-urbana"
  | "contorno-urbano"
  | "serifa-script"
  | "cinema-retorno"
  | "arco-poetico"
  | "tarja-cinema"
  | "manuscrito-suave"
  | "poster-vazado"
  | "mogrt-marca-texto"
  | "mogrt-circulo-caneta"
  | "mogrt-moderno-wide"
  | "mogrt-typo-pop"
  | "mogrt-minimal-verde"
  | "mogrt-rgb-glitch"
  | "mogrt-caixa-minimal"
  | "mogrt-neon-laser";

export type CardAspectRatio = "4:5" | "9:16" | "1:1";

export type ChartType =
  | "bar"
  | "segmented-blocks"
  | "arrow-bars"
  | "horizontal"
  | "stacked-horizontal"
  | "donut"
  | "pie-exploded"
  | "nightingale"
  | "concentric-rings"
  | "area"
  | "line-nodes"
  | "lollipop-curve"
  | "combo-bar-line"
  | "triangle-peaks"
  | "radial"
  | "funnel"
  | "pyramid"
  | "isometric-3d"
  | "cylinders-3d"
  | "radar-blob";

export interface PreviewCaptionCue {
  startSec: number;
  endSec: number;
  kicker: string;
  phrase: string;
  highlightWords: string;
  zoomScale: number;
}

export interface EditingModel {
  id: string;
  name: string;
  shortTag: string;
  tier: UserPlan;
  category: Exclude<ModelCategory, "Todos" | "Grátis (6)" | "Templates de Texto (13)" | "Pro (+50)">;
  description: string;
  paceLabel: string;
  recommendedDuration: string;
  defaultLetteringId: LetteringStyleId;
  previewImage: string;
  accentHex: string;
  rules: string[];
  previewDurationSec: number;
  previewCues: PreviewCaptionCue[];
  demoTranscript: string;
  demoAuthor: string;
  demoVideoTitle: string;
  demoCardQuote: string;
  demoCardHighlight: string;
  demoDataViz: DataVizSpec;
}

export interface LetteringStyle {
  id: LetteringStyleId;
  name: string;
  subtitle: string;
  sampleKicker: string;
  sampleText: string;
  sampleHighlight: string;
  textColor: string;
  highlightColor: string;
  highlightBg?: string;
  kickerBg?: string;
  kickerColor: string;
  fontStyle:
    | "editorial-gold"
    | "italic-serif"
    | "bold-condensed"
    | "block-impact"
    | "classic-serif"
    | "clean-studio"
    | "faixa-recorte"
    | "cartaz-gigante"
    | "contraste-sol"
    | "eco-contorno"
    | "mix-editorial"
    | "fita-urbana"
    | "contorno-urbano"
    | "serifa-script"
    | "cinema-retorno"
    | "arco-poetico"
    | "tarja-cinema"
    | "manuscrito-suave"
    | "poster-vazado"
    | "mogrt-marca-texto"
    | "mogrt-circulo-caneta"
    | "mogrt-moderno-wide"
    | "mogrt-typo-pop"
    | "mogrt-minimal-verde"
    | "mogrt-rgb-glitch"
    | "mogrt-caixa-minimal"
    | "mogrt-neon-laser";
  group?: "classico" | "template" | "mogrt";
  align: "left" | "center";
  scrimPosition: "right" | "bottom" | "top-bottom";
}

export interface TimelineCut {
  id: string;
  startSec: number;
  endSec: number;
  label: string;
  action: string;
  pacing: string;
}

export interface HighlightPhrase {
  id: string;
  timestampSec: number;
  endSec?: number;
  phrase: string;
  highlightWords: string;
  kicker: string;
  emotion?: string;
  reason: string;
}

export type LightingPresetId =
  | "nenhuma"
  | "arco-poetico"
  | "cinema"
  | "contraste-sol"
  | "palco"
  | "estudio-neon";

export type LutPresetId =
  | "natural"
  | "cinema-teal-orange"
  | "arco-poetico-pastel"
  | "sol-vibrante"
  | "palco-dourado"
  | "urbano-contraste"
  | "editorial-pb";

export type ScenarioPresetId =
  | "original"
  | "palco-dourado"
  | "estudio-podcast"
  | "cinema-noturno"
  | "por-do-sol"
  | "arco-poetico-ceu"
  | "estudio-clean"
  | "transparente"
  | "custom";

export interface SceneLookSettings {
  lightingId: LightingPresetId;
  lightingIntensity: number; // 20 to 100
  lutId: LutPresetId;
  lutIntensity?: number; // 15 to 100
  cutoutEnabled: boolean;
  scenarioId: ScenarioPresetId;
  scenarioOverlayOpacity?: number; // 15 to 75
  customScenarioUrl: string | null;
  scenarioBlurPx: number; // 0 to 16
  cutoutSensitivity: number; // 15 to 90
  cutoutOutline: CutoutOutlineStyle;
}

export interface SocialCardState {
  frameUrl: string;
  frameTimestampSec: number;
  kicker: string;
  quote: string;
  highlightWords: string;
  author: string;
  letteringId: LetteringStyleId;
  aspectRatio: CardAspectRatio;
  scrimSide: "right" | "bottom";
  scrimIntensity: number; // 0.55 to 0.95
  postCaption: string;
  sceneLook?: SceneLookSettings;
}

export interface DataTableRow {
  id: string;
  label: string;
  primary: number;
  secondary: number;
  note: string;
}

export interface DataVizSpec {
  title: string;
  subtitle: string;
  recommendedChartType: ChartType;
  unit: string;
  columns: [string, string, string, string];
  rows: DataTableRow[];
}

export type TextLayerMode = "front" | "behind";

export type BehindTextMotion = "marquee" | "float" | "pulse";

export type CutoutOutlineStyle = "none" | "yellow" | "white";

export type VideoExportResolution = "1080p" | "720p";

export interface VideoProjectState {
  modelId: string;
  videoTitle: string;
  videoUrl: string | null;
  videoDurationSec: number;
  isDemoVideo: boolean;
  transcript: string;
  summary: string;
  cuts: TimelineCut[];
  highlights: HighlightPhrase[];
  activeHighlightId: string | null;
  activeLetteringId: LetteringStyleId;
  customFontFamily?: string;
  textLayerMode?: TextLayerMode;
  behindMotion?: BehindTextMotion;
  cutoutSensitivity?: number;
  cutoutOutline?: CutoutOutlineStyle;
  sceneLook?: SceneLookSettings;
  energyPeaksSec?: number[];
  audioExtracted?: boolean;
}
