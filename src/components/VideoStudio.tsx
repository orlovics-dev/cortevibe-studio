import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  AudioLines,
  Camera,
  Check,
  Download,
  ExternalLink,
  Film,
  Layers,
  Pause,
  Play,
  Plus,
  Scissors,
  Sparkles,
  Trash2,
  Type as TypeIcon,
  Upload,
  Video,
  X,
} from "lucide-react";
import {
  LETTERING_GALLERY,
  getLetteringById,
} from "../lib/catalog";
import {
  MOGRT_FREE_FONTS,
  parseFontLinksFromText,
  registerCustomFontFromFile,
  type FreeFontResource,
  type InstalledCustomFont,
} from "../lib/mogrtFontPacks";
import {
  renderEditedVideo,
  type RenderedVideoResult,
} from "../lib/videoRenderer";
import {
  MAX_SOCIAL_CLIP_SECONDS,
  clampClipDuration,
  formatTimecode,
  getActiveCutAtTime,
  getActiveHighlightAtTime,
  resolveEffectiveHighlights,
} from "../lib/studioEngine";
import {
  createSubjectMaskBuffers,
  drawSubjectCutout,
  type SubjectMaskBuffers,
} from "../lib/subjectSegmentation";
import {
  DEFAULT_SCENE_LOOK,
  buildLutFilterString,
  isScenarioReplaced,
} from "../lib/sceneLookEngine";
import type {
  BehindTextMotion,
  CutoutOutlineStyle,
  EditingModel,
  HighlightPhrase,
  LetteringStyleId,
  SceneLookSettings,
  TextLayerMode,
  VideoExportResolution,
  VideoProjectState,
} from "../lib/types";
import { BehindSubjectTextLayer } from "./BehindSubjectTextLayer";
import { LetteringOverlay } from "./LetteringOverlay";
import {
  SceneLightingAndGradeOverlay,
  SceneScenarioBackdrop,
  SceneScenarioOverlay,
} from "./SceneBackdropLayer";
import { SceneLookPanel } from "./SceneLookPanel";

interface VideoStudioProps {
  model: EditingModel;
  project: VideoProjectState;
  installedFonts: InstalledCustomFont[];
  extraFontLinks: FreeFontResource[];
  isAnalyzing: boolean;
  analyzeStatus: string | null;
  analyzeError: string | null;
  transcriptionNonce: number;
  onChangeModelClick: () => void;
  onUploadVideo: (file: File) => void;
  onUseDemoVideo: () => void;
  onUpdateTranscript: (text: string) => void;
  onUpdateVideoTitle: (title: string) => void;
  onSelectLettering: (id: LetteringStyleId) => void;
  onSelectCustomFont: (fontFamily: string | undefined) => void;
  onInstallCustomFont: (font: InstalledCustomFont, applyImmediately?: boolean) => void;
  onAddFontLinks: (links: FreeFontResource[]) => void;
  onUpdateLayerSettings: (patch: {
    textLayerMode?: TextLayerMode;
    behindMotion?: BehindTextMotion;
    cutoutSensitivity?: number;
    cutoutOutline?: CutoutOutlineStyle;
  }) => void;
  onUpdateSceneLook: (patch: Partial<SceneLookSettings>) => void;
  onSelectHighlight: (highlight: HighlightPhrase) => void;
  onUpdateHighlight: (id: string, patch: Partial<HighlightPhrase>) => void;
  onAddHighlight: (
    timestampSec: number,
    phrase: string,
    highlightWords: string
  ) => void;
  onDeleteHighlight: (id: string) => void;
  onAnalyzeWithAI: (keyframeDataUrl?: string) => void;
  onCaptureFrameForCard: (
    frameUrl: string,
    timestampSec: number,
    highlight?: HighlightPhrase
  ) => void;
  onOpenQuickActions?: (tab: "acoes" | "perfil") => void;
}

export function VideoStudio({
  model,
  project,
  installedFonts,
  extraFontLinks,
  isAnalyzing,
  analyzeStatus,
  analyzeError,
  transcriptionNonce,
  onChangeModelClick,
  onUploadVideo,
  onUseDemoVideo,
  onUpdateTranscript,
  onUpdateVideoTitle,
  onSelectLettering,
  onSelectCustomFont,
  onInstallCustomFont,
  onAddFontLinks,
  onUpdateLayerSettings,
  onUpdateSceneLook,
  onSelectHighlight,
  onUpdateHighlight,
  onAddHighlight,
  onDeleteHighlight,
  onAnalyzeWithAI,
  onCaptureFrameForCard,
  onOpenQuickActions,
}: VideoStudioProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const demoImgRef = useRef<HTMLImageElement | null>(null);
  const cutoutCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const maskBuffersRef = useRef<SubjectMaskBuffers | null>(null);
  const renderAbortRef = useRef<AbortController | null>(null);
  const highlightsRef = useRef<HighlightPhrase[]>(project.highlights);
  const syncOffsetRef = useRef<number>(0);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTimeSec, setCurrentTimeSec] = useState(0);
  const [liveHighlightId, setLiveHighlightId] = useState<string | null>(null);
  const [syncOffsetSec, setSyncOffsetSec] = useState(0);
  const [capturedToast, setCapturedToast] = useState<string | null>(null);
  const [readyNotice, setReadyNotice] = useState<string | null>(null);

  const [renderResolution, setRenderResolution] = useState<VideoExportResolution>("1080p");
  const [renderDurationMode, setRenderDurationMode] = useState<"10" | "20" | "full">("full");
  const [isRenderingVideo, setIsRenderingVideo] = useState(false);
  const [renderProgress, setRenderProgress] = useState(0);
  const [renderError, setRenderError] = useState<string | null>(null);
  const [renderedVideo, setRenderedVideo] = useState<RenderedVideoResult | null>(null);

  const [newPhraseText, setNewPhraseText] = useState("");
  const [newPhraseHighlight, setNewPhraseHighlight] = useState("");
  const [letteringFilter, setLetteringFilter] = useState<
    "mogrt" | "template" | "classico" | "todos"
  >(() => {
    const grp = getLetteringById(project.activeLetteringId).group;
    if (grp === "mogrt") return "mogrt";
    if (grp === "template") return "template";
    return "todos";
  });
  const [showFreeFontsDrawer, setShowFreeFontsDrawer] = useState(false);
  const [fontInstallNotice, setFontInstallNotice] = useState<string | null>(null);
  const [demoImgLoadedTick, setDemoImgLoadedTick] = useState(0);

  useEffect(() => {
    const grp = getLetteringById(project.activeLetteringId).group;
    if (grp === "mogrt") {
      setLetteringFilter("mogrt");
    }
  }, [project.activeLetteringId]);

  const allFreeFonts: FreeFontResource[] = [
    ...MOGRT_FREE_FONTS,
    ...extraFontLinks.filter(
      (ext) =>
        !MOGRT_FREE_FONTS.some(
          (base) => base.downloadUrl.toLowerCase() === ext.downloadUrl.toLowerCase()
        )
    ),
  ];

  const handleUploadCustomFontFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    if (files.length === 0) return;
    setFontInstallNotice(null);
    let installedCount = 0;
    let linksCount = 0;

    for (const file of files) {
      const lower = file.name.toLowerCase();
      if (lower.endsWith(".txt") || lower.endsWith(".html") || lower.endsWith(".htm")) {
        const text = await file.text();
        const extracted = parseFontLinksFromText(text);
        if (extracted.length > 0) {
          onAddFontLinks(extracted);
          linksCount += extracted.length;
        }
      } else {
        try {
          const installed = await registerCustomFontFromFile(file);
          onInstallCustomFont(installed, true);
          installedCount += 1;
        } catch {
          setFontInstallNotice(`Não foi possível instalar ${file.name}. Use arquivos .ttf, .otf, .woff ou .woff2.`);
        }
      }
    }

    if (installedCount > 0) {
      setFontInstallNotice(
        installedCount === 1
          ? "Fonte instalada e aplicada na legenda ao vivo e no vídeo 1080p!"
          : `${installedCount} fontes instaladas e prontas para uso nas legendas!`
      );
    } else if (linksCount > 0) {
      setShowFreeFontsDrawer(true);
      setFontInstallNotice(`${linksCount} link(s) gratuito(s) de fonte importado(s) do arquivo.`);
    }
    e.target.value = "";
  };

  const sceneLook: SceneLookSettings = {
    ...DEFAULT_SCENE_LOOK,
    ...(project.sceneLook ?? {}),
  };
  const scenarioReplaced = isScenarioReplaced(sceneLook);
  const lutFilter = buildLutFilterString(sceneLook.lutId);

  const textLayerMode: TextLayerMode = project.textLayerMode ?? "front";
  const behindMotion: BehindTextMotion = project.behindMotion ?? "marquee";
  const cutoutSensitivity = sceneLook.cutoutSensitivity ?? project.cutoutSensitivity ?? 55;
  const cutoutOutline: CutoutOutlineStyle = sceneLook.cutoutOutline ?? project.cutoutOutline ?? "none";
  const needsLiveCutout = textLayerMode === "behind" || scenarioReplaced;

  const selectedLettering = getLetteringById(project.activeLetteringId);
  const effectiveDuration = project.isDemoVideo
    ? clampClipDuration(project.videoDurationSec)
    : Math.min(MAX_SOCIAL_CLIP_SECONDS, Math.max(1, Math.round(project.videoDurationSec * 10) / 10));

  // Guarantee captions ALWAYS exist (real highlights -> transcript sentences -> clean lettering preview cues)
  const effectiveHighlights = resolveEffectiveHighlights(
    project.highlights,
    project.transcript,
    model,
    effectiveDuration,
    selectedLettering.sampleText,
    selectedLettering.sampleHighlight
  );
  const usingFallbackCaptions = project.highlights.length === 0;

  highlightsRef.current = effectiveHighlights;
  syncOffsetRef.current = syncOffsetSec;

  const activeCut = getActiveCutAtTime(project.cuts, currentTimeSec);

  // During playback, display the caption synced to the current audio timestamp.
  // When paused, ALWAYS display the caption at the playhead, selected highlight, or first caption
  // so picking ANY style in Galeria de Lettering immediately shows that caption on the video!
  const syncedHighlight = isPlaying
    ? (effectiveHighlights.find((h) => h.id === liveHighlightId) ??
      getActiveHighlightAtTime(effectiveHighlights, currentTimeSec, syncOffsetSec))
    : getActiveHighlightAtTime(effectiveHighlights, currentTimeSec, syncOffsetSec);
  const activeHighlight = isPlaying
    ? syncedHighlight
    : (syncedHighlight ??
      effectiveHighlights.find((h) => h.id === project.activeHighlightId) ??
      effectiveHighlights[0] ??
      null);

  // Cleanup rendered video blob URL on unmount or replacement
  useEffect(() => {
    return () => {
      if (renderedVideo?.blobUrl) {
        URL.revokeObjectURL(renderedVideo.blobUrl);
      }
    };
  }, [renderedVideo]);

  // Automatically seek to start and begin synced caption playback when fresh transcription arrives
  useEffect(() => {
    if (transcriptionNonce === 0) return;
    const firstStart = project.highlights[0]?.timestampSec ?? 0;
    const startAt = firstStart > 0.5 ? 0 : 0;
    setCurrentTimeSec(startAt);
    setLiveHighlightId(
      getActiveHighlightAtTime(project.highlights, startAt, syncOffsetRef.current)?.id ?? null
    );
    setReadyNotice(
      `${project.highlights.length} legendas sincronizadas com o áudio foram criadas.`
    );

    if (!project.isDemoVideo && videoRef.current) {
      videoRef.current.currentTime = startAt;
      videoRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {
          // Browser blocked autoplay without direct gesture; leave ready at 00:00 for 1-click Play
          setIsPlaying(false);
        });
    } else if (project.isDemoVideo) {
      setIsPlaying(true);
    }
  }, [transcriptionNonce]);

  const handleGenerateEditedVideo = async () => {
    // Pause preview <video> before rendering so two video decoders never compete and stutter
    if (videoRef.current && !videoRef.current.paused) {
      videoRef.current.pause();
    }
    setIsPlaying(false);
    setRenderError(null);
    setRenderProgress(0);
    setIsRenderingVideo(true);

    if (renderAbortRef.current) {
      renderAbortRef.current.abort();
    }
    const controller = new AbortController();
    renderAbortRef.current = controller;

    const targetDuration =
      renderDurationMode === "10"
        ? Math.min(10, effectiveDuration)
        : renderDurationMode === "20"
          ? Math.min(20, effectiveDuration)
          : effectiveDuration;

    try {
      const result = await renderEditedVideo({
        model,
        letteringId: project.activeLetteringId,
        customFontFamily: project.customFontFamily,
        highlights: effectiveHighlights,
        transcript: project.transcript,
        cuts: project.cuts,
        videoUrl: project.isDemoVideo ? null : project.videoUrl,
        author: model.demoAuthor,
        durationSec: targetDuration,
        syncOffsetSec,
        resolution: renderResolution,
        textLayerMode,
        behindMotion,
        cutoutSensitivity,
        cutoutOutline,
        sceneLook,
        onProgress: setRenderProgress,
        signal: controller.signal,
      });
      setRenderedVideo(result);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Não foi possível gerar o vídeo editado.";
      if (!msg.includes("cancelada")) {
        setRenderError(msg);
      }
    } finally {
      setIsRenderingVideo(false);
      renderAbortRef.current = null;
    }
  };

  const handleCancelRender = () => {
    if (renderAbortRef.current) {
      renderAbortRef.current.abort();
    }
  };

  const handleDownloadRenderedVideo = () => {
    if (!renderedVideo) return;
    const link = document.createElement("a");
    link.href = renderedVideo.blobUrl;
    link.download = `cortevibe-${model.id}-${renderedVideo.durationSec}s.${renderedVideo.fileExtension}`;
    link.click();
  };

  // Simulated playback when running with demo video (no uploaded MP4)
  useEffect(() => {
    if (!project.isDemoVideo || !isPlaying) return;
    const timer = window.setInterval(() => {
      setCurrentTimeSec((prev) => {
        const next = prev + 0.15;
        const looped = next >= effectiveDuration ? 0 : next;
        const match = getActiveHighlightAtTime(highlightsRef.current, looped, syncOffsetRef.current);
        setLiveHighlightId(match?.id ?? null);
        return looped;
      });
    }, 150);
    return () => window.clearInterval(timer);
  }, [project.isDemoVideo, isPlaying, effectiveDuration]);

  // Lightweight high-precision sync loop for real <video>: checks caption transitions every frame
  // (~16ms audio sync) while throttling scrubber state updates to ~8fps to eliminate React re-render stutter!
  useEffect(() => {
    if (project.isDemoVideo || !isPlaying) return;
    let rafId = 0;
    let lastUiSyncMs = 0;
    let lastHlId: string | null = liveHighlightId;

    const tick = (now: number) => {
      const vid = videoRef.current;
      if (!vid || vid.paused || vid.ended) return;

      const t = vid.currentTime;
      if (t >= MAX_SOCIAL_CLIP_SECONDS) {
        vid.pause();
        vid.currentTime = MAX_SOCIAL_CLIP_SECONDS;
        setIsPlaying(false);
        setCurrentTimeSec(MAX_SOCIAL_CLIP_SECONDS);
        return;
      }

      const match = getActiveHighlightAtTime(highlightsRef.current, t, syncOffsetRef.current);
      const nextId = match?.id ?? null;
      if (nextId !== lastHlId) {
        lastHlId = nextId;
        setLiveHighlightId(nextId);
      }

      // Throttle scrubber/timecode UI update to ~8Hz so the 900-line studio doesn't re-render 60x/sec
      if (now - lastUiSyncMs >= 125) {
        lastUiSyncMs = now;
        setCurrentTimeSec(t);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [project.isDemoVideo, isPlaying]);

  // Paint live foreground person cutout ON TOP of replaced scenario and/or moving behind-subject text
  useEffect(() => {
    if (!needsLiveCutout) return;
    const canvas = cutoutCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const cw = 330;
    const ch = 586;
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }
    if (!maskBuffersRef.current) {
      maskBuffersRef.current = createSubjectMaskBuffers(cw, ch, 126, 224);
    }
    const buffers = maskBuffersRef.current;

    const paintCutout = () => {
      const source = !project.isDemoVideo ? videoRef.current : demoImgRef.current;
      if (!source) return;
      const isVid = source instanceof HTMLVideoElement;
      const sw = isVid ? source.videoWidth : source.naturalWidth;
      const sh = isVid ? source.videoHeight : source.naturalHeight;
      if (!sw || !sh) return;

      const mediaRatio = sw / sh;
      const canvasRatio = cw / ch;
      let drawW = cw;
      let drawH = ch;
      if (mediaRatio > canvasRatio) {
        drawH = ch;
        drawW = ch * mediaRatio;
      } else {
        drawW = cw;
        drawH = cw / mediaRatio;
      }
      const dx = (cw - drawW) / 2;
      const dy = (ch - drawH) / 2;

      ctx.clearRect(0, 0, cw, ch);
      drawSubjectCutout(
        ctx,
        source,
        cw,
        ch,
        dx,
        dy,
        drawW,
        drawH,
        cutoutSensitivity,
        cutoutOutline,
        buffers
      );
    };

    paintCutout();

    if (!project.isDemoVideo && isPlaying) {
      let rafId = 0;
      let lastMs = 0;
      const loop = (now: number) => {
        if (now - lastMs >= 50) {
          lastMs = now;
          paintCutout();
        }
        rafId = requestAnimationFrame(loop);
      };
      rafId = requestAnimationFrame(loop);
      return () => {
        if (rafId) cancelAnimationFrame(rafId);
      };
    }
  }, [
    needsLiveCutout,
    project.isDemoVideo,
    project.videoUrl,
    model.previewImage,
    cutoutSensitivity,
    cutoutOutline,
    isPlaying,
    currentTimeSec,
    demoImgLoadedTick,
  ]);

  const handleTogglePlay = () => {
    setReadyNotice(null);
    if (!project.isDemoVideo && videoRef.current) {
      if (videoRef.current.paused) {
        const vid = videoRef.current;
        if (vid.currentTime >= effectiveDuration - 0.1) {
          vid.currentTime = 0;
        }
        const match = getActiveHighlightAtTime(
          highlightsRef.current,
          vid.currentTime,
          syncOffsetRef.current
        );
        setLiveHighlightId(match?.id ?? null);
        vid.play().catch(() => {});
        setIsPlaying(true);
      } else {
        videoRef.current.pause();
        setCurrentTimeSec(videoRef.current.currentTime);
        setIsPlaying(false);
      }
      return;
    }
    setIsPlaying((p) => !p);
  };

  const handleSeek = (sec: number) => {
    const clamped = Math.max(0, Math.min(effectiveDuration, sec));
    setCurrentTimeSec(clamped);
    const match = getActiveHighlightAtTime(highlightsRef.current, clamped, syncOffsetRef.current);
    setLiveHighlightId(match?.id ?? null);
    if (!project.isDemoVideo && videoRef.current) {
      videoRef.current.currentTime = clamped;
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCurrentTimeSec(0);
    setLiveHighlightId(null);
    setSyncOffsetSec(0);
    setReadyNotice(null);
    setIsPlaying(false);
    setRenderDurationMode("full");
    onUploadVideo(file);
    e.target.value = "";
  };

  const captureCurrentVideoFrame = (): string => {
    if (!project.isDemoVideo && videoRef.current && videoRef.current.videoWidth > 0) {
      const canvas = document.createElement("canvas");
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        return canvas.toDataURL("image/jpeg", 0.9);
      }
    }
    return model.previewImage;
  };

  const handleCaptureClick = (hl?: HighlightPhrase) => {
    const frameUrl = captureCurrentVideoFrame();
    const targetSec = hl ? hl.timestampSec : Math.round(currentTimeSec);
    setCapturedToast(`Frame capturado em ${formatTimecode(targetSec)}`);
    window.setTimeout(() => setCapturedToast(null), 2200);
    onCaptureFrameForCard(frameUrl, targetSec, hl ?? activeHighlight ?? undefined);
  };

  const handleRunAI = () => {
    let keyframeDataUrl: string | undefined;
    if (!project.isDemoVideo && videoRef.current && videoRef.current.videoWidth > 0) {
      const canvas = document.createElement("canvas");
      canvas.width = 480;
      canvas.height = Math.round(
        (videoRef.current.videoHeight / videoRef.current.videoWidth) * 480
      );
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        keyframeDataUrl = canvas.toDataURL("image/jpeg", 0.78);
      }
    }
    onAnalyzeWithAI(keyframeDataUrl);
  };

  return (
    <div className="space-y-6">
      {/* Studio Context Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <p className="text-xs text-slate-400">
            Etapa 2 de 3 · Estúdio guiado pelo modelo · Limite de até 60s
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold text-white">
              Modelo ativo: {model.name}
            </h1>
            <span className="text-sm text-slate-400">
              {model.paceLabel} · Lettering {selectedLettering.name}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {onOpenQuickActions && (
            <button
              type="button"
              data-testid="studio-quick-actions-btn"
              onClick={() => onOpenQuickActions("acoes")}
              className="px-3.5 py-2 rounded-lg text-sm font-semibold text-amber-200 bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/35 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>Ações em 1 Clique</span>
            </button>
          )}

          <button
            type="button"
            onClick={onChangeModelClick}
            className="px-3.5 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Trocar modelo</span>
          </button>

          <label className="px-3.5 py-2 rounded-lg text-sm font-medium text-white bg-white/10 hover:bg-white/15 border border-white/10 cursor-pointer transition-colors inline-flex items-center gap-1.5 whitespace-nowrap">
            <Upload className="w-4 h-4 text-sky-400" />
            <span>Enviar vídeo</span>
            <input
              type="file"
              accept="video/*"
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>
        </div>
      </div>

      {!project.isDemoVideo && project.videoDurationSec > MAX_SOCIAL_CLIP_SECONDS && (
        <div
          role="status"
          className="px-4 py-3 rounded-lg bg-amber-400/10 border border-amber-400/30 text-sm text-amber-200"
        >
          Seu vídeo tem {formatTimecode(project.videoDurationSec)}. A janela de edição e transcrição automática usa os primeiros 60 segundos para cortes sociais.
        </div>
      )}

      {/* Main 2-column Studio Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Video Player + Frame Selector (5 cols) */}
        <section
          aria-label="Player de vídeo e seleção de frame"
          className="lg:col-span-5 bg-[#131926] border border-white/10 rounded-xl p-5 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-white truncate">
                {project.videoTitle}
              </h2>
              <p className="text-xs text-slate-400 font-mono tabular-nums">
                {project.isDemoVideo ? "Vídeo exemplo ativo" : "Vídeo enviado pelo usuário"} ·{" "}
                {formatTimecode(currentTimeSec)} / {formatTimecode(effectiveDuration)}
              </p>
            </div>
            {!project.isDemoVideo && (
              <button
                type="button"
                onClick={onUseDemoVideo}
                className="text-xs text-sky-400 hover:text-sky-300 font-medium whitespace-nowrap shrink-0"
              >
                Usar exemplo
              </button>
            )}
          </div>

          {/* 9:16 Video Viewport with Live Scenario, Lighting, LUT, Cutout & Lettering */}
          <div
            data-testid="studio-video-viewport"
            className="relative mx-auto w-full max-w-[330px] aspect-[9/16] rounded-xl overflow-hidden bg-[#080B11] border border-white/10"
          >
            {/* Unified Scene & Subject Wrapper (LUT filter harmonizes scenario + cutout person together!) */}
            <div
              className="absolute inset-0"
              style={{ filter: lutFilter !== "none" ? lutFilter : undefined }}
            >
              {/* Layer 0: Replaced scenario backdrop (if active) */}
              <SceneScenarioBackdrop look={sceneLook} width={330} height={586} />

              {/* Source video/image (hidden visually when scenario is replaced, still feeding cutout canvas) */}
              {!project.isDemoVideo && project.videoUrl ? (
                <video
                  ref={videoRef}
                  src={project.videoUrl}
                  preload="auto"
                  onEnded={() => setIsPlaying(false)}
                  onLoadedData={() => setDemoImgLoadedTick((t) => t + 1)}
                  playsInline
                  className={`w-full h-full object-cover ${
                    scenarioReplaced ? "opacity-0 pointer-events-none" : "opacity-100"
                  }`}
                />
              ) : (
                <img
                  ref={demoImgRef}
                  src={model.previewImage}
                  alt={`Frame do vídeo no modelo ${model.name}`}
                  crossOrigin="anonymous"
                  referrerPolicy="no-referrer"
                  onLoad={() => setDemoImgLoadedTick((t) => t + 1)}
                  className={`w-full h-full object-cover transition-transform duration-700 ${
                    isPlaying && !needsLiveCutout ? "scale-105" : "scale-100"
                  } ${scenarioReplaced ? "opacity-0 pointer-events-none" : "opacity-100"}`}
                />
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-black/30 pointer-events-none z-[5]" />

              {/* Layer 1: Behind-subject moving kinetic text */}
              {activeHighlight && textLayerMode === "behind" && (
                <BehindSubjectTextLayer
                  letteringId={project.activeLetteringId}
                  phrase={activeHighlight.phrase}
                  highlightWords={activeHighlight.highlightWords}
                  motion={behindMotion}
                  isPlaying={isPlaying}
                />
              )}

              {/* Layer 2: Live cutout foreground person (ONLY when behind-text OR explicit opt-in cutout) */}
              {needsLiveCutout && (
                <canvas
                  ref={cutoutCanvasRef}
                  data-testid="subject-cutout-canvas"
                  aria-hidden="true"
                  className="absolute inset-0 z-20 w-full h-full pointer-events-none"
                />
              )}

              {/* Layer 2.5: Clean Non-Destructive Scenario Overlay (default mode — zero chromatic glitches) */}
              <SceneScenarioOverlay look={sceneLook} width={330} height={586} zIndexClass="z-[22]" />

              {/* Layer 3: Model Lighting Beams & Clean LUT Color Overlay */}
              <SceneLightingAndGradeOverlay look={sceneLook} zIndexClass="z-[25]" />
            </div>

            {/* Subtle timecode indicator */}
            <div className="absolute top-3 right-3 z-30 text-[11px] font-mono tabular-nums text-white/85 pointer-events-none">
              {formatTimecode(currentTimeSec)}
            </div>

            {/* Layer 4: Crisp Front Lettering Overlay (unaffected by LUT tinting) */}
            {activeHighlight && textLayerMode === "front" && (
              <div
                data-testid="studio-active-caption"
                className={`absolute inset-x-4 z-30 pointer-events-none ${
                  project.activeLetteringId === "palestra-ouro"
                    ? "bottom-12"
                    : "top-1/2 -translate-y-1/2"
                }`}
              >
                <LetteringOverlay
                  letteringId={project.activeLetteringId}
                  customFontFamily={project.customFontFamily}
                  phrase={activeHighlight.phrase}
                  highlightWords={activeHighlight.highlightWords}
                  author={
                    project.activeLetteringId === "palestra-ouro"
                      ? model.demoAuthor
                      : undefined
                  }
                  compact
                  animatedKey={`${activeHighlight.id}-${project.activeLetteringId}-${project.customFontFamily ?? "default"}`}
                />
              </div>
            )}
          </div>

          {/* Scrub Timeline + Cut Markers */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleTogglePlay}
                aria-label={isPlaying ? "Pausar vídeo" : "Reproduzir vídeo"}
                className="h-10 w-10 rounded-lg bg-white/10 hover:bg-white/15 text-white flex items-center justify-center transition-colors shrink-0"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>

              <div className="flex-1 space-y-1">
                <input
                  type="range"
                  aria-label="Selecionar segundo do vídeo para corte ou frame"
                  min={0}
                  max={effectiveDuration}
                  step={0.1}
                  value={currentTimeSec}
                  onChange={(e) => handleSeek(Number(e.target.value))}
                  className="w-full accent-sky-400 cursor-pointer"
                />
                <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-400">
                  <span>00:00</span>
                  <span>Janela social: até 01:00</span>
                  <span>{formatTimecode(effectiveDuration)}</span>
                </div>
              </div>
            </div>

            {/* Caption Audio Sync Fine-Tuner */}
            {project.highlights.length > 0 && (
              <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#0B0F17] border border-white/10 text-xs">
                <span className="text-slate-400">
                  Sincronia da legenda:{" "}
                  <strong className="font-mono tabular-nums text-white">
                    {syncOffsetSec > 0 ? `+${syncOffsetSec.toFixed(1)}s` : `${syncOffsetSec.toFixed(1)}s`}
                  </strong>
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Adiantar legenda em 0,2 segundos"
                    onClick={() => setSyncOffsetSec((s) => Math.round((s - 0.2) * 10) / 10)}
                    className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/15 text-slate-200 font-mono tabular-nums transition-colors"
                  >
                    -0,2s
                  </button>
                  {syncOffsetSec !== 0 && (
                    <button
                      type="button"
                      aria-label="Zerar ajuste de sincronia da legenda"
                      onClick={() => setSyncOffsetSec(0)}
                      className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/15 text-slate-400 hover:text-white transition-colors"
                    >
                      0s
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label="Atrasar legenda em 0,2 segundos"
                    onClick={() => setSyncOffsetSec((s) => Math.round((s + 0.2) * 10) / 10)}
                    className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/15 text-slate-200 font-mono tabular-nums transition-colors"
                  >
                    +0,2s
                  </button>
                </div>
              </div>
            )}

            {readyNotice && (
              <div
                role="status"
                className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-400/30 text-xs text-emerald-200"
              >
                <span>{readyNotice}</span>
                {!isPlaying && (
                  <button
                    type="button"
                    onClick={handleTogglePlay}
                    className="px-2.5 py-1 rounded bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-semibold whitespace-nowrap shrink-0"
                  >
                    Iniciar legenda
                  </button>
                )}
              </div>
            )}

            {/* Primary Studio Exports: Resolution 1080p HD + Duration + Generate Video */}
            <div className="pt-2 border-t border-white/10 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-300">Resolução de saída</span>
                <div className="flex items-center gap-1">
                  {(
                    [
                      { id: "1080p", label: "1080p Full HD" },
                      { id: "720p", label: "720p HD" },
                    ] as const
                  ).map((res) => (
                    <button
                      key={res.id}
                      type="button"
                      disabled={isRenderingVideo}
                      onClick={() => setRenderResolution(res.id)}
                      className={`px-2.5 py-1 rounded-md text-xs font-mono tabular-nums transition-colors whitespace-nowrap ${
                        renderResolution === res.id
                          ? "bg-sky-400/20 text-sky-300 border border-sky-400/50"
                          : "bg-[#0B0F17] text-slate-400 hover:text-white border border-white/10"
                      }`}
                    >
                      {res.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-300">
                  Duração do vídeo editado
                </span>
                <div className="flex items-center gap-1">
                  {(
                    [
                      { id: "10", label: "10s (Rápido)" },
                      { id: "20", label: "20s" },
                      { id: "full", label: `${effectiveDuration}s` },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={isRenderingVideo}
                      onClick={() => setRenderDurationMode(opt.id)}
                      className={`px-2.5 py-1 rounded-md text-xs font-mono tabular-nums transition-colors whitespace-nowrap ${
                        renderDurationMode === opt.id
                          ? "bg-sky-400/20 text-sky-300 border border-sky-400/50"
                          : "bg-[#0B0F17] text-slate-400 hover:text-white border border-white/10"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-[#0B0F17] border border-white/10 text-[11px] text-slate-300">
                <span>
                  Legenda ativa: <strong className="text-white">{selectedLettering.name}</strong>
                </span>
                <span className="font-mono tabular-nums text-sky-300">
                  {effectiveHighlights.length} {effectiveHighlights.length === 1 ? "trecho" : "trechos"}
                </span>
              </div>

              {usingFallbackCaptions && !project.isDemoVideo && (
                <p className="text-[11px] text-amber-300/90 leading-snug">
                  Exibindo prévia da legenda {selectedLettering.name}. Clique em “Ouvir áudio do vídeo e criar lettering” para sincronizar a fala real do seu vídeo.
                </p>
              )}

              <button
                type="button"
                disabled={isRenderingVideo}
                onClick={handleGenerateEditedVideo}
                className="w-full py-3 px-4 rounded-lg bg-sky-400 hover:bg-sky-300 disabled:opacity-60 text-slate-950 font-semibold text-sm transition-colors flex items-center justify-center gap-2"
              >
                <Video className="w-4 h-4" />
                <span>
                  {isRenderingVideo
                    ? `Gerando vídeo ${renderResolution} (${renderProgress}%)...`
                    : `Gerar Vídeo Editado (${renderResolution} · 9:16)`}
                </span>
              </button>

              {isRenderingVideo && (
                <div className="space-y-2 p-3 rounded-lg bg-[#0B0F17] border border-white/10">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-300">
                      Aplicando cortes, zoom e lettering ({selectedLettering.name})
                    </span>
                    <button
                      type="button"
                      onClick={handleCancelRender}
                      className="text-rose-400 hover:text-rose-300 inline-flex items-center gap-1 font-medium"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Cancelar</span>
                    </button>
                  </div>
                  <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full bg-sky-400 transition-[width] duration-150"
                      style={{ width: `${renderProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {renderError && (
                <div
                  role="alert"
                  className="px-3 py-2 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-200"
                >
                  {renderError}
                </div>
              )}

              <button
                type="button"
                onClick={() => handleCaptureClick()}
                className="w-full py-2.5 px-4 rounded-lg bg-white/10 hover:bg-white/15 border border-white/10 text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2"
              >
                <Camera className="w-4 h-4 text-sky-400" />
                <span>
                  Capturar frame ({formatTimecode(currentTimeSec)}) para Card Social
                </span>
              </button>

              {capturedToast && (
                <p role="status" className="text-xs text-emerald-400 text-center font-medium">
                  {capturedToast}
                </p>
              )}

              {renderedVideo && (
                <div
                  data-testid="rendered-video-output"
                  className="mt-3 p-4 rounded-xl bg-[#0B0F17] border border-emerald-400/30 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-emerald-400">
                        Vídeo editado pronto para apresentar
                      </p>
                      <p className="text-[11px] font-mono tabular-nums text-slate-400">
                        {renderedVideo.width}×{renderedVideo.height} Full HD · {formatTimecode(renderedVideo.durationSec)} ·{" "}
                        {(renderedVideo.sizeBytes / (1024 * 1024)).toFixed(2)} MB · .
                        {renderedVideo.fileExtension}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleDownloadRenderedVideo}
                      className="px-3 py-2 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Baixar vídeo</span>
                    </button>
                  </div>

                  <video
                    src={renderedVideo.blobUrl}
                    controls
                    playsInline
                    className="w-full max-w-[240px] mx-auto aspect-[9/16] rounded-lg bg-black border border-white/10"
                  />
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Right: AI Engine, Lettering Gallery, Highlight Phrases & Model Cuts (7 cols) */}
        <section className="lg:col-span-7 space-y-6">
          {/* AI Prompt / Transcript Box */}
          <div className="bg-[#131926] border border-white/10 rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-white">
                  Análise e edição automática com IA
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  A IA escolhe frases de destaque, cortes no ritmo de {model.name}, card social e
                  dados para tabela e gráfico.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="studio-video-title"
                  className="block text-xs font-medium text-slate-300 mb-1"
                >
                  Título do vídeo
                </label>
                <input
                  id="studio-video-title"
                  type="text"
                  value={project.videoTitle}
                  onChange={(e) => onUpdateVideoTitle(e.target.value)}
                  className="w-full bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-3.5 py-2 text-sm text-white"
                />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-300 mb-1">Regras ativas do modelo</p>
                <p className="text-xs text-slate-400 bg-[#0B0F17] border border-white/10 rounded-lg px-3.5 py-2 truncate">
                  {model.rules[0]}
                </p>
              </div>
            </div>

            <div>
              <label
                htmlFor="studio-transcript"
                className="block text-xs font-medium text-slate-300 mb-1"
              >
                {project.isDemoVideo
                  ? "Roteiro, fala principal ou resumo do vídeo"
                  : "Transcrição real do vídeo anexado (ou observações extras)"}
              </label>
              <textarea
                id="studio-transcript"
                rows={3}
                value={project.transcript}
                onChange={(e) => onUpdateTranscript(e.target.value)}
                placeholder={
                  project.isDemoVideo
                    ? "Cole a transcrição ou conte o que é falado no vídeo..."
                    : "A transcrição real do áudio do seu vídeo aparece aqui automaticamente após a análise..."
                }
                className="w-full bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-3.5 py-2.5 text-sm text-slate-100 leading-relaxed resize-y"
              />
            </div>

            {!project.isDemoVideo &&
              project.energyPeaksSec &&
              project.energyPeaksSec.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 text-xs text-sky-300">
                  <AudioLines className="w-4 h-4 shrink-0" />
                  <span>
                    Picos de empolgação detectados na voz em:{" "}
                    <strong className="font-mono tabular-nums text-white">
                      {project.energyPeaksSec.map((s) => formatTimecode(s)).join(" · ")}
                    </strong>
                  </span>
                </div>
              )}

            {analyzeStatus && (
              <div
                role="status"
                className="px-3.5 py-2.5 rounded-lg bg-sky-400/10 border border-sky-400/30 text-sm text-sky-200"
              >
                {analyzeStatus}
              </div>
            )}

            {analyzeError && (
              <div
                role="alert"
                className="px-3.5 py-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-sm text-rose-200"
              >
                {analyzeError}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-400">
                {analyzeStatus ? "" : project.summary}
              </p>
              <button
                type="button"
                disabled={isAnalyzing}
                onClick={handleRunAI}
                className="px-4 py-2.5 rounded-lg bg-sky-400 hover:bg-sky-300 disabled:opacity-60 text-slate-950 font-semibold text-sm transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <Sparkles className="w-4 h-4" />
                <span>
                  {isAnalyzing
                    ? "Ouvindo vídeo e criando frases..."
                    : project.isDemoVideo
                      ? "Gerar cortes e frases com IA"
                      : "Ouvir áudio do vídeo e criar lettering"}
                </span>
              </button>
            </div>
          </div>

          {/* Lettering Gallery Selector */}
          <div className="bg-[#131926] border border-white/10 rounded-xl p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-white">Galeria de Lettering e Legendas MOGRT</h2>
                <p className="text-xs text-slate-400">
                  Clique em qualquer estilo para substituir as legendas do vídeo ou instale fontes grátis (.ttf / .otf)
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1 bg-[#0B0F17] p-1 rounded-lg border border-white/10">
                {(
                  [
                    { id: "mogrt", label: "MOGRT (8)" },
                    { id: "template", label: "Templates (13)" },
                    { id: "classico", label: "Clássicos (6)" },
                    { id: "todos", label: `Todos (${LETTERING_GALLERY.length})` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    data-testid={`lettering-tab-${tab.id}`}
                    onClick={() => setLetteringFilter(tab.id)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                      letteringFilter === tab.id
                        ? "bg-white text-slate-950"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-[340px] overflow-y-auto pr-1">
              {LETTERING_GALLERY.filter((style) => {
                if (letteringFilter === "todos") return true;
                const grp = style.group ?? "classico";
                return grp === letteringFilter;
              }).map((style) => {
                const active = project.activeLetteringId === style.id;
                const previewFont =
                  style.fontStyle === "mogrt-marca-texto" ||
                  style.fontStyle === "mogrt-circulo-caneta"
                    ? "'Times New Roman', 'Playfair Display', serif"
                    : style.fontStyle === "mogrt-moderno-wide"
                      ? "'Hanson Bold', 'Syne', sans-serif"
                      : style.fontStyle === "mogrt-typo-pop" ||
                          style.fontStyle === "mogrt-minimal-verde" ||
                          style.fontStyle === "mogrt-rgb-glitch" ||
                          style.fontStyle === "mogrt-neon-laser"
                        ? "'Montserrat', sans-serif"
                        : style.fontStyle === "mogrt-caixa-minimal"
                          ? "'Plus Jakarta Sans', 'Montserrat', sans-serif"
                          : style.fontStyle === "faixa-recorte" ||
                              style.fontStyle === "eco-contorno" ||
                              style.fontStyle === "fita-urbana" ||
                              style.fontStyle === "contorno-urbano" ||
                              style.fontStyle === "tarja-cinema"
                            ? "'Anton', sans-serif"
                            : style.fontStyle === "cartaz-gigante" ||
                                style.fontStyle === "cinema-retorno" ||
                                style.fontStyle === "poster-vazado"
                              ? "'Bebas Neue', sans-serif"
                              : style.fontStyle === "arco-poetico" ||
                                  style.fontStyle === "manuscrito-suave"
                                ? "'Caveat', cursive"
                                : style.fontStyle === "serifa-script"
                                  ? "'Great Vibes', cursive"
                                  : style.fontStyle === "mix-editorial"
                                    ? "'Playfair Display', Georgia, serif"
                                    : undefined;

                const hasPillBg =
                  style.fontStyle === "faixa-recorte" ||
                  style.fontStyle === "tarja-cinema" ||
                  style.fontStyle === "fita-urbana" ||
                  style.fontStyle === "mogrt-marca-texto" ||
                  style.fontStyle === "mogrt-caixa-minimal";

                return (
                  <button
                    key={style.id}
                    type="button"
                    data-testid={`lettering-option-${style.id}`}
                    onClick={() => onSelectLettering(style.id)}
                    className={`p-3 rounded-lg text-left border transition-colors ${
                      active
                        ? "bg-sky-400/10 border-sky-400 text-white"
                        : "bg-[#0B0F17] border-white/10 hover:border-white/25 text-slate-300"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-white truncate">
                        {style.name}
                      </span>
                      {active && <Check className="w-3.5 h-3.5 text-sky-400 shrink-0" />}
                    </div>
                    <p
                      className={`mt-1.5 text-sm leading-tight truncate ${
                        style.fontStyle === "mogrt-marca-texto" ||
                        style.fontStyle === "mogrt-circulo-caneta" ||
                        style.fontStyle === "mogrt-typo-pop"
                          ? "italic font-bold"
                          : "font-bold"
                      }`}
                      style={{
                        fontFamily: previewFont,
                        color:
                          style.highlightBg && style.fontStyle === "faixa-recorte"
                            ? "#1D4ED8"
                            : style.highlightColor,
                        backgroundColor: hasPillBg ? style.highlightBg : undefined,
                        padding: hasPillBg
                          ? "1px 6px"
                          : style.fontStyle === "mogrt-circulo-caneta"
                            ? "1px 7px"
                            : undefined,
                        border:
                          style.fontStyle === "mogrt-circulo-caneta"
                            ? "1.5px solid #EF4444"
                            : undefined,
                        borderRadius:
                          style.fontStyle === "mogrt-circulo-caneta"
                            ? "9999px"
                            : hasPillBg
                              ? "3px"
                              : undefined,
                        textShadow:
                          style.fontStyle === "mogrt-rgb-glitch"
                            ? "-1.5px 0 #FF2A6D, 1.5px 0 #05D9E8"
                            : style.fontStyle === "mogrt-neon-laser"
                              ? "0 0 8px #38BDF8"
                              : undefined,
                        display: "inline-block",
                        maxWidth: "100%",
                      }}
                    >
                      {style.sampleHighlight}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Free Fonts & Custom .TTF/.OTF Font Installer Bar */}
            <div className="pt-3.5 border-t border-white/10 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <TypeIcon className="w-4 h-4 text-sky-400 shrink-0" />
                  <span className="text-xs font-semibold text-white">
                    Fonte das legendas e instalador grátis (.ttf / .otf)
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <select
                    aria-label="Escolher fonte personalizada das legendas"
                    value={project.customFontFamily ?? ""}
                    onChange={(e) => onSelectCustomFont(e.target.value || undefined)}
                    className="bg-[#0B0F17] border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-white focus:border-sky-400 focus:outline-none"
                  >
                    <option value="">Padrão do estilo</option>
                    {installedFonts.length > 0 && (
                      <optgroup label="Fontes instaladas (.ttf / .otf)">
                        {installedFonts.map((f) => (
                          <option key={f.id} value={f.familyName}>
                            {f.familyName} (Instalada)
                          </option>
                        ))}
                      </optgroup>
                    )}
                    <optgroup label="Fontes prontas dos MOGRTs">
                      <option value="DM Sans">DM Sans</option>
                      <option value="Montserrat">Montserrat</option>
                      <option value="Bebas Neue">Bebas Neue</option>
                      <option value="Roboto">Roboto</option>
                      <option value="Syne">Syne (Wide)</option>
                      <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
                      <option value="Playfair Display">Playfair Display (Serifa)</option>
                    </optgroup>
                  </select>

                  <label className="px-2.5 py-1.5 rounded-lg bg-sky-400/15 hover:bg-sky-400/25 border border-sky-400/40 text-xs font-semibold text-sky-200 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Instalar .ttf / .otf</span>
                    <input
                      data-testid="studio-font-upload-input"
                      type="file"
                      multiple
                      accept=".ttf,.otf,.woff,.woff2,.txt,.html"
                      onChange={handleUploadCustomFontFiles}
                      className="sr-only"
                    />
                  </label>

                  <button
                    type="button"
                    data-testid="toggle-free-fonts-btn"
                    onClick={() => setShowFreeFontsDrawer((v) => !v)}
                    className="px-2.5 py-1.5 rounded-lg bg-[#0B0F17] hover:bg-white/10 border border-white/10 text-xs font-medium text-slate-300 hover:text-white whitespace-nowrap"
                  >
                    {showFreeFontsDrawer ? "Ocultar links" : `Baixar fontes grátis (${allFreeFonts.length})`}
                  </button>
                </div>
              </div>

              {fontInstallNotice && (
                <p
                  role="status"
                  className="text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-400/30 rounded-lg px-3 py-1.5"
                >
                  {fontInstallNotice}
                </p>
              )}

              {showFreeFontsDrawer && (
                <div
                  data-testid="studio-free-fonts-drawer"
                  className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-3 rounded-lg bg-[#0B0F17] border border-white/10"
                >
                  {allFreeFonts.map((font) => (
                    <div
                      key={font.id}
                      className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-md bg-white/[0.03] border border-white/5"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-white truncate">{font.name}</p>
                        <p className="text-[10px] text-slate-400 truncate">{font.sourceLabel}</p>
                      </div>
                      <a
                        href={font.downloadUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2 py-1 rounded bg-white/10 hover:bg-sky-400 hover:text-slate-950 text-[11px] font-semibold text-sky-300 inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors"
                      >
                        <span>Baixar</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Behind-Subject Kinetic Text & Cutout Controls */}
            <div className="pt-3.5 border-t border-white/10 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-sky-400 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-white">
                      Camada do texto em relação ao personagem
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Sobreponha o texto na frente ou passe o texto em movimento atrás do personagem recortado
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 bg-[#0B0F17] p-1 rounded-lg border border-white/10">
                  <button
                    type="button"
                    onClick={() => onUpdateLayerSettings({ textLayerMode: "front" })}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                      textLayerMode === "front"
                        ? "bg-white text-slate-950"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    Sobre o personagem
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateLayerSettings({ textLayerMode: "behind" })}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                      textLayerMode === "behind"
                        ? "bg-sky-400 text-slate-950"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    Atrás do personagem
                  </button>
                </div>
              </div>

              {textLayerMode === "behind" && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 rounded-lg bg-[#0B0F17] border border-white/10">
                  <div>
                    <p className="text-[11px] font-medium text-slate-400 mb-1.5">
                      Movimento atrás do personagem
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {(
                        [
                          { id: "marquee", label: "Faixa contínua" },
                          { id: "float", label: "Flutuação" },
                          { id: "pulse", label: "Pulso" },
                        ] as const
                      ).map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => onUpdateLayerSettings({ behindMotion: m.id })}
                          className={`px-2 py-1 rounded text-[11px] font-semibold transition-colors ${
                            behindMotion === m.id
                              ? "bg-sky-400/20 text-sky-300 border border-sky-400/50"
                              : "bg-white/5 text-slate-400 hover:text-white border border-white/10"
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-[11px] font-medium text-slate-400 mb-1.5">
                      Contorno no personagem
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {(
                        [
                          { id: "none", label: "Nenhum" },
                          { id: "yellow", label: "Amarelo" },
                          { id: "white", label: "Branco" },
                        ] as const
                      ).map((o) => (
                        <button
                          key={o.id}
                          type="button"
                          onClick={() => onUpdateLayerSettings({ cutoutOutline: o.id })}
                          className={`px-2 py-1 rounded text-[11px] font-semibold transition-colors ${
                            cutoutOutline === o.id
                              ? "bg-amber-400/20 text-amber-300 border border-amber-400/50"
                              : "bg-white/5 text-slate-400 hover:text-white border border-white/10"
                          }`}
                        >
                          {o.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="cutout-sensitivity-range"
                      className="block text-[11px] font-medium text-slate-400 mb-1.5"
                    >
                      Ajuste do recorte ({cutoutSensitivity}%)
                    </label>
                    <input
                      id="cutout-sensitivity-range"
                      type="range"
                      min={15}
                      max={90}
                      step={5}
                      value={cutoutSensitivity}
                      onChange={(e) =>
                        onUpdateLayerSettings({ cutoutSensitivity: Number(e.target.value) })
                      }
                      className="w-full accent-sky-400 cursor-pointer"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Lighting, Predefined LUTs, Subject Cutout & Scenario Replacement */}
          <SceneLookPanel mode="video" look={sceneLook} onChange={onUpdateSceneLook} />

          {/* AI Highlight Phrases (Impact & Character Excitement) */}
          <div className="bg-[#131926] border border-white/10 rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-base font-bold text-white">
                Legendas de impacto e empolgação do vídeo
              </h2>
              <span className="text-xs text-slate-400 tabular-nums">
                {project.highlights.length} frases · sincronizadas com o lettering
              </span>
            </div>

            {isAnalyzing ? (
              <div className="space-y-2.5" aria-busy="true">
                {[1, 2, 3].map((k) => (
                  <div
                    key={k}
                    className="h-16 rounded-lg bg-white/5 animate-pulse border border-white/5"
                  />
                ))}
              </div>
            ) : project.highlights.length === 0 ? (
              <div
                data-testid="empty-highlights-state"
                className="p-4 rounded-lg bg-[#0B0F17] border border-white/10 text-sm text-slate-300 space-y-2"
              >
                <p className="font-medium text-white">
                  Nenhuma frase do vídeo anexado ainda
                </p>
                <p className="text-xs text-slate-400">
                  Clique em “Ouvir áudio do vídeo e criar lettering” acima para a IA transcrever e
                  extrair os momentos de impacto e empolgação da fala, ou adicione uma frase abaixo
                  no segundo exato do vídeo.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {project.highlights.map((hl) => {
                  const isActive = hl.id === activeHighlight?.id;
                  return (
                    <div
                      key={hl.id}
                      className={`p-3.5 rounded-lg border transition-colors space-y-2.5 ${
                        isActive
                          ? "bg-sky-400/10 border-sky-400/60"
                          : "bg-[#0B0F17] border-white/10"
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <button
                          type="button"
                          aria-label={`Testar frase no vídeo: ${hl.phrase}`}
                          onClick={() => {
                            onSelectHighlight(hl);
                            handleSeek(hl.timestampSec);
                          }}
                          className="text-left flex-1 min-w-0"
                        >
                          <p className="text-xs font-mono tabular-nums text-slate-400">
                            {formatTimecode(hl.timestampSec)}
                            {hl.endSec ? `–${formatTimecode(hl.endSec)}` : ""}
                          </p>
                          <p className="mt-0.5 text-sm font-semibold text-white">
                            “{hl.phrase}”
                          </p>
                        </button>

                        <div className="flex items-center gap-1.5 shrink-0 self-start">
                          <button
                            type="button"
                            aria-label={`Usar frase "${hl.phrase.slice(0, 32)}" no Card`}
                            onClick={() => handleCaptureClick(hl)}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/10 hover:bg-white/15 text-white transition-colors whitespace-nowrap"
                          >
                            Usar no Card
                          </button>
                          <button
                            type="button"
                            aria-label={`Remover frase "${hl.phrase.slice(0, 24)}"`}
                            onClick={() => onDeleteHighlight(hl.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-white/5 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {isActive && (
                        <div className="pt-2 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <input
                            type="text"
                            aria-label="Editar texto da frase de destaque"
                            value={hl.phrase}
                            onChange={(e) =>
                              onUpdateHighlight(hl.id, { phrase: e.target.value })
                            }
                            className="bg-[#111622] border border-white/10 focus:border-sky-400/60 focus:outline-none rounded px-2.5 py-1.5 text-xs text-white"
                            placeholder="Editar frase exibida no lettering"
                          />
                          <input
                            type="text"
                            aria-label="Editar palavras em destaque colorido"
                            value={hl.highlightWords}
                            onChange={(e) =>
                              onUpdateHighlight(hl.id, { highlightWords: e.target.value })
                            }
                            className="bg-[#111622] border border-white/10 focus:border-sky-400/60 focus:outline-none rounded px-2.5 py-1.5 text-xs text-amber-300"
                            placeholder="Palavras em destaque colorido"
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Quick Add Custom Spoken Phrase at Current Video Timestamp */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newPhraseText.trim()) return;
                onAddHighlight(
                  currentTimeSec,
                  newPhraseText,
                  newPhraseHighlight
                );
                setNewPhraseText("");
                setNewPhraseHighlight("");
              }}
              className="pt-3 border-t border-white/10 grid grid-cols-1 sm:grid-cols-12 gap-2"
            >
              <input
                type="text"
                aria-label="Adicionar frase do vídeo no segundo atual"
                value={newPhraseText}
                onChange={(e) => setNewPhraseText(e.target.value)}
                placeholder={`Adicionar texto em ${formatTimecode(currentTimeSec)} (ex.: Isso mudou tudo!)`}
                className="sm:col-span-8 bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-3 py-2 text-xs text-white placeholder:text-slate-500"
              />
              <input
                type="text"
                aria-label="Palavra destacada na nova frase"
                value={newPhraseHighlight}
                onChange={(e) => setNewPhraseHighlight(e.target.value)}
                placeholder="Destaque colorido (opcional)"
                className="sm:col-span-4 bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-3 py-2 text-xs text-white placeholder:text-slate-500"
              />
              <button
                type="submit"
                disabled={!newPhraseText.trim()}
                className="sm:col-span-12 py-2 px-3 rounded-lg bg-white/5 hover:bg-white/10 disabled:opacity-40 border border-white/10 text-xs font-semibold text-sky-300 inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Aplicar frase no lettering em {formatTimecode(currentTimeSec)}</span>
              </button>
            </form>
          </div>

          {/* Model-Guided Cuts Timeline */}
          <div className="bg-[#131926] border border-white/10 rounded-xl p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Scissors className="w-4 h-4 text-sky-400" />
                <span>Plano de cortes ({model.name})</span>
              </h2>
              <span className="text-xs font-mono tabular-nums text-slate-400">
                {project.cuts.length} blocos · até {formatTimecode(effectiveDuration)}
              </span>
            </div>

            <div className="divide-y divide-white/10 border border-white/10 rounded-lg overflow-hidden">
              {project.cuts.map((cut) => {
                const current = activeCut?.id === cut.id;
                return (
                  <button
                    key={cut.id}
                    type="button"
                    onClick={() => handleSeek(cut.startSec)}
                    className={`w-full text-left px-4 py-3 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 transition-colors ${
                      current ? "bg-sky-400/10" : "bg-[#0B0F17] hover:bg-white/[0.03]"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-mono tabular-nums text-xs text-sky-300 shrink-0">
                        {formatTimecode(cut.startSec)}–{formatTimecode(cut.endSec)}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate">{cut.label}</p>
                        <p className="text-xs text-slate-400 truncate">{cut.action}</p>
                      </div>
                    </div>
                    <span className="text-xs text-slate-400 whitespace-nowrap shrink-0 flex items-center gap-1">
                      <Film className="w-3.5 h-3.5 text-slate-500" />
                      {cut.pacing}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
