import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  CloudUpload,
  Copy,
  FolderUp,
  Loader2,
  Play,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Wand2,
  X,
  Zap,
} from "lucide-react";
import {
  QUICK_ACTIONS_CATALOG,
  auditProjectQuality,
  buildSkillAiContext,
  type CreatorProfile,
  type InstalledSkillPackage,
  type ProjectAuditReport,
  type QuickActionAiResult,
  type QuickActionCategory,
  type QuickActionDefinition,
  type QuickActionHookOption,
  type SkillPromptButton,
} from "../lib/quickActionsEngine";
import { parseApiJsonResponse } from "../lib/studioEngine";
import type { EditingModel, SocialCardState, VideoProjectState } from "../lib/types";
import type { PublishedCorteVibeButton } from "../lib/publishedButtonsHelpers";

export type QuickActionsPanelTab = "acoes" | "perfil";

interface QuickActionsHomeStripProps {
  activeSkill: InstalledSkillPackage | null;
  publishedButtons: PublishedCorteVibeButton[];
  isAdmin: boolean;
  onTriggerAction: (actionId: string) => void;
  onOpenPanel: (tab: QuickActionsPanelTab) => void;
  onOpenAdminSkills: () => void;
}

export function QuickActionsHomeStrip({
  activeSkill,
  publishedButtons,
  isAdmin,
  onTriggerAction,
  onOpenPanel,
  onOpenAdminSkills,
}: QuickActionsHomeStripProps) {
  const featuredActions = QUICK_ACTIONS_CATALOG.filter((a) => a.featuredOnHome);
  const adminDraftSkill = isAdmin ? activeSkill : null;

  return (
    <section
      aria-label="Ações rápidas em um clique"
      className="bg-[#131926] border border-white/10 rounded-xl p-4 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-0.5 sm:gap-2 text-xs text-slate-400">
            <span className="font-semibold text-white">Ações rápidas em 1 clique</span>
            <span aria-hidden="true" className="hidden sm:inline">
              ·
            </span>
            <span>
              {adminDraftSkill
                ? `Skill ativa (Admin): ${adminDraftSkill.name} (${adminDraftSkill.promptButtons.length} botões)`
                : "Prompts prontos de gancho, ritmo, roteiro e revisão sem digitar"}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isAdmin && (
            <button
              type="button"
              data-testid="home-admin-skills-btn"
              onClick={onOpenAdminSkills}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-amber-200 bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/35 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <FolderUp className="w-3.5 h-3.5 text-amber-300" />
              <span>Skills (.zip) · Admin</span>
            </button>
          )}

          <button
            type="button"
            data-testid="home-all-actions-btn"
            onClick={() => onOpenPanel("acoes")}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-200 bg-white/5 hover:bg-white/10 border border-white/10 transition-colors whitespace-nowrap shrink-0"
          >
            Ver todas (
            {QUICK_ACTIONS_CATALOG.length +
              publishedButtons.length +
              (adminDraftSkill?.promptButtons.length ?? 0)}
            )
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {publishedButtons.slice(0, 3).map((btn) => (
          <button
            key={btn.id}
            type="button"
            data-testid={`home-published-action-${btn.id}`}
            onClick={() => onTriggerAction(btn.id)}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold text-sky-100 bg-sky-400/15 hover:bg-sky-400/25 border border-sky-400/40 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5 text-sky-300 shrink-0" />
            <span className="max-w-[170px] truncate">{btn.title}</span>
          </button>
        ))}

        {featuredActions.map((action) => (
          <button
            key={action.id}
            type="button"
            data-testid={`home-quick-action-${action.id}`}
            onClick={() => onTriggerAction(action.id)}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-100 bg-[#0B0F17] hover:bg-sky-400/15 hover:border-sky-400/45 border border-white/10 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            {action.mode === "instant-local" ? (
              <Zap className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            ) : (
              <Sparkles className="w-3.5 h-3.5 text-sky-400 shrink-0" />
            )}
            <span>{action.shortLabel}</span>
          </button>
        ))}

        {adminDraftSkill?.promptButtons.slice(0, 3).map((btn) => (
          <button
            key={btn.id}
            type="button"
            onClick={() => onOpenPanel("acoes")}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold text-amber-100 bg-amber-400/10 hover:bg-amber-400/20 border border-amber-400/30 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Wand2 className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span className="max-w-[160px] truncate">{btn.title}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

interface QuickActionsPanelProps {
  open: boolean;
  initialTab: QuickActionsPanelTab;
  pendingActionId: string | null;
  model: EditingModel;
  project: VideoProjectState;
  socialCard: SocialCardState;
  profile: CreatorProfile;
  skills: InstalledSkillPackage[];
  publishedButtons: PublishedCorteVibeButton[];
  isAdmin: boolean;
  onClose: () => void;
  onConsumePendingAction: () => void;
  onUpdateProfile: (profile: CreatorProfile) => void;
  onPublishSkillButtons: (skill: InstalledSkillPackage) => Promise<{ publishedCount: number }>;
  onDeletePublishedButton: (buttonId: string) => Promise<void>;
  onCompactCaptions: () => number;
  onApplyDynamicPacing: () => number;
  onTrimSilences?: () => { count: number; removedSec: number; usedRealAudio: boolean };
  onHighlightActiveWords?: () => number;
  onApplyHookToStudio: (hook: QuickActionHookOption) => void;
  onApplyHookToCard: (hook: QuickActionHookOption) => void;
  onApplyScriptToStudio: (scriptText: string) => void;
  onApplyPostCaptionToCard: (caption: string) => void;
  onApplyHighlightsToStudio: (
    highlights: Array<{
      timestampSec: number;
      endSec: number;
      phrase: string;
      highlightWords: string;
    }>
  ) => void;
  onGoToStudio: () => void;
}

const CATEGORY_TABS: Array<{ id: QuickActionCategory; label: string }> = [
  { id: "todos", label: "Todas" },
  { id: "ganchos", label: "Ganchos" },
  { id: "montagem", label: "Montagem" },
  { id: "legendas", label: "Legendas" },
  { id: "roteiro", label: "Roteiro" },
  { id: "motion", label: "Motion e B-Roll" },
  { id: "revisao", label: "Revisão" },
];

export function QuickActionsPanel({
  open,
  initialTab,
  pendingActionId,
  model,
  project,
  socialCard,
  profile,
  skills,
  publishedButtons,
  isAdmin,
  onClose,
  onConsumePendingAction,
  onUpdateProfile,
  onPublishSkillButtons,
  onDeletePublishedButton,
  onCompactCaptions,
  onApplyDynamicPacing,
  onTrimSilences,
  onHighlightActiveWords,
  onApplyHookToStudio,
  onApplyHookToCard,
  onApplyScriptToStudio,
  onApplyPostCaptionToCard,
  onApplyHighlightsToStudio,
  onGoToStudio,
}: QuickActionsPanelProps) {
  const [activeTab, setActiveTab] = useState<QuickActionsPanelTab>(initialTab);
  const [categoryFilter, setCategoryFilter] = useState<QuickActionCategory>("todos");
  const [customInput, setCustomInput] = useState("");
  const [runningActionId, setRunningActionId] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<QuickActionAiResult | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [auditReport, setAuditReport] = useState<ProjectAuditReport | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [publishingSkillId, setPublishingSkillId] = useState<string | null>(null);

  // Profile local draft
  const [profileDraft, setProfileDraft] = useState<CreatorProfile>(profile);
  const [profileSavedNotice, setProfileSavedNotice] = useState(false);

  const lastPendingRef = useRef<string | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const scrollPanelToTop = () => {
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Sync tab when opened or when target tab changes
  useEffect(() => {
    if (open) {
      setActiveTab(initialTab);
    }
  }, [open, initialTab]);

  const activeSkill = isAdmin ? (skills.find((s) => s.active) ?? null) : null;

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // ignore clipboard error in restricted contexts
    }
  };

  const runLocalAction = (actionId: string) => {
    setAiError(null);
    scrollPanelToTop();
    if (actionId === "cortar-pausas-audio" && onTrimSilences) {
      const res = onTrimSilences();
      setFeedbackMessage(
        res.usedRealAudio
          ? `Áudio analisado: ${res.count} bloco(s) de fala limpa com respiro de 0,1s (${res.removedSec.toFixed(1)}s de silêncio removidos).`
          : `Timeline ajustada em ${res.count} corte(s) sincronizados à fala com respiro natural de 0,1s.`
      );
      setAuditReport(null);
      return;
    }
    if (actionId === "destacar-palavra-ativa" && onHighlightActiveWords) {
      const count = onHighlightActiveWords();
      setFeedbackMessage(
        `Palavra-chave ativa destacada automaticamente em ${count} bloco(s) de legenda.`
      );
      setAuditReport(null);
      return;
    }
    if (actionId === "compactar-legendas-1-linha") {
      const count = onCompactCaptions();
      setFeedbackMessage(
        `Legendas reorganizadas em ${count} bloco(s) curtos de 1 linha (até 5 palavras, sem conectivo solto).`
      );
      setAuditReport(null);
      return;
    }
    if (actionId === "ritmo-dinamico-4s") {
      const count = onApplyDynamicPacing();
      setFeedbackMessage(
        `Ritmo dinâmico aplicado na timeline com ${count} marcações de até 4 segundos.`
      );
      setAuditReport(null);
      return;
    }
    if (actionId === "revisao-tecnica") {
      const report = auditProjectQuality(project, socialCard);
      setAuditReport(report);
      setFeedbackMessage(
        report.warningCount === 0
          ? "Revisão concluída: todos os itens verificados estão prontos para exportação."
          : `Revisão concluída: ${report.warningCount} ponto(s) sugerido(s) para ajuste rápido abaixo.`
      );
    }
  };

  const runAiQuickAction = async (params: {
    id: string;
    title: string;
    goal: string;
  }) => {
    setAiError(null);
    setFeedbackMessage(null);
    setAuditReport(null);
    setRunningActionId(params.id);
    scrollPanelToTop();

    try {
      const activeSkillContext = buildSkillAiContext(activeSkill, profile);
      const response = await fetch("/api/ai/quick-action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          actionId: params.id,
          actionTitle: params.title,
          actionGoal: params.goal,
          customInput: customInput.trim(),
          projectTitle: project.videoTitle,
          modelName: model.name,
          transcript: project.transcript,
          durationSeconds: project.videoDurationSec,
          highlights: project.highlights,
          activeSkillContext,
        }),
      });

      const rawText = await response.text();
      const parsed = parseApiJsonResponse<Record<string, unknown>>(
        rawText,
        response.status,
        response.ok
      );
      if (parsed.error || !parsed.data) {
        throw new Error(parsed.error || "Não foi possível executar esta ação agora.");
      }
      setAiResult(parsed.data as unknown as QuickActionAiResult);
    } catch (err: unknown) {
      setAiError(err instanceof Error ? err.message : "Erro ao executar ação com IA.");
    } finally {
      setRunningActionId(null);
    }
  };

  const handleActionClick = (action: QuickActionDefinition) => {
    if (action.mode === "instant-local") {
      runLocalAction(action.id);
    } else {
      void runAiQuickAction({
        id: action.id,
        title: action.title,
        goal: action.aiGoal ?? action.description,
      });
    }
  };

  const handleSkillPromptClick = (btn: SkillPromptButton) => {
    void runAiQuickAction({
      id: btn.id,
      title: btn.title,
      goal: btn.promptText,
    });
  };

  const onConsumePendingRef = useRef(onConsumePendingAction);
  onConsumePendingRef.current = onConsumePendingAction;

  const dispatchPendingActionRef = useRef<(actionId: string) => void>(() => {});
  dispatchPendingActionRef.current = (actionId: string) => {
    const match = QUICK_ACTIONS_CATALOG.find((a) => a.id === actionId);
    const pubMatch = publishedButtons.find((b) => b.id === actionId);
    if (match) {
      setActiveTab("acoes");
      handleActionClick(match);
    } else if (pubMatch) {
      setActiveTab("acoes");
      void runAiQuickAction({
        id: pubMatch.id,
        title: pubMatch.title,
        goal: pubMatch.promptText,
      });
    }
  };

  // Handle pending action triggered from Home strip safely after render
  useEffect(() => {
    if (!open) {
      lastPendingRef.current = null;
      return;
    }
    if (pendingActionId && pendingActionId !== lastPendingRef.current) {
      lastPendingRef.current = pendingActionId;
      onConsumePendingRef.current();
      dispatchPendingActionRef.current(pendingActionId);
    }
  }, [open, pendingActionId]);

  if (!open) return null;

  const visiblePublishedButtons = publishedButtons.filter((btn) => {
    if (categoryFilter === "todos") return true;
    if (categoryFilter === "skill") return false;
    return btn.category === categoryFilter;
  });

  const visibleActions = QUICK_ACTIONS_CATALOG.filter((action) => {
    if (categoryFilter === "todos") return true;
    if (categoryFilter === "skill") return false;
    return action.category === categoryFilter;
  });

  const skillPromptButtons = isAdmin ? (activeSkill?.promptButtons ?? []) : [];
  const showSkillButtons =
    isAdmin &&
    skillPromptButtons.length > 0 &&
    (categoryFilter === "todos" || categoryFilter === "skill");

  const handlePublishSkillToCorteVibe = async (skill: InstalledSkillPackage) => {
    if (!isAdmin) return;
    setAiError(null);
    setPublishingSkillId(skill.id);
    try {
      const res = await onPublishSkillButtons(skill);
      setFeedbackMessage(
        `${res.publishedCount} botão(ões) de "${skill.name}" publicados no CorteVibe para todos os usuários.`
      );
    } catch (err: unknown) {
      setAiError(
        err instanceof Error
          ? err.message
          : "Não foi possível incorporar os botões agora."
      );
    } finally {
      setPublishingSkillId(null);
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile(profileDraft);
    setProfileSavedNotice(true);
    window.setTimeout(() => setProfileSavedNotice(false), 2200);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Central de Ações Rápidas"
      data-testid="quick-actions-modal"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
    >
      <div className="bg-[#111622] border border-white/15 rounded-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-white truncate">
              Ações Rápidas em 1 Clique
            </h2>
            <p className="text-xs text-slate-400 mt-0.5 truncate">
              Execute ganchos, cortes, legendas, roteiro e revisão técnica sem digitar
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar central de ações rápidas"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Main Panel Tabs */}
        <div className="px-5 pt-3 pb-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 shrink-0 bg-[#0D121D]">
          <div role="tablist" aria-label="Abas da central" className="flex items-center gap-1.5">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "acoes"}
              data-testid="tab-quick-actions"
              onClick={() => setActiveTab("acoes")}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                activeTab === "acoes"
                  ? "bg-sky-400 text-slate-950"
                  : "bg-white/5 text-slate-300 hover:text-white hover:bg-white/10"
              }`}
            >
              Ações 1-Clique
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "perfil"}
              data-testid="tab-creator-profile"
              onClick={() => {
                setProfileDraft(profile);
                setActiveTab("perfil");
              }}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap inline-flex items-center gap-1.5 ${
                activeTab === "perfil"
                  ? "bg-white text-slate-950"
                  : "bg-white/5 text-slate-300 hover:text-white hover:bg-white/10"
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Perfil da Marca</span>
            </button>
          </div>

          <div className="text-xs text-slate-400 truncate">
            {isAdmin && activeSkill ? (
              <span>
                Skill ativa (Admin):{" "}
                <strong className="text-amber-300 font-semibold">{activeSkill.name}</strong>
              </span>
            ) : (
              <span>Projeto: {project.videoTitle}</span>
            )}
          </div>
        </div>

        {/* Scrollable Content */}
        <div ref={scrollContainerRef} className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* TAB 1: 1-CLICK QUICK ACTIONS */}
          {activeTab === "acoes" && (
            <div className="space-y-5">
              {/* Optional quick context input */}
              <div className="flex flex-col sm:flex-row gap-2.5">
                <label htmlFor="quick-action-context" className="sr-only">
                  Tema, oferta ou trecho para a ação rápida
                </label>
                <input
                  id="quick-action-context"
                  type="text"
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                  placeholder="Opcional: tema do vídeo, oferta ou trecho (ex.: entre 00:12 e 00:18 encurtar frase)..."
                  className="flex-1 bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500"
                />
                <button
                  type="button"
                  onClick={onGoToStudio}
                  className="px-4 py-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs sm:text-sm font-semibold text-slate-200 whitespace-nowrap shrink-0"
                >
                  Ir para o Estúdio
                </button>
              </div>

              {/* Category Filter Bar */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {CATEGORY_TABS.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategoryFilter(cat.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      categoryFilter === cat.id
                        ? "bg-white text-slate-950"
                        : "bg-[#161D2C] text-slate-300 hover:text-white"
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
                {skillPromptButtons.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setCategoryFilter("skill")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      categoryFilter === "skill"
                        ? "bg-amber-400 text-slate-950"
                        : "bg-amber-400/15 text-amber-200 hover:bg-amber-400/25"
                    }`}
                  >
                    Skill: {activeSkill?.name} ({skillPromptButtons.length})
                  </button>
                )}
              </div>

              {/* Live Feedback / Instant Audit Banner */}
              {feedbackMessage && (
                <div
                  role="status"
                  data-testid="quick-action-feedback"
                  className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-sm text-emerald-100 flex items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                    <span>{feedbackMessage}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFeedbackMessage(null)}
                    aria-label="Dispensar aviso"
                    className="text-emerald-200 hover:text-white shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Live Technical Audit Checklist */}
              {auditReport && (
                <div
                  data-testid="audit-report-panel"
                  className="bg-[#0B0F17] border border-white/10 rounded-xl p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-white">
                      Checklist técnico do projeto atual
                    </h3>
                    <span className="text-xs text-slate-400 font-mono tabular-nums">
                      {auditReport.okCount} aprovado(s) · {auditReport.warningCount} ponto(s) de ajuste ·{" "}
                      {auditReport.checkedAt}
                    </span>
                  </div>

                  <div className="divide-y divide-white/10">
                    {auditReport.items.map((item) => (
                      <div
                        key={item.id}
                        className="py-2.5 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            {item.status === "ok" ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                            ) : (
                              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                            )}
                            <span className="text-sm font-semibold text-white">{item.label}</span>
                            <span
                              className={`text-xs font-medium ${
                                item.status === "ok"
                                  ? "text-emerald-400"
                                  : item.status === "corrigir"
                                  ? "text-rose-300"
                                  : "text-amber-300"
                              }`}
                            >
                              {item.status === "ok"
                                ? "OK"
                                : item.status === "corrigir"
                                ? "Corrigir"
                                : "Atenção"}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 mt-1 pl-6">{item.detail}</p>
                        </div>

                        {item.fixActionId && (
                          <button
                            type="button"
                            onClick={() => runLocalAction(item.fixActionId!)}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-sky-400 hover:bg-sky-300 text-slate-950 transition-colors whitespace-nowrap shrink-0"
                          >
                            Corrigir agora
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* AI Error */}
              {aiError && (
                <div
                  role="alert"
                  className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-400/35 text-sm text-rose-100"
                >
                  {aiError}
                </div>
              )}

              {/* AI Loading State */}
              {runningActionId && (
                <div className="p-4 rounded-xl bg-[#0B0F17] border border-sky-400/30 flex items-center gap-3 text-sm text-sky-200">
                  <Loader2 className="w-4 h-4 animate-spin text-sky-400 shrink-0" />
                  <span>Executando ação rápida com IA usando seu perfil e roteiro...</span>
                </div>
              )}

              {/* AI Result Panel */}
              {aiResult && !runningActionId && (
                <div
                  data-testid="quick-action-ai-result"
                  className="bg-[#0B0F17] border border-sky-400/30 rounded-xl p-4 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-3">
                    <div>
                      <h3 className="text-base font-bold text-white">{aiResult.title}</h3>
                      <p className="text-sm text-slate-300 mt-1 leading-relaxed">
                        {aiResult.summary}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setAiResult(null)}
                      className="text-xs text-slate-400 hover:text-white whitespace-nowrap"
                    >
                      Limpar resultado
                    </button>
                  </div>

                  {/* Hooks */}
                  {aiResult.hooks && aiResult.hooks.length > 0 && (
                    <div className="space-y-2.5">
                      <h4 className="text-xs font-semibold text-slate-400">
                        Opções de gancho (escolha 1 para aplicar)
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {aiResult.hooks.map((hook, idx) => (
                          <div
                            key={`${hook.angle}-${idx}`}
                            className="bg-[#131926] border border-white/10 rounded-lg p-3.5 flex flex-col justify-between gap-3"
                          >
                            <div className="space-y-1.5">
                              <p className="text-xs font-semibold text-sky-300">
                                {idx + 1}. {hook.angle}
                              </p>
                              <p className="text-sm font-bold text-white leading-snug">
                                {hook.topText}
                              </p>
                              <p className="text-xs font-medium text-amber-200 leading-snug">
                                {hook.bottomText}
                              </p>
                              <p className="text-xs text-slate-300 pt-1">
                                Fala: “{hook.openingLine}”
                              </p>
                              <p className="text-[11px] text-slate-400">{hook.reason}</p>
                            </div>

                            <div className="flex items-center gap-2 pt-2 border-t border-white/10">
                              <button
                                type="button"
                                onClick={() => {
                                  onApplyHookToStudio(hook);
                                  setFeedbackMessage(
                                    `Gancho "${hook.topText}" aplicado na abertura do Estúdio.`
                                  );
                                }}
                                className="flex-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-sky-400 hover:bg-sky-300 text-slate-950 transition-colors whitespace-nowrap"
                              >
                                Aplicar no vídeo
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  onApplyHookToCard(hook);
                                  setFeedbackMessage("Gancho enviado para o Card Social.");
                                }}
                                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white/5 hover:bg-white/10 text-slate-200 transition-colors whitespace-nowrap"
                              >
                                No Card
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Script Text */}
                  {aiResult.scriptText && aiResult.scriptText.trim().length > 0 && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-xs font-semibold text-slate-400">
                          Roteiro / Texto para gravar
                        </h4>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => void copyText("script", aiResult.scriptText!)}
                            className="px-2.5 py-1 rounded-md text-xs font-medium bg-white/5 hover:bg-white/10 text-slate-200 inline-flex items-center gap-1"
                          >
                            {copiedKey === "script" ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                            <span>{copiedKey === "script" ? "Copiado" : "Copiar"}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onApplyScriptToStudio(aiResult.scriptText!);
                              setFeedbackMessage("Roteiro aplicado na transcrição do Estúdio.");
                            }}
                            className="px-2.5 py-1 rounded-md text-xs font-semibold bg-sky-400 hover:bg-sky-300 text-slate-950"
                          >
                            Enviar para o Estúdio
                          </button>
                        </div>
                      </div>
                      <p className="p-3 rounded-lg bg-[#131926] border border-white/10 text-sm text-slate-100 whitespace-pre-line leading-relaxed">
                        {aiResult.scriptText}
                      </p>
                    </div>
                  )}

                  {/* Post Caption */}
                  {aiResult.postCaption && aiResult.postCaption.trim().length > 0 && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-xs font-semibold text-slate-400">
                          Legenda pronta do post
                        </h4>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => void copyText("caption", aiResult.postCaption!)}
                            className="px-2.5 py-1 rounded-md text-xs font-medium bg-white/5 hover:bg-white/10 text-slate-200 inline-flex items-center gap-1"
                          >
                            {copiedKey === "caption" ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                            <span>{copiedKey === "caption" ? "Copiado" : "Copiar"}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onApplyPostCaptionToCard(aiResult.postCaption!);
                              setFeedbackMessage("Legenda do post aplicada no Card Social.");
                            }}
                            className="px-2.5 py-1 rounded-md text-xs font-semibold bg-amber-400 hover:bg-amber-300 text-slate-950"
                          >
                            Usar no Card Social
                          </button>
                        </div>
                      </div>
                      <p className="p-3 rounded-lg bg-[#131926] border border-white/10 text-sm text-slate-200 whitespace-pre-line">
                        {aiResult.postCaption}
                      </p>
                    </div>
                  )}

                  {/* Highlights to Apply */}
                  {aiResult.highlightsToApply && aiResult.highlightsToApply.length > 0 && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-xs font-semibold text-slate-400">
                          Frases de impacto geradas ({aiResult.highlightsToApply.length})
                        </h4>
                        <button
                          type="button"
                          onClick={() => {
                            onApplyHighlightsToStudio(aiResult.highlightsToApply!);
                            setFeedbackMessage(
                              `${aiResult.highlightsToApply!.length} frases aplicadas nas legendas do Estúdio.`
                            );
                          }}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-sky-400 hover:bg-sky-300 text-slate-950"
                        >
                          Aplicar legendas no Estúdio
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {aiResult.highlightsToApply.map((h, i) => (
                          <div
                            key={i}
                            className="p-2.5 rounded-lg bg-[#131926] border border-white/10 text-xs flex items-baseline justify-between gap-2"
                          >
                            <span className="text-white font-medium">{h.phrase}</span>
                            <span className="font-mono tabular-nums text-slate-400 shrink-0">
                              {h.timestampSec.toFixed(1)}s–{h.endSec.toFixed(1)}s
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Scene Plan */}
                  {aiResult.scenePlan && aiResult.scenePlan.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-xs font-semibold text-slate-400">
                        Plano de cenas e B-Roll ({aiResult.scenePlan.length} cenas)
                      </h4>
                      <div className="overflow-x-auto border border-white/10 rounded-lg">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-[#131926] text-slate-400 border-b border-white/10">
                            <tr>
                              <th className="py-2 px-3 font-semibold">Tempo</th>
                              <th className="py-2 px-3 font-semibold">Fala</th>
                              <th className="py-2 px-3 font-semibold">Ação visual</th>
                              <th className="py-2 px-3 font-semibold">Plano / Câmera</th>
                              <th className="py-2 px-3 font-semibold">B-Roll sugerido</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/10 text-slate-200">
                            {aiResult.scenePlan.map((scene, idx) => (
                              <tr key={idx}>
                                <td className="py-2 px-3 font-mono tabular-nums whitespace-nowrap text-sky-300">
                                  {scene.timeRange}
                                </td>
                                <td className="py-2 px-3">{scene.line}</td>
                                <td className="py-2 px-3">{scene.visualAction}</td>
                                <td className="py-2 px-3 text-slate-300">
                                  {scene.shotType} · {scene.camera}
                                </td>
                                <td className="py-2 px-3 text-amber-200">{scene.brollIdea}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Checklist */}
                  {aiResult.checklist && aiResult.checklist.length > 0 && (
                    <div className="space-y-1.5">
                      <h4 className="text-xs font-semibold text-slate-400">
                        Orientações de ajuste
                      </h4>
                      <ul className="space-y-1.5 text-xs text-slate-200">
                        {aiResult.checklist.map((item, idx) => (
                          <li
                            key={idx}
                            className="p-2.5 rounded-lg bg-[#131926] border border-white/10"
                          >
                            <strong className="text-white">{item.label}:</strong> {item.tip}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* Installed Skill Auto-Extracted Prompt Buttons */}
              {showSkillButtons && activeSkill && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-amber-200">
                      Botões extraídos da sua Skill ativa: {activeSkill.name} ({skillPromptButtons.length})
                    </h3>
                    <button
                      type="button"
                      disabled={publishingSkillId === activeSkill.id}
                      onClick={() => void handlePublishSkillToCorteVibe(activeSkill)}
                      className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-xs inline-flex items-center gap-1.5 whitespace-nowrap disabled:opacity-60"
                    >
                      {publishingSkillId === activeSkill.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <CloudUpload className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {publishingSkillId === activeSkill.id
                          ? "Incorporando..."
                          : "Incorporar no CorteVibe"}
                      </span>
                    </button>
                  </div>
                  <div
                    data-testid="installed-skill-buttons-grid"
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
                  >
                    {skillPromptButtons.map((btn) => (
                      <button
                        key={btn.id}
                        type="button"
                        disabled={runningActionId !== null}
                        onClick={() => handleSkillPromptClick(btn)}
                        className="text-left p-3.5 rounded-xl bg-amber-400/10 hover:bg-amber-400/15 border border-amber-400/30 transition-colors flex flex-col justify-between gap-2 disabled:opacity-50"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-white">{btn.title}</span>
                            <Play className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                          </div>
                          <p className="text-xs text-slate-300 line-clamp-2">{btn.promptText}</p>
                        </div>
                        <span className="text-[11px] text-amber-200/80 truncate">
                          Origem: {btn.sourceFile}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Built-in Native & Official Published CorteVibe 1-Click Actions Grid */}
              {(visiblePublishedButtons.length > 0 || visibleActions.length > 0) && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-white">
                      Ações prontas do CorteVibe Studio
                    </h3>
                    <span className="text-xs text-slate-400 tabular-nums">
                      {visiblePublishedButtons.length + visibleActions.length} botão(ões)
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {visiblePublishedButtons.map((pub) => {
                      const isLoadingThis = runningActionId === pub.id;
                      return (
                        <div
                          key={pub.id}
                          className="rounded-xl bg-[#161D2C] hover:bg-[#1B2436] border border-sky-400/35 hover:border-sky-400/60 transition-colors flex flex-col justify-between"
                        >
                          <button
                            type="button"
                            disabled={runningActionId !== null}
                            onClick={() =>
                              void runAiQuickAction({
                                id: pub.id,
                                title: pub.title,
                                goal: pub.promptText,
                              })
                            }
                            className="text-left p-4 flex-1 flex flex-col justify-between gap-2 disabled:opacity-50"
                          >
                            <div className="space-y-1.5">
                              <div className="flex items-start justify-between gap-2">
                                <span className="text-sm font-semibold text-white leading-snug">
                                  {pub.title}
                                </span>
                                {isLoadingThis ? (
                                  <Loader2 className="w-4 h-4 animate-spin text-sky-400 shrink-0 mt-0.5" />
                                ) : (
                                  <Sparkles className="w-4 h-4 text-sky-300 shrink-0 mt-0.5" />
                                )}
                              </div>
                              <p className="text-xs text-slate-300 leading-relaxed line-clamp-2">
                                {pub.promptText}
                              </p>
                            </div>
                          </button>

                          <div className="px-4 py-2 text-[11px] text-slate-400 flex items-center justify-between gap-2 border-t border-white/10">
                            <span className="truncate text-sky-300">
                              Oficial CorteVibe · {pub.sourcePack}
                            </span>
                            <div className="flex items-center gap-2 shrink-0">
                              {isAdmin && (
                                <button
                                  type="button"
                                  aria-label={`Remover botão oficial ${pub.title}`}
                                  onClick={() => void onDeletePublishedButton(pub.id)}
                                  className="p-1 rounded text-slate-400 hover:text-rose-300"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                              <button
                                type="button"
                                disabled={runningActionId !== null}
                                onClick={() =>
                                  void runAiQuickAction({
                                    id: pub.id,
                                    title: pub.title,
                                    goal: pub.promptText,
                                  })
                                }
                                className="font-semibold text-sky-300"
                              >
                                Executar
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {visibleActions.map((action) => {
                      const isInstant = action.mode === "instant-local";
                      const isLoadingThis = runningActionId === action.id;
                      return (
                        <button
                          key={action.id}
                          type="button"
                          data-testid={`quick-action-btn-${action.id}`}
                          disabled={runningActionId !== null}
                          onClick={() => handleActionClick(action)}
                          className="text-left p-4 rounded-xl bg-[#161D2C] hover:bg-[#1B2436] border border-white/10 hover:border-sky-400/45 transition-colors flex flex-col justify-between gap-3 disabled:opacity-50"
                        >
                          <div className="space-y-1.5">
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-sm font-semibold text-white leading-snug">
                                {action.title}
                              </span>
                              {isLoadingThis ? (
                                <Loader2 className="w-4 h-4 animate-spin text-sky-400 shrink-0 mt-0.5" />
                              ) : isInstant ? (
                                <Zap className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                              ) : (
                                <Sparkles className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                              )}
                            </div>
                            <p className="text-xs text-slate-300 leading-relaxed">
                              {action.description}
                            </p>
                          </div>

                          <div className="text-[11px] text-slate-400 flex items-center justify-between pt-2 border-t border-white/10">
                            <span>
                              {isInstant ? "Ação instantânea no Estúdio" : "Gerar com IA em 1 clique"}
                            </span>
                            <span className="font-semibold text-sky-300">Executar</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: CREATOR BRAND PROFILE */}
          {activeTab === "perfil" && (
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <p className="text-sm text-slate-300">
                Preencha seu perfil uma única vez. Todas as ações de 1 clique usam seu nicho,
                público, tom e chamada final automaticamente.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="profile-niche" className="block text-xs font-semibold text-slate-300">
                    Nicho / Área de atuação
                  </label>
                  <input
                    id="profile-niche"
                    type="text"
                    value={profileDraft.niche}
                    onChange={(e) =>
                      setProfileDraft((p) => ({ ...p, niche: e.target.value }))
                    }
                    placeholder="Ex.: Finanças pessoais, odontologia, marketing..."
                    className="w-full bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="profile-audience" className="block text-xs font-semibold text-slate-300">
                    Público-alvo
                  </label>
                  <input
                    id="profile-audience"
                    type="text"
                    value={profileDraft.audience}
                    onChange={(e) =>
                      setProfileDraft((p) => ({ ...p, audience: e.target.value }))
                    }
                    placeholder="Ex.: Empreendedores e criadores iniciantes"
                    className="w-full bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="profile-goal" className="block text-xs font-semibold text-slate-300">
                    Objetivo principal dos vídeos
                  </label>
                  <input
                    id="profile-goal"
                    type="text"
                    value={profileDraft.goal}
                    onChange={(e) =>
                      setProfileDraft((p) => ({ ...p, goal: e.target.value }))
                    }
                    placeholder="Ex.: Gerar seguidores qualificados e agendamentos"
                    className="w-full bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="profile-tone" className="block text-xs font-semibold text-slate-300">
                    Tom de voz
                  </label>
                  <input
                    id="profile-tone"
                    type="text"
                    value={profileDraft.tone}
                    onChange={(e) =>
                      setProfileDraft((p) => ({ ...p, tone: e.target.value }))
                    }
                    placeholder="Ex.: Direto, didático e sem enrolação"
                    className="w-full bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="profile-theme" className="block text-xs font-semibold text-slate-300">
                    Tema visual preferido
                  </label>
                  <select
                    id="profile-theme"
                    value={profileDraft.visualTheme}
                    onChange={(e) =>
                      setProfileDraft((p) => ({
                        ...p,
                        visualTheme: e.target.value as "escuro" | "claro",
                      }))
                    }
                    className="w-full bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-3.5 py-2.5 text-sm text-white"
                  >
                    <option value="escuro">Escuro alto contraste (padrão)</option>
                    <option value="claro">Claro editorial (minimalista)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="profile-speed" className="block text-xs font-semibold text-slate-300">
                    Velocidade padrão da fala
                  </label>
                  <select
                    id="profile-speed"
                    value={profileDraft.speed}
                    onChange={(e) =>
                      setProfileDraft((p) => ({
                        ...p,
                        speed: e.target.value as "1.0x" | "1.2x",
                      }))
                    }
                    className="w-full bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-3.5 py-2.5 text-sm text-white"
                  >
                    <option value="1.0x">1,0x (voz natural — recomendado)</option>
                    <option value="1.2x">1,2x (ritmo acelerado com tom preservado)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="profile-music" className="block text-xs font-semibold text-slate-300">
                    Trilha sonora
                  </label>
                  <select
                    id="profile-music"
                    value={profileDraft.musicPreference}
                    onChange={(e) =>
                      setProfileDraft((p) => ({
                        ...p,
                        musicPreference: e.target.value as
                          | "sem-musica"
                          | "suave"
                          | "energetica",
                      }))
                    }
                    className="w-full bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-3.5 py-2.5 text-sm text-white"
                  >
                    <option value="sem-musica">Sem música (voz em destaque)</option>
                    <option value="suave">Trilha suave ao fundo</option>
                    <option value="energetica">Trilha energética por blocos</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="profile-cta" className="block text-xs font-semibold text-slate-300">
                    Chamada final exata (CTA)
                  </label>
                  <input
                    id="profile-cta"
                    type="text"
                    value={profileDraft.cta}
                    onChange={(e) =>
                      setProfileDraft((p) => ({ ...p, cta: e.target.value }))
                    }
                    placeholder="Ex.: Comente QUERO para receber o link"
                    className="w-full bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-2 border-t border-white/10">
                <span className="text-xs text-emerald-400 font-medium">
                  {profileSavedNotice ? "Perfil salvo com sucesso!" : ""}
                </span>
                <button
                  type="submit"
                  data-testid="save-profile-btn"
                  className="px-5 py-2.5 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 font-semibold text-sm transition-colors"
                >
                  Salvar perfil
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
