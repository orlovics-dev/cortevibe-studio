import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Download,
  Film,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Trash2,
  Upload,
  Wand2,
} from "lucide-react";
import {
  CHART_MOTION_MODELS,
  computeChartMotionState,
  getChartMotionModelById,
  paintUploadedChartMotionFrame,
  prepareChartSourceCanvas,
  renderUploadedChartMotionVideo,
  type ChartMotionBackdrop,
  type ChartMotionModelId,
  type RenderedChartMotionVideo,
} from "../lib/chartMotionRenderer";
import {
  getAlphaCanvasDimensions,
  type AlphaTableOrientation,
} from "../lib/tableAlphaRenderer";

interface UploadedChartMotionStudioProps {
  uploadedChartUrl: string | null;
  uploadedChartName: string | null;
  preferredMotionId?: ChartMotionModelId;
  isExtractingAI: boolean;
  onTriggerUploadClick: () => void;
  onClearChart: () => void;
  onExtractWithAI: (imageDataUrl: string) => void;
}

export function UploadedChartMotionStudio({
  uploadedChartUrl,
  uploadedChartName,
  preferredMotionId,
  isExtractingAI,
  onTriggerUploadClick,
  onClearChart,
  onExtractWithAI,
}: UploadedChartMotionStudioProps) {
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const loadedImgRef = useRef<HTMLImageElement | null>(null);
  const preparedCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const renderAbortRef = useRef<AbortController | null>(null);
  const renderedUrlRef = useRef<string | null>(null);

  const [imgReadyTick, setImgReadyTick] = useState(0);
  const [motionModelId, setMotionModelId] = useState<ChartMotionModelId>(
    preferredMotionId ?? "revelacao-barras"
  );
  const [orientation, setOrientation] = useState<AlphaTableOrientation>("16:9");
  const [backdrop, setBackdrop] = useState<ChartMotionBackdrop>("alpha");
  const [removeWhiteBg, setRemoveWhiteBg] = useState<boolean>(false);
  const [durationSec, setDurationSec] = useState<number>(8);
  const [headline, setHeadline] = useState<string>("");

  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [currentSec, setCurrentSec] = useState<number>(0);

  useEffect(() => {
    if (preferredMotionId) {
      setMotionModelId(preferredMotionId);
      setCurrentSec(0);
      setIsPlaying(true);
    }
  }, [preferredMotionId, uploadedChartUrl]);

  const [isRendering, setIsRendering] = useState<boolean>(false);
  const [renderPct, setRenderPct] = useState<number>(0);
  const [renderError, setRenderError] = useState<string | null>(null);
  const [renderedVideo, setRenderedVideo] = useState<RenderedChartMotionVideo | null>(null);

  const activeModel = getChartMotionModelById(motionModelId);
  const dims = getAlphaCanvasDimensions(orientation);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      renderAbortRef.current?.abort();
      if (renderedUrlRef.current) {
        URL.revokeObjectURL(renderedUrlRef.current);
      }
    };
  }, []);

  // Load uploaded image into HTMLImageElement and restart motion reveal immediately
  useEffect(() => {
    if (!uploadedChartUrl) {
      loadedImgRef.current = null;
      preparedCanvasRef.current = null;
      setRenderedVideo(null);
      return;
    }

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      loadedImgRef.current = img;
      preparedCanvasRef.current = prepareChartSourceCanvas(img, removeWhiteBg);
      setCurrentSec(0);
      setIsPlaying(true);
      setImgReadyTick((t) => t + 1);
    };
    img.src = uploadedChartUrl;
  }, [uploadedChartUrl]);

  // Re-prepare cached source canvas whenever white-background cutout toggle changes
  useEffect(() => {
    if (!loadedImgRef.current) return;
    preparedCanvasRef.current = prepareChartSourceCanvas(loadedImgRef.current, removeWhiteBg);
    setImgReadyTick((t) => t + 1);
  }, [removeWhiteBg]);

  // Live animation loop on preview Canvas
  useEffect(() => {
    if (!uploadedChartUrl || !isPlaying) return;
    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.08, (now - lastTs) / 1000);
      lastTs = now;
      setCurrentSec((prev) => {
        const next = prev + dt;
        return next >= durationSec ? 0 : next;
      });
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [uploadedChartUrl, isPlaying, durationSec]);

  // Paint frame onto preview Canvas
  useEffect(() => {
    const canvas = previewCanvasRef.current;
    const source = preparedCanvasRef.current;
    if (!canvas || !source) return;

    const previewW = Math.round(dims.width / 2);
    const previewH = Math.round(dims.height / 2);
    if (canvas.width !== previewW || canvas.height !== previewH) {
      canvas.width = previewW;
      canvas.height = previewH;
    }

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    ctx.save();
    ctx.setTransform(0.5, 0, 0, 0.5, 0, 0);
    const state = computeChartMotionState(currentSec, durationSec, motionModelId);
    paintUploadedChartMotionFrame(
      ctx,
      source,
      source.width,
      source.height,
      dims.width,
      dims.height,
      {
        modelId: motionModelId,
        backdrop,
        removeWhiteBg,
        headline,
      },
      state
    );
    ctx.restore();
  }, [
    imgReadyTick,
    currentSec,
    durationSec,
    motionModelId,
    orientation,
    backdrop,
    removeWhiteBg,
    headline,
    dims.width,
    dims.height,
  ]);

  const handleSelectModel = (id: ChartMotionModelId) => {
    setMotionModelId(id);
    setCurrentSec(0);
    setIsPlaying(true);
  };

  const handleRenderVideo = async () => {
    const img = loadedImgRef.current;
    if (!img || isRendering) return;

    setRenderError(null);
    setIsRendering(true);
    setRenderPct(1);
    setIsPlaying(false);

    const controller = new AbortController();
    renderAbortRef.current = controller;

    try {
      const result = await renderUploadedChartMotionVideo(img, {
        orientation,
        durationSec,
        modelId: motionModelId,
        backdrop,
        removeWhiteBg,
        headline,
        onProgress: (pct) => setRenderPct(pct),
        signal: controller.signal,
      });

      if (renderedUrlRef.current) {
        URL.revokeObjectURL(renderedUrlRef.current);
      }
      renderedUrlRef.current = result.blobUrl;
      setRenderedVideo(result);
    } catch (err) {
      setRenderError(
        err instanceof Error ? err.message : "Não foi possível renderizar o vídeo animado do gráfico."
      );
    } finally {
      setIsRendering(false);
      setIsPlaying(true);
      renderAbortRef.current = null;
    }
  };

  const handleDownloadVideo = () => {
    if (!renderedVideo) return;
    const link = document.createElement("a");
    link.href = renderedVideo.blobUrl;
    link.download = `cortevibe-grafico-${motionModelId}-${renderedVideo.width}x${renderedVideo.height}.${renderedVideo.fileExtension}`;
    link.click();
  };

  // Compact invitation banner when no ready-made chart is uploaded yet
  if (!uploadedChartUrl) {
    return (
      <section
        aria-label="Animar gráfico pronto por modelo"
        data-testid="uploaded-chart-empty-card"
        className="bg-[#131926] border border-sky-400/25 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4"
      >
        <div className="space-y-1 max-w-2xl">
          <p className="text-xs font-mono uppercase tracking-wider text-sky-300 flex items-center gap-1.5">
            <Wand2 className="w-3.5 h-3.5" />
            <span>Animador de Gráfico Pronto · 6 Modelos de Movimento em 1080p</span>
          </p>
          <h2 className="text-base sm:text-lg font-bold text-white">
            Já tem um gráfico pronto? Suba a imagem para animar de acordo com o modelo
          </h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Envie um gráfico em PNG, JPG, WebP ou SVG (do Excel, Canva, PowerPoint ou BI) e escolha
            entre Subida de Barras, Traço Contínuo, Colunas em Cascata, Abertura Radial 360°, Zoom
            Cinema ou Pulso com Ritmo — com opção de fundo Alpha transparente.
          </p>
        </div>

        <button
          type="button"
          data-testid="upload-ready-chart-card-btn"
          onClick={onTriggerUploadClick}
          className="px-4 py-2.5 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 font-semibold text-sm transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
        >
          <Upload className="w-4 h-4" />
          <span>Subir gráfico pronto</span>
        </button>
      </section>
    );
  }

  return (
    <section
      aria-label="Estúdio de movimento para gráfico pronto"
      data-testid="uploaded-chart-motion-studio"
      className="bg-[#131926] border border-sky-400/35 rounded-xl p-5 sm:p-6 space-y-5"
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
        <div>
          <p className="text-xs font-mono uppercase tracking-wider text-sky-300 flex items-center gap-1.5">
            <Wand2 className="w-3.5 h-3.5" />
            <span>Gráfico Pronto Carregado · Movimento: {activeModel.name}</span>
          </p>
          <h2 className="mt-1 text-lg sm:text-xl font-bold text-white">
            Animar Gráfico Pronto pelo Modelo Escolhido
          </h2>
          <p className="text-xs text-slate-400 mt-0.5 leading-relaxed max-w-2xl">
            Arquivo: <span className="text-slate-200 font-medium">{uploadedChartName}</span> ·{" "}
            {activeModel.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isExtractingAI}
            onClick={() => onExtractWithAI(uploadedChartUrl)}
            className="px-3 py-2 rounded-lg text-xs font-semibold bg-white/5 hover:bg-white/10 disabled:opacity-50 border border-white/15 text-sky-300 inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isExtractingAI ? "Lendo números..." : "Extrair dados p/ tabela com IA"}</span>
          </button>

          <button
            type="button"
            onClick={onTriggerUploadClick}
            className="px-3 py-2 rounded-lg text-xs font-semibold bg-[#0B0F17] hover:bg-white/10 border border-white/10 text-slate-200 inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5 text-sky-400" />
            <span>Trocar imagem</span>
          </button>

          <button
            type="button"
            onClick={onClearChart}
            aria-label="Remover gráfico pronto enviado"
            className="p-2 rounded-lg bg-[#0B0F17] hover:bg-rose-500/15 border border-white/10 text-slate-400 hover:text-rose-300 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Motion Model Picker Grid */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold text-white">
            1. Escolha o modelo de movimento para o gráfico
          </p>
          <span className="text-[11px] text-slate-400">
            Clique em qualquer modelo para ver o movimento ao vivo
          </span>
        </div>

        <div
          data-testid="chart-motion-models-grid"
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5"
        >
          {CHART_MOTION_MODELS.map((m) => {
            const active = m.id === motionModelId;
            return (
              <button
                key={m.id}
                type="button"
                data-testid={`chart-motion-model-${m.id}`}
                onClick={() => handleSelectModel(m.id)}
                className={`text-left rounded-xl p-3 border transition-all flex flex-col justify-between gap-1.5 ${
                  active
                    ? "bg-sky-400/15 border-sky-400 ring-1 ring-sky-400/60"
                    : "bg-[#0B0F17] border-white/10 hover:border-white/25"
                }`}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: m.accentHex }}
                  />
                  <span className="text-[10px] font-mono text-slate-400 truncate">
                    {m.editingModelTag}
                  </span>
                </div>
                <p className="text-xs font-bold text-white leading-snug">{m.name}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Split Workspace: Live Animated Canvas (7 cols) + Settings & 1080p Render (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Animated Preview */}
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>
              Prévia ao vivo · <strong className="text-white">{activeModel.name}</strong>
            </span>
            <span className="font-mono tabular-nums text-sky-300">
              {currentSec.toFixed(1)}s / {durationSec}s · {dims.width}×{dims.height}
            </span>
          </div>

          <div
            className={`${
              backdrop === "alpha" ? "alpha-checkerboard" : "bg-[#090D16]"
            } rounded-xl border border-white/15 p-3 flex items-center justify-center overflow-hidden min-h-[300px]`}
          >
            <div
              className={`relative mx-auto w-full ${
                orientation === "9:16" ? "max-w-[260px] aspect-[9/16]" : "aspect-video"
              }`}
            >
              <canvas
                ref={previewCanvasRef}
                data-testid="uploaded-chart-motion-canvas"
                className="w-full h-full object-contain block rounded-lg"
              />
            </div>
          </div>

          {/* Playback Scrubber */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              aria-label={isPlaying ? "Pausar animação do gráfico" : "Reproduzir animação do gráfico"}
              className="w-9 h-9 rounded-lg bg-[#0B0F17] hover:bg-white/10 border border-white/10 flex items-center justify-center text-white shrink-0"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => {
                setCurrentSec(0);
                setIsPlaying(true);
              }}
              aria-label="Reiniciar movimento do gráfico"
              className="w-9 h-9 rounded-lg bg-[#0B0F17] hover:bg-white/10 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white shrink-0"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <input
              type="range"
              aria-label="Linha do tempo do movimento do gráfico"
              min={0}
              max={durationSec}
              step={0.05}
              value={currentSec}
              onChange={(e) => {
                setIsPlaying(false);
                setCurrentSec(Number(e.target.value));
              }}
              className="flex-1 accent-sky-400 cursor-pointer"
            />
          </div>
        </div>

        {/* Right: Controls & 1080p Video Export */}
        <div className="lg:col-span-5 space-y-4">
          {/* Optional Headline */}
          <div className="space-y-1.5">
            <label
              htmlFor="uploaded-chart-headline"
              className="block text-xs font-semibold text-slate-200"
            >
              Título animado acima do gráfico (opcional)
            </label>
            <input
              id="uploaded-chart-headline"
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="Ex.: Crescimento de Retenção 2026"
              className="w-full bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-3 py-2 text-xs text-white placeholder:text-slate-500"
            />
          </div>

          {/* Orientation */}
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-slate-200">Formato 1080p Full HD</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setOrientation("16:9")}
                className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                  orientation === "16:9"
                    ? "bg-sky-400 text-slate-950 border-sky-300"
                    : "bg-[#0B0F17] text-slate-300 border-white/10 hover:text-white"
                }`}
              >
                16:9 · 1920×1080
              </button>
              <button
                type="button"
                onClick={() => setOrientation("9:16")}
                className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                  orientation === "9:16"
                    ? "bg-sky-400 text-slate-950 border-sky-300"
                    : "bg-[#0B0F17] text-slate-300 border-white/10 hover:text-white"
                }`}
              >
                9:16 · 1080×1920
              </button>
            </div>
          </div>

          {/* Backdrop Mode */}
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-slate-200">Fundo da animação</p>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: "alpha", label: "Alpha (Transp.)" },
                  { id: "dark", label: "Escuro" },
                  { id: "light", label: "Claro" },
                ] as const
              ).map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setBackdrop(b.id)}
                  className={`py-2 px-2 rounded-lg text-xs font-semibold border transition-colors ${
                    backdrop === b.id
                      ? "bg-sky-400 text-slate-950 border-sky-300"
                      : "bg-[#0B0F17] text-slate-300 border-white/10 hover:text-white"
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          {/* Duration & Remove White Background */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-slate-200">Duração</p>
              <div className="grid grid-cols-3 gap-1.5">
                {[5, 8, 12].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setDurationSec(sec)}
                    className={`py-1.5 rounded-lg text-xs font-mono font-semibold border transition-colors ${
                      durationSec === sec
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
              <p className="text-xs font-semibold text-slate-200">Recorte de fundo</p>
              <button
                type="button"
                data-testid="toggle-remove-white-bg"
                onClick={() => setRemoveWhiteBg((v) => !v)}
                className={`w-full py-1.5 px-2.5 rounded-lg text-xs font-semibold border transition-colors ${
                  removeWhiteBg
                    ? "bg-emerald-400/15 border-emerald-400/50 text-emerald-300"
                    : "bg-[#0B0F17] border-white/10 text-slate-300 hover:text-white"
                }`}
              >
                {removeWhiteBg ? "Fundo branco removido" : "Remover fundo branco"}
              </button>
            </div>
          </div>

          {/* Primary Export CTA */}
          <div className="pt-1 space-y-2.5">
            {isRendering ? (
              <div className="space-y-2 bg-[#0B0F17] border border-sky-400/30 rounded-xl p-3.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-sky-300 font-semibold inline-flex items-center gap-1.5">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Renderizando 1080p ({activeModel.name})...
                  </span>
                  <span className="font-mono text-white font-semibold">{renderPct}%</span>
                </div>
                <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-sky-400 transition-all duration-150"
                    style={{ width: `${renderPct}%` }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => renderAbortRef.current?.abort()}
                  className="w-full py-1.5 rounded-lg text-xs font-semibold bg-rose-500/15 hover:bg-rose-500/25 text-rose-200 border border-rose-500/30 inline-flex items-center justify-center gap-1.5"
                >
                  <Square className="w-3 h-3" />
                  <span>Cancelar</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                data-testid="render-uploaded-chart-video-btn"
                onClick={handleRenderVideo}
                className="w-full py-2.5 px-4 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 font-bold text-sm transition-colors inline-flex items-center justify-center gap-2"
              >
                <Film className="w-4 h-4" />
                <span>
                  Gerar Vídeo do Gráfico 1080p {backdrop === "alpha" ? "(Alpha)" : ""}
                </span>
              </button>
            )}

            {renderError && (
              <div
                role="alert"
                className="px-3 py-2 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-200"
              >
                {renderError}
              </div>
            )}

            {renderedVideo && (
              <div
                data-testid="rendered-chart-motion-output"
                className="rounded-xl bg-[#0B0F17] border border-emerald-400/35 p-3.5 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-emerald-300 inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Vídeo {renderedVideo.modelName} pronto!</span>
                  </p>
                  <span className="text-[11px] font-mono text-slate-300">
                    {renderedVideo.width}×{renderedVideo.height} · .{renderedVideo.fileExtension}
                  </span>
                </div>

                <div className="alpha-checkerboard rounded-lg overflow-hidden border border-white/10">
                  <video
                    src={renderedVideo.blobUrl}
                    autoPlay
                    controls
                    loop
                    muted
                    playsInline
                    className="w-full max-h-[200px] object-contain"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleDownloadVideo}
                  className="w-full py-2 px-3 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold text-xs transition-colors inline-flex items-center justify-center gap-1.5"
                >
                  <Download className="w-4 h-4" />
                  <span>
                    Baixar Vídeo 1080p (.{renderedVideo.fileExtension})
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
