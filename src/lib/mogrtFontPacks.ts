import { DEFAULT_PACK_IMAGES, type AdobePackTemplate } from "./adobePackEngine";
import type { LetteringStyleId } from "./types";

export interface FreeFontResource {
  id: string;
  name: string;
  cssFamily: string;
  downloadUrl: string;
  sourceLabel: string;
  webReady: boolean;
  usedInStyles: LetteringStyleId[];
}

export interface InstalledCustomFont {
  id: string;
  familyName: string;
  fileName: string;
  installedAt: number;
}

export interface MogrtCaptionPack {
  id: string;
  letteringId: LetteringStyleId;
  name: string;
  subtitle: string;
  sourceLabel: string;
  accentHex: string;
  fontIds: string[];
  samplePhrase: string;
  sampleHighlight: string;
}

export const MOGRT_FREE_FONTS: FreeFontResource[] = [
  {
    id: "dm-sans",
    name: "DM Sans",
    cssFamily: "'DM Sans', sans-serif",
    downloadUrl: "https://fonts.google.com/specimen/DM+Sans",
    sourceLabel: "Google Fonts (Grátis)",
    webReady: true,
    usedInStyles: ["mogrt-marca-texto", "mogrt-circulo-caneta"],
  },
  {
    id: "montserrat",
    name: "Montserrat",
    cssFamily: "'Montserrat', sans-serif",
    downloadUrl: "https://fonts.google.com/specimen/Montserrat",
    sourceLabel: "Google Fonts / FontSquirrel (Grátis)",
    webReady: true,
    usedInStyles: ["mogrt-typo-pop", "mogrt-minimal-verde", "mogrt-neon-laser"],
  },
  {
    id: "bebas-neue",
    name: "Bebas Neue",
    cssFamily: "'Bebas Neue', sans-serif",
    downloadUrl: "https://www.fontsquirrel.com/fonts/bebas",
    sourceLabel: "FontSquirrel (Grátis)",
    webReady: true,
    usedInStyles: ["mogrt-typo-pop"],
  },
  {
    id: "roboto",
    name: "Roboto",
    cssFamily: "'Roboto', sans-serif",
    downloadUrl: "https://www.fontsquirrel.com/fonts/roboto",
    sourceLabel: "FontSquirrel (Grátis)",
    webReady: true,
    usedInStyles: ["mogrt-typo-pop"],
  },
  {
    id: "hanson-bold",
    name: "Hanson Bold",
    cssFamily: "'Hanson Bold', 'Syne', sans-serif",
    downloadUrl: "https://befonts.com/hanson-bold-font.html",
    sourceLabel: "BeFonts (Grátis · instalar .ttf/.otf)",
    webReady: false,
    usedInStyles: ["mogrt-moderno-wide"],
  },
  {
    id: "uni-sans",
    name: "Uni Sans Heavy",
    cssFamily: "'Uni Sans', 'Montserrat', sans-serif",
    downloadUrl: "https://www.1001fonts.com/uni-sans-font.html",
    sourceLabel: "1001Fonts (Grátis · instalar .ttf/.otf)",
    webReady: false,
    usedInStyles: ["mogrt-rgb-glitch"],
  },
  {
    id: "objective",
    name: "Objective Font Family",
    cssFamily: "'Objective', 'Plus Jakarta Sans', 'Montserrat', sans-serif",
    downloadUrl: "https://www.dafontfree.io/objective-font-family/",
    sourceLabel: "DaFontFree (Grátis · instalar .ttf/.otf)",
    webReady: false,
    usedInStyles: ["mogrt-caixa-minimal"],
  },
  {
    id: "times-new-roman",
    name: "Times New Roman (Serifa Itálica)",
    cssFamily: "'Times New Roman', 'Playfair Display', Georgia, serif",
    downloadUrl: "https://fonts.adobe.com/fonts/times-new-roman",
    sourceLabel: "Adobe Fonts / Sistema",
    webReady: true,
    usedInStyles: ["mogrt-marca-texto", "mogrt-circulo-caneta"],
  },
];

export const MOGRT_CAPTION_PACKS: MogrtCaptionPack[] = [
  {
    id: "pack-mogrt-marca-texto",
    letteringId: "mogrt-marca-texto",
    name: "Marca-Texto Editorial",
    subtitle: "DM Sans + serifa itálica com tarja marca-texto vermelha sólida no destaque",
    sourceLabel: "MOGRT · Minimal Highlighter",
    accentHex: "#E11D48",
    fontIds: ["dm-sans", "times-new-roman"],
    samplePhrase: "Destaque a ideia mais forte do seu vídeo",
    sampleHighlight: "ideia mais forte",
  },
  {
    id: "pack-mogrt-circulo-caneta",
    letteringId: "mogrt-circulo-caneta",
    name: "Círculo Caneta Editorial",
    subtitle: "DM Sans + serifa itálica com círculo oval desenhado à mão em vermelho",
    sourceLabel: "MOGRT · Editorial Circle",
    accentHex: "#EF4444",
    fontIds: ["dm-sans", "times-new-roman"],
    samplePhrase: "O detalhe que muda todo o resultado",
    sampleHighlight: "muda todo",
  },
  {
    id: "pack-mogrt-moderno-wide",
    letteringId: "mogrt-moderno-wide",
    name: "Moderno Wide (Hanson)",
    subtitle: "Tipografia larga geométrica com linha eco vazada e destaque laranja",
    sourceLabel: "MOGRT · Modern Title",
    accentHex: "#F97316",
    fontIds: ["hanson-bold"],
    samplePhrase: "DESIGN MODERNO EM MOVIMENTO",
    sampleHighlight: "EM MOVIMENTO",
  },
  {
    id: "pack-mogrt-typo-pop",
    letteringId: "mogrt-typo-pop",
    name: "Typo Pop Inclinado",
    subtitle: "Título inclinado vibrante em âmbar com subtítulo limpo abaixo",
    sourceLabel: "MOGRT · Typo Pop",
    accentHex: "#F59E0B",
    fontIds: ["montserrat", "bebas-neue", "roboto"],
    samplePhrase: "IMPACTO VISUAL QUE PRENDE ATENÇÃO",
    sampleHighlight: "IMPACTO VISUAL",
  },
  {
    id: "pack-mogrt-minimal-verde",
    letteringId: "mogrt-minimal-verde",
    name: "Minimal Destaque",
    subtitle: "Montserrat limpa em alto contraste com palavra-chave em verde esmeralda",
    sourceLabel: "MOGRT · Minimal Title",
    accentHex: "#34D399",
    fontIds: ["montserrat"],
    samplePhrase: "Legenda limpa com destaque direto ao ponto",
    sampleHighlight: "destaque direto",
  },
  {
    id: "pack-mogrt-rgb-glitch",
    letteringId: "mogrt-rgb-glitch",
    name: "RGB Explosivo (Glitch)",
    subtitle: "Caixa alta pesada com separação cromática RGB estilo edição viral",
    sourceLabel: "MOGRT · Explosive RGB",
    accentHex: "#22D3EE",
    fontIds: ["uni-sans", "montserrat"],
    samplePhrase: "ENERGIA MÁXIMA NO CORTE",
    sampleHighlight: "MÁXIMA",
  },
  {
    id: "pack-mogrt-caixa-minimal",
    letteringId: "mogrt-caixa-minimal",
    name: "Caixa Minimal (Objective)",
    subtitle: "Linhas finas editoriais com bloco invertido de alto contraste",
    sourceLabel: "MOGRT · Minimal Titles Pack",
    accentHex: "#F8FAFC",
    fontIds: ["objective", "montserrat"],
    samplePhrase: "ESTRUTURA LIMPA PARA REELS",
    sampleHighlight: "PARA REELS",
  },
  {
    id: "pack-mogrt-neon-laser",
    letteringId: "mogrt-neon-laser",
    name: "Neon Laser (Montserrat)",
    subtitle: "Brilho neon ciano/violeta com feixe luminoso sob a frase",
    sourceLabel: "MOGRT · Neon Titles",
    accentHex: "#38BDF8",
    fontIds: ["montserrat"],
    samplePhrase: "BRILHO QUE CHAMA ATENÇÃO",
    sampleHighlight: "CHAMA ATENÇÃO",
  },
];

export function sanitizeFontFamilyName(fileName: string): string {
  const base = fileName
    .replace(/\.[^/.]+$/, "")
    .replace(/[_-]+/g, " ")
    .replace(/[^a-zA-Z0-9\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return base || "Fonte Customizada";
}

export function parseFontLinksFromText(rawText: string): FreeFontResource[] {
  const urlRegex = /https?:\/\/[^\s"'<>()]+/gi;
  const matches = rawText.match(urlRegex) ?? [];
  const seen = new Set<string>();
  const results: FreeFontResource[] = [];

  for (const rawUrl of matches) {
    const cleanUrl = rawUrl.replace(/[.,;]+$/, "");
    if (seen.has(cleanUrl)) continue;
    // Only extract plausible font links (or known free font hosts)
    const lower = cleanUrl.toLowerCase();
    const isFontLink =
      lower.includes("font") ||
      lower.includes("dafont") ||
      lower.includes("befonts") ||
      lower.includes("fontsquirrel") ||
      lower.includes("1001fonts") ||
      lower.includes("fonts.google.com") ||
      lower.includes("fonts.adobe.com");
    if (!isFontLink) continue;

    seen.add(cleanUrl);
    const existing = MOGRT_FREE_FONTS.find(
      (f) => f.downloadUrl.toLowerCase() === cleanUrl.toLowerCase()
    );
    if (existing) {
      results.push(existing);
      continue;
    }

    let slug = "Fonte Gratuita";
    try {
      const parsed = new URL(cleanUrl);
      const parts = parsed.pathname.split("/").filter(Boolean);
      const last = decodeURIComponent(parts[parts.length - 1] || parsed.hostname)
        .replace(/\.html?$/i, "")
        .replace(/[+-_]+/g, " ")
        .replace(/\bfont\b/gi, "")
        .replace(/\s+/g, " ")
        .trim();
      if (last) {
        slug = last
          .split(" ")
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(" ");
      }
    } catch {
      // keep default slug
    }

    results.push({
      id: `imported-font-${results.length + 1}-${slug.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
      name: slug,
      cssFamily: `'${slug}', 'Montserrat', sans-serif`,
      downloadUrl: cleanUrl,
      sourceLabel: "Link importado (Grátis)",
      webReady: false,
      usedInStyles: [],
    });
  }

  return results;
}

export async function registerCustomFontFromFile(file: File): Promise<InstalledCustomFont> {
  const familyName = sanitizeFontFamilyName(file.name);
  const buffer = await file.arrayBuffer();
  if (typeof FontFace !== "undefined" && typeof document !== "undefined" && document.fonts) {
    const face = new FontFace(familyName, buffer);
    await face.load();
    document.fonts.add(face);
    await document.fonts.ready;
  }
  return {
    id: `custom-font-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    familyName,
    fileName: file.name,
    installedAt: Date.now(),
  };
}

export function buildAdobeTemplateFromMogrtPack(pack: MogrtCaptionPack): AdobePackTemplate {
  return {
    id: `mogrt-pack-tpl-${pack.letteringId}-${Date.now()}`,
    name: `Legenda · ${pack.name}`,
    category: "Legendas MOGRT",
    sourceFormat: "mogrt",
    sourceFileName: `${pack.letteringId}.mogrt`,
    aspectRatio: "9:16",
    durationSec: 6,
    layoutStyle: "destaque-editorial",
    accentColor: pack.accentHex,
    secondaryColor: "#0F172A",
    thumbnailUrl: DEFAULT_PACK_IMAGES.ritmo,
    notes: `${pack.sourceLabel} — ${pack.subtitle}`,
    fields: [
      {
        id: "tag",
        label: "Selo / Categoria",
        kind: "text",
        value: pack.sourceLabel.toUpperCase(),
        sourceKey: "CTRL_TAG",
      },
      {
        id: "headline",
        label: "Frase da Legenda",
        kind: "textarea",
        value: pack.samplePhrase,
        sourceKey: "CTRL_LEGENDA",
      },
      {
        id: "sub",
        label: "Palavras em Destaque",
        kind: "text",
        value: pack.sampleHighlight,
        sourceKey: "CTRL_DESTAQUE",
      },
      {
        id: "accent",
        label: "Cor do Destaque",
        kind: "color",
        value: pack.accentHex,
        sourceKey: "CTRL_COR",
      },
      {
        id: "bg",
        label: "Fundo do Vídeo / Foto",
        kind: "image",
        value: DEFAULT_PACK_IMAGES.ritmo,
        sourceKey: "MEDIA_FUNDO",
      },
    ],
  };
}
