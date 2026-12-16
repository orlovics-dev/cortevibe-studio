import type {
  HighlightPhrase,
  SocialCardState,
  TimelineCut,
  VideoProjectState,
} from "./types";

export interface CreatorProfile {
  niche: string;
  audience: string;
  goal: string;
  tone: string;
  visualTheme: "escuro" | "claro";
  accentColor: string;
  speed: "1.0x" | "1.2x";
  musicPreference: "sem-musica" | "suave" | "energetica";
  cta: string;
}

export const DEFAULT_CREATOR_PROFILE: CreatorProfile = {
  niche: "",
  audience: "",
  goal: "Autoridade e retenção",
  tone: "Direto, claro e natural",
  visualTheme: "escuro",
  accentColor: "Azul elétrico e âmbar",
  speed: "1.0x",
  musicPreference: "sem-musica",
  cta: "Me siga para mais conteúdos práticos",
};

export type CorteVibeFormatId =
  | "reels-vertical"
  | "podcast-corte"
  | "anuncio-motion"
  | "youtube-vertical"
  | "horizontal-16-9"
  | "minimalista"
  | "carrossel-card";

export interface CorteVibeFormatMode {
  id: CorteVibeFormatId;
  label: string;
  aspectRatio: string;
  tagline: string;
  aiDirective: string;
}

export const CORTEVIBE_FORMAT_MODES: CorteVibeFormatMode[] = [
  {
    id: "reels-vertical",
    label: "Reels / TikTok",
    aspectRatio: "9:16",
    tagline: "Gancho forte em 3s, ritmo dinâmico ≤ 4s e legenda 1 linha",
    aiDirective:
      "Formato Reels/TikTok vertical 9:16: abertura de alto impacto nos primeiros 3 segundos, ritmo com ação visual a cada 4 segundos no máximo e legendas de 1 linha (até 5 palavras).",
  },
  {
    id: "podcast-corte",
    label: "Corte de Podcast",
    aspectRatio: "9:16",
    tagline: "Preserva viradas de conversa, foco no falante e leitura confortável",
    aiDirective:
      "Formato Corte de Podcast 9:16: priorize a virada de raciocínio e o diálogo natural sem cortes bruscos, indique alternância de câmera entre falantes e legendas limpas sem poluir o rosto.",
  },
  {
    id: "anuncio-motion",
    label: "Anúncio Motion",
    aspectRatio: "9:16",
    tagline: "Locução limpa + cenas tipográficas dinâmicas sem legenda comum",
    aiDirective:
      "Formato Anúncio em Motion 9:16: separe texto corrido limpo de locução e monte cenas tipográficas dinâmicas integradas à voz (sem faixa comum de legenda), fechando com o CTA exato.",
  },
  {
    id: "youtube-vertical",
    label: "YouTube Shorts",
    aspectRatio: "9:16",
    tagline: "Quadro inteiro sem tela dividida, gráficos só nas áreas livres",
    aiDirective:
      "Formato YouTube Shorts 9:16 em quadro inteiro: não use tela dividida; mantenha o apresentador em quadro completo e posicione elementos gráficos compactos apenas nas áreas livres seguras.",
  },
  {
    id: "horizontal-16-9",
    label: "YouTube 16:9",
    aspectRatio: "16:9",
    tagline: "Capítulos claros, ritmo editorial e apoios visuais amplos",
    aiDirective:
      "Formato Horizontal 16:9 para YouTube ou aulas: estruture abertura, capítulos claros, apoios visuais na lateral livre e pausas de leitura confortáveis.",
  },
  {
    id: "minimalista",
    label: "Minimalista",
    aspectRatio: "9:16",
    tagline: "Estética limpa, poucos elementos e foco total na mensagem",
    aiDirective:
      "Formato Minimalista Editorial: poucos elementos em tela, tipografia refinada, respiro visual generoso, zooms muito sutis e zero excesso de efeitos.",
  },
  {
    id: "carrossel-card",
    label: "Carrossel e Card",
    aspectRatio: "4:5",
    tagline: "Capa de impacto, sequência de slides e legenda de post pronta",
    aiDirective:
      "Formato Carrossel e Card Social 4:5: entregue headline curta de capa, sequência de 5 a 7 slides objetivos em scenePlan e legenda de post com gancho forte na primeira linha.",
  },
];

export interface BrandProfilePreset {
  id: string;
  name: string;
  profile: CreatorProfile;
}

export const DEFAULT_BRAND_PRESETS: BrandProfilePreset[] = [
  {
    id: "brand-principal",
    name: "Meu Canal Principal",
    profile: { ...DEFAULT_CREATOR_PROFILE },
  },
];

export type QuickActionCategory =
  | "todos"
  | "ganchos"
  | "montagem"
  | "legendas"
  | "roteiro"
  | "motion"
  | "revisao"
  | "skill";

export type QuickActionExecutionMode = "instant-local" | "ai-generate";

export interface QuickActionDefinition {
  id: string;
  category: Exclude<QuickActionCategory, "todos" | "skill">;
  title: string;
  shortLabel: string;
  description: string;
  mode: QuickActionExecutionMode;
  requiresPromptInput?: boolean;
  inputPlaceholder?: string;
  aiGoal?: string;
  featuredOnHome?: boolean;
}

export const QUICK_ACTIONS_CATALOG: QuickActionDefinition[] = [
  {
    id: "gerar-3-ganchos",
    category: "ganchos",
    title: "Gerar 3 opções de gancho",
    shortLabel: "3 Ganchos",
    description:
      "Cria 3 aberturas com ângulos distintos (contraste, erro comum e curiosidade) sem repetir literalmente a fala.",
    mode: "ai-generate",
    aiGoal:
      "Analise a fala/contexto e proponha exatamente 3 opções de gancho curtas e fortes para os primeiros 3 segundos: 1) Contraste ou dor real, 2) Erro relevante ou causa real, 3) Curiosidade ou benefício prático. Para cada gancho, entregue texto superior curto (até 4 palavras), texto inferior complementar (até 6 palavras), frase falada de abertura e por que funciona. Indique a melhor opção no resumo.",
    featuredOnHome: true,
  },
  {
    id: "gancho-duas-caixas",
    category: "ganchos",
    title: "Gancho em duas caixas fixas",
    shortLabel: "2 Caixas Fixas",
    description:
      "Gera linha superior + linha inferior de alto contraste prontas para aplicar no topo da abertura ou no Card Social.",
    mode: "ai-generate",
    aiGoal:
      "Crie 3 combinações de abertura em duas caixas fixas (caixa superior de 2 a 4 palavras + caixa inferior de 3 a 6 palavras) com alto contraste visual e leitura imediata, sem duplicar a legenda comum.",
  },
  {
    id: "cortar-pausas-audio",
    category: "montagem",
    title: "Cortar pausas vazias (respiro 0,1s)",
    shortLabel: "Cortar Pausas",
    description:
      "Analisa o áudio real do vídeo (ou as falas da timeline), remove silêncios longos e preserva ~0,1s de respiro natural.",
    mode: "instant-local",
    featuredOnHome: true,
  },
  {
    id: "compactar-legendas-1-linha",
    category: "legendas",
    title: "Legenda limpa (1 linha · até 5 palavras)",
    shortLabel: "Legenda 1 Linha",
    description:
      "Reorganiza automaticamente as legendas do estúdio em blocos curtos de até 5 palavras sem deixar preposição solta no fim.",
    mode: "instant-local",
    featuredOnHome: true,
  },
  {
    id: "destacar-palavra-ativa",
    category: "legendas",
    title: "Destacar palavra-chave ativa por bloco",
    shortLabel: "Palavra Ativa",
    description:
      "Seleciona automaticamente a palavra de maior força em cada bloco de legenda para contraste limpo sem pular o texto.",
    mode: "instant-local",
  },
  {
    id: "destacar-3-frases",
    category: "legendas",
    title: "Destacar até 3 frases de impacto",
    shortLabel: "3 Frases de Impacto",
    description:
      "Seleciona as 3 frases mais fortes da fala para lettering especial com palavras-chave destacadas.",
    mode: "ai-generate",
    aiGoal:
      "Selecione até 3 frases de impacto curtas (2 a 5 palavras cada) diretamente sustentadas pela fala/roteiro, priorizando momentos após a abertura, e devolva em highlightsToApply com timestampSec, endSec, phrase e highlightWords.",
  },
  {
    id: "ritmo-dinamico-4s",
    category: "montagem",
    title: "Ritmo dinâmico (sem trecho parado > 4s)",
    shortLabel: "Ritmo ≤ 4s",
    description:
      "Divide trechos longos da timeline em mudanças visuais de até 4 segundos com zooms suaves e planos alternados.",
    mode: "instant-local",
    featuredOnHome: true,
  },
  {
    id: "editar-gravacao-bruta",
    category: "montagem",
    title: "Plano de corte para gravação bruta",
    shortLabel: "Editar Bruto",
    description:
      "Mapeia remoção de pausas vazias, tentativas repetidas e respiro curto (~0,1s) preservando a voz natural.",
    mode: "ai-generate",
    aiGoal:
      "Monte um plano objetivo de montagem para gravação bruta: remova pausas vazias e falsos começos mantendo a última tentativa completa, preserve sílabas e raciocínio com respiro curto (~0,1s), gere plano de cenas e 3 ganchos iniciais.",
  },
  {
    id: "preservar-cortes-prontos",
    category: "montagem",
    title: "Vídeo já cortado (só legendas e motion)",
    shortLabel: "Já Cortado",
    description:
      "Preserva cortes, duração e áudio originais, sugerindo apenas legendas, enquadramentos, B-roll e motions.",
    mode: "ai-generate",
    aiGoal:
      "Considere que a montagem e o áudio já estão aprovados e NÃO devem ser cortados nem acelerados. Proponha apenas plano de motions, B-roll pertinente, enquadramentos e 3 ganchos fiéis ao conteúdo.",
  },
  {
    id: "estrutura-corte-podcast",
    category: "montagem",
    title: "Estrutura de Corte de Podcast",
    shortLabel: "Corte Podcast",
    description:
      "Identifica viradas de diálogo, pontos de tensão e alternância de enquadramento entre apresentador e convidado.",
    mode: "ai-generate",
    aiGoal:
      "Estruture este conteúdo como um corte de podcast vertical de alta retenção: destaque a frase de abertura sem perder o contexto, marque trocas de câmera entre falantes em scenePlan e entregue 3 ganchos fiéis à conversa.",
  },
  {
    id: "roteiro-completo-post",
    category: "roteiro",
    title: "Roteiro completo + legenda do post",
    shortLabel: "Roteiro + Post",
    description:
      "Gera roteiro pronto para gravar (Situação → Virada → Ponte + CTA), 3 ganchos e legenda do post para publicar.",
    mode: "ai-generate",
    requiresPromptInput: true,
    inputPlaceholder: "Sobre qual tema ou oferta é este vídeo?",
    aiGoal:
      "Escreva um roteiro curto de até 50 segundos pronto para gravar em voz natural seguindo Situação real -> Virada prática -> Ponte para o CTA do perfil. Inclua também 3 ganchos e uma legenda de post pronta para Instagram/Reels com chamada natural na primeira linha.",
    featuredOnHome: true,
  },
  {
    id: "separar-copy-anuncio",
    category: "roteiro",
    title: "Separar copy de anúncio (só voz)",
    shortLabel: "Copy Anúncio",
    description:
      "Extrai somente o texto corrido limpo para gravação de locução + resumo de oferta, público e CTA exato.",
    mode: "ai-generate",
    requiresPromptInput: true,
    inputPlaceholder: "Cole o texto do anúncio ou descreva produto, oferta e CTA...",
    aiGoal:
      "Separe em scriptText apenas o texto corrido limpo que deve ser gravado em locução (sem rubricas técnicas). Em checklist, resuma público, oferta, chamada final e materiais necessários sem inventar números.",
  },
  {
    id: "criar-anuncio-motion",
    category: "roteiro",
    title: "Criar anúncio vertical por cenas (Motion)",
    shortLabel: "Anúncio Motion",
    description:
      "Transforma uma locução ou oferta em anúncio 9:16 com cenas tipográficas animadas, continuidade e card final.",
    mode: "ai-generate",
    requiresPromptInput: true,
    inputPlaceholder: "Descreva a oferta, público e chamada final do anúncio...",
    aiGoal:
      "Crie um anúncio vertical 9:16 guiado apenas por cenas tipográficas e motion (sem faixa comum de legenda): entregue a locução limpa em scriptText, o roteiro visual cena a cena em scenePlan com foco nos primeiros 7 segundos e o card final em hooks.",
  },
  {
    id: "carrossel-da-fala",
    category: "roteiro",
    title: "Transformar fala em Carrossel (5 a 7 slides)",
    shortLabel: "Carrossel Slides",
    description:
      "Converte o roteiro ou transcrição em capa forte + slides objetivos + legenda de post pronta para publicar.",
    mode: "ai-generate",
    aiGoal:
      "Converta o tema/transcrição em um carrossel completo de 6 slides: coloque 3 opções de capa em hooks, cada slide numerado em scenePlan (com título curto e texto de apoio) e a legenda completa do post em postCaption.",
  },
  {
    id: "plano-cenas-broll",
    category: "motion",
    title: "Plano de cenas + ideias de B-roll",
    shortLabel: "Cenas e B-Roll",
    description:
      "Monta roteiro visual cena a cena com tempo, ação gráfica, enquadramento e termos de busca para B-roll fiel.",
    mode: "ai-generate",
    aiGoal:
      "Monte um plano cena a cena completo (scenePlan) cobrindo o vídeo inteiro: tempo (timeRange), trecho da fala (line), ação visual/motion (visualAction), tipo de plano solo ou tela dividida (shotType), movimento de câmera/zoom (camera) e termo específico de B-roll fiel à fala (brollIdea).",
  },
  {
    id: "refinar-enquadramento-zoom",
    category: "motion",
    title: "Refinar enquadramento, zoom e split",
    shortLabel: "Zoom e Split",
    description:
      "Define enquadramento seguro do rosto, zooms que chegam e permanecem e passagem limpa entre solo e tela dividida.",
    mode: "ai-generate",
    aiGoal:
      "Revise o enquadramento do vídeo cena a cena em scenePlan: rosto centralizado com olhos mais altos em plano solo, centro do rosto na metade inferior em tela dividida, zooms suaves que chegam e permanecem sem vai-e-volta e áreas livres para gráficos.",
  },
  {
    id: "direcao-som-transicoes",
    category: "motion",
    title: "Direção de som e transições discretas",
    shortLabel: "Som e Transições",
    description:
      "Mapeia onde entra cada whoosh, clique e transição priorizando 100% a nitidez da voz sem poluir a fala.",
    mode: "ai-generate",
    aiGoal:
      "Crie um mapa de sound design discreto em scenePlan e checklist priorizando 100% a voz: indique exatamente onde usar whoosh sutil em mudança de quadro, clique discreto em revelação de dado e transição limpa sem mascarar palavras.",
  },
  {
    id: "adaptar-youtube-vertical",
    category: "motion",
    title: "Adaptar para YouTube Shorts (sem split)",
    shortLabel: "YouTube 9:16",
    description:
      "Mantém o apresentador em quadro inteiro com gráficos compactos apenas nas áreas livres, preservando rosto e margens.",
    mode: "ai-generate",
    aiGoal:
      "Adapte o conteúdo para YouTube Shorts vertical 9:16 em quadro inteiro (sem tela dividida), posicionando motions compactos apenas nas áreas livres sem cobrir rosto, mãos ou margens da interface do YouTube.",
  },
  {
    id: "revisao-tecnica",
    category: "revisao",
    title: "Revisão técnica antes de exportar",
    shortLabel: "Revisão Técnica",
    description:
      "Audita agora mesmo duração, legendas longas, preposições soltas, sobreposições, ritmo > 4s e Card Social.",
    mode: "instant-local",
    featuredOnHome: true,
  },
  {
    id: "ajuste-pontual",
    category: "revisao",
    title: "Ajuste pontual em um trecho",
    shortLabel: "Ajuste Pontual",
    description:
      "Corrige apenas o trecho, texto ou timing indicado sem alterar o restante da edição aprovada.",
    mode: "ai-generate",
    requiresPromptInput: true,
    inputPlaceholder: "Ex.: Entre 00:12 e 00:18, deixar a frase mais curta mantendo o resto igual",
    aiGoal:
      "Atenda exclusivamente ao ajuste pontual solicitado pelo usuário, preservando cortes, tom, identidade e trechos já aprovados. Retorne um checklist objetivo do que mudar e, se envolver legenda/texto, atualize apenas o bloco afetado.",
  },
];

export interface SkillDocFile {
  path: string;
  name: string;
  content: string;
  sizeBytes: number;
}

export interface SkillPromptButton {
  id: string;
  title: string;
  sourceFile: string;
  promptText: string;
}

export interface InstalledSkillPackage {
  id: string;
  name: string;
  sourceType: "zip" | "folder" | "files";
  installedAt: string;
  active: boolean;
  fileCount: number;
  skippedCount: number;
  summary: string;
  rulesDigest: string;
  docs: Array<{ path: string; name: string; sizeBytes: number }>;
  promptButtons: SkillPromptButton[];
}

export interface ProjectAuditItem {
  id: string;
  label: string;
  status: "ok" | "atencao" | "corrigir";
  detail: string;
  fixActionId?: "compactar-legendas-1-linha" | "ritmo-dinamico-4s";
}

export interface ProjectAuditReport {
  checkedAt: string;
  okCount: number;
  warningCount: number;
  items: ProjectAuditItem[];
}

export interface QuickActionHookOption {
  angle: string;
  topText: string;
  bottomText: string;
  openingLine: string;
  reason: string;
}

export interface QuickActionSceneItem {
  timeRange: string;
  line: string;
  visualAction: string;
  shotType: string;
  camera: string;
  brollIdea: string;
}

export interface QuickActionAiResult {
  actionId: string;
  title: string;
  summary: string;
  hooks?: QuickActionHookOption[];
  scriptText?: string;
  postCaption?: string;
  scenePlan?: QuickActionSceneItem[];
  checklist?: Array<{ label: string; tip: string }>;
  highlightsToApply?: Array<{
    timestampSec: number;
    endSec: number;
    phrase: string;
    highlightWords: string;
  }>;
}

const WEAK_TRAILING_WORDS = new Set([
  "a",
  "ao",
  "aos",
  "as",
  "com",
  "da",
  "das",
  "de",
  "do",
  "dos",
  "e",
  "em",
  "na",
  "nas",
  "no",
  "nos",
  "o",
  "os",
  "ou",
  "para",
  "pela",
  "pelo",
  "por",
  "que",
  "se",
  "sem",
  "um",
  "uma",
]);

function normalizeWordForConnectorCheck(word: string): string {
  return word
    .toLowerCase()
    .replace(/^[^a-zà-ú0-9]+|[^a-zà-ú0-9]+$/gi, "");
}

export function endsWithWeakConnector(phrase: string): boolean {
  const words = phrase.trim().split(/\s+/).filter(Boolean);
  if (words.length < 2) return false;
  const last = normalizeWordForConnectorCheck(words[words.length - 1]);
  return WEAK_TRAILING_WORDS.has(last);
}

/**
 * Splits a phrase into clean 1-line subtitle chunks of at most `maxWords` words,
 * avoiding ending any non-final chunk on a weak Portuguese preposition/connector.
 */
export function splitPhraseIntoCleanLines(phrase: string, maxWords = 5): string[] {
  const clean = phrase.replace(/\s+/g, " ").trim();
  if (!clean) return [];
  const words = clean.split(" ");
  if (words.length <= maxWords) return [clean];

  const chunks: string[] = [];
  let cursor = 0;

  while (cursor < words.length) {
    const remaining = words.length - cursor;
    if (remaining <= maxWords) {
      chunks.push(words.slice(cursor).join(" "));
      break;
    }

    let take = maxWords;
    // Prefer balanced split when only a couple words would be stranded at the end
    if (remaining === maxWords + 1 && maxWords >= 4) {
      take = Math.ceil(remaining / 2);
    }

    // Avoid ending the chunk with a weak Portuguese connector if we can pull back by 1 word
    const candidateLast = normalizeWordForConnectorCheck(words[cursor + take - 1]);
    if (WEAK_TRAILING_WORDS.has(candidateLast) && take > 2) {
      take -= 1;
    }

    chunks.push(words.slice(cursor, cursor + take).join(" "));
    cursor += take;
  }

  return chunks;
}

function pickHighlightWordsForChunk(chunk: string, originalHighlight: string): string {
  const origWords = originalHighlight
    .split(/\s+/)
    .map((w) => normalizeWordForConnectorCheck(w))
    .filter(Boolean);
  const chunkWords = chunk.split(/\s+/).filter(Boolean);
  if (origWords.length > 0) {
    const matched = chunkWords.filter((w) =>
      origWords.includes(normalizeWordForConnectorCheck(w))
    );
    if (matched.length > 0) {
      return matched.slice(0, 2).join(" ");
    }
  }
  const strong = chunkWords.filter(
    (w) => normalizeWordForConnectorCheck(w).length >= 4 && !WEAK_TRAILING_WORDS.has(normalizeWordForConnectorCheck(w))
  );
  if (strong.length > 0) {
    return strong[strong.length - 1].replace(/[.,!?;:]+$/, "");
  }
  return chunkWords[chunkWords.length - 1]?.replace(/[.,!?;:]+$/, "") ?? "";
}

/**
 * Instant 1-click studio action: compacts captions into 1-line blocks (<= 5 words)
 * with evenly distributed timestamps and zero dangling connectors.
 */
export function compactCaptionsToOneLine(
  highlights: HighlightPhrase[],
  durationSec: number,
  maxWords = 5
): HighlightPhrase[] {
  const out: HighlightPhrase[] = [];
  const safeDuration = Math.max(1, durationSec);

  highlights.forEach((hl, idx) => {
    const chunks = splitPhraseIntoCleanLines(hl.phrase, maxWords);
    if (chunks.length === 0) return;

    const start = Math.max(0, hl.timestampSec);
    const nextStart = highlights[idx + 1]?.timestampSec;
    const rawEnd =
      typeof hl.endSec === "number" && hl.endSec > start
        ? hl.endSec
        : Math.min(safeDuration, nextStart ? Math.min(nextStart - 0.05, start + 3.4) : start + 3.4);
    const end = Math.max(start + 0.5, Math.min(safeDuration, rawEnd));
    const span = end - start;
    const totalChars = chunks.reduce((acc, c) => acc + c.length, 0) || 1;

    let runningStart = start;
    chunks.forEach((chunk, chunkIdx) => {
      const share = (chunk.length / totalChars) * span;
      const chunkStart = Math.round(runningStart * 100) / 100;
      const chunkEnd =
        chunkIdx === chunks.length - 1
          ? Math.round(end * 100) / 100
          : Math.round((runningStart + share) * 100) / 100;
      runningStart += share;

      out.push({
        id: chunks.length === 1 ? hl.id : `${hl.id}-c${chunkIdx}`,
        timestampSec: chunkStart,
        endSec: Math.max(chunkStart + 0.35, chunkEnd),
        phrase: chunk,
        highlightWords: pickHighlightWordsForChunk(chunk, hl.highlightWords),
        kicker: hl.kicker,
        emotion: hl.emotion,
        reason: hl.reason,
      });
    });
  });

  return out.sort((a, b) => a.timestampSec - b.timestampSec);
}

const DYNAMIC_PACE_ACTIONS = [
  "Plano médio com aproximação suave (100% -> 108%)",
  "Corte de ênfase com mudança editorial de enquadramento",
  "Apoio visual / card de destaque na área superior livre",
  "Retorno ao plano principal com leitura limpa da legenda",
];

/**
 * Instant 1-click studio action: guarantees no cut segment remains visually static
 * for longer than `maxStaticGapSec` seconds (default 4s).
 */
export function applyDynamicPacingCuts(
  cuts: TimelineCut[],
  durationSec: number,
  maxStaticGapSec = 4
): TimelineCut[] {
  const safeDuration = Math.max(2, Math.min(60, Math.round(durationSec * 10) / 10));
  const sourceCuts: TimelineCut[] =
    cuts.length > 0
      ? cuts
      : [
          {
            id: "base-0",
            startSec: 0,
            endSec: safeDuration,
            label: "Bloco principal",
            action: DYNAMIC_PACE_ACTIONS[0],
            pacing: "Ritmo dinâmico",
          },
        ];

  const result: TimelineCut[] = [];
  let seq = 0;

  for (const cut of sourceCuts) {
    const start = Math.max(0, Math.min(safeDuration, cut.startSec));
    const end = Math.max(start, Math.min(safeDuration, cut.endSec));
    const span = end - start;
    if (span <= 0.1) continue;

    if (span <= maxStaticGapSec) {
      result.push({
        ...cut,
        id: `pace-${seq++}`,
        startSec: Math.round(start * 10) / 10,
        endSec: Math.round(end * 10) / 10,
      });
      continue;
    }

    const parts = Math.ceil(span / maxStaticGapSec);
    const step = span / parts;
    for (let i = 0; i < parts; i++) {
      const partStart = Math.round((start + i * step) * 10) / 10;
      const partEnd =
        i === parts - 1
          ? Math.round(end * 10) / 10
          : Math.round((start + (i + 1) * step) * 10) / 10;
      result.push({
        id: `pace-${seq++}`,
        startSec: partStart,
        endSec: partEnd,
        label: parts > 1 ? `${cut.label} (${i + 1}/${parts})` : cut.label,
        action: DYNAMIC_PACE_ACTIONS[(seq - 1) % DYNAMIC_PACE_ACTIONS.length],
        pacing: `≤ ${maxStaticGapSec}s por ação visual`,
      });
    }
  }

  return result;
}

/**
 * Deterministic technical audit of the live video project before exporting.
 */
export function auditProjectQuality(
  project: VideoProjectState,
  socialCard?: SocialCardState
): ProjectAuditReport {
  const items: ProjectAuditItem[] = [];

  // 1. Clip duration <= 60s
  if (project.videoDurationSec > 60) {
    items.push({
      id: "duration",
      label: "Duração social (até 60s)",
      status: "atencao",
      detail: `O vídeo tem ${Math.round(project.videoDurationSec)}s; a exportação social usa os primeiros 60s.`,
    });
  } else {
    items.push({
      id: "duration",
      label: "Duração social (até 60s)",
      status: "ok",
      detail: `Duração dentro do limite (${Math.round(project.videoDurationSec)}s).`,
    });
  }

  // 2. Captions <= 5 words & no dangling connectors
  const longCaptions = project.highlights.filter(
    (h) => h.phrase.trim().split(/\s+/).filter(Boolean).length > 5
  );
  const danglingCaptions = project.highlights.filter((h) => endsWithWeakConnector(h.phrase));
  if (project.highlights.length === 0) {
    items.push({
      id: "captions-presence",
      label: "Legendas sincronizadas",
      status: "corrigir",
      detail: "Nenhuma frase de legenda cadastrada ainda. Use a transcrição ou adicione frases.",
    });
  } else if (longCaptions.length > 0 || danglingCaptions.length > 0) {
    const reasons: string[] = [];
    if (longCaptions.length > 0) {
      reasons.push(`${longCaptions.length} bloco(s) com mais de 5 palavras`);
    }
    if (danglingCaptions.length > 0) {
      reasons.push(`${danglingCaptions.length} bloco(s) terminando com preposição/conectivo solto`);
    }
    items.push({
      id: "captions-length",
      label: "Leitura limpa (1 linha · até 5 palavras)",
      status: "corrigir",
      detail: `${reasons.join(" e ")}. Clique em "Corrigir agora" para compactar automaticamente.`,
      fixActionId: "compactar-legendas-1-linha",
    });
  } else {
    items.push({
      id: "captions-length",
      label: "Leitura limpa (1 linha · até 5 palavras)",
      status: "ok",
      detail: `Todos os ${project.highlights.length} blocos estão curtos e bem agrupados.`,
    });
  }

  // 3. Caption overlap check
  const sorted = [...project.highlights].sort((a, b) => a.timestampSec - b.timestampSec);
  let overlaps = 0;
  for (let i = 0; i < sorted.length - 1; i++) {
    const currentEnd = sorted[i].endSec ?? sorted[i].timestampSec + 3.2;
    if (currentEnd > sorted[i + 1].timestampSec + 0.05) {
      overlaps += 1;
    }
  }
  items.push({
    id: "captions-overlap",
    label: "Sobreposição de legendas",
    status: overlaps > 0 ? "atencao" : "ok",
    detail:
      overlaps > 0
        ? `${overlaps} transição(ões) com legendas encavaladas. Compactar legendas ajusta as janelas.`
        : "Nenhuma sobreposição detectada entre blocos consecutivos.",
    ...(overlaps > 0 ? { fixActionId: "compactar-legendas-1-linha" as const } : {}),
  });

  // 4. Dynamic visual rhythm <= 4s
  const slowCuts = project.cuts.filter((c) => c.endSec - c.startSec > 4.2);
  if (project.cuts.length === 0 || slowCuts.length > 0) {
    items.push({
      id: "pacing-4s",
      label: "Ritmo visual (máximo 4s parado)",
      status: "atencao",
      detail:
        project.cuts.length === 0
          ? "Sem marcações de ritmo na timeline. Aplique o ritmo dinâmico em 1 clique."
          : `${slowCuts.length} trecho(s) ultrapassam 4 segundos sem mudança de enquadramento ou apoio.`,
      fixActionId: "ritmo-dinamico-4s",
    });
  } else {
    items.push({
      id: "pacing-4s",
      label: "Ritmo visual (máximo 4s parado)",
      status: "ok",
      detail: `${project.cuts.length} marcações distribuídas com mudanças frequentes de ritmo.`,
    });
  }

  // 5. Social card readiness
  if (socialCard) {
    const hasQuote = socialCard.quote.trim().length >= 8;
    const hasCaption = socialCard.postCaption.trim().length >= 12;
    items.push({
      id: "social-card",
      label: "Card Social e legenda do post",
      status: hasQuote && hasCaption ? "ok" : "atencao",
      detail:
        hasQuote && hasCaption
          ? "Frase de capa e legenda do post preenchidas para publicação."
          : "Preencha a frase principal ou gere a legenda do post para publicar junto com o vídeo.",
    });
  }

  const okCount = items.filter((i) => i.status === "ok").length;
  const warningCount = items.length - okCount;

  return {
    checkedAt: new Date().toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    }),
    okCount,
    warningCount,
    items,
  };
}

// ============================================================================
// Skill Package Parser (.zip / Folder / Markdown / JSON) — Pure & Safe
// ============================================================================

const SUPPORTED_TEXT_EXTENSIONS = [".md", ".markdown", ".txt", ".json", ".csv"];
const IGNORED_PATH_SEGMENTS = ["__macosx", "node_modules", ".git", ".ds_store"];

export function sanitizeSkillPath(rawPath: string): string {
  const normalized = rawPath.replace(/\\/g, "/").replace(/^\/+/, "");
  const segments = normalized
    .split("/")
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && s !== "." && s !== "..");
  return segments.join("/");
}

export function isSupportedSkillTextFile(rawPath: string): boolean {
  const safe = sanitizeSkillPath(rawPath);
  if (!safe) return false;
  const lower = safe.toLowerCase();
  const segments = lower.split("/");
  if (segments.some((seg) => IGNORED_PATH_SEGMENTS.includes(seg) || seg.startsWith("._"))) {
    return false;
  }
  return SUPPORTED_TEXT_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

function cleanMarkdownTitle(raw: string): string {
  return raw
    .replace(/^#+\s*/, "")
    .replace(/\*\*/g, "")
    .replace(/`/g, "")
    .replace(/^\d+[\.\)\-:\s]+/, "")
    .trim();
}

/**
 * Extracts actionable 1-click prompt buttons from uploaded Skill markdown files.
 * Works with generic SKILL.md, prompt guides (headings like "## PROMPT 01", "### ..."),
 * or JSON prompt arrays — without executing any scripts.
 */
export function extractPromptButtonsFromDocs(docs: SkillDocFile[]): SkillPromptButton[] {
  const buttons: SkillPromptButton[] = [];
  const seenTitles = new Set<string>();

  const pushButton = (title: string, promptText: string, sourceFile: string) => {
    const cleanTitle = cleanMarkdownTitle(title).slice(0, 64);
    const cleanPrompt = promptText.trim().slice(0, 1400);
    if (cleanTitle.length < 3 || cleanPrompt.length < 24) return;
    const key = cleanTitle.toLowerCase();
    if (seenTitles.has(key)) return;
    seenTitles.add(key);
    buttons.push({
      id: `skill-btn-${buttons.length + 1}`,
      title: cleanTitle,
      sourceFile,
      promptText: cleanPrompt,
    });
  };

  // Prioritize prompt-oriented docs first, then SKILL.md, then remaining markdowns
  const ordered = [...docs].sort((a, b) => {
    const score = (d: SkillDocFile) => {
      const n = d.name.toLowerCase();
      if (n.includes("prompt")) return 0;
      if (n === "skill.md") return 1;
      if (n.endsWith(".md")) return 2;
      return 3;
    };
    return score(a) - score(b);
  });

  for (const doc of ordered) {
    if (buttons.length >= 24) break;
    const lower = doc.name.toLowerCase();

    if (lower.endsWith(".json")) {
      try {
        const parsed = JSON.parse(doc.content);
        if (Array.isArray(parsed)) {
          for (const item of parsed) {
            if (item && typeof item === "object") {
              const t = String(item.title ?? item.name ?? item.nome ?? "");
              const p = String(item.prompt ?? item.instruction ?? item.descricao ?? "");
              if (t && p) pushButton(t, p, doc.name);
            }
          }
        }
      } catch {
        // ignore invalid JSON
      }
      continue;
    }

    if (!lower.endsWith(".md") && !lower.endsWith(".markdown") && !lower.endsWith(".txt")) {
      continue;
    }

    // Parse markdown sections headed by ## or ###
    const beforeDocCount = buttons.length;
    const lines = doc.content.split(/\r?\n/);
    let currentTitle = "";
    let currentBody: string[] = [];

    const flush = () => {
      if (!currentTitle) return;
      const bodyText = currentBody.join("\n").trim();
      const lowerTitle = currentTitle.toLowerCase();
      const isMetaHeading =
        lowerTitle.includes("licença") ||
        lowerTitle.includes("licenca") ||
        lowerTitle.includes("changelog") ||
        lowerTitle.includes("versão") ||
        lowerTitle.includes("terceiros") ||
        lowerTitle.includes("instalação") ||
        lowerTitle.includes("instalacao");
      if (!isMetaHeading && bodyText.length >= 30) {
        // Prefer fenced code block inside section if present (often the exact copyable prompt)
        const fencedMatch = bodyText.match(/```(?:\w+)?\n([\s\S]*?)```/);
        const promptCandidate = fencedMatch ? fencedMatch[1].trim() : bodyText;
        pushButton(currentTitle, promptCandidate, doc.name);
      }
      currentTitle = "";
      currentBody = [];
    };

    for (const line of lines) {
      const headingMatch = line.match(/^#{2,3}\s+(.+)$/);
      if (headingMatch) {
        flush();
        currentTitle = headingMatch[1].trim();
      } else if (currentTitle) {
        currentBody.push(line);
      }
    }
    flush();

    // If a markdown file had no ## headings extracted but is a short focused guide (like reels.md / podcast.md),
    // expose the file itself as a 1-click mode button
    const h1Match = doc.content.match(/^#\s+(.+)$/m);
    if (
      buttons.length === beforeDocCount &&
      h1Match &&
      buttons.length < 24 &&
      doc.content.length >= 80 &&
      !lower.includes("licen") &&
      !lower.includes("changelog") &&
      !lower.includes("leia-me")
    ) {
      const firstBody = doc.content.replace(/^---[\s\S]*?---/, "").trim();
      pushButton(h1Match[1], firstBody, doc.name);
    }
  }

  return buttons.slice(0, 24);
}

/**
 * Builds an InstalledSkillPackage from extracted text documents.
 * Truncates rulesDigest cleanly so localStorage and AI requests stay fast.
 */
export function buildSkillPackageFromFiles(params: {
  name: string;
  sourceType: "zip" | "folder" | "files";
  docs: SkillDocFile[];
  skippedCount?: number;
}): InstalledSkillPackage {
  const { docs, sourceType, skippedCount = 0 } = params;
  const cleanName = params.name
    .replace(/\.zip$/i, "")
    .replace(/[_-]+/g, " ")
    .trim() || "Skill personalizada";

  // Detect SKILL.md frontmatter name/description if present
  const skillMd = docs.find((d) => d.name.toLowerCase() === "skill.md");
  let detectedName = cleanName;
  let detectedSummary = "";

  if (skillMd) {
    const frontmatter = skillMd.content.match(/^---\s*\n([\s\S]*?)\n---/);
    if (frontmatter) {
      const nameMatch = frontmatter[1].match(/^name:\s*["']?([^"'\n]+)["']?/m);
      const descMatch = frontmatter[1].match(/^description:\s*["']?([^"'\n]+)["']?/m);
      if (nameMatch?.[1]?.trim()) detectedName = nameMatch[1].trim();
      if (descMatch?.[1]?.trim()) detectedSummary = descMatch[1].trim();
    }
  }

  if (!detectedSummary) {
    detectedSummary = `${docs.length} arquivo(s) de instruções importados no seu navegador para guiar as ações de 1 clique.`;
  }

  const promptButtons = extractPromptButtonsFromDocs(docs);

  // Build compact rules digest prioritizing SKILL.md + core markdown docs (max ~4500 chars)
  const priorityDocs = [...docs].sort((a, b) => {
    const rank = (d: SkillDocFile) => {
      const n = d.name.toLowerCase();
      if (n === "skill.md") return 0;
      if (n.includes("metodo") || n.includes("nucleo") || n.includes("prompt")) return 1;
      if (n.endsWith(".md")) return 2;
      return 3;
    };
    return rank(a) - rank(b);
  });

  const digestParts: string[] = [];
  let charBudget = 4500;
  for (const doc of priorityDocs) {
    if (charBudget <= 120) break;
    const stripped = doc.content
      .replace(/^---[\s\S]*?---/, "")
      .replace(/\r\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
    if (!stripped) continue;
    const slice = stripped.slice(0, Math.min(1200, charBudget));
    digestParts.push(`[${doc.name}]\n${slice}`);
    charBudget -= slice.length + doc.name.length + 6;
  }

  return {
    id: `skill-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: detectedName,
    sourceType,
    installedAt: new Date().toISOString(),
    active: true,
    fileCount: docs.length,
    skippedCount,
    summary: detectedSummary.slice(0, 220),
    rulesDigest: digestParts.join("\n\n").slice(0, 4800),
    docs: docs.slice(0, 80).map((d) => ({
      path: d.path,
      name: d.name,
      sizeBytes: d.sizeBytes,
    })),
    promptButtons,
  };
}

export function buildSkillAiContext(
  activeSkill: InstalledSkillPackage | null,
  profile: CreatorProfile,
  formatMode?: CorteVibeFormatMode
): string {
  const parts: string[] = [];

  if (formatMode) {
    parts.push(
      `MODO DE PRODUÇÃO CORTEVIBE (${formatMode.label} · ${formatMode.aspectRatio}):\n${formatMode.aiDirective}`
    );
  }

  const profileLines = [
    profile.niche && `Nicho: ${profile.niche}`,
    profile.audience && `Público: ${profile.audience}`,
    profile.goal && `Objetivo: ${profile.goal}`,
    profile.tone && `Tom: ${profile.tone}`,
    `Tema visual: ${profile.visualTheme === "claro" ? "Claro editorial" : "Escuro alto contraste"} (${profile.accentColor})`,
    `Velocidade preferida: ${profile.speed}`,
    `Música: ${
      profile.musicPreference === "sem-musica"
        ? "Sem música (voz pura)"
        : profile.musicPreference === "suave"
        ? "Trilha suave ao fundo"
        : "Trilha energética com ducking"
    }`,
    profile.cta && `CTA final exato: ${profile.cta}`,
  ].filter(Boolean);

  if (profileLines.length > 0) {
    parts.push(`PERFIL DO CRIADOR:\n${profileLines.join("\n")}`);
  }

  if (activeSkill && activeSkill.rulesDigest.trim()) {
    parts.push(
      `EXTENSÃO ATIVA DO USUÁRIO (${activeSkill.name}):\n${activeSkill.rulesDigest.slice(0, 3200)}`
    );
  }

  return parts.join("\n\n");
}

/**
 * Clean-room active-word highlighter: guarantees every caption block highlights
 * its highest-impact content word (skipping weak Portuguese connectors) without
 * altering text or layout.
 */
export function applyActiveWordHighlights(highlights: HighlightPhrase[]): HighlightPhrase[] {
  return highlights.map((hl) => {
    const words = hl.phrase.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) return hl;
    const contentWords = words.filter((w) => {
      const norm = normalizeWordForConnectorCheck(w);
      return norm.length >= 4 && !WEAK_TRAILING_WORDS.has(norm);
    });
    const best =
      contentWords.length > 0
        ? contentWords.reduce((longest, curr) =>
            normalizeWordForConnectorCheck(curr).length >=
            normalizeWordForConnectorCheck(longest).length
              ? curr
              : longest
          )
        : words[words.length - 1];
    return {
      ...hl,
      highlightWords: best.replace(/[.,!?;:()"]+$/g, "").replace(/^[("]+/g, ""),
    };
  });
}

/**
 * Converts clean speech segments (from Web Audio silence analysis) into
 * CorteVibe TimelineCut blocks preserving ~0.1s breathing transitions.
 */
export function buildJumpCutsFromSpeechSegments(
  segments: Array<{ startSec: number; endSec: number }>,
  durationSec: number
): TimelineCut[] {
  const safeDuration = Math.max(1, Math.min(60, Math.round(durationSec * 10) / 10));
  return segments
    .filter((s) => s.endSec > s.startSec + 0.15)
    .map((seg, idx) => ({
      id: `jump-${idx}`,
      startSec: Math.max(0, Math.round(seg.startSec * 100) / 100),
      endSec: Math.min(safeDuration, Math.round(seg.endSec * 100) / 100),
      label: `Fala limpa ${idx + 1}`,
      action:
        idx === 0
          ? "Abertura sem silêncio inicial (respiro 0,1s)"
          : idx % 2 === 1
          ? "Corte seco na respiração + zoom suave 106%"
          : "Retorno limpo sem pausa morta (respiro 0,1s)",
      pacing: "Corte de pausa (0,1s)",
    }));
}

/**
 * Fallback pause-trimmer when editing a demo/script project without a decoded local audio buffer:
 * derives clean speech-synced jump-cuts directly from the active spoken highlight windows.
 */
export function buildSmartPauseCutsFromHighlights(
  highlights: HighlightPhrase[],
  durationSec: number
): TimelineCut[] {
  const safeDuration = Math.max(2, Math.min(60, Math.round(durationSec * 10) / 10));
  if (highlights.length === 0) {
    return applyDynamicPacingCuts([], safeDuration, 3.5);
  }
  const sorted = [...highlights].sort((a, b) => a.timestampSec - b.timestampSec);
  const segments = sorted.map((hl, idx) => {
    const startSec = Math.max(0, hl.timestampSec - 0.05);
    const nextStart = sorted[idx + 1]?.timestampSec;
    const rawEnd =
      typeof hl.endSec === "number" && hl.endSec > hl.timestampSec
        ? hl.endSec + 0.05
        : Math.min(safeDuration, nextStart ? Math.min(nextStart - 0.05, hl.timestampSec + 3.2) : hl.timestampSec + 3.2);
    return {
      startSec,
      endSec: Math.min(safeDuration, Math.max(startSec + 0.4, rawEnd)),
    };
  });
  return buildJumpCutsFromSpeechSegments(segments, safeDuration);
}

/**
 * Exports a clean, 100% CorteVibe-branded Markdown production brief with approved
 * profile, format, hooks, script, post caption, scene plan, and technical audit.
 */
export function buildAgentProjectBriefMarkdown(params: {
  project: VideoProjectState;
  profile: CreatorProfile;
  formatMode: CorteVibeFormatMode;
  latestResult: QuickActionAiResult | null;
  auditReport: ProjectAuditReport | null;
}): string {
  const { project, profile, formatMode, latestResult, auditReport } = params;
  const lines: string[] = [
    `# Plano de Produção — CorteVibe Studio`,
    ``,
    `- **Projeto:** ${project.videoTitle || "Sem título"}`,
    `- **Formato:** ${formatMode.label} (${formatMode.aspectRatio})`,
    `- **Duração:** ${Math.round(project.videoDurationSec)}s`,
    `- **Nicho:** ${profile.niche || "Geral"}`,
    `- **Público:** ${profile.audience || "Não informado"}`,
    `- **Tom:** ${profile.tone}`,
    `- **CTA Final:** ${profile.cta}`,
    ``,
  ];

  if (latestResult) {
    lines.push(`## Última Direção do Agente (${latestResult.title})`);
    lines.push(latestResult.summary);
    lines.push("");

    if (latestResult.hooks && latestResult.hooks.length > 0) {
      lines.push(`### Opções de Gancho`);
      latestResult.hooks.forEach((h, i) => {
        lines.push(
          `${i + 1}. **${h.angle}** — Topo: "${h.topText}" | Base: "${h.bottomText}" | Fala: "${h.openingLine}" (${h.reason})`
        );
      });
      lines.push("");
    }

    if (latestResult.scriptText) {
      lines.push(`### Roteiro / Locução`);
      lines.push(latestResult.scriptText);
      lines.push("");
    }

    if (latestResult.postCaption) {
      lines.push(`### Legenda do Post`);
      lines.push(latestResult.postCaption);
      lines.push("");
    }

    if (latestResult.scenePlan && latestResult.scenePlan.length > 0) {
      lines.push(`### Plano de Cenas`);
      latestResult.scenePlan.forEach((s) => {
        lines.push(
          `- **${s.timeRange}** (${s.shotType}) — Fala: "${s.line}" | Motion: ${s.visualAction} | Câmera: ${s.camera} | B-Roll: ${s.brollIdea}`
        );
      });
      lines.push("");
    }
  }

  if (project.highlights.length > 0) {
    lines.push(`## Legendas Sincronizadas (${project.highlights.length} blocos)`);
    project.highlights.forEach((h) => {
      lines.push(
        `- [${h.timestampSec.toFixed(1)}s – ${(h.endSec ?? h.timestampSec + 3).toFixed(1)}s] ${h.phrase} *(destaque: ${h.highlightWords || "—"})*`
      );
    });
    lines.push("");
  }

  if (auditReport) {
    lines.push(`## Revisão Técnica (${auditReport.okCount} OK · ${auditReport.warningCount} ajustes)`);
    auditReport.items.forEach((item) => {
      lines.push(`- [${item.status.toUpperCase()}] **${item.label}**: ${item.detail}`);
    });
    lines.push("");
  }

  lines.push(`---`);
  lines.push(`Gerado pelo Agente Editor CorteVibe.`);
  return lines.join("\n");
}

