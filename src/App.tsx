import { useEffect, useRef, useState } from "react";
import {
  FREE_MODELS,
  getLetteringById,
  getModelById,
} from "./lib/catalog";
import {
  type FreeFontResource,
  type InstalledCustomFont,
} from "./lib/mogrtFontPacks";
import { DEFAULT_SCENE_LOOK } from "./lib/sceneLookEngine";
import {
  extractMediaFromVideoFile,
  type ExtractedVideoMedia,
} from "./lib/mediaExtractor";
import {
  buildInitialEditsForModel,
  clampClipDuration,
  normalizeChartType,
  parseApiJsonResponse,
} from "./lib/studioEngine";
import type {
  AppSection,
  ChartType,
  DataVizSpec,
  EditingModel,
  HighlightPhrase,
  LetteringStyleId,
  SceneLookSettings,
  SocialCardState,
  UserPlan,
  VideoProjectState,
} from "./lib/types";
import { LogIn, LogOut, ShieldCheck } from "lucide-react";
import { useAuthBilling } from "./context/AuthBillingContext";
import {
  getPlanDisplayLabel,
  isBootstrapAdminEmail,
  isPaidPlan,
} from "./lib/billingEngine";
import { auth } from "./lib/firebase";
import {
  createSinglePublishedButton,
  deletePublishedButton,
  loadPublishedButtons,
  publishSkillButtonsToCorteVibe,
  type PublishedButtonCategory,
  type PublishedCorteVibeButton,
} from "./lib/publishedButtonsService";
import { ModelGallery } from "./components/ModelGallery";
import { ModelPreviewModal } from "./components/ModelPreviewModal";
import { VideoStudio } from "./components/VideoStudio";
import { SocialCardStudio } from "./components/SocialCardStudio";
import { DataVizStudio } from "./components/DataVizStudio";
import { AdobePacksStudio } from "./components/AdobePacksStudio";
import { PlanModal } from "./components/PlanModal";
import { AdminPaymentsModal, type AdminPanelTab } from "./components/AdminPaymentsModal";
import { PWAInstallButton } from "./components/PWAInstallButton";
import { OfflineIndicator } from "./components/OfflineIndicator";
import {
  QuickActionsPanel,
  type QuickActionsPanelTab,
} from "./components/QuickActionsPanel";
import { CorteVibeAgentStudio } from "./components/CorteVibeAgentStudio";
import {
  applyActiveWordHighlights,
  applyDynamicPacingCuts,
  buildJumpCutsFromSpeechSegments,
  buildSmartPauseCutsFromHighlights,
  compactCaptionsToOneLine,
  type CreatorProfile,
  type InstalledSkillPackage,
  type QuickActionHookOption,
} from "./lib/quickActionsEngine";
import {
  loadCreatorProfile,
  loadInstalledSkills,
  saveCreatorProfile,
  saveInstalledSkills,
} from "./lib/skillArchiveLoader";

const STORAGE_KEY = "cortevibe_studio_state_v1";

function createProjectForModel(model: EditingModel, customBrief?: string): VideoProjectState {
  const initial = buildInitialEditsForModel(model);
  return {
    modelId: model.id,
    videoTitle: model.demoVideoTitle,
    videoUrl: null,
    videoDurationSec: 45,
    isDemoVideo: true,
    transcript: customBrief?.trim() ? customBrief.trim() : model.demoTranscript,
    summary: initial.summary,
    cuts: initial.cuts,
    highlights: initial.highlights,
    activeHighlightId: initial.highlights[0]?.id ?? null,
    activeLetteringId: model.defaultLetteringId,
    textLayerMode: "front",
    behindMotion: model.defaultLetteringId === "faixa-recorte" ? "marquee" : "float",
    cutoutSensitivity: 55,
    cutoutOutline: "none",
    sceneLook: { ...DEFAULT_SCENE_LOOK },
  };
}

function createCardForModel(model: EditingModel): SocialCardState {
  return {
    frameUrl: model.previewImage,
    frameTimestampSec: 24,
    kicker: model.previewCues[0]?.kicker ?? model.name.toUpperCase(),
    quote: model.demoCardQuote,
    highlightWords: model.demoCardHighlight,
    author: model.demoAuthor,
    letteringId: model.defaultLetteringId,
    aspectRatio: "4:5",
    scrimSide: model.defaultLetteringId === "palestra-ouro" ? "right" : "bottom",
    scrimIntensity: 0.86,
    postCaption: `${model.demoCardQuote} — ${model.demoAuthor}. Corte estruturado no modelo ${model.name} (até 60s).`,
    sceneLook: { ...DEFAULT_SCENE_LOOK },
  };
}

const NAV_ITEMS: Array<{ id: AppSection; label: string }> = [
  { id: "modelos", label: "Modelos" },
  { id: "agente", label: "Agente IA" },
  { id: "estudio", label: "Estúdio" },
  { id: "card", label: "Card Social" },
  { id: "graficos", label: "Gráficos" },
  { id: "pacotes", label: "Pacotes" },
];

export default function App() {
  const defaultModel = FREE_MODELS[1]; // Palestra or Cortes com ritmo — let's default to Cortes com ritmo (first model)
  const initialModel = FREE_MODELS[0];

  const [activeSection, setActiveSection] = useState<AppSection>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("autostart") === "1") return "estudio";
    return "modelos";
  });

  const {
    firebaseUser,
    effectivePlan,
    isAdmin,
    isSigningIn,
    authError,
    signInWithGoogle,
    signOutUser,
    clearAuthError,
  } = useAuthBilling();
  const userPlan: UserPlan = effectivePlan;

  const [selectedModelId, setSelectedModelId] = useState<string>(initialModel.id);
  const [quickBrief, setQuickBrief] = useState("");
  const [previewModalModel, setPreviewModalModel] = useState<EditingModel | null>(null);
  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [adminPaymentsOpen, setAdminPaymentsOpen] = useState(false);
  const [adminPanelTab, setAdminPanelTab] = useState<AdminPanelTab>("config");
  const [quickActionsOpen, setQuickActionsOpen] = useState(false);
  const [quickActionsTab, setQuickActionsTab] = useState<QuickActionsPanelTab>("acoes");
  const [pendingQuickActionId, setPendingQuickActionId] = useState<string | null>(null);
  const [creatorProfile, setCreatorProfile] = useState<CreatorProfile>(() =>
    loadCreatorProfile()
  );
  const [installedSkills, setInstalledSkills] = useState<InstalledSkillPackage[]>(() =>
    loadInstalledSkills()
  );
  const [publishedButtons, setPublishedButtons] = useState<PublishedCorteVibeButton[]>([]);

  const [project, setProject] = useState<VideoProjectState>(() =>
    createProjectForModel(initialModel)
  );
  const [socialCard, setSocialCard] = useState<SocialCardState>(() =>
    createCardForModel(defaultModel)
  );
  const [dataViz, setDataViz] = useState<DataVizSpec>(() => initialModel.demoDataViz);
  const [chartType, setChartType] = useState<ChartType>(
    initialModel.demoDataViz.recommendedChartType
  );

  const [isAnalyzingVideo, setIsAnalyzingVideo] = useState(false);
  const [analyzeStatus, setAnalyzeStatus] = useState<string | null>(null);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);
  const [isGeneratingViz, setIsGeneratingViz] = useState(false);
  const [vizError, setVizError] = useState<string | null>(null);
  const [transcriptionNonce, setTranscriptionNonce] = useState(0);
  const [installedFonts, setInstalledFonts] = useState<InstalledCustomFont[]>([]);
  const [extraFontLinks, setExtraFontLinks] = useState<FreeFontResource[]>([]);
  const extractedMediaRef = useRef<ExtractedVideoMedia | null>(null);
  const uploadedFileRef = useRef<File | null>(null);

  const activeModel = getModelById(selectedModelId);
  const activeSkill = installedSkills.find((s) => s.active) ?? null;

  const handleOpenQuickActions = (tab: QuickActionsPanelTab) => {
    setQuickActionsTab(tab);
    setQuickActionsOpen(true);
  };

  const handleOpenAdminPanel = (tab: AdminPanelTab = "config") => {
    if (!isAdmin) return;
    setAdminPanelTab(tab);
    setAdminPaymentsOpen(true);
  };

  const handleTriggerQuickActionFromHome = (actionId: string) => {
    if (quickBrief.trim()) {
      setProject((prev) => ({ ...prev, transcript: quickBrief.trim() }));
    }
    setPendingQuickActionId(actionId);
    setQuickActionsTab("acoes");
    setQuickActionsOpen(true);
  };

  const handleUpdateCreatorProfile = (nextProfile: CreatorProfile) => {
    setCreatorProfile(nextProfile);
    saveCreatorProfile(nextProfile);
  };

  const handleInstallSkillPackage = (newSkill: InstalledSkillPackage) => {
    setInstalledSkills((prev) => {
      const deactivated = prev.map((s) => ({ ...s, active: false }));
      const next = [newSkill, ...deactivated];
      saveInstalledSkills(next);
      return next;
    });
  };

  const handleToggleSkillActive = (skillId: string) => {
    setInstalledSkills((prev) => {
      const target = prev.find((s) => s.id === skillId);
      const willActivate = !(target?.active ?? false);
      const next = prev.map((s) => ({
        ...s,
        active: s.id === skillId ? willActivate : willActivate ? false : s.active,
      }));
      saveInstalledSkills(next);
      return next;
    });
  };

  const handleDeleteSkill = (skillId: string) => {
    setInstalledSkills((prev) => {
      const next = prev.filter((s) => s.id !== skillId);
      saveInstalledSkills(next);
      return next;
    });
  };

  useEffect(() => {
    let cancelled = false;
    loadPublishedButtons()
      .then((list) => {
        if (!cancelled) setPublishedButtons(list);
      })
      .catch(() => {
        // Keep empty list silently if offline
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const ensureAdminUserForPublish = async () => {
    let currentUser = auth.currentUser;
    if (!currentUser) {
      const signedIn = await signInWithGoogle();
      currentUser = auth.currentUser;
      if (!signedIn || !currentUser) {
        throw new Error(
          "Entre com sua conta Google de administrador para incorporar os botões permanentemente no CorteVibe."
        );
      }
    }
    const allowed =
      isAdmin || isBootstrapAdminEmail(currentUser.email, currentUser.emailVerified);
    if (!allowed) {
      throw new Error(
        "Apenas a conta administradora do CorteVibe pode incorporar botões oficiais para todos os usuários."
      );
    }
    return currentUser;
  };

  const handlePublishSkillButtons = async (skill: InstalledSkillPackage) => {
    if (skill.promptButtons.length === 0) {
      throw new Error("Este pacote não possui botões de prompt extraídos para incorporar.");
    }
    const adminUser = await ensureAdminUserForPublish();
    const saved = await publishSkillButtonsToCorteVibe({
      buttons: skill.promptButtons,
      sourcePack: skill.name,
      adminUid: adminUser.uid,
    });
    const refreshed = await loadPublishedButtons();
    setPublishedButtons(refreshed);
    return { publishedCount: saved.length };
  };

  const handleCreatePublishedButton = async (input: {
    title: string;
    category: PublishedButtonCategory;
    promptText: string;
  }) => {
    const adminUser = await ensureAdminUserForPublish();
    const created = await createSinglePublishedButton({
      ...input,
      adminUid: adminUser.uid,
    });
    setPublishedButtons((prev) => [created, ...prev]);
    return created;
  };

  const handleDeletePublishedButton = async (buttonId: string) => {
    await ensureAdminUserForPublish();
    await deletePublishedButton(buttonId);
    setPublishedButtons((prev) => prev.filter((b) => b.id !== buttonId));
  };

  const handleCompactCaptionsInstant = () => {
    const compacted = compactCaptionsToOneLine(
      project.highlights,
      project.videoDurationSec,
      5
    );
    setProject((prev) => ({
      ...prev,
      highlights: compacted,
      activeHighlightId: compacted[0]?.id ?? prev.activeHighlightId,
    }));
    return compacted.length;
  };

  const handleApplyDynamicPacingInstant = () => {
    const paced = applyDynamicPacingCuts(project.cuts, project.videoDurationSec, 4);
    setProject((prev) => ({
      ...prev,
      cuts: paced,
    }));
    return paced.length;
  };

  const handleTrimSilencesInstant = () => {
    const analysis = extractedMediaRef.current?.silenceAnalysis;
    if (analysis && analysis.segments.length > 0) {
      const jumpCuts = buildJumpCutsFromSpeechSegments(
        analysis.segments,
        project.videoDurationSec
      );
      setProject((prev) => ({
        ...prev,
        cuts: jumpCuts,
      }));
      return {
        count: jumpCuts.length,
        removedSec: analysis.totalSilenceRemovedSec,
        usedRealAudio: true,
      };
    }
    const fallbackCuts = buildSmartPauseCutsFromHighlights(
      project.highlights,
      project.videoDurationSec
    );
    setProject((prev) => ({
      ...prev,
      cuts: fallbackCuts,
    }));
    return {
      count: fallbackCuts.length,
      removedSec: 0,
      usedRealAudio: false,
    };
  };

  const handleHighlightActiveWordsInstant = () => {
    const updated = applyActiveWordHighlights(project.highlights);
    setProject((prev) => ({
      ...prev,
      highlights: updated,
    }));
    return updated.length;
  };

  const handleApplyHookToStudio = (hook: QuickActionHookOption) => {
    const phrase = `${hook.topText} — ${hook.bottomText}`.trim();
    const hookHighlight: HighlightPhrase = {
      id: `hook-hl-${Date.now()}`,
      timestampSec: 0,
      endSec: Math.min(project.videoDurationSec, 3.6),
      phrase,
      highlightWords: hook.topText,
      kicker: hook.angle.toUpperCase(),
      reason: hook.reason,
    };
    setProject((prev) => {
      const shifted = prev.highlights.map((h) =>
        h.timestampSec < 3.6
          ? {
              ...h,
              timestampSec: Math.round((h.timestampSec + 3.6) * 10) / 10,
              endSec: Math.min(
                prev.videoDurationSec,
                Math.round(((h.endSec ?? h.timestampSec + 3) + 3.6) * 10) / 10
              ),
            }
          : h
      );
      return {
        ...prev,
        highlights: [hookHighlight, ...shifted],
        activeHighlightId: hookHighlight.id,
      };
    });
  };

  const handleApplyHookToCard = (hook: QuickActionHookOption) => {
    setSocialCard((prev) => ({
      ...prev,
      kicker: hook.topText.toUpperCase(),
      quote: hook.bottomText,
      highlightWords: hook.topText,
    }));
  };

  const handleApplyScriptToStudio = (scriptText: string) => {
    setProject((prev) => ({
      ...prev,
      transcript: scriptText,
    }));
  };

  const handleApplyPostCaptionToCard = (caption: string) => {
    setSocialCard((prev) => ({
      ...prev,
      postCaption: caption,
    }));
  };

  const handleApplyHighlightsFromQuickAction = (
    items: Array<{
      timestampSec: number;
      endSec: number;
      phrase: string;
      highlightWords: string;
    }>
  ) => {
    const mapped: HighlightPhrase[] = items.map((item, idx) => ({
      id: `qa-hl-${Date.now()}-${idx}`,
      timestampSec: Math.max(0, Math.round(item.timestampSec * 10) / 10),
      endSec: Math.min(
        project.videoDurationSec,
        Math.max(item.timestampSec + 0.5, Math.round(item.endSec * 10) / 10)
      ),
      phrase: item.phrase.trim(),
      highlightWords: item.highlightWords.trim(),
      kicker: "",
      reason: "",
    }));
    if (mapped.length === 0) return;
    setProject((prev) => ({
      ...prev,
      highlights: mapped,
      activeHighlightId: mapped[0].id,
    }));
  };

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ selectedModelId })
      );
    } catch {
      // ignore storage errors
    }
  }, [selectedModelId]);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    document.documentElement.scrollTop = 0;
  }, [activeSection]);

  const runAiVideoAnalysis = async (params: {
    model: EditingModel;
    letteringId: LetteringStyleId;
    videoTitle: string;
    transcript: string;
    durationSec: number;
    extractedMedia: ExtractedVideoMedia | null;
    keyframeDataUrl?: string;
  }) => {
    setAnalyzeError(null);
    const hasAudio = Boolean(params.extractedMedia?.audioBase64);
    if (!hasAudio && !params.transcript.trim()) {
      setAnalyzeError(
        "Envie um vídeo com áudio ou digite o roteiro para a IA criar as frases de impacto e o lettering."
      );
      return;
    }

    setIsAnalyzingVideo(true);
    setAnalyzeStatus(
      hasAudio
        ? "Transcrevendo áudio do vídeo anexado e identificando frases de impacto e empolgação..."
        : "Estruturando cortes, frases de impacto e lettering com IA..."
    );

    try {
      let keyframeBase64: string | undefined;
      let keyframeMimeType: string | undefined;
      if (params.keyframeDataUrl && params.keyframeDataUrl.includes(",")) {
        const [meta, base64] = params.keyframeDataUrl.split(",");
        keyframeBase64 = base64;
        keyframeMimeType = meta.match(/data:(.*?);/)?.[1] ?? "image/jpeg";
      }

      const lettering = getLetteringById(params.letteringId);
      const response = await fetch("/api/ai/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          modelName: params.model.name,
          modelRules: params.model.rules,
          letteringName: lettering.name,
          videoTitle: params.videoTitle,
          transcriptOrContext: params.transcript,
          durationSeconds: params.durationSec,
          audioBase64: params.extractedMedia?.audioBase64 ?? undefined,
          audioMimeType: params.extractedMedia?.audioMimeType ?? undefined,
          energyPeaksSec: params.extractedMedia?.energyPeaksSec ?? undefined,
          keyframes: params.extractedMedia?.keyframes ?? undefined,
          keyframeBase64,
          keyframeMimeType,
        }),
      });

      const rawText = await response.text();
      const parsedResp = parseApiJsonResponse<Record<string, unknown>>(
        rawText,
        response.status,
        response.ok
      );
      if (parsedResp.error || !parsedResp.data) {
        throw new Error(parsedResp.error || "Não foi possível analisar o vídeo com a IA.");
      }
      const data = parsedResp.data as Record<string, any>;

      const nextCuts = Array.isArray(data.cuts)
        ? data.cuts.map((c: Record<string, unknown>, idx: number) => ({
            id: `ai-cut-${idx}`,
            startSec: Number(c.startSec) || 0,
            endSec: Number(c.endSec) || 10,
            label: String(c.label || `Corte ${idx + 1}`),
            action: String(c.action || params.model.rules[0]),
            pacing: String(c.pacing || params.model.paceLabel),
          }))
        : [];

      const nextHighlights: HighlightPhrase[] = Array.isArray(data.highlights)
        ? data.highlights
            .map((h: Record<string, unknown>, idx: number) => {
              const rawStart = Number(h.timestampSec);
              const start = Number.isFinite(rawStart)
                ? Math.max(0, Math.min(Math.max(0, params.durationSec - 0.3), Math.round(rawStart * 100) / 100))
                : 0;
              const rawEnd = Number(h.endSec);
              const endSec =
                Number.isFinite(rawEnd) && rawEnd > start
                  ? Math.min(params.durationSec, Math.round(rawEnd * 100) / 100)
                  : Math.min(params.durationSec, Math.round((start + 3.2) * 100) / 100);
              return {
                id: `ai-hl-${Date.now()}-${idx}`,
                timestampSec: start,
                endSec: Math.max(start + 0.35, endSec),
                phrase: String(h.phrase || "").trim(),
                highlightWords: String(h.highlightWords || "").trim(),
                kicker: "",
                emotion: "",
                reason: "",
              };
            })
            .filter((h: HighlightPhrase) => h.phrase.length > 0)
            .sort((a: HighlightPhrase, b: HighlightPhrase) => a.timestampSec - b.timestampSec)
        : [];

      const realTranscript =
        typeof data.transcript === "string" && data.transcript.trim()
          ? data.transcript.trim()
          : params.transcript;

      setProject((prev) => ({
        ...prev,
        transcript: realTranscript,
        summary: String(data.summary || prev.summary),
        cuts: nextCuts.length > 0 ? nextCuts : prev.cuts,
        highlights: nextHighlights.length > 0 ? nextHighlights : prev.highlights,
        activeHighlightId: nextHighlights[0]?.id ?? prev.activeHighlightId,
      }));

      if (nextHighlights.length > 0) {
        setTranscriptionNonce((n) => n + 1);
      }

      if (data.socialCard) {
        const firstFrame = params.extractedMedia?.keyframes?.[0];
        setSocialCard((prev) => ({
          ...prev,
          ...(firstFrame ? { frameUrl: `data:${firstFrame.mimeType};base64,${firstFrame.data}` } : {}),
          kicker: String(data.socialCard.kicker || prev.kicker),
          quote: String(data.socialCard.quote || nextHighlights[0]?.phrase || prev.quote),
          highlightWords: String(
            data.socialCard.highlightWords || nextHighlights[0]?.highlightWords || prev.highlightWords
          ),
          author: String(data.socialCard.author || prev.author),
          frameTimestampSec: clampClipDuration(Number(data.socialCard.recommendedSec) || 10),
          postCaption: String(data.socialCard.postCaption || prev.postCaption),
          letteringId: params.letteringId,
        }));
      }

      if (data.dataViz && Array.isArray(data.dataViz.rows) && data.dataViz.rows.length > 0) {
        const nextType = normalizeChartType(data.dataViz.recommendedChartType);
        const cols =
          Array.isArray(data.dataViz.columns) && data.dataViz.columns.length >= 4
            ? (data.dataViz.columns.slice(0, 4) as [string, string, string, string])
            : dataViz.columns;
        setDataViz({
          title: String(data.dataViz.title || dataViz.title),
          subtitle: String(data.dataViz.subtitle || dataViz.subtitle),
          recommendedChartType: nextType,
          unit: String(data.dataViz.unit || "%"),
          columns: cols,
          rows: data.dataViz.rows.map((r: Record<string, unknown>, idx: number) => ({
            id: `ai-row-${idx}`,
            label: String(r.label || `Item ${idx + 1}`),
            primary: Number(r.primary) || 0,
            secondary: Number(r.secondary) || 0,
            note: String(r.note || ""),
          })),
        });
        setChartType(nextType);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Falha na análise com IA.";
      setAnalyzeError(msg);
      setProject((prev) =>
        prev.summary.startsWith("Lendo o áudio do seu vídeo")
          ? {
              ...prev,
              summary:
                "Áudio pronto — clique em \"Transcrever áudio e gerar lettering\" para tentar novamente ou digite as frases abaixo.",
            }
          : prev
      );
    } finally {
      setIsAnalyzingVideo(false);
      setAnalyzeStatus(null);
    }
  };

  const processUploadedVideoFile = async (file: File, targetModel: EditingModel) => {
    if (project.videoUrl) {
      URL.revokeObjectURL(project.videoUrl);
    }
    const url = URL.createObjectURL(file);
    const cleanTitle = file.name.replace(/\.[^/.]+$/, "");
    const activeLettering = targetModel.defaultLetteringId;

    // Immediately clear stale template demo phrases & transcript so the user NEVER sees template quotes on their attached video
    uploadedFileRef.current = file;
    extractedMediaRef.current = null;
    setAnalyzeError(null);
    setIsAnalyzingVideo(true);
    setAnalyzeStatus("Extraindo áudio e picos de empolgação da voz no vídeo anexado...");

    setProject((prev) => ({
      modelId: targetModel.id,
      videoTitle: cleanTitle,
      videoUrl: url,
      videoDurationSec: 30,
      isDemoVideo: false,
      transcript: "",
      summary: "Lendo o áudio do seu vídeo para extrair as frases reais de impacto e empolgação...",
      cuts: [],
      highlights: [],
      activeHighlightId: null,
      activeLetteringId: activeLettering,
      textLayerMode: "front",
      behindMotion: prev.behindMotion ?? "marquee",
      cutoutSensitivity: prev.cutoutSensitivity ?? 55,
      cutoutOutline: prev.cutoutOutline ?? "none",
      sceneLook: prev.sceneLook ? { ...prev.sceneLook, cutoutEnabled: false } : { ...DEFAULT_SCENE_LOOK },
      energyPeaksSec: [],
      audioExtracted: false,
    }));

    try {
      const extracted = await extractMediaFromVideoFile(file);
      extractedMediaRef.current = extracted;

      setProject((prev) => ({
        ...prev,
        videoDurationSec: extracted.durationSec,
        energyPeaksSec: extracted.energyPeaksSec,
        audioExtracted: Boolean(extracted.audioBase64),
      }));

      await runAiVideoAnalysis({
        model: targetModel,
        letteringId: activeLettering,
        videoTitle: cleanTitle,
        transcript: "",
        durationSec: extracted.durationSec,
        extractedMedia: extracted,
      });
    } catch (err: unknown) {
      setIsAnalyzingVideo(false);
      setAnalyzeStatus(null);
      setAnalyzeError(
        err instanceof Error
          ? err.message
          : "Não foi possível ler o áudio do vídeo. Tente novamente ou informe a fala no campo de texto."
      );
    }
  };

  const applyModelSelection = (model: EditingModel, customBrief?: string) => {
    extractedMediaRef.current = null;
    setSelectedModelId(model.id);
    setProject(createProjectForModel(model, customBrief));
    setSocialCard(createCardForModel(model));
    setDataViz(model.demoDataViz);
    setChartType(model.demoDataViz.recommendedChartType);
    setAnalyzeError(null);
  };

  const handleContinueToStudio = (model: EditingModel, uploadedFile?: File) => {
    setSelectedModelId(model.id);
    setPreviewModalModel(null);
    setActiveSection("estudio");
    if (uploadedFile) {
      setSocialCard(createCardForModel(model));
      setDataViz(model.demoDataViz);
      setChartType(model.demoDataViz.recommendedChartType);
      void processUploadedVideoFile(uploadedFile, model);
    } else {
      applyModelSelection(model, quickBrief);
    }
  };

  const handleUploadVideo = (file: File) => {
    void processUploadedVideoFile(file, activeModel);
  };

  const handleUseDemoVideo = () => {
    if (project.videoUrl) {
      URL.revokeObjectURL(project.videoUrl);
    }
    uploadedFileRef.current = null;
    extractedMediaRef.current = null;
    setProject(createProjectForModel(activeModel));
    setAnalyzeError(null);
  };

  const handleAnalyzeWithAI = async (keyframeDataUrl?: string) => {
    let media = project.isDemoVideo ? null : extractedMediaRef.current;
    let durationSec = project.videoDurationSec;

    // If user clicked transcribe on an uploaded video and audio wasn't extracted yet, extract it right now
    if (!project.isDemoVideo && !media?.audioBase64 && uploadedFileRef.current) {
      setIsAnalyzingVideo(true);
      setAnalyzeError(null);
      setAnalyzeStatus("Extraindo áudio do vídeo anexado para iniciar a legenda...");
      try {
        const extracted = await extractMediaFromVideoFile(uploadedFileRef.current);
        extractedMediaRef.current = extracted;
        media = extracted;
        durationSec = extracted.durationSec;
        setProject((prev) => ({
          ...prev,
          videoDurationSec: extracted.durationSec,
          energyPeaksSec: extracted.energyPeaksSec,
          audioExtracted: Boolean(extracted.audioBase64),
        }));
      } catch {
        // Proceed with fallback / transcript if extraction fails
      }
    }

    await runAiVideoAnalysis({
      model: activeModel,
      letteringId: project.activeLetteringId,
      videoTitle: project.videoTitle,
      transcript: project.transcript,
      durationSec,
      extractedMedia: media,
      keyframeDataUrl,
    });
  };

  const handleUpdateHighlight = (id: string, patch: Partial<HighlightPhrase>) => {
    setProject((prev) => ({
      ...prev,
      highlights: prev.highlights.map((h) => (h.id === id ? { ...h, ...patch } : h)),
    }));
  };

  const handleAddHighlight = (timestampSec: number, phrase: string, highlightWords: string) => {
    const cleanPhrase = phrase.trim();
    if (!cleanPhrase) return;
    const newItem: HighlightPhrase = {
      id: `custom-hl-${Date.now()}`,
      timestampSec: Math.max(0, Math.round(timestampSec * 10) / 10),
      endSec: Math.min(project.videoDurationSec, Math.round((timestampSec + 3.5) * 10) / 10),
      phrase: cleanPhrase,
      highlightWords: highlightWords.trim() || cleanPhrase.split(/\s+/).slice(-2).join(" "),
      kicker: "",
      emotion: "",
      reason: "",
    };
    setProject((prev) => ({
      ...prev,
      highlights: [...prev.highlights, newItem].sort((a, b) => a.timestampSec - b.timestampSec),
      activeHighlightId: newItem.id,
    }));
  };

  const handleDeleteHighlight = (id: string) => {
    setProject((prev) => {
      const next = prev.highlights.filter((h) => h.id !== id);
      return {
        ...prev,
        highlights: next,
        activeHighlightId:
          prev.activeHighlightId === id ? (next[0]?.id ?? null) : prev.activeHighlightId,
      };
    });
  };

  const handleGenerateDataVizAI = async (
    prompt: string,
    preferredChart: ChartType,
    imageDataUrl?: string
  ) => {
    setVizError(null);
    setIsGeneratingViz(true);
    try {
      let imageBase64: string | undefined;
      let imageMimeType: string | undefined;
      if (imageDataUrl && imageDataUrl.includes(",")) {
        const [meta, base64] = imageDataUrl.split(",");
        imageBase64 = base64;
        imageMimeType = meta.match(/data:(.*?);/)?.[1] ?? "image/png";
      }

      const response = await fetch("/api/ai/data-viz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          chartType: preferredChart,
          imageBase64,
          imageMimeType,
        }),
      });
      const rawText = await response.text();
      const parsedResp = parseApiJsonResponse<Record<string, unknown>>(
        rawText,
        response.status,
        response.ok
      );
      if (parsedResp.error || !parsedResp.data) {
        throw new Error(parsedResp.error || "Não foi possível gerar os dados com a IA.");
      }
      const data = parsedResp.data as Record<string, any>;
      if (Array.isArray(data.rows) && data.rows.length > 0) {
        const nextType = normalizeChartType(data.recommendedChartType || preferredChart);
        const cols =
          Array.isArray(data.columns) && data.columns.length >= 4
            ? (data.columns.slice(0, 4) as [string, string, string, string])
            : dataViz.columns;
        setDataViz({
          title: String(data.title || "Dados gerados por IA"),
          subtitle: String(data.subtitle || ""),
          recommendedChartType: nextType,
          unit: String(data.unit || "%"),
          columns: cols,
          rows: data.rows.map((r: Record<string, unknown>, idx: number) => ({
            id: `viz-ai-${idx}`,
            label: String(r.label || `Item ${idx + 1}`),
            primary: Number(r.primary) || 0,
            secondary: Number(r.secondary) || 0,
            note: String(r.note || ""),
          })),
        });
        setChartType(nextType);
      }
    } catch (err: unknown) {
      setVizError(err instanceof Error ? err.message : "Erro ao gerar gráfico com IA.");
    } finally {
      setIsGeneratingViz(false);
    }
  };

  const handleCaptureFrameForCard = (
    frameUrl: string,
    timestampSec: number,
    highlight?: HighlightPhrase
  ) => {
    setSocialCard((prev) => ({
      ...prev,
      frameUrl,
      frameTimestampSec: timestampSec,
      letteringId: project.activeLetteringId,
      scrimSide: project.activeLetteringId === "palestra-ouro" ? "right" : prev.scrimSide,
      sceneLook: project.sceneLook ? { ...project.sceneLook } : prev.sceneLook,
      ...(highlight
        ? {
            quote: highlight.phrase,
            highlightWords: highlight.highlightWords,
            kicker: highlight.kicker,
          }
        : {}),
    }));
    setActiveSection("card");
  };

  const handleInstallCustomFont = (font: InstalledCustomFont, applyImmediately = true) => {
    setInstalledFonts((prev) => {
      const filtered = prev.filter(
        (f) => f.familyName.toLowerCase() !== font.familyName.toLowerCase()
      );
      return [font, ...filtered];
    });
    if (applyImmediately) {
      setProject((prev) => ({ ...prev, customFontFamily: font.familyName }));
    }
  };

  const handleAddFontLinks = (links: FreeFontResource[]) => {
    if (links.length === 0) return;
    setExtraFontLinks((prev) => {
      const existingUrls = new Set(prev.map((l) => l.downloadUrl.toLowerCase()));
      const fresh = links.filter((l) => !existingUrls.has(l.downloadUrl.toLowerCase()));
      return [...fresh, ...prev];
    });
  };

  const handleApplyMogrtCaptionToStudio = (
    letteringId: LetteringStyleId,
    options?: {
      mode?: "replace" | "add";
      samplePhrase?: string;
      sampleHighlight?: string;
      customFontFamily?: string;
    }
  ) => {
    setProject((prev) => {
      const nextHighlights =
        options?.mode === "add" && options.samplePhrase
          ? [
              ...prev.highlights,
              {
                id: `mogrt-hl-${Date.now()}`,
                timestampSec:
                  prev.highlights.length > 0
                    ? Math.min(
                        Math.max(0, prev.videoDurationSec - 3.5),
                        Math.round(
                          (prev.highlights[prev.highlights.length - 1].endSec ??
                            prev.highlights[prev.highlights.length - 1].timestampSec + 3.2) * 10
                        ) / 10
                      )
                    : 0,
                endSec:
                  prev.highlights.length > 0
                    ? Math.min(
                        prev.videoDurationSec,
                        Math.round(
                          ((prev.highlights[prev.highlights.length - 1].endSec ??
                            prev.highlights[prev.highlights.length - 1].timestampSec + 3.2) +
                            3.5) *
                            10
                        ) / 10
                      )
                    : Math.min(prev.videoDurationSec, 3.5),
                phrase: options.samplePhrase,
                highlightWords: options.sampleHighlight ?? "",
                kicker: "",
                emotion: "",
                reason: "",
              },
            ]
          : prev.highlights;

      return {
        ...prev,
        activeLetteringId: letteringId,
        textLayerMode: "front",
        highlights: nextHighlights,
        activeHighlightId:
          options?.mode === "add" && nextHighlights.length > 0
            ? nextHighlights[nextHighlights.length - 1].id
            : prev.activeHighlightId,
        ...(options?.customFontFamily !== undefined
          ? { customFontFamily: options.customFontFamily }
          : {}),
      };
    });
    setSocialCard((prev) => ({ ...prev, letteringId }));
    setActiveSection("estudio");
  };

  return (
    <div className="min-h-screen bg-[#0B0F17] text-slate-100 flex flex-col">
      {/* Top Bar Contract: 3 exact zones separated by gap-8 */}
      <header className="sticky top-0 z-40 bg-[#0B0F17]/95 backdrop-blur-md border-b border-white/10">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => setActiveSection("modelos")}
            className="font-display text-lg font-extrabold tracking-tight text-white hover:text-sky-300 transition-colors whitespace-nowrap shrink-0"
          >
            CorteVibe
          </button>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav
            aria-label="Navegação principal"
            className="flex items-center gap-3 sm:gap-7 overflow-x-auto"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  aria-current={active ? "page" : undefined}
                  className={`py-1.5 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    active
                      ? "text-white border-sky-400"
                      : "text-slate-400 hover:text-slate-100 border-transparent"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: PWA Install + Account/Admin + Primary Plan Action */}
          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton />

            {isAdmin && (
              <button
                type="button"
                data-testid="header-admin-payments-btn"
                onClick={() => handleOpenAdminPanel("config")}
                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-amber-200 bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/40 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-amber-300" />
                <span>Painel Admin</span>
              </button>
            )}

            {firebaseUser ? (
              <div className="flex items-center gap-1.5">
                <span
                  data-testid="header-user-name"
                  className="hidden lg:inline-block max-w-[110px] truncate text-xs text-slate-300 font-medium"
                >
                  {firebaseUser.displayName?.split(" ")[0] ?? firebaseUser.email?.split("@")[0]}
                </span>
                <button
                  type="button"
                  data-testid="header-signout-btn"
                  onClick={() => void signOutUser()}
                  aria-label="Sair da conta Google"
                  title="Sair da conta"
                  className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors shrink-0"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                data-testid="header-signin-btn"
                disabled={isSigningIn}
                onClick={() => void signInWithGoogle()}
                className="px-3 py-2 rounded-lg text-xs font-semibold text-slate-200 bg-white/5 hover:bg-white/10 border border-white/10 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-50"
              >
                <LogIn className="w-3.5 h-3.5 text-sky-400" />
                <span>{isSigningIn ? "Entrando..." : "Entrar"}</span>
              </button>
            )}

            <button
              type="button"
              data-testid="header-plan-btn"
              onClick={() => setPlanModalOpen(true)}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                isPaidPlan(userPlan)
                  ? "bg-amber-400 text-slate-950 hover:bg-amber-300"
                  : "bg-sky-400 text-slate-950 hover:bg-sky-300"
              }`}
            >
              {isPaidPlan(userPlan) ? `${getPlanDisplayLabel(userPlan)} Ativo` : "Plano Pro"}
            </button>
          </div>
        </div>
        {authError && (
          <div
            role="alert"
            className="bg-rose-500/15 border-t border-rose-400/30 px-4 py-2 text-xs text-rose-100 flex items-center justify-between gap-3"
          >
            <span>{authError}</span>
            <button
              type="button"
              onClick={clearAuthError}
              className="text-rose-200 hover:text-white font-semibold underline shrink-0"
            >
              Fechar
            </button>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1320px] w-full mx-auto px-4 sm:px-6 py-5 sm:py-6">
        {activeSection === "modelos" && (
          <ModelGallery
            selectedModelId={selectedModelId}
            userPlan={userPlan}
            quickBrief={quickBrief}
            activeSkill={isAdmin ? activeSkill : null}
            publishedButtons={publishedButtons}
            isAdmin={isAdmin}
            onChangeQuickBrief={setQuickBrief}
            onSelectModel={(model) => applyModelSelection(model, quickBrief)}
            onPreviewModel={(model) => setPreviewModalModel(model)}
            onContinueToStudio={handleContinueToStudio}
            onOpenPlans={() => setPlanModalOpen(true)}
            onTriggerQuickAction={handleTriggerQuickActionFromHome}
            onOpenQuickActionsPanel={handleOpenQuickActions}
            onOpenAdminSkills={() => handleOpenAdminPanel("skills")}
          />
        )}

        {activeSection === "agente" && (
          <CorteVibeAgentStudio
            model={activeModel}
            project={project}
            socialCard={socialCard}
            userPlan={userPlan}
            profile={creatorProfile}
            activeSkill={isAdmin ? activeSkill : null}
            publishedButtons={publishedButtons}
            isAdmin={isAdmin}
            isSignedIn={Boolean(firebaseUser)}
            onUpdateProfile={handleUpdateCreatorProfile}
            onPublishSkillButtons={handlePublishSkillButtons}
            onCreatePublishedButton={handleCreatePublishedButton}
            onDeletePublishedButton={handleDeletePublishedButton}
            onCompactCaptions={handleCompactCaptionsInstant}
            onApplyDynamicPacing={handleApplyDynamicPacingInstant}
            onTrimSilences={handleTrimSilencesInstant}
            onHighlightActiveWords={handleHighlightActiveWordsInstant}
            onApplyHookToStudio={handleApplyHookToStudio}
            onApplyHookToCard={handleApplyHookToCard}
            onApplyScriptToStudio={handleApplyScriptToStudio}
            onApplyPostCaptionToCard={handleApplyPostCaptionToCard}
            onApplyHighlightsToStudio={handleApplyHighlightsFromQuickAction}
            onGoToStudio={() => setActiveSection("estudio")}
            onOpenSkillInstaller={() => handleOpenAdminPanel("skills")}
            onOpenPlans={() => setPlanModalOpen(true)}
          />
        )}

        {activeSection === "estudio" && (
          <VideoStudio
            model={activeModel}
            project={project}
            installedFonts={installedFonts}
            extraFontLinks={extraFontLinks}
            isAnalyzing={isAnalyzingVideo}
            analyzeStatus={analyzeStatus}
            analyzeError={analyzeError}
            transcriptionNonce={transcriptionNonce}
            onChangeModelClick={() => setActiveSection("modelos")}
            onUploadVideo={handleUploadVideo}
            onUseDemoVideo={handleUseDemoVideo}
            onUpdateTranscript={(transcript) =>
              setProject((prev) => ({ ...prev, transcript }))
            }
            onUpdateVideoTitle={(videoTitle) =>
              setProject((prev) => ({ ...prev, videoTitle }))
            }
            onSelectLettering={(id: LetteringStyleId) => {
              setProject((prev) => ({
                ...prev,
                activeLetteringId: id,
                textLayerMode: "front",
                behindMotion: id === "faixa-recorte" ? "marquee" : prev.behindMotion ?? "float",
                cutoutOutline: prev.cutoutOutline ?? "none",
              }));
              setSocialCard((prev) => ({ ...prev, letteringId: id }));
            }}
            onSelectCustomFont={(customFontFamily) =>
              setProject((prev) => ({ ...prev, customFontFamily }))
            }
            onInstallCustomFont={handleInstallCustomFont}
            onAddFontLinks={handleAddFontLinks}
            onUpdateLayerSettings={(patch) =>
              setProject((prev) => ({
                ...prev,
                ...patch,
                sceneLook: {
                  ...DEFAULT_SCENE_LOOK,
                  ...(prev.sceneLook ?? {}),
                  ...(patch.cutoutSensitivity !== undefined
                    ? { cutoutSensitivity: patch.cutoutSensitivity }
                    : {}),
                  ...(patch.cutoutOutline !== undefined
                    ? { cutoutOutline: patch.cutoutOutline }
                    : {}),
                },
              }))
            }
            onUpdateSceneLook={(patch: Partial<SceneLookSettings>) =>
              setProject((prev) => ({
                ...prev,
                ...(patch.cutoutSensitivity !== undefined
                  ? { cutoutSensitivity: patch.cutoutSensitivity }
                  : {}),
                ...(patch.cutoutOutline !== undefined
                  ? { cutoutOutline: patch.cutoutOutline }
                  : {}),
                sceneLook: {
                  ...DEFAULT_SCENE_LOOK,
                  ...(prev.sceneLook ?? {}),
                  ...patch,
                },
              }))
            }
            onSelectHighlight={(hl) =>
              setProject((prev) => ({ ...prev, activeHighlightId: hl.id }))
            }
            onUpdateHighlight={handleUpdateHighlight}
            onAddHighlight={handleAddHighlight}
            onDeleteHighlight={handleDeleteHighlight}
            onAnalyzeWithAI={handleAnalyzeWithAI}
            onCaptureFrameForCard={handleCaptureFrameForCard}
            onOpenQuickActions={handleOpenQuickActions}
          />
        )}

        {activeSection === "card" && (
          <SocialCardStudio
            card={socialCard}
            highlights={project.highlights}
            onChangeCard={(patch) =>
              setSocialCard((prev) => ({ ...prev, ...patch }))
            }
          />
        )}

        {activeSection === "graficos" && (
          <DataVizStudio
            spec={dataViz}
            chartType={chartType}
            isGenerating={isGeneratingViz}
            error={vizError}
            onChangeSpec={setDataViz}
            onChangeChartType={setChartType}
            onGenerateWithAI={handleGenerateDataVizAI}
          />
        )}

        {activeSection === "pacotes" && (
          <AdobePacksStudio
            installedFonts={installedFonts}
            extraFontLinks={extraFontLinks}
            activeCustomFont={project.customFontFamily}
            onSelectCustomFont={(customFontFamily) =>
              setProject((prev) => ({ ...prev, customFontFamily }))
            }
            onInstallCustomFont={handleInstallCustomFont}
            onAddFontLinks={handleAddFontLinks}
            onApplyMogrtCaptionToStudio={handleApplyMogrtCaptionToStudio}
          />
        )}
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-white/10 mt-12">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>CorteVibe Studio · Edição por modelos, cards de impacto e gráficos com IA</span>
          <span>Versão Web · Arquitetura preparada para Android e App Store</span>
        </div>
      </footer>

      {/* Modals */}
      <ModelPreviewModal
        model={previewModalModel}
        onClose={() => setPreviewModalModel(null)}
        onSelectAndStart={(model) => handleContinueToStudio(model)}
      />

      <PlanModal
        open={planModalOpen}
        currentPlan={userPlan}
        onClose={() => setPlanModalOpen(false)}
        onOpenAdminPayments={() => handleOpenAdminPanel("config")}
      />

      <AdminPaymentsModal
        open={adminPaymentsOpen}
        initialTab={adminPanelTab}
        skills={installedSkills}
        publishedButtons={publishedButtons}
        onInstallSkill={handleInstallSkillPackage}
        onToggleSkillActive={handleToggleSkillActive}
        onDeleteSkill={handleDeleteSkill}
        onPublishSkillButtons={handlePublishSkillButtons}
        onCreatePublishedButton={handleCreatePublishedButton}
        onDeletePublishedButton={handleDeletePublishedButton}
        onClose={() => setAdminPaymentsOpen(false)}
      />

      <QuickActionsPanel
        open={quickActionsOpen}
        initialTab={quickActionsTab}
        pendingActionId={pendingQuickActionId}
        model={activeModel}
        project={project}
        socialCard={socialCard}
        profile={creatorProfile}
        skills={isAdmin ? installedSkills : []}
        publishedButtons={publishedButtons}
        isAdmin={isAdmin}
        onClose={() => setQuickActionsOpen(false)}
        onConsumePendingAction={() => setPendingQuickActionId(null)}
        onUpdateProfile={handleUpdateCreatorProfile}
        onPublishSkillButtons={handlePublishSkillButtons}
        onDeletePublishedButton={handleDeletePublishedButton}
        onCompactCaptions={handleCompactCaptionsInstant}
        onApplyDynamicPacing={handleApplyDynamicPacingInstant}
        onTrimSilences={handleTrimSilencesInstant}
        onHighlightActiveWords={handleHighlightActiveWordsInstant}
        onApplyHookToStudio={handleApplyHookToStudio}
        onApplyHookToCard={handleApplyHookToCard}
        onApplyScriptToStudio={handleApplyScriptToStudio}
        onApplyPostCaptionToCard={handleApplyPostCaptionToCard}
        onApplyHighlightsToStudio={handleApplyHighlightsFromQuickAction}
        onGoToStudio={() => {
          setQuickActionsOpen(false);
          setActiveSection("estudio");
        }}
      />

      <OfflineIndicator />
    </div>
  );
}
