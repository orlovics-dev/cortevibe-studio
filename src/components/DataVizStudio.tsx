import { useEffect, useRef, useState } from "react";
import {
  ArrowDownUp,
  BarChart3,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Film,
  ImageDown,
  Layers,
  Loader2,
  Moon,
  Play,
  Plus,
  Sparkles,
  Square,
  Sun,
  Trash2,
  Upload,
} from "lucide-react";
import {
  addTableRow,
  getTableSummary,
  removeTableRow,
  sortTableRows,
  tableToCsv,
  updateTableRow,
} from "../lib/studioEngine";
import {
  computeTableAnimationState,
  exportTableAlphaPng,
  getAlphaCanvasDimensions,
  paintAlphaTableFrame,
  renderTableAlphaVideo,
  type AlphaTableOrientation,
  type AlphaTableStyle,
  type RenderedTableAlphaVideo,
} from "../lib/tableAlphaRenderer";
import { getChartGalleryModelById } from "../lib/chartGalleryCatalog";
import type { ChartMotionModelId } from "../lib/chartMotionRenderer";
import type { ChartType, DataVizSpec } from "../lib/types";
import { ChartModelGallery } from "./ChartModelGallery";
import { InfographicChart, type InfographicTheme } from "./InfographicChart";
import { UploadedChartMotionStudio } from "./UploadedChartMotionStudio";

interface DataVizStudioProps {
  spec: DataVizSpec;
  chartType: ChartType;
  isGenerating: boolean;
  error: string | null;
  onChangeSpec: (next: DataVizSpec) => void;
  onChangeChartType: (type: ChartType) => void;
  onGenerateWithAI: (prompt: string, chartType: ChartType, imageDataUrl?: string) => void;
}

const ALPHA_STYLES: Array<{ id: AlphaTableStyle; label: string; hint: string }> = [
  { id: "glass-dark", label: "Vidro Escuro (Alpha)", hint: "Card translúcido escuro sobre fundo 100% transparente" },
  { id: "glass-light", label: "Vidro Claro (Alpha)", hint: "Card claro translúcido ideal para cenas escuras" },
  { id: "minimal-transparent", label: "Sem Caixa (100% Alpha)", hint: "Apenas texto, linhas e barras flutuando sem fundo" },
];

const AI_PROMPT_EXAMPLES = [
  "Compare retenção de vídeos de 60s entre Palestra, Podcast, Tutorial e Storytelling",
  "Receita mensal por linha de produto em 5 meses (R$ mil)",
  "Funil de conversão de visualizações até vendas no Instagram",
];

export function DataVizStudio({
  spec,
  chartType,
  isGenerating,
  error,
  onChangeSpec,
  onChangeChartType,
  onGenerateWithAI,
}: DataVizStudioProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const alphaPreviewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const alphaAbortRef = useRef<AbortController | null>(null);
  const renderedAlphaUrlRef = useRef<string | null>(null);
  const readyChartInputRef = useRef<HTMLInputElement | null>(null);
  const chartEditorSectionRef = useRef<HTMLDivElement | null>(null);
  const motionStudioSectionRef = useRef<HTMLDivElement | null>(null);

  const [chartTheme, setChartTheme] = useState<InfographicTheme>("dark");
  const [prompt, setPrompt] = useState("");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [uploadedChartUrl, setUploadedChartUrl] = useState<string | null>(null);
  const [uploadedChartName, setUploadedChartName] = useState<string | null>(null);
  const [preferredMotionId, setPreferredMotionId] = useState<ChartMotionModelId | undefined>(undefined);

  // 1080p HD Alpha Transparent Table Video state
  const [alphaOrientation, setAlphaOrientation] = useState<AlphaTableOrientation>("16:9");
  const [alphaStyle, setAlphaStyle] = useState<AlphaTableStyle>("glass-dark");
  const [alphaDurationSec, setAlphaDurationSec] = useState<number>(6);
  const [showProgressBars, setShowProgressBars] = useState<boolean>(true);
  const [isPreviewAnimating, setIsPreviewAnimating] = useState<boolean>(false);
  const [isRenderingAlpha, setIsRenderingAlpha] = useState<boolean>(false);
  const [alphaProgress, setAlphaProgress] = useState<number>(0);
  const [alphaError, setAlphaError] = useState<string | null>(null);
  const [renderedAlphaVideo, setRenderedAlphaVideo] = useState<RenderedTableAlphaVideo | null>(null);

  const summary = getTableSummary(spec.rows);
  const alphaDims = getAlphaCanvasDimensions(alphaOrientation);

  useEffect(() => {
    return () => {
      alphaAbortRef.current?.abort();
      if (renderedAlphaUrlRef.current) {
        URL.revokeObjectURL(renderedAlphaUrlRef.current);
      }
    };
  }, []);

  // Live 1080p Alpha Table preview renderer over the transparency checkerboard
  useEffect(() => {
    const canvas = alphaPreviewCanvasRef.current;
    if (!canvas) return;
    const { width, height } = getAlphaCanvasDimensions(alphaOrientation);
    // Render preview at crisp 0.5x scale of true 1080p (960x540 or 540x960) for instant UI responsiveness
    const previewW = Math.round(width / 2);
    const previewH = Math.round(height / 2);
    canvas.width = previewW;
    canvas.height = previewH;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const drawFrame = (elapsedSec: number | null) => {
      ctx.save();
      ctx.setTransform(0.5, 0, 0, 0.5, 0, 0);
      const anim =
        elapsedSec === null
          ? {
              headerProgress: 1,
              rowProgresses: spec.rows.map(() => 1),
              footerProgress: 1,
            }
          : computeTableAnimationState(elapsedSec, alphaDurationSec, spec.rows.length);
      paintAlphaTableFrame(ctx, spec, width, height, alphaStyle, showProgressBars, anim);
      ctx.restore();
    };

    if (!isPreviewAnimating) {
      drawFrame(null);
      return;
    }

    let rafId = 0;
    const startMs = performance.now();
    const tick = (now: number) => {
      const elapsed = (now - startMs) / 1000;
      if (elapsed >= alphaDurationSec) {
        drawFrame(null);
        setIsPreviewAnimating(false);
        return;
      }
      drawFrame(elapsed);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [spec, alphaOrientation, alphaStyle, alphaDurationSec, showProgressBars, isPreviewAnimating]);

  const handleSortPrimary = () => {
    const nextDir = sortDir === "desc" ? "asc" : "desc";
    setSortDir(nextDir);
    onChangeSpec({
      ...spec,
      rows: sortTableRows(spec.rows, "primary", nextDir),
    });
  };

  const handleColumnChange = (index: 0 | 1 | 2, value: string) => {
    const nextCols: [string, string, string, string] = [
      spec.columns[0],
      spec.columns[1],
      spec.columns[2],
      spec.columns[3],
    ];
    nextCols[index] = value;
    onChangeSpec({ ...spec, columns: nextCols });
  };

  const handleExportCsv = () => {
    const csv = tableToCsv(spec);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "cortevibe-tabela.csv";
    a.click();
    URL.revokeObjectURL(url);
    setFeedback("Tabela CSV exportada.");
    window.setTimeout(() => setFeedback(null), 2200);
  };

  const rasterizeActiveSvgToPng = (onReady: (pngDataUrl: string) => void) => {
    const svgEl = svgRef.current;
    if (!svgEl) return;
    const serialized = new XMLSerializer().serializeToString(svgEl);
    const blob = new Blob([serialized], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 1600;
      canvas.height = 894;
      const ctx = canvas.getContext("2d", { alpha: true });
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        onReady(canvas.toDataURL("image/png"));
      }
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  const handleExportChartPng = () => {
    rasterizeActiveSvgToPng((pngDataUrl) => {
      const link = document.createElement("a");
      link.download = `cortevibe-grafico-${chartType}${chartTheme === "transparent" ? "-alpha" : ""}.png`;
      link.href = pngDataUrl;
      link.click();
      setFeedback(
        chartTheme === "transparent"
          ? "Gráfico PNG com fundo Alpha transparente exportado!"
          : "Gráfico PNG em alta resolução exportado!"
      );
      window.setTimeout(() => setFeedback(null), 2600);
    });
  };

  const handleSendAppliedChartToMotion = () => {
    const modelMeta = getChartGalleryModelById(chartType);
    rasterizeActiveSvgToPng((pngDataUrl) => {
      setUploadedChartUrl(pngDataUrl);
      setUploadedChartName(`${modelMeta.name} (${spec.title.slice(0, 28)})`);
      setPreferredMotionId(modelMeta.recommendedMotionId);
      setFeedback(`Modelo "${modelMeta.name}" enviado ao Animador 1080p Alpha!`);
      window.setTimeout(() => {
        motionStudioSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 80);
      window.setTimeout(() => setFeedback(null), 3200);
    });
  };

  const handleApplyGalleryChart = (nextType: ChartType) => {
    onChangeChartType(nextType);
    const meta = getChartGalleryModelById(nextType);
    setFeedback(`Modelo "${meta.name}" aplicado — edite os dados ou clique em baixar!`);
    window.setTimeout(() => {
      chartEditorSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
    window.setTimeout(() => setFeedback(null), 2600);
  };

  const handleExportTableAlphaPng = async () => {
    setAlphaError(null);
    try {
      const dataUrl = await exportTableAlphaPng(spec, alphaOrientation, alphaStyle, showProgressBars);
      const link = document.createElement("a");
      link.download = `cortevibe-tabela-1080p-alpha-${alphaOrientation.replace(":", "x")}.png`;
      link.href = dataUrl;
      link.click();
      setFeedback(`Tabela PNG 1080p (${alphaDims.width}×${alphaDims.height}) com fundo Alpha exportada.`);
      window.setTimeout(() => setFeedback(null), 2800);
    } catch (err) {
      setAlphaError(
        err instanceof Error ? err.message : "Não foi possível exportar a imagem PNG Alpha."
      );
    }
  };

  const handleGenerateAlphaVideo = async () => {
    setAlphaError(null);
    setIsRenderingAlpha(true);
    setAlphaProgress(1);
    const controller = new AbortController();
    alphaAbortRef.current = controller;

    try {
      const result = await renderTableAlphaVideo(spec, {
        orientation: alphaOrientation,
        style: alphaStyle,
        durationSec: alphaDurationSec,
        showProgressBars,
        onProgress: (pct) => setAlphaProgress(pct),
        signal: controller.signal,
      });

      if (renderedAlphaUrlRef.current) {
        URL.revokeObjectURL(renderedAlphaUrlRef.current);
      }
      renderedAlphaUrlRef.current = result.blobUrl;
      setRenderedAlphaVideo(result);
    } catch (err) {
      setAlphaError(
        err instanceof Error ? err.message : "Não foi possível gerar o vídeo 1080p Alpha da tabela."
      );
    } finally {
      setIsRenderingAlpha(false);
      alphaAbortRef.current = null;
    }
  };

  const handleCancelAlphaRender = () => {
    alphaAbortRef.current?.abort();
  };

  const handleDownloadAlphaVideo = () => {
    if (!renderedAlphaVideo) return;
    const link = document.createElement("a");
    link.href = renderedAlphaVideo.blobUrl;
    link.download = `cortevibe-tabela-1080p-alpha-${renderedAlphaVideo.width}x${renderedAlphaVideo.height}.${renderedAlphaVideo.fileExtension}`;
    link.click();
  };

  const handleSubmitAI = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    onGenerateWithAI(prompt.trim(), chartType);
  };

  const handleUploadReadyChart = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setUploadedChartUrl(reader.result);
        setUploadedChartName(file.name);
        setFeedback(`Gráfico "${file.name}" carregado — escolha um modelo de movimento abaixo!`);
        window.setTimeout(() => setFeedback(null), 3200);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <p className="text-xs text-slate-400">
            Tabelas estruturadas, gráficos infográficos e vídeos 1080p Full HD com fundo Alpha transparente
          </p>
          <h1 className="mt-1 text-2xl font-bold text-white">
            Estúdio de Tabelas e Gráficos
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            ref={readyChartInputRef}
            data-testid="upload-ready-chart-input"
            type="file"
            accept="image/*,.svg"
            onChange={handleUploadReadyChart}
            className="sr-only"
          />

          <button
            type="button"
            data-testid="upload-ready-chart-header-btn"
            onClick={() => readyChartInputRef.current?.click()}
            className="px-3.5 py-2 rounded-lg text-sm font-semibold text-white bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/50 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Upload className="w-4 h-4 text-sky-300" />
            <span>Subir gráfico pronto</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="px-3.5 py-2 rounded-lg text-sm font-medium text-slate-200 bg-white/5 hover:bg-white/10 border border-white/10 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <FileSpreadsheet className="w-4 h-4 text-sky-400" />
            <span>Exportar CSV</span>
          </button>

          <button
            type="button"
            onClick={handleExportChartPng}
            className="px-4 py-2 rounded-lg text-sm font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>Baixar Gráfico PNG</span>
          </button>
        </div>
      </div>

      {/* Visual Gallery of All 20 Reference Chart Models */}
      <ChartModelGallery
        spec={spec}
        activeChartType={chartType}
        theme={chartTheme}
        onApplyChartModel={handleApplyGalleryChart}
      />

      {/* Uploaded Ready-Made Chart Motion Animator */}
      <div ref={motionStudioSectionRef} className="scroll-mt-24">
        <UploadedChartMotionStudio
          uploadedChartUrl={uploadedChartUrl}
          uploadedChartName={uploadedChartName}
          preferredMotionId={preferredMotionId}
          isExtractingAI={isGenerating}
          onTriggerUploadClick={() => readyChartInputRef.current?.click()}
          onClearChart={() => {
            setUploadedChartUrl(null);
            setUploadedChartName(null);
            setPreferredMotionId(undefined);
          }}
          onExtractWithAI={(imageDataUrl) =>
            onGenerateWithAI(
              prompt.trim() || "Extrair os dados e rótulos deste gráfico pronto",
              chartType,
              imageDataUrl
            )
          }
        />
      </div>

      {/* AI Generator Bar */}
      <form
        onSubmit={handleSubmitAI}
        className="bg-[#131926] border border-white/10 rounded-xl p-5 space-y-3"
      >
        <div className="flex flex-col sm:flex-row gap-3">
          <label htmlFor="dataviz-ai-prompt" className="sr-only">
            Descreva os dados para criar tabela e gráfico com IA
          </label>
          <input
            id="dataviz-ai-prompt"
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Peça à IA uma tabela e gráfico estruturados (ex.: crescimento de vendas trimestral por canal)..."
            className="flex-1 bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-4 py-2.5 text-sm text-white placeholder:text-slate-500"
          />
          <button
            type="submit"
            disabled={isGenerating || !prompt.trim()}
            className="px-5 py-2.5 rounded-lg bg-sky-400 hover:bg-sky-300 disabled:opacity-50 text-slate-950 font-semibold text-sm transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-4 h-4" />
            <span>{isGenerating ? "Gerando dados..." : "Gerar com IA"}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
          <span>Sugestões rápidas:</span>
          {AI_PROMPT_EXAMPLES.map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => setPrompt(ex)}
              className="text-left text-sky-300 hover:text-sky-200 underline decoration-sky-400/40 underline-offset-2"
            >
              {ex}
            </button>
          ))}
        </div>

        {error && (
          <div
            role="alert"
            className="px-3.5 py-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-sm text-rose-200"
          >
            {error}
          </div>
        )}
        {feedback && (
          <p role="status" className="text-xs font-medium text-emerald-400">
            {feedback}
          </p>
        )}
      </form>

      {/* Main Split: Chart Canvas (7 cols) + Editable Structured Table (5 cols) */}
      <div ref={chartEditorSectionRef} className="scroll-mt-24 grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Infographic Chart Workspace */}
        <section
          aria-label="Visualização do gráfico infográfico"
          className="xl:col-span-7 bg-[#131926] border border-white/10 rounded-xl p-5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs text-sky-300">
                Modelo ativo · {getChartGalleryModelById(chartType).category}
              </p>
              <h2 className="text-base font-bold text-white">
                {getChartGalleryModelById(chartType).name}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-1 p-1 bg-[#0B0F17] border border-white/10 rounded-lg">
                {(
                  [
                    { id: "dark", label: "Escuro", icon: Moon },
                    { id: "light", label: "Claro", icon: Sun },
                    { id: "transparent", label: "Alpha", icon: Layers },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  const active = chartTheme === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      data-testid={`chart-theme-${item.id}`}
                      onClick={() => setChartTheme(item.id)}
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap ${
                        active
                          ? "bg-sky-400 text-slate-950"
                          : "text-slate-300 hover:text-white"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                data-testid="animate-applied-chart-btn"
                onClick={handleSendAppliedChartToMotion}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-sky-400/15 hover:bg-sky-400/25 border border-sky-400/40 text-sky-200 inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
              >
                <Film className="w-3.5 h-3.5" />
                <span>Animar em 1080p Alpha</span>
              </button>
            </div>
          </div>

          {isGenerating ? (
            <div className="h-[360px] rounded-xl bg-white/5 animate-pulse border border-white/10" />
          ) : (
            <InfographicChart
              spec={spec}
              chartType={chartType}
              theme={chartTheme}
              svgRef={svgRef}
            />
          )}

          {/* Summary KPI Strip below chart */}
          <div className="grid grid-cols-3 gap-4 pt-3 border-t border-white/10">
            <div>
              <p className="text-xs text-slate-400">Total ({spec.columns[1]})</p>
              <p className="mt-0.5 text-lg font-bold font-mono tabular-nums text-white">
                {summary.primaryTotal}
                {spec.unit === "%" ? "" : ` ${spec.unit}`}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Média por linha</p>
              <p className="mt-0.5 text-lg font-bold font-mono tabular-nums text-sky-300">
                {summary.primaryAverage}
                {spec.unit === "%" ? "%" : ` ${spec.unit}`}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Maior valor</p>
              <p className="mt-0.5 text-lg font-bold font-mono tabular-nums text-amber-300">
                {summary.maxValue}
                {spec.unit === "%" ? "%" : ` ${spec.unit}`}
              </p>
            </div>
          </div>
        </section>

        {/* Right: Editable Structured Table */}
        <section
          aria-label="Tabela estruturada editável"
          className="xl:col-span-5 bg-[#131926] border border-white/10 rounded-xl p-5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-sky-400" />
              <span>Dados da tabela</span>
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSortPrimary}
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#0B0F17] border border-white/10 text-slate-300 hover:text-white inline-flex items-center gap-1 whitespace-nowrap"
              >
                <ArrowDownUp className="w-3.5 h-3.5" />
                <span>Ordenar</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  onChangeSpec({
                    ...spec,
                    rows: addTableRow(spec.rows, "Novo item"),
                  })
                }
                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-sky-400/15 hover:bg-sky-400/25 text-sky-300 border border-sky-400/30 inline-flex items-center gap-1 whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Adicionar linha</span>
              </button>
            </div>
          </div>

          {/* Editable Title, Subtitle & Unit */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <div className="sm:col-span-9">
              <label htmlFor="viz-title" className="block text-xs text-slate-400 mb-1">
                Título da tabela e gráfico
              </label>
              <input
                id="viz-title"
                type="text"
                value={spec.title}
                onChange={(e) => onChangeSpec({ ...spec, title: e.target.value })}
                className="w-full bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-3 py-1.5 text-sm text-white"
              />
            </div>
            <div className="sm:col-span-3">
              <label htmlFor="viz-unit" className="block text-xs text-slate-400 mb-1">
                Unidade
              </label>
              <input
                id="viz-unit"
                type="text"
                value={spec.unit}
                onChange={(e) => onChangeSpec({ ...spec, unit: e.target.value })}
                placeholder="%, R$"
                className="w-full bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-2.5 py-1.5 text-sm font-mono text-white"
              />
            </div>
            <div className="sm:col-span-12">
              <label htmlFor="viz-subtitle" className="block text-xs text-slate-400 mb-1">
                Subtítulo / legenda da tabela
              </label>
              <input
                id="viz-subtitle"
                type="text"
                value={spec.subtitle}
                onChange={(e) => onChangeSpec({ ...spec, subtitle: e.target.value })}
                placeholder="Ex.: Comparativo mensal de desempenho"
                className="w-full bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-3 py-1.5 text-xs text-slate-200"
              />
            </div>
          </div>

          {/* High-Density Editable Table with Editable Column Headers */}
          <div className="overflow-x-auto border border-white/10 rounded-lg">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-white/5 text-slate-300 border-b border-white/10">
                  <th className="py-2 px-2">
                    <input
                      type="text"
                      aria-label="Nome da primeira coluna"
                      value={spec.columns[0]}
                      onChange={(e) => handleColumnChange(0, e.target.value)}
                      className="w-full bg-transparent font-semibold text-slate-200 focus:bg-[#0B0F17] focus:outline-none rounded px-1.5 py-1"
                    />
                  </th>
                  <th className="py-2 px-1.5 text-right">
                    <input
                      type="text"
                      aria-label="Nome da segunda coluna"
                      value={spec.columns[1]}
                      onChange={(e) => handleColumnChange(1, e.target.value)}
                      className="w-20 text-right bg-transparent font-semibold text-sky-300 focus:bg-[#0B0F17] focus:outline-none rounded px-1 py-1"
                    />
                  </th>
                  <th className="py-2 px-1.5 text-right">
                    <input
                      type="text"
                      aria-label="Nome da terceira coluna"
                      value={spec.columns[2]}
                      onChange={(e) => handleColumnChange(2, e.target.value)}
                      className="w-20 text-right bg-transparent font-semibold text-slate-300 focus:bg-[#0B0F17] focus:outline-none rounded px-1 py-1"
                    />
                  </th>
                  <th className="py-2 px-2 font-semibold text-center">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {spec.rows.map((row) => (
                  <tr key={row.id} className="hover:bg-white/[0.02]">
                    <td className="py-2 px-2">
                      <input
                        type="text"
                        aria-label={`Categoria da linha ${row.label}`}
                        value={row.label}
                        onChange={(e) =>
                          onChangeSpec({
                            ...spec,
                            rows: updateTableRow(spec.rows, row.id, { label: e.target.value }),
                          })
                        }
                        className="w-full bg-transparent text-slate-100 focus:bg-[#0B0F17] focus:outline-none rounded px-1.5 py-1"
                      />
                    </td>
                    <td className="py-2 px-1.5 text-right">
                      <input
                        type="number"
                        aria-label={`${spec.columns[1]} para ${row.label}`}
                        value={row.primary}
                        onChange={(e) =>
                          onChangeSpec({
                            ...spec,
                            rows: updateTableRow(spec.rows, row.id, {
                              primary: Number(e.target.value) || 0,
                            }),
                          })
                        }
                        className="w-16 text-right font-mono tabular-nums bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded px-1.5 py-1 text-white"
                      />
                    </td>
                    <td className="py-2 px-1.5 text-right">
                      <input
                        type="number"
                        aria-label={`${spec.columns[2]} para ${row.label}`}
                        value={row.secondary}
                        onChange={(e) =>
                          onChangeSpec({
                            ...spec,
                            rows: updateTableRow(spec.rows, row.id, {
                              secondary: Number(e.target.value) || 0,
                            }),
                          })
                        }
                        className="w-16 text-right font-mono tabular-nums bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded px-1.5 py-1 text-slate-300"
                      />
                    </td>
                    <td className="py-2 px-1.5 text-center">
                      <button
                        type="button"
                        disabled={spec.rows.length <= 1}
                        onClick={() =>
                          onChangeSpec({
                            ...spec,
                            rows: removeTableRow(spec.rows, row.id),
                          })
                        }
                        aria-label={`Remover linha ${row.label}`}
                        className="p-1.5 rounded text-slate-400 hover:text-rose-400 disabled:opacity-30 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-white/[0.04] border-t border-white/10 font-semibold text-slate-200">
                  <td className="py-2.5 px-3">Total ({spec.rows.length} linhas)</td>
                  <td className="py-2.5 px-2 text-right font-mono tabular-nums text-sky-300">
                    {summary.primaryTotal}
                  </td>
                  <td className="py-2.5 px-2 text-right font-mono tabular-nums text-slate-300">
                    {summary.secondaryTotal}
                  </td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            Digite seus próprios títulos, colunas e números acima — o gráfico e a prévia do vídeo
            1080p Alpha abaixo atualizam em tempo real.
          </p>
        </section>
      </div>

      {/* 1080p Full HD Transparent Alpha Table Video & PNG Studio */}
      <section
        aria-label="Exportação de tabela em vídeo 1080p HD com canal Alpha transparente"
        className="bg-[#131926] border border-sky-400/25 rounded-xl p-5 sm:p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-sky-300 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" />
              <span>Overlay em Full HD 1080p · Canal Alpha Transparente</span>
            </p>
            <h2 className="mt-1 text-xl font-bold text-white">
              Gerar Vídeo da Tabela em 1080p HD com Fundo Transparente (Alpha)
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Exporte sua tabela animada em 1080p ({alphaDims.width}×{alphaDims.height}) com fundo
              100% transparente (.webm VP9 Alpha ou PNG Alpha) para sobrepor em qualquer vídeo ou
              fundo no Premiere, CapCut, DaVinci ou OBS.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsPreviewAnimating(true)}
            disabled={isPreviewAnimating}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-white/5 hover:bg-white/10 disabled:opacity-50 border border-white/10 inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5 text-sky-400" />
            <span>{isPreviewAnimating ? "Animando entrada..." : "Pré-visualizar animação"}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left (7 cols): Live Transparency Checkerboard Canvas Preview */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Prévia ao vivo sobre grade de transparência (Alpha)</span>
              <span className="font-mono text-sky-300">
                {alphaDims.width}×{alphaDims.height} Full HD
              </span>
            </div>

            <div className="alpha-checkerboard rounded-xl border border-white/15 p-3 flex items-center justify-center overflow-hidden min-h-[300px]">
              <div
                className={`relative mx-auto w-full ${
                  alphaOrientation === "9:16" ? "max-w-[270px] aspect-[9/16]" : "aspect-video"
                }`}
              >
                <canvas
                  ref={alphaPreviewCanvasRef}
                  data-testid="table-alpha-preview-canvas"
                  className="w-full h-full object-contain block"
                />
              </div>
            </div>
          </div>

          {/* Right (5 cols): 1080p Alpha Controls + Render / Download */}
          <div className="lg:col-span-5 space-y-4">
            {/* Orientation */}
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-slate-200">Resolução 1080p Full HD</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setAlphaOrientation("16:9")}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                    alphaOrientation === "16:9"
                      ? "bg-sky-400 text-slate-950 border-sky-300"
                      : "bg-[#0B0F17] text-slate-300 border-white/10 hover:text-white"
                  }`}
                >
                  16:9 · 1920×1080
                </button>
                <button
                  type="button"
                  onClick={() => setAlphaOrientation("9:16")}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                    alphaOrientation === "9:16"
                      ? "bg-sky-400 text-slate-950 border-sky-300"
                      : "bg-[#0B0F17] text-slate-300 border-white/10 hover:text-white"
                  }`}
                >
                  9:16 · 1080×1920
                </button>
              </div>
            </div>

            {/* Alpha Overlay Style */}
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-slate-200">Estilo do fundo Alpha</p>
              <div className="grid grid-cols-1 gap-2">
                {ALPHA_STYLES.map((opt) => {
                  const active = alphaStyle === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setAlphaStyle(opt.id)}
                      className={`text-left px-3 py-2 rounded-lg border transition-colors ${
                        active
                          ? "bg-sky-400/15 border-sky-400 text-white"
                          : "bg-[#0B0F17] border-white/10 text-slate-300 hover:border-white/25"
                      }`}
                    >
                      <p className="text-xs font-semibold">{opt.label}</p>
                      <p className="text-[11px] text-slate-400">{opt.hint}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Duration & Bars Toggle */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-slate-200">Duração do vídeo</p>
                <div className="grid grid-cols-3 gap-1.5">
                  {[6, 10, 15].map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => setAlphaDurationSec(sec)}
                      className={`py-1.5 rounded-lg text-xs font-mono font-semibold border transition-colors ${
                        alphaDurationSec === sec
                          ? "bg-sky-400 text-slate-950 border-sky-300"
                          : "bg-[#0B0F17] text-slate-300 border-white/10 hover:text-white"
                      }`}
                    >
                      {sec}s
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-slate-200">Barras de dados</p>
                <button
                  type="button"
                  onClick={() => setShowProgressBars((v) => !v)}
                  className={`w-full py-1.5 px-3 rounded-lg text-xs font-semibold border transition-colors ${
                    showProgressBars
                      ? "bg-emerald-400/15 border-emerald-400/50 text-emerald-300"
                      : "bg-[#0B0F17] border-white/10 text-slate-400"
                  }`}
                >
                  {showProgressBars ? "Barras ativadas" : "Somente números"}
                </button>
              </div>
            </div>

            {/* Primary Export Actions */}
            <div className="space-y-2.5 pt-1">
              {isRenderingAlpha ? (
                <div className="space-y-2 bg-[#0B0F17] border border-sky-400/30 rounded-xl p-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-sky-300 font-semibold inline-flex items-center gap-1.5">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Renderizando 1080p Alpha...
                    </span>
                    <span className="font-mono text-white font-semibold">{alphaProgress}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full bg-sky-400 transition-all duration-150"
                      style={{ width: `${alphaProgress}%` }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleCancelAlphaRender}
                    className="w-full py-1.5 rounded-lg text-xs font-semibold bg-rose-500/15 hover:bg-rose-500/25 text-rose-200 border border-rose-500/30 inline-flex items-center justify-center gap-1.5"
                  >
                    <Square className="w-3 h-3" />
                    <span>Cancelar renderização</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={handleGenerateAlphaVideo}
                  className="w-full py-2.5 px-4 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 font-bold text-sm transition-colors inline-flex items-center justify-center gap-2"
                >
                  <Film className="w-4 h-4" />
                  <span>Gerar Vídeo Tabela 1080p Alpha</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleExportTableAlphaPng}
                className="w-full py-2 px-4 rounded-xl bg-white/5 hover:bg-white/10 text-slate-100 border border-white/15 font-semibold text-xs transition-colors inline-flex items-center justify-center gap-2"
              >
                <ImageDown className="w-4 h-4 text-sky-400" />
                <span>Baixar Tabela PNG Alpha (1080p)</span>
              </button>
            </div>

            {alphaError && (
              <div
                role="alert"
                className="px-3 py-2 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-200"
              >
                {alphaError}
              </div>
            )}

            {/* Rendered 1080p Alpha Video Output Card */}
            {renderedAlphaVideo && (
              <div
                data-testid="rendered-table-alpha-output"
                className="rounded-xl bg-[#0B0F17] border border-emerald-400/35 p-3.5 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-emerald-300 inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Vídeo 1080p Alpha pronto!</span>
                  </p>
                  <span className="text-[11px] font-mono text-slate-300">
                    {renderedAlphaVideo.width}×{renderedAlphaVideo.height} · .
                    {renderedAlphaVideo.fileExtension}
                  </span>
                </div>

                <div className="alpha-checkerboard rounded-lg overflow-hidden border border-white/10">
                  <video
                    src={renderedAlphaVideo.blobUrl}
                    autoPlay
                    controls
                    loop
                    muted
                    playsInline
                    className="w-full max-h-[210px] object-contain"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                  <span>
                    {renderedAlphaVideo.supportsAlphaCodec
                      ? "Canal Alpha transparente (VP9/VP8 WebM)"
                      : "Vídeo 1080p Full HD"}
                  </span>
                  <span className="font-mono">
                    {(renderedAlphaVideo.sizeBytes / (1024 * 1024)).toFixed(2)} MB ·{" "}
                    {renderedAlphaVideo.durationSec}s
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleDownloadAlphaVideo}
                  className="w-full py-2 px-3 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold text-xs transition-colors inline-flex items-center justify-center gap-1.5"
                >
                  <Download className="w-4 h-4" />
                  <span>
                    Baixar Vídeo 1080p Alpha (.{renderedAlphaVideo.fileExtension})
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
