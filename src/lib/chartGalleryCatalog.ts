import type { ChartType } from "./types";

export type ChartGalleryCategory =
  | "Todos"
  | "Barras & Colunas"
  | "Pizza & Anéis"
  | "Linhas & Curvas"
  | "3D & Infográficos";

export interface ChartGalleryModel {
  id: ChartType;
  name: string;
  category: Exclude<ChartGalleryCategory, "Todos">;
  styleLabel: string;
  description: string;
  recommendedMotionId:
    | "revelacao-barras"
    | "traco-horizontal"
    | "fatiado-colunas"
    | "giro-radial"
    | "foco-cinema"
    | "batida-ritmo";
  accentHex: string;
}

export const CHART_GALLERY_CATEGORIES: ChartGalleryCategory[] = [
  "Todos",
  "Barras & Colunas",
  "Pizza & Anéis",
  "Linhas & Curvas",
  "3D & Infográficos",
];

export const CHART_GALLERY_MODELS: ChartGalleryModel[] = [
  // 1. Barras & Colunas (5)
  {
    id: "bar",
    name: "Barras Agrupadas",
    category: "Barras & Colunas",
    styleLabel: "Infográfico Clássico",
    description: "Colunas comparativas lado a lado com valores no topo para rankings e evolução.",
    recommendedMotionId: "revelacao-barras",
    accentHex: "#0EA5E9",
  },
  {
    id: "segmented-blocks",
    name: "Colunas em Blocos",
    category: "Barras & Colunas",
    styleLabel: "Segmentado · Editorial",
    description: "Colunas construídas por bloquinhos empilhados estilo infográfico de revista.",
    recommendedMotionId: "fatiado-colunas",
    accentHex: "#C4E01B",
  },
  {
    id: "arrow-bars",
    name: "Barras Pontiagudas",
    category: "Barras & Colunas",
    styleLabel: "Setas de Crescimento",
    description: "Colunas verticais com topo em ponta direcional para destacar metas e altas.",
    recommendedMotionId: "revelacao-barras",
    accentHex: "#14B8A6",
  },
  {
    id: "horizontal",
    name: "Barras Horizontais",
    category: "Barras & Colunas",
    styleLabel: "Ranking Comparativo",
    description: "Barras horizontais duplas de leitura rápida para comparar categorias longas.",
    recommendedMotionId: "traco-horizontal",
    accentHex: "#0EA5E9",
  },
  {
    id: "stacked-horizontal",
    name: "Barras Empilhadas 100%",
    category: "Barras & Colunas",
    styleLabel: "Satisfação & Proporção",
    description: "Faixas horizontais proporcionais em cores distintas para pesquisas e distribuição.",
    recommendedMotionId: "traco-horizontal",
    accentHex: "#10B981",
  },

  // 2. Pizza & Anéis (5)
  {
    id: "donut",
    name: "Rosca com Callout",
    category: "Pizza & Anéis",
    styleLabel: "Percentual com Legenda",
    description: "Anel espesso com total central e legenda lateral detalhada com porcentagens.",
    recommendedMotionId: "giro-radial",
    accentHex: "#0EA5E9",
  },
  {
    id: "pie-exploded",
    name: "Pizza Destacada",
    category: "Pizza & Anéis",
    styleLabel: "Fatia Principal Explodida",
    description: "Pizza com a maior fatia destacada para chamar atenção imediata ao dado líder.",
    recommendedMotionId: "giro-radial",
    accentHex: "#C4E01B",
  },
  {
    id: "nightingale",
    name: "Pizza Radial (Nightingale)",
    category: "Pizza & Anéis",
    styleLabel: "Infográfico Multirraio",
    description: "Fatias radiais com raios proporcionais ao valor e linhas de chamada externas.",
    recommendedMotionId: "giro-radial",
    accentHex: "#F97316",
  },
  {
    id: "concentric-rings",
    name: "Anéis Concêntricos",
    category: "Pizza & Anéis",
    styleLabel: "Arcos de Progresso",
    description: "Múltiplos arcos circulares aninhados comparando até 4 indicadores em paralelo.",
    recommendedMotionId: "giro-radial",
    accentHex: "#06B6D4",
  },
  {
    id: "radial",
    name: "Anel de Meta (64% Value)",
    category: "Pizza & Anéis",
    styleLabel: "Indicador Segmentado",
    description: "Anel de progresso segmentado com percentual gigante no centro e medidores laterais.",
    recommendedMotionId: "giro-radial",
    accentHex: "#14B8A6",
  },

  // 3. Linhas & Curvas (5)
  {
    id: "area",
    name: "Área em Camadas",
    category: "Linhas & Curvas",
    styleLabel: "Gradiente Contínuo",
    description: "Duas camadas de área translúcida destacando ganho e tendência ao longo do tempo.",
    recommendedMotionId: "traco-horizontal",
    accentHex: "#0EA5E9",
  },
  {
    id: "line-nodes",
    name: "Linhas com Marcadores",
    category: "Linhas & Curvas",
    styleLabel: "Comparação Temporal",
    description: "Linhas limpas com nós circulares vazados evidenciando cada ponto da série.",
    recommendedMotionId: "traco-horizontal",
    accentHex: "#C4E01B",
  },
  {
    id: "lollipop-curve",
    name: "Curva com Pinos (%)",
    category: "Linhas & Curvas",
    styleLabel: "Escalada Progressiva",
    description: "Curva crescente fatiada em cores com pinos verticais e porcentagens alinhadas no topo.",
    recommendedMotionId: "fatiado-colunas",
    accentHex: "#C4E01B",
  },
  {
    id: "combo-bar-line",
    name: "Combo Barras + Linha",
    category: "Linhas & Curvas",
    styleLabel: "Volume + Tendência",
    description: "Combina colunas de volume com linha azul suave de tendência sobreposta.",
    recommendedMotionId: "traco-horizontal",
    accentHex: "#38BDF8",
  },
  {
    id: "triangle-peaks",
    name: "Picos Triangulares",
    category: "Linhas & Curvas",
    styleLabel: "Montanhas Geométricas",
    description: "Triângulos sobrepostos de alto contraste para destacar picos e recordes.",
    recommendedMotionId: "fatiado-colunas",
    accentHex: "#06B6D4",
  },

  // 4. 3D & Infográficos (5)
  {
    id: "funnel",
    name: "Funil 3D em Camadas",
    category: "3D & Infográficos",
    styleLabel: "Conversão 3D Elíptica",
    description: "Funil tridimensional em anéis elípticos degradê ideal para etapas de vendas e retenção.",
    recommendedMotionId: "revelacao-barras",
    accentHex: "#8B5CF6",
  },
  {
    id: "pyramid",
    name: "Pirâmide em Camadas",
    category: "3D & Infográficos",
    styleLabel: "Hierarquia Triangular",
    description: "Pirâmide estratificada em 4 faixas percentuais para níveis, público ou prioridades.",
    recommendedMotionId: "revelacao-barras",
    accentHex: "#C4E01B",
  },
  {
    id: "isometric-3d",
    name: "Colunas Isométricas 3D",
    category: "3D & Infográficos",
    styleLabel: "Blocos 3D Transparentes",
    description: "Pilares isométricos tridimensionais com luz lateral e rótulos em destaque.",
    recommendedMotionId: "fatiado-colunas",
    accentHex: "#F97316",
  },
  {
    id: "cylinders-3d",
    name: "Cilindros 3D Translúcidos",
    category: "3D & Infográficos",
    styleLabel: "Tubos de Vidro 3D",
    description: "Cilindros 3D semitransparentes com nível interno preenchido proporcionalmente.",
    recommendedMotionId: "revelacao-barras",
    accentHex: "#06B6D4",
  },
  {
    id: "radar-blob",
    name: "Radar Orgânico",
    category: "3D & Infográficos",
    styleLabel: "Mapa Multieixos Gradiente",
    description: "Forma orgânica translúcida sobre teia radial para comparar múltiplos atributos.",
    recommendedMotionId: "foco-cinema",
    accentHex: "#6366F1",
  },
];

export function filterChartGalleryModels(
  category: ChartGalleryCategory
): ChartGalleryModel[] {
  if (category === "Todos") return CHART_GALLERY_MODELS;
  return CHART_GALLERY_MODELS.filter((m) => m.category === category);
}

export function getChartGalleryModelById(id: ChartType): ChartGalleryModel {
  return CHART_GALLERY_MODELS.find((m) => m.id === id) ?? CHART_GALLERY_MODELS[0];
}
