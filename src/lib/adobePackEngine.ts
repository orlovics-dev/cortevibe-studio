/**
 * Pure parser & data engine for After Effects and Premiere Pro template packs:
 * - Reads `.mogrt` (ZIP archive containing `definition.json` + thumbnail)
 * - Reads `.prproj` (gzipped or plain Premiere Pro XML)
 * - Reads `.aepx` (After Effects XML)
 * - Reads Lottie `.json` (Bodymovin After Effects exports)
 * - Safely inspects binary `.aep` headers and extracts readable text/comp hints
 * - Generates ready-to-run After Effects ExtendScript (`.jsx`) filled with user values
 */

export type PackSourceFormat = "mogrt" | "prproj" | "aepx" | "lottie" | "aep" | "builtin";

export type TemplateFieldKind = "text" | "textarea" | "image" | "color";

export interface PackTemplateField {
  id: string;
  label: string;
  kind: TemplateFieldKind;
  value: string;
  placeholder?: string;
  /** Original property/layer name inside AE/Premiere for .jsx export mapping */
  sourceKey: string;
}

export type PackLayoutStyle =
  | "reels-produto"
  | "palestrante-lower"
  | "abertura-evento"
  | "destaque-editorial";

export interface AdobePackTemplate {
  id: string;
  name: string;
  category: string;
  sourceFormat: PackSourceFormat;
  sourceFileName: string;
  aspectRatio: "9:16" | "16:9" | "1:1";
  durationSec: number;
  layoutStyle: PackLayoutStyle;
  accentColor: string;
  secondaryColor: string;
  thumbnailUrl?: string;
  fields: PackTemplateField[];
  notes?: string;
}

export const DEFAULT_PACK_IMAGES = {
  ritmo: "/src/assets/images/model_cortes_ritmo_1796816932161.jpg",
  palestra: "/src/assets/images/model_palestra_1796816933022.jpg",
  podcast: "/src/assets/images/model_podcast_1796816934796.jpg",
  tutorial: "/src/assets/images/model_tutorial_1796816934364.jpg",
  storytelling: "/src/assets/images/model_storytelling_1796816936049.jpg",
  explicacao: "/src/assets/images/model_explicacao_rapida_1796816936496.jpg",
} as const;

export const BUILTIN_ADOBE_TEMPLATES: AdobePackTemplate[] = [
  {
    id: "ae-reels-produto",
    name: "Vitrine Reels — Lançamento",
    category: "After Effects · Reels 9:16",
    sourceFormat: "builtin",
    sourceFileName: "Vitrine_Reels_Lancamento.mogrt",
    aspectRatio: "9:16",
    durationSec: 8,
    layoutStyle: "reels-produto",
    accentColor: "#FACC15",
    secondaryColor: "#38BDF8",
    fields: [
      {
        id: "tag",
        label: "Selo superior",
        kind: "text",
        value: "NOVIDADE EXCLUSIVA",
        sourceKey: "TAG_SUPERIOR",
      },
      {
        id: "headline",
        label: "Título principal",
        kind: "text",
        value: "TRANSFORME SEU VÍDEO EM 60 SEGUNDOS",
        sourceKey: "TITULO_PRINCIPAL",
      },
      {
        id: "subtitle",
        label: "Subtítulo / Oferta",
        kind: "textarea",
        value: "Escolha o modelo, troque as fotos e exporte em Full HD 1080p.",
        sourceKey: "SUBTITULO_OFERTA",
      },
      {
        id: "cta",
        label: "Chamada final (CTA)",
        kind: "text",
        value: "ACESSE AGORA NO LINK",
        sourceKey: "BOTAO_CTA",
      },
      {
        id: "bgImage",
        label: "Imagem principal de fundo",
        kind: "image",
        value: DEFAULT_PACK_IMAGES.ritmo,
        sourceKey: "MEDIA_FUNDO_01",
      },
      {
        id: "accent",
        label: "Cor de destaque",
        kind: "color",
        value: "#FACC15",
        sourceKey: "COR_DESTAQUE",
      },
    ],
  },
  {
    id: "pr-palestrante-lower",
    name: "Lower Third — Palestrante & Evento",
    category: "Premiere Pro · 16:9 HD",
    sourceFormat: "builtin",
    sourceFileName: "LowerThird_Palestrante_HD.mogrt",
    aspectRatio: "16:9",
    durationSec: 7,
    layoutStyle: "palestrante-lower",
    accentColor: "#38BDF8",
    secondaryColor: "#F59E0B",
    fields: [
      {
        id: "headline",
        label: "Nome do apresentador / convidado",
        kind: "text",
        value: "PR. ELTON JUNIOR",
        sourceKey: "NOME_PALESTRANTE",
      },
      {
        id: "subtitle",
        label: "Cargo / Tema da fala",
        kind: "text",
        value: "Liderança, Propósito e Comunicação de Alto Impacto",
        sourceKey: "CARGO_TEMA",
      },
      {
        id: "tag",
        label: "Etiqueta ao vivo / capítulo",
        kind: "text",
        value: "CONFERÊNCIA 2026",
        sourceKey: "SELO_EVENTO",
      },
      {
        id: "bgImage",
        label: "Foto / Frame de cena",
        kind: "image",
        value: DEFAULT_PACK_IMAGES.palestra,
        sourceKey: "MEDIA_CENA_01",
      },
      {
        id: "logoImage",
        label: "Foto / Logo em destaque (miniatura)",
        kind: "image",
        value: DEFAULT_PACK_IMAGES.podcast,
        sourceKey: "MEDIA_LOGO_02",
      },
      {
        id: "accent",
        label: "Cor da barra animada",
        kind: "color",
        value: "#38BDF8",
        sourceKey: "COR_BARRA",
      },
    ],
  },
  {
    id: "ae-abertura-evento",
    name: "Cartaz Animado — Abertura de Evento",
    category: "After Effects · Stories 9:16",
    sourceFormat: "builtin",
    sourceFileName: "Cartaz_Abertura_Evento.aepx",
    aspectRatio: "9:16",
    durationSec: 8,
    layoutStyle: "abertura-evento",
    accentColor: "#EF4444",
    secondaryColor: "#FACC15",
    fields: [
      {
        id: "tag",
        label: "Data e horário",
        kind: "text",
        value: "HOJE · 19H30",
        sourceKey: "DATA_HORA",
      },
      {
        id: "headline",
        label: "Chamada gigante",
        kind: "text",
        value: "NOITE DE VIRADA",
        sourceKey: "CHAMADA_GIGANTE",
      },
      {
        id: "subtitle",
        label: "Local / Endereço",
        kind: "text",
        value: "Auditório Central · Entrada Gratuita",
        sourceKey: "LOCAL_EVENTO",
      },
      {
        id: "cta",
        label: "Aviso rodapé",
        kind: "text",
        value: "TRAGA UM CONVIDADO",
        sourceKey: "RODAPE_AVISO",
      },
      {
        id: "bgImage",
        label: "Imagem do evento",
        kind: "image",
        value: DEFAULT_PACK_IMAGES.storytelling,
        sourceKey: "MEDIA_EVENTO_01",
      },
      {
        id: "accent",
        label: "Cor do destaque",
        kind: "color",
        value: "#EF4444",
        sourceKey: "COR_DESTAQUE",
      },
    ],
  },
  {
    id: "pr-destaque-editorial",
    name: "Card Editorial — Frase + Retrato",
    category: "Premiere Pro · Feed 1:1",
    sourceFormat: "builtin",
    sourceFileName: "Card_Editorial_Retrato.mogrt",
    aspectRatio: "1:1",
    durationSec: 7,
    layoutStyle: "destaque-editorial",
    accentColor: "#F59E0B",
    secondaryColor: "#F8FAFC",
    fields: [
      {
        id: "tag",
        label: "Editoria / Série",
        kind: "text",
        value: "EPISÓDIO #14 · PODCAST",
        sourceKey: "SERIE_TAG",
      },
      {
        id: "headline",
        label: "Frase de impacto",
        kind: "textarea",
        value: "Quem domina o ritmo da própria mensagem nunca perde a atenção do público.",
        sourceKey: "FRASE_IMPACTO",
      },
      {
        id: "subtitle",
        label: "Assinatura / @perfil",
        kind: "text",
        value: "@SEUPERFIL · CORTEVIBE",
        sourceKey: "ASSINATURA_PERFIL",
      },
      {
        id: "bgImage",
        label: "Foto do personagem",
        kind: "image",
        value: DEFAULT_PACK_IMAGES.tutorial,
        sourceKey: "MEDIA_RETRATO_01",
      },
      {
        id: "accent",
        label: "Cor da linha e aspas",
        kind: "color",
        value: "#F59E0B",
        sourceKey: "COR_LINHA",
      },
    ],
  },
  {
    id: "ae-gancho-viral",
    name: "Gancho Viral 3s — Reels Dinâmico",
    category: "After Effects · Reels 9:16",
    sourceFormat: "builtin",
    sourceFileName: "Gancho_Viral_3s_Reels.mogrt",
    aspectRatio: "9:16",
    durationSec: 6,
    layoutStyle: "reels-produto",
    accentColor: "#FB7185",
    secondaryColor: "#FACC15",
    fields: [
      {
        id: "tag",
        label: "Alerta de abertura",
        kind: "text",
        value: "PARE E VEJA ISSO",
        sourceKey: "TAG_ALERTA",
      },
      {
        id: "headline",
        label: "Gancho principal",
        kind: "text",
        value: "3 ERROS QUE TRAVAM SUAS VISUALIZAÇÕES",
        sourceKey: "TITULO_GANCHO",
      },
      {
        id: "subtitle",
        label: "Complemento rápido",
        kind: "textarea",
        value: "Ajuste o primeiro segundo do corte e dobre a retenção até o final.",
        sourceKey: "SUBTITULO_GANCHO",
      },
      {
        id: "cta",
        label: "CTA final",
        kind: "text",
        value: "SALVE PARA APLICAR HOJE",
        sourceKey: "CTA_FINAL",
      },
      {
        id: "bgImage",
        label: "Imagem de fundo",
        kind: "image",
        value: DEFAULT_PACK_IMAGES.explicacao,
        sourceKey: "MEDIA_FUNDO_01",
      },
      {
        id: "accent",
        label: "Cor de destaque",
        kind: "color",
        value: "#FB7185",
        sourceKey: "COR_DESTAQUE",
      },
    ],
  },
  {
    id: "pr-tarja-podcast",
    name: "Tarja Podcast — Convidado HD",
    category: "Premiere Pro · 16:9 HD",
    sourceFormat: "builtin",
    sourceFileName: "Tarja_Podcast_Convidado.mogrt",
    aspectRatio: "16:9",
    durationSec: 7,
    layoutStyle: "palestrante-lower",
    accentColor: "#10B981",
    secondaryColor: "#38BDF8",
    fields: [
      {
        id: "headline",
        label: "Nome do convidado",
        kind: "text",
        value: "LUCAS MENDES",
        sourceKey: "NOME_CONVIDADO",
      },
      {
        id: "subtitle",
        label: "Especialidade / Episódio",
        kind: "text",
        value: "Diretor Criativo · Episódio #42 — Bastidores de Estúdio",
        sourceKey: "CARGO_EPISODIO",
      },
      {
        id: "tag",
        label: "Nome do podcast",
        kind: "text",
        value: "PODCAST AO VIVO",
        sourceKey: "SELO_PODCAST",
      },
      {
        id: "bgImage",
        label: "Frame da entrevista",
        kind: "image",
        value: DEFAULT_PACK_IMAGES.podcast,
        sourceKey: "MEDIA_CENA_01",
      },
      {
        id: "logoImage",
        label: "Miniatura / Capa do canal",
        kind: "image",
        value: DEFAULT_PACK_IMAGES.ritmo,
        sourceKey: "MEDIA_LOGO_02",
      },
      {
        id: "accent",
        label: "Cor da barra",
        kind: "color",
        value: "#10B981",
        sourceKey: "COR_BARRA",
      },
    ],
  },
  {
    id: "ae-conferencia-contagem",
    name: "Anúncio Conferência — Contagem",
    category: "After Effects · Stories 9:16",
    sourceFormat: "builtin",
    sourceFileName: "Anuncio_Conferencia_9x16.aepx",
    aspectRatio: "9:16",
    durationSec: 8,
    layoutStyle: "abertura-evento",
    accentColor: "#A855F7",
    secondaryColor: "#F59E0B",
    fields: [
      {
        id: "tag",
        label: "Selo de data",
        kind: "text",
        value: "FALTAM 3 DIAS · AO VIVO",
        sourceKey: "DATA_CONTAGEM",
      },
      {
        id: "headline",
        label: "Título do encontro",
        kind: "text",
        value: "SUMMIT CRIADORES",
        sourceKey: "TITULO_ENCONTRO",
      },
      {
        id: "subtitle",
        label: "Detalhes / Local",
        kind: "text",
        value: "Sábado às 18h · Transmissão em Full HD 1080p",
        sourceKey: "DETALHES_LOCAL",
      },
      {
        id: "cta",
        label: "Chamada rodapé",
        kind: "text",
        value: "GARANTA SUA VAGA GRATUITA",
        sourceKey: "RODAPE_CTA",
      },
      {
        id: "bgImage",
        label: "Foto do palco",
        kind: "image",
        value: DEFAULT_PACK_IMAGES.palestra,
        sourceKey: "MEDIA_PALCO_01",
      },
      {
        id: "accent",
        label: "Cor do destaque",
        kind: "color",
        value: "#A855F7",
        sourceKey: "COR_DESTAQUE",
      },
    ],
  },
  {
    id: "pr-citacao-autoridade",
    name: "Citação Autoridade — Palco Ouro",
    category: "Premiere Pro · Feed 1:1",
    sourceFormat: "builtin",
    sourceFileName: "Citacao_Autoridade_Ouro.mogrt",
    aspectRatio: "1:1",
    durationSec: 7,
    layoutStyle: "destaque-editorial",
    accentColor: "#EAB308",
    secondaryColor: "#FFFFFF",
    fields: [
      {
        id: "tag",
        label: "Série / Mensagem",
        kind: "text",
        value: "PALAVRA DE LIDERANÇA",
        sourceKey: "SERIE_TAG",
      },
      {
        id: "headline",
        label: "Frase memorável",
        kind: "textarea",
        value: "O verdadeiro líder não é o que manda, mas o que serve e prepara pessoas.",
        sourceKey: "FRASE_MEMORAVEL",
      },
      {
        id: "subtitle",
        label: "Autor",
        kind: "text",
        value: "PR. ELTON JUNIOR · CONFERÊNCIA",
        sourceKey: "AUTOR_NOME",
      },
      {
        id: "bgImage",
        label: "Retrato no palco",
        kind: "image",
        value: DEFAULT_PACK_IMAGES.palestra,
        sourceKey: "MEDIA_PALCO_01",
      },
      {
        id: "accent",
        label: "Cor ouro editorial",
        kind: "color",
        value: "#EAB308",
        sourceKey: "COR_OURO",
      },
    ],
  },
  {
    id: "ae-vsl-oferta",
    name: "Chamada de Oferta — VSL 9:16",
    category: "After Effects · Reels 9:16",
    sourceFormat: "builtin",
    sourceFileName: "Oferta_VSL_Curta_9x16.mogrt",
    aspectRatio: "9:16",
    durationSec: 8,
    layoutStyle: "reels-produto",
    accentColor: "#F97316",
    secondaryColor: "#FACC15",
    fields: [
      {
        id: "tag",
        label: "Condição especial",
        kind: "text",
        value: "CONDIÇÃO POR TEMPO LIMITADO",
        sourceKey: "TAG_OFERTA",
      },
      {
        id: "headline",
        label: "Promessa principal",
        kind: "text",
        value: "EDITE 10X MAIS RÁPIDO COM MODELOS PRONTOS",
        sourceKey: "TITULO_PROMESSA",
      },
      {
        id: "subtitle",
        label: "Benefício direto",
        kind: "textarea",
        value: "Mais de 50 modelos, gráficos em Alpha 1080p e legendas sincronizadas.",
        sourceKey: "SUBTITULO_BENEFICIO",
      },
      {
        id: "cta",
        label: "Botão CTA",
        kind: "text",
        value: "TESTAR GRATUITAMENTE",
        sourceKey: "BOTAO_CTA",
      },
      {
        id: "bgImage",
        label: "Cena do produto",
        kind: "image",
        value: DEFAULT_PACK_IMAGES.tutorial,
        sourceKey: "MEDIA_PRODUTO_01",
      },
      {
        id: "accent",
        label: "Cor da oferta",
        kind: "color",
        value: "#F97316",
        sourceKey: "COR_OFERTA",
      },
    ],
  },
  {
    id: "ae-credito-documentario",
    name: "Crédito Documentário — Cinema 16:9",
    category: "After Effects · 16:9 HD",
    sourceFormat: "builtin",
    sourceFileName: "Credito_Documentario_Cinema.aepx",
    aspectRatio: "16:9",
    durationSec: 8,
    layoutStyle: "palestrante-lower",
    accentColor: "#FDE68A",
    secondaryColor: "#94A3B8",
    fields: [
      {
        id: "headline",
        label: "Nome / Capítulo",
        kind: "text",
        value: "CAPÍTULO 01 — A VIRADA",
        sourceKey: "NOME_CAPITULO",
      },
      {
        id: "subtitle",
        label: "Local e contexto",
        kind: "text",
        value: "São Paulo · Bastidores da produção independente",
        sourceKey: "CONTEXTO_CENA",
      },
      {
        id: "tag",
        label: "Selo documentário",
        kind: "text",
        value: "SÉRIE ORIGINAL · 24FPS",
        sourceKey: "SELO_DOC",
      },
      {
        id: "bgImage",
        label: "Frame cinematográfico",
        kind: "image",
        value: DEFAULT_PACK_IMAGES.storytelling,
        sourceKey: "MEDIA_DOC_01",
      },
      {
        id: "logoImage",
        label: "Quadro secundário",
        kind: "image",
        value: DEFAULT_PACK_IMAGES.explicacao,
        sourceKey: "MEDIA_DOC_02",
      },
      {
        id: "accent",
        label: "Cor creme cinema",
        kind: "color",
        value: "#FDE68A",
        sourceKey: "COR_CINEMA",
      },
    ],
  },
  {
    id: "pr-capa-tutorial",
    name: "Capa de Episódio — Tutorial 9:16",
    category: "Premiere Pro · Reels 9:16",
    sourceFormat: "builtin",
    sourceFileName: "Capa_Tutorial_PassoAPasso.mogrt",
    aspectRatio: "9:16",
    durationSec: 7,
    layoutStyle: "abertura-evento",
    accentColor: "#0EA5E9",
    secondaryColor: "#C4E01B",
    fields: [
      {
        id: "tag",
        label: "Aula / Episódio",
        kind: "text",
        value: "AULA PRÁTICA · 60 SEGUNDOS",
        sourceKey: "TAG_AULA",
      },
      {
        id: "headline",
        label: "Título do tutorial",
        kind: "text",
        value: "PASSO A PASSO COMPLETO",
        sourceKey: "TITULO_TUTORIAL",
      },
      {
        id: "subtitle",
        label: "Resumo da entrega",
        kind: "text",
        value: "Como animar gráficos e tabelas com fundo transparente",
        sourceKey: "RESUMO_AULA",
      },
      {
        id: "cta",
        label: "Rodapé",
        kind: "text",
        value: "ASSISTA ATÉ O FINAL",
        sourceKey: "RODAPE_AULA",
      },
      {
        id: "bgImage",
        label: "Foto do instrutor",
        kind: "image",
        value: DEFAULT_PACK_IMAGES.tutorial,
        sourceKey: "MEDIA_AULA_01",
      },
      {
        id: "accent",
        label: "Cor destaque",
        kind: "color",
        value: "#0EA5E9",
        sourceKey: "COR_DESTAQUE",
      },
    ],
  },
  {
    id: "ae-resumo-semanal",
    name: "Resumo de Dados — Feed 1:1",
    category: "After Effects · Feed 1:1",
    sourceFormat: "builtin",
    sourceFileName: "Resumo_Dados_Feed_1x1.mogrt",
    aspectRatio: "1:1",
    durationSec: 7,
    layoutStyle: "destaque-editorial",
    accentColor: "#22D3EE",
    secondaryColor: "#F43F5E",
    fields: [
      {
        id: "tag",
        label: "Relatório / Semana",
        kind: "text",
        value: "DESTAQUE DA SEMANA · +140%",
        sourceKey: "TAG_RELATORIO",
      },
      {
        id: "headline",
        label: "Insight principal",
        kind: "textarea",
        value: "Vídeos curtos com gráficos animados retêm até 2,4x mais audiência nos primeiros 15s.",
        sourceKey: "INSIGHT_PRINCIPAL",
      },
      {
        id: "subtitle",
        label: "Fonte / Marca",
        kind: "text",
        value: "ESTÚDIO DE DADOS · CORTEVIBE",
        sourceKey: "FONTE_MARCA",
      },
      {
        id: "bgImage",
        label: "Foto editorial",
        kind: "image",
        value: DEFAULT_PACK_IMAGES.explicacao,
        sourceKey: "MEDIA_FEED_01",
      },
      {
        id: "accent",
        label: "Cor ciano",
        kind: "color",
        value: "#22D3EE",
        sourceKey: "COR_DESTAQUE",
      },
    ],
  },
];

export type PackGalleryFilter = "Todos" | "9:16" | "16:9" | "1:1" | "Importados";

export const PACK_GALLERY_FILTERS: Array<{ id: PackGalleryFilter; label: string }> = [
  { id: "Todos", label: "Todos" },
  { id: "9:16", label: "Reels / Stories (9:16)" },
  { id: "16:9", label: "Horizontal HD (16:9)" },
  { id: "1:1", label: "Feed Quadrado (1:1)" },
  { id: "Importados", label: "Importados" },
];

export function filterPackTemplates(
  templates: AdobePackTemplate[],
  filter: PackGalleryFilter
): AdobePackTemplate[] {
  if (filter === "Todos") return templates;
  if (filter === "Importados") {
    return templates.filter((t) => t.sourceFormat !== "builtin");
  }
  return templates.filter((t) => t.aspectRatio === filter);
}

export interface ZipEntry {
  name: string;
  compressionMethod: number;
  compressedData: Uint8Array;
}

/**
 * Pure zero-dependency ZIP central-directory/local-header scanner.
 * Used to inspect Adobe `.mogrt` files (which are standard ZIP archives).
 */
export function scanZipEntries(bytes: Uint8Array): ZipEntry[] {
  const entries: ZipEntry[] = [];
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const decoder = new TextDecoder("utf-8");

  // Locate End of Central Directory (EOCD) signature 0x06054b50 from the end
  let eocdOffset = -1;
  const minOffset = Math.max(0, bytes.length - 65557);
  for (let i = bytes.length - 22; i >= minOffset; i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }

  if (eocdOffset >= 0) {
    const cdSize = view.getUint32(eocdOffset + 12, true);
    const cdOffset = view.getUint32(eocdOffset + 16, true);
    let ptr = cdOffset;
    const end = Math.min(bytes.length, cdOffset + cdSize);

    while (ptr + 46 <= end) {
      if (view.getUint32(ptr, true) !== 0x02014b50) break;
      const compressionMethod = view.getUint16(ptr + 10, true);
      const compressedSize = view.getUint32(ptr + 20, true);
      const fileNameLen = view.getUint16(ptr + 28, true);
      const extraLen = view.getUint16(ptr + 30, true);
      const commentLen = view.getUint16(ptr + 32, true);
      const localHeaderOffset = view.getUint32(ptr + 42, true);

      const name = decoder.decode(bytes.subarray(ptr + 46, ptr + 46 + fileNameLen));
      ptr += 46 + fileNameLen + extraLen + commentLen;

      if (localHeaderOffset + 30 <= bytes.length && view.getUint32(localHeaderOffset, true) === 0x04034b50) {
        const lhNameLen = view.getUint16(localHeaderOffset + 26, true);
        const lhExtraLen = view.getUint16(localHeaderOffset + 28, true);
        const dataStart = localHeaderOffset + 30 + lhNameLen + lhExtraLen;
        const dataEnd = Math.min(bytes.length, dataStart + compressedSize);
        if (!name.endsWith("/")) {
          entries.push({
            name,
            compressionMethod,
            compressedData: bytes.subarray(dataStart, dataEnd),
          });
        }
      }
    }
    if (entries.length > 0) return entries;
  }

  // Fallback: scan local file headers sequentially (covers simple STORE zips without EOCD)
  let offset = 0;
  while (offset + 30 <= bytes.length) {
    if (view.getUint32(offset, true) !== 0x04034b50) break;
    const compressionMethod = view.getUint16(offset + 8, true);
    const compressedSize = view.getUint32(offset + 18, true);
    const fileNameLen = view.getUint16(offset + 26, true);
    const extraLen = view.getUint16(offset + 28, true);
    const name = decoder.decode(bytes.subarray(offset + 30, offset + 30 + fileNameLen));
    const dataStart = offset + 30 + fileNameLen + extraLen;
    const dataEnd = Math.min(bytes.length, dataStart + compressedSize);
    if (!name.endsWith("/") && compressedSize > 0) {
      entries.push({
        name,
        compressionMethod,
        compressedData: bytes.subarray(dataStart, dataEnd),
      });
    }
    offset = dataEnd;
    if (compressedSize === 0) break;
  }

  return entries;
}

async function decompressStreamBytes(
  data: Uint8Array,
  format: "deflate-raw" | "gzip"
): Promise<Uint8Array> {
  if (typeof DecompressionStream === "undefined") {
    throw new Error("DecompressionStream indisponível neste ambiente.");
  }
  const ds = new DecompressionStream(format);
  const writer = ds.writable.getWriter();
  const copy = new Uint8Array(data.byteLength);
  copy.set(data);
  void writer.write(copy).then(() => writer.close());
  const ab = await new Response(ds.readable).arrayBuffer();
  return new Uint8Array(ab);
}

export async function readZipEntryBytes(entry: ZipEntry): Promise<Uint8Array | null> {
  if (entry.compressionMethod === 0) {
    return entry.compressedData;
  }
  if (entry.compressionMethod === 8) {
    try {
      return await decompressStreamBytes(entry.compressedData, "deflate-raw");
    } catch {
      return null;
    }
  }
  return null;
}

function uint8ToDataUrl(bytes: Uint8Array, mimeType: string): string {
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return `data:${mimeType};base64,${btoa(binary)}`;
}

function rgbaArrayToHex(val: unknown): string | null {
  if (typeof val === "string" && /^#[0-9a-f]{6}$/i.test(val.trim())) {
    return val.trim().toUpperCase();
  }
  if (Array.isArray(val) && val.length >= 3) {
    const nums = val.slice(0, 3).map((n) => Number(n));
    if (nums.every((n) => Number.isFinite(n))) {
      const scale = nums.every((n) => n <= 1) ? 255 : 1;
      const hex = nums
        .map((n) =>
          Math.max(0, Math.min(255, Math.round(n * scale)))
            .toString(16)
            .padStart(2, "0")
        )
        .join("");
      return `#${hex.toUpperCase()}`;
    }
  }
  return null;
}

function pickAspectRatio(width?: number, height?: number): "9:16" | "16:9" | "1:1" {
  if (!width || !height || width <= 0 || height <= 0) return "9:16";
  const ratio = width / height;
  if (ratio > 1.2) return "16:9";
  if (ratio >= 0.85 && ratio <= 1.15) return "1:1";
  return "9:16";
}

function cleanFileTitle(fileName: string): string {
  return fileName
    .replace(/\.[^/.]+$/, "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function ensureMinimumFields(
  fields: PackTemplateField[],
  templateName: string,
  fallbackImage: string = DEFAULT_PACK_IMAGES.ritmo
): PackTemplateField[] {
  const result = [...fields];
  const hasText = result.some((f) => f.kind === "text" || f.kind === "textarea");
  const hasImage = result.some((f) => f.kind === "image");
  const hasColor = result.some((f) => f.kind === "color");

  if (!hasText) {
    result.unshift(
      {
        id: "headline",
        label: "Título principal",
        kind: "text",
        value: templateName.toUpperCase(),
        sourceKey: "TITULO_PRINCIPAL",
      },
      {
        id: "subtitle",
        label: "Subtítulo / Legenda",
        kind: "textarea",
        value: "Personalize o texto deste modelo e exporte o vídeo em 1080p.",
        sourceKey: "SUBTITULO",
      }
    );
  }
  if (!hasImage) {
    result.push({
      id: "bgImage",
      label: "Imagem / Cena de fundo",
      kind: "image",
      value: fallbackImage,
      sourceKey: "MEDIA_FUNDO_01",
    });
  }
  if (!hasColor) {
    result.push({
      id: "accent",
      label: "Cor de destaque",
      kind: "color",
      value: "#38BDF8",
      sourceKey: "COR_DESTAQUE",
    });
  }
  return result;
}

/**
 * Pure parser for Adobe Premiere / After Effects `.mogrt` `definition.json`.
 */
export function parseMogrtDefinitionJson(
  jsonText: string,
  fileName: string,
  thumbnailUrl?: string
): AdobePackTemplate {
  const parsed = JSON.parse(jsonText) as Record<string, unknown>;
  const name =
    (typeof parsed.capsuleName === "string" && parsed.capsuleName.trim()) ||
    (typeof parsed.name === "string" && parsed.name.trim()) ||
    cleanFileTitle(fileName);

  const controls = Array.isArray(parsed.clientControls)
    ? (parsed.clientControls as Array<Record<string, unknown>>)
    : [];

  const fields: PackTemplateField[] = [];
  let accentColor = "#FACC15";

  controls.forEach((ctrl, idx) => {
    const uiNameObj = ctrl.uiName as Record<string, unknown> | string | undefined;
    const rawLabel =
      typeof uiNameObj === "string"
        ? uiNameObj
        : typeof uiNameObj?.strDB === "string"
          ? uiNameObj.strDB
          : typeof uiNameObj?.["pt_BR"] === "string"
            ? (uiNameObj["pt_BR"] as string)
            : typeof uiNameObj?.["en_US"] === "string"
              ? (uiNameObj["en_US"] as string)
              : typeof ctrl.name === "string"
                ? ctrl.name
                : `Campo ${idx + 1}`;
    const label = rawLabel.trim() || `Campo ${idx + 1}`;
    const sourceKey = String(ctrl.id || ctrl.matchName || label);
    const typeNum = Number(ctrl.type);
    const valObj = ctrl.value as Record<string, unknown> | unknown;

    // Media replacement slot (Premiere MOGRT type 5 or 7, or explicit mediaReplacement flag)
    if (
      typeNum === 5 ||
      typeNum === 7 ||
      ctrl.canReplaceMedia === true ||
      /media|image|foto|logo|video|placeholder/i.test(label)
    ) {
      fields.push({
        id: `mogrt-img-${idx}`,
        label,
        kind: "image",
        value: thumbnailUrl || DEFAULT_PACK_IMAGES.ritmo,
        sourceKey,
      });
      return;
    }

    // Color control (Premiere MOGRT type 4 or RGBA array)
    const colorHex =
      rgbaArrayToHex((valObj as Record<string, unknown>)?.color) ||
      rgbaArrayToHex(valObj);
    if (typeNum === 4 || colorHex) {
      const hex = colorHex || "#FACC15";
      if (accentColor === "#FACC15") accentColor = hex;
      fields.push({
        id: `mogrt-color-${idx}`,
        label,
        kind: "color",
        value: hex,
        sourceKey,
      });
      return;
    }

    // Text control (Premiere MOGRT type 2 or strDB / textEditValue)
    const rawStr =
      typeof valObj === "string"
        ? valObj
        : typeof (valObj as Record<string, unknown>)?.strDB === "string"
          ? String((valObj as Record<string, unknown>).strDB)
          : typeof (valObj as Record<string, unknown>)?.textEditValue === "string"
            ? String((valObj as Record<string, unknown>).textEditValue)
            : typeof (valObj as Record<string, unknown>)?.text === "string"
              ? String((valObj as Record<string, unknown>).text)
              : "";

    if (typeNum === 2 || rawStr.trim().length > 0) {
      const cleanStr = rawStr.trim() || label;
      fields.push({
        id: `mogrt-txt-${idx}`,
        label,
        kind: cleanStr.length > 48 ? "textarea" : "text",
        value: cleanStr,
        sourceKey,
      });
    }
  });

  const frameSize = parsed.frameSize as { x?: number; y?: number; width?: number; height?: number } | undefined;
  const aspectRatio = pickAspectRatio(
    frameSize?.x ?? frameSize?.width,
    frameSize?.y ?? frameSize?.height
  );

  return {
    id: `mogrt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name,
    category: `MOGRT Importado · ${aspectRatio}`,
    sourceFormat: "mogrt",
    sourceFileName: fileName,
    aspectRatio,
    durationSec: 8,
    layoutStyle: aspectRatio === "16:9" ? "palestrante-lower" : "reels-produto",
    accentColor,
    secondaryColor: "#38BDF8",
    thumbnailUrl,
    fields: ensureMinimumFields(fields, name, thumbnailUrl || DEFAULT_PACK_IMAGES.ritmo),
    notes: `${fields.length} controle(s) lido(s) diretamente do arquivo .mogrt.`,
  };
}

/**
 * Pure parser for Lottie `.json` (Bodymovin After Effects export).
 */
export function parseLottieTemplateJson(jsonText: string, fileName: string): AdobePackTemplate {
  const parsed = JSON.parse(jsonText) as Record<string, unknown>;
  const name =
    (typeof parsed.nm === "string" && parsed.nm.trim()) || cleanFileTitle(fileName);
  const w = Number(parsed.w) || 1080;
  const h = Number(parsed.h) || 1920;
  const fr = Number(parsed.fr) || 30;
  const ip = Number(parsed.ip) || 0;
  const op = Number(parsed.op) || 240;
  const durationSec = Math.max(4, Math.min(20, Math.round((op - ip) / Math.max(1, fr))));
  const aspectRatio = pickAspectRatio(w, h);

  const fields: PackTemplateField[] = [];
  const layers = Array.isArray(parsed.layers)
    ? (parsed.layers as Array<Record<string, unknown>>)
    : [];

  layers.forEach((layer, idx) => {
    // ty === 5 is a Lottie Text Layer
    if (Number(layer.ty) === 5) {
      const layerName =
        (typeof layer.nm === "string" && layer.nm.trim()) || `Texto ${idx + 1}`;
      const t = layer.t as { d?: { k?: Array<{ s?: { t?: string } }> } } | undefined;
      const textVal = t?.d?.k?.[0]?.s?.t?.trim() || layerName;
      fields.push({
        id: `lottie-txt-${idx}`,
        label: layerName,
        kind: textVal.length > 48 ? "textarea" : "text",
        value: textVal,
        sourceKey: layerName,
      });
    }
  });

  const assets = Array.isArray(parsed.assets)
    ? (parsed.assets as Array<Record<string, unknown>>)
    : [];
  assets.forEach((asset, idx) => {
    if (typeof asset.p === "string" && asset.p.trim()) {
      const imgValue =
        asset.p.startsWith("data:image/") ? asset.p : DEFAULT_PACK_IMAGES.ritmo;
      fields.push({
        id: `lottie-img-${idx}`,
        label: `Imagem ${asset.id || idx + 1} (${asset.p.slice(0, 24)})`,
        kind: "image",
        value: imgValue,
        sourceKey: String(asset.id || asset.p),
      });
    }
  });

  return {
    id: `lottie-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name,
    category: `After Effects Lottie · ${aspectRatio}`,
    sourceFormat: "lottie",
    sourceFileName: fileName,
    aspectRatio,
    durationSec,
    layoutStyle: aspectRatio === "16:9" ? "palestrante-lower" : "reels-produto",
    accentColor: "#38BDF8",
    secondaryColor: "#FACC15",
    fields: ensureMinimumFields(fields, name),
    notes: `${fields.length} camada(s) editável(is) extraída(s) do JSON Lottie/Bodymovin.`,
  };
}

/**
 * Pure parser for After Effects `.aepx` XML or Premiere Pro `.prproj` XML.
 */
export function parseAdobeXmlProject(
  xmlText: string,
  fileName: string,
  format: "aepx" | "prproj"
): AdobePackTemplate {
  const name = cleanFileTitle(fileName);
  const fields: PackTemplateField[] = [];
  const seenTexts = new Set<string>();

  // Extract readable text nodes from common AE/Premiere XML tags
  const textPatterns = [
    /<Name>([^<]{2,90})<\/Name>/gi,
    /<SourceText[^>]*>([^<]{2,140})<\/SourceText>/gi,
    /<string[^>]*>([^<]{2,140})<\/string>/gi,
  ];

  const ignoredTokens =
    /^(Video|Audio|Track|Sequence|Root|Master|Effect|Opacity|Motion|Scale|Position|Rotation|Anchor Point|ADBE|Color|Blend|Comp|Solid|Layer|Default|Untitled|\d+(\.\d+)?)$/i;

  for (const regex of textPatterns) {
    let m: RegExpExecArray | null;
    while ((m = regex.exec(xmlText)) !== null && fields.length < 8) {
      const candidate = m[1].replace(/&amp;/g, "&").replace(/&quot;/g, '"').trim();
      if (
        candidate.length >= 3 &&
        !ignoredTokens.test(candidate) &&
        !candidate.includes("/") &&
        !candidate.includes("\\") &&
        !seenTexts.has(candidate.toLowerCase())
      ) {
        seenTexts.add(candidate.toLowerCase());
        const idx = fields.length + 1;
        fields.push({
          id: `${format}-txt-${idx}`,
          label: `Texto ${idx}`,
          kind: candidate.length > 48 ? "textarea" : "text",
          value: candidate,
          sourceKey: candidate,
        });
      }
    }
  }

  // Extract media / image placeholder filenames mentioned in XML
  const mediaMatches = xmlText.match(/[A-Za-z0-9_\-. ]+\.(?:png|jpe?g|webp|mp4|mov)/gi) ?? [];
  const uniqueMedia = Array.from(new Set(mediaMatches.map((s) => s.trim()))).slice(0, 3);
  uniqueMedia.forEach((mediaName, idx) => {
    fields.push({
      id: `${format}-img-${idx}`,
      label: `Mídia / Imagem: ${mediaName}`,
      kind: "image",
      value: DEFAULT_PACK_IMAGES.palestra,
      sourceKey: mediaName,
    });
  });

  return {
    id: `${format}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name,
    category: format === "prproj" ? "Premiere Pro (.prproj)" : "After Effects XML (.aepx)",
    sourceFormat: format,
    sourceFileName: fileName,
    aspectRatio: "9:16",
    durationSec: 8,
    layoutStyle: "reels-produto",
    accentColor: "#FACC15",
    secondaryColor: "#38BDF8",
    fields: ensureMinimumFields(fields, name),
    notes: `Projeto ${format.toUpperCase()} lido com ${fields.length} campo(s) mapeado(s).`,
  };
}

/**
 * Full async file importer supporting `.mogrt`, `.prproj`, `.aepx`, `.json` (Lottie), and `.aep`.
 */
export async function importAdobeTemplateFile(file: File): Promise<AdobePackTemplate> {
  const lower = file.name.toLowerCase();
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);

  // 1. Premiere / AE Motion Graphics Template (.mogrt = ZIP)
  if (lower.endsWith(".mogrt") || lower.endsWith(".zip")) {
    const entries = scanZipEntries(bytes);
    const defEntry = entries.find((e) => /(^|\/)definition\.json$/i.test(e.name));
    let thumbnailUrl: string | undefined;

    const thumbEntry = entries.find((e) => /thumb.*\.(png|jpe?g|webp)$/i.test(e.name));
    if (thumbEntry) {
      const thumbBytes = await readZipEntryBytes(thumbEntry);
      if (thumbBytes && thumbBytes.length > 0) {
        const mime = thumbEntry.name.toLowerCase().endsWith(".png") ? "image/png" : "image/jpeg";
        thumbnailUrl = uint8ToDataUrl(thumbBytes, mime);
      }
    }

    if (defEntry) {
      const defBytes = await readZipEntryBytes(defEntry);
      if (defBytes) {
        const jsonText = new TextDecoder("utf-8").decode(defBytes);
        return parseMogrtDefinitionJson(jsonText, file.name, thumbnailUrl);
      }
    }

    const name = cleanFileTitle(file.name);
    return {
      id: `mogrt-${Date.now()}`,
      name,
      category: "MOGRT Importado",
      sourceFormat: "mogrt",
      sourceFileName: file.name,
      aspectRatio: "9:16",
      durationSec: 8,
      layoutStyle: "reels-produto",
      accentColor: "#FACC15",
      secondaryColor: "#38BDF8",
      thumbnailUrl,
      fields: ensureMinimumFields([], name, thumbnailUrl || DEFAULT_PACK_IMAGES.ritmo),
      notes:
        "Pacote .mogrt carregado. Adicione ou edite os campos de texto e imagem abaixo para gerar seu vídeo 1080p.",
    };
  }

  // 2. Lottie / Bodymovin JSON
  if (lower.endsWith(".json")) {
    const text = new TextDecoder("utf-8").decode(bytes);
    return parseLottieTemplateJson(text, file.name);
  }

  // 3. Premiere Pro Project (.prproj — gzipped XML or plain XML)
  if (lower.endsWith(".prproj")) {
    let xmlBytes: Uint8Array = bytes;
    // Check gzip magic header 0x1f 0x8b
    if (bytes.length >= 2 && bytes[0] === 0x1f && bytes[1] === 0x8b) {
      try {
        xmlBytes = await decompressStreamBytes(bytes, "gzip");
      } catch {
        xmlBytes = bytes;
      }
    }
    const xmlText = new TextDecoder("utf-8").decode(xmlBytes);
    return parseAdobeXmlProject(xmlText, file.name, "prproj");
  }

  // 4. After Effects XML (.aepx)
  if (lower.endsWith(".aepx") || lower.endsWith(".xml")) {
    const xmlText = new TextDecoder("utf-8").decode(bytes);
    return parseAdobeXmlProject(xmlText, file.name, "aepx");
  }

  // 5. Binary After Effects Project (.aep — RIFX binary container)
  const name = cleanFileTitle(file.name);
  const rawAscii = new TextDecoder("latin1").decode(bytes.subarray(0, Math.min(bytes.length, 300_000)));
  const mediaHints = Array.from(
    new Set((rawAscii.match(/[A-Za-z0-9_\- ]+\.(?:png|jpe?g|mp4|mov)/gi) ?? []).map((m) => m.trim()))
  ).slice(0, 3);

  const fields: PackTemplateField[] = [
    {
      id: "aep-headline",
      label: "Título principal",
      kind: "text",
      value: name.toUpperCase(),
      sourceKey: "TITULO_PRINCIPAL",
    },
    {
      id: "aep-subtitle",
      label: "Subtítulo / Texto secundário",
      kind: "textarea",
      value: "Edite os textos e troque as imagens deste modelo After Effects.",
      sourceKey: "SUBTITULO",
    },
    ...mediaHints.map((m, idx) => ({
      id: `aep-media-${idx}`,
      label: `Imagem do projeto: ${m}`,
      kind: "image" as const,
      value: DEFAULT_PACK_IMAGES.ritmo,
      sourceKey: m,
    })),
  ];

  return {
    id: `aep-${Date.now()}`,
    name,
    category: "After Effects (.aep)",
    sourceFormat: "aep",
    sourceFileName: file.name,
    aspectRatio: "9:16",
    durationSec: 8,
    layoutStyle: "reels-produto",
    accentColor: "#FACC15",
    secondaryColor: "#38BDF8",
    fields: ensureMinimumFields(fields, name),
    notes:
      "Arquivo binário .aep identificado. Dica: exporte como .mogrt, .aepx ou Lottie (.json) no After Effects para leitura automática de todos os controles — ou personalize os campos abaixo e exporte o vídeo 1080p ou o script .jsx.",
  };
}

/**
 * Generates an After Effects ExtendScript (`.jsx`) file containing the user's edited
 * text fields and color/image values so they can automate rendering inside Desktop AE.
 */
export function buildAfterEffectsExtendScript(template: AdobePackTemplate): string {
  const textFields = template.fields.filter((f) => f.kind === "text" || f.kind === "textarea");
  const imageFields = template.fields.filter((f) => f.kind === "image");

  const textMapLines = textFields
    .map(
      (f) =>
        `    ${JSON.stringify(f.sourceKey)}: ${JSON.stringify(f.value)}, // ${f.label}`
    )
    .join("\n");

  const imageMapLines = imageFields
    .map(
      (f, idx) =>
        `    ${JSON.stringify(f.sourceKey)}: "imagem_${idx + 1}.png", // ${f.label}`
    )
    .join("\n");

  return `// CorteVibe Studio — Script de Preenchimento Automático para After Effects (.jsx)
// Modelo: ${template.name} (${template.sourceFileName})
// Como usar: No After Effects, abra o projeto e vá em Arquivo > Scripts > Executar arquivo de script...

(function applyCorteVibeTemplateData() {
  var proj = app.project;
  if (!proj) {
    alert("Abra primeiro o projeto ${template.sourceFileName} no After Effects.");
    return;
  }

  var textOverrides = {
${textMapLines}
  };

  var imageSlots = {
${imageMapLines}
  };

  app.beginUndoGroup("CorteVibe — Aplicar textos do modelo");
  var updatedCount = 0;

  for (var i = 1; i <= proj.numItems; i++) {
    var item = proj.item(i);
    if (item instanceof CompItem) {
      for (var l = 1; l <= item.numLayers; l++) {
        var layer = item.layer(l);
        if (layer instanceof TextLayer) {
          var key = layer.name;
          if (textOverrides.hasOwnProperty(key)) {
            var prop = layer.property("Source Text");
            var doc = prop.value;
            doc.text = textOverrides[key];
            prop.setValue(doc);
            updatedCount++;
          }
        }
      }
    }
  }

  app.endUndoGroup();
  alert("CorteVibe: " + updatedCount + " camada(s) de texto atualizada(s) com sucesso!");
})();
`;
}
