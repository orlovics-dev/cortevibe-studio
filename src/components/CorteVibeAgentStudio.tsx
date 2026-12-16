import { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Check,
  CheckCircle2,
  CloudUpload,
  Copy,
  Download,
  FolderUp,
  Loader2,
  Play,
  Plus,
  Send,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Zap,
} from "lucide-react";
import {
  CORTEVIBE_FORMAT_MODES,
  DEFAULT_CREATOR_PROFILE,
  QUICK_ACTIONS_CATALOG,
  auditProjectQuality,
  buildAgentProjectBriefMarkdown,
  buildSkillAiContext,
  type BrandProfilePreset,
  type CorteVibeFormatId,
  type CreatorProfile,
  type InstalledSkillPackage,
  type ProjectAuditReport,
  type QuickActionAiResult,
  type QuickActionCategory,
  type QuickActionDefinition,
  type QuickActionHookOption,
} from "../lib/quickActionsEngine";
import { loadBrandPresets, saveBrandPresets } from "../lib/skillArchiveLoader";
import { parseApiJsonResponse } from "../lib/studioEngine";
import type { EditingModel, SocialCardState, UserPlan, VideoProjectState } from "../lib/types";
import type {
  PublishedButtonCategory,
  PublishedCorteVibeButton,
} from "../lib/publishedButtonsHelpers";
import { isPaidPlan } from "../lib/billingEngine";

interface CorteVibeAgentStudioProps {
  model: EditingModel;
  project: VideoProjectState;
  socialCard: SocialCardState;
  userPlan: UserPlan;
  profile: CreatorProfile;
  activeSkill: InstalledSkillPackage | null;
  publishedButtons: PublishedCorteVibeButton[];
  isAdmin: boolean;
  isSignedIn: boolean;
  onUpdateProfile: (profile: CreatorProfile) => void;
  onPublishSkillButtons: (skill: InstalledSkillPackage) => Promise<{ publishedCount: number }>;
  onCreatePublishedButton: (input: {
    title: string;
    category: PublishedButtonCategory;
    promptText: string;
  }) => Promise<PublishedCorteVibeButton>;
  onDeletePublishedButton: (buttonId: string) => Promise<void>;
  onCompactCaptions: () => number;
  onApplyDynamicPacing: () => number;
  onTrimSilences: () => { count: number; removedSec: number; usedRealAudio: boolean };
  onHighlightActiveWords: () => number;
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
  onOpenSkillInstaller: () => void;
  onOpenPlans: () => void;
}

interface AgentHistoryEntry {
  id: string;
  commandLabel: string;
  createdAt: string;
  result: QuickActionAiResult;
}

const GUIDED_PIPELINE_STEPS: Array<{
  step: string;
  title: string;
  subtitle: string;
  actionId: string;
}> = [
  {
    step: "01",
    title: "Cortar Pausas",
    subtitle: "Áudio limpo · respiro 0,1s",
    actionId: "cortar-pausas-audio",
  },
  {
    step: "02",
    title: "3 Ganchos",
    subtitle: "Abertura de retenção",
    actionId: "gerar-3-ganchos",
  },
  {
    step: "03",
    title: "Ritmo ≤ 4s",
    subtitle: "Cortes dinâmicos",
    actionId: "ritmo-dinamico-4s",
  },
  {
    step: "04",
    title: "Legenda 1 Linha",
    subtitle: "Até 5 palavras limpas",
    actionId: "compactar-legendas-1-linha",
  },
  {
    step: "05",
    title: "Revisão Final",
    subtitle: "Checklist pré-export",
    actionId: "revisao-tecnica",
  },
];

const AGENT_CATEGORIES: Array<{ id: QuickActionCategory; label: string }> = [
  { id: "todos", label: "Todas" },
  { id: "ganchos", label: "Ganchos" },
  { id: "montagem", label: "Montagem" },
  { id: "legendas", label: "Legendas" },
  { id: "roteiro", label: "Roteiro e Copy" },
  { id: "motion", label: "Cenas e B-Roll" },
  { id: "revisao", label: "Revisão" },
];

export function CorteVibeAgentStudio({
  model,
  project,
  socialCard,
  userPlan,
  profile,
  activeSkill,
  publishedButtons,
  isAdmin,
  isSignedIn,
  onUpdateProfile,
  onPublishSkillButtons,
  onCreatePublishedButton,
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
  onOpenSkillInstaller,
  onOpenPlans,
}: CorteVibeAgentStudioProps) {
  const [selectedFormatId, setSelectedFormatId] = useState<CorteVibeFormatId>("reels-vertical");
  const [brandPresets, setBrandPresets] = useState<BrandProfilePreset[]>(() => loadBrandPresets());
  const [activeBrandId, setActiveBrandId] = useState<string>(
    () => loadBrandPresets()[0]?.id ?? "brand-principal"
  );
  const [newBrandName, setNewBrandName] = useState("");
  const [commandInput, setCommandInput] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<QuickActionCategory>("todos");
  const [isRunning, setIsRunning] = useState(false);
  const [activeActionId, setActiveActionId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [instantFeedback, setInstantFeedback] = useState<string | null>(null);
  const [auditReport, setAuditReport] = useState<ProjectAuditReport | null>(null);
  const [history, setHistory] = useState<AgentHistoryEntry[]>([]);
  const [selectedHistoryId, setSelectedHistoryId] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showProfileEditor, setShowProfileEditor] = useState(false);
  const [profileDraft, setProfileDraft] = useState<CreatorProfile>(profile);
  const [profileSaved, setProfileSaved] = useState(false);
  const [isPublishingSkill, setIsPublishingSkill] = useState(false);
  const [publishNotice, setPublishNotice] = useState<string | null>(null);
  const [publishError, setPublishError] = useState<string | null>(null);
  const [showNewOfficialForm, setShowNewOfficialForm] = useState(false);
  const [newBtnTitle, setNewBtnTitle] = useState("");
  const [newBtnCategory, setNewBtnCategory] = useState<PublishedButtonCategory>("ganchos");
  const [newBtnPrompt, setNewBtnPrompt] = useState("");
  const [isCreatingOfficialBtn, setIsCreatingOfficialBtn] = useState(false);
  const [deletingOfficialId, setDeletingOfficialId] = useState<string | null>(null);

  const selectedFormat =
    CORTEVIBE_FORMAT_MODES.find((f) => f.id === selectedFormatId) ?? CORTEVIBE_FORMAT_MODES[0];

  const activeResultEntry =
    history.find((h) => h.id === selectedHistoryId) ?? history[0] ?? null;

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // ignore restricted clipboard
    }
  };

  const handleExportBrief = () => {
    const markdown = buildAgentProjectBriefMarkdown({
      project,
      profile,
      formatMode: selectedFormat,
      latestResult: activeResultEntry?.result ?? null,
      auditReport,
    });
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const slug = (project.videoTitle || "cortevibe-plano")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    a.href = url;
    a.download = `${slug || "cortevibe"}-plano-agente.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setInstantFeedback("Plano de produção do Agente CorteVibe (.md) baixado com sucesso.");
  };

  const handleSelectBrandPreset = (presetId: string) => {
    const found = brandPresets.find((b) => b.id === presetId);
    if (!found) return;
    setActiveBrandId(found.id);
    setProfileDraft(found.profile);
    onUpdateProfile(found.profile);
  };

  const handleAddBrandPreset = () => {
    const name = newBrandName.trim();
    if (!name) return;
    const created: BrandProfilePreset = {
      id: `brand-${Date.now()}`,
      name,
      profile: { ...DEFAULT_CREATOR_PROFILE, niche: name },
    };
    const next = [...brandPresets, created];
    setBrandPresets(next);
    saveBrandPresets(next);
    setActiveBrandId(created.id);
    setProfileDraft(created.profile);
    onUpdateProfile(created.profile);
    setNewBrandName("");
  };

  const handleDeleteBrandPreset = (presetId: string) => {
    if (brandPresets.length <= 1) return;
    const next = brandPresets.filter((b) => b.id !== presetId);
    setBrandPresets(next);
    saveBrandPresets(next);
    if (activeBrandId === presetId && next[0]) {
      setActiveBrandId(next[0].id);
      setProfileDraft(next[0].profile);
      onUpdateProfile(next[0].profile);
    }
  };

  const runInstantAction = (actionId: string) => {
    setErrorMsg(null);
    if (actionId === "cortar-pausas-audio") {
      const res = onTrimSilences();
      setAuditReport(null);
      setInstantFeedback(
        res.usedRealAudio
          ? `Áudio do vídeo analisado: ${res.count} bloco(s) de fala limpa preservando 0,1s de respiro (${res.removedSec.toFixed(1)}s de pausa removidos).`
          : `Timeline ajustada em ${res.count} corte(s) limpos sincronizados à fala com respiro de 0,1s.`
      );
      return;
    }
    if (actionId === "destacar-palavra-ativa") {
      const count = onHighlightActiveWords();
      setAuditReport(null);
      setInstantFeedback(
        `Palavra-chave ativa destacada em ${count} bloco(s) de legenda sem alterar posição ou fonte.`
      );
      return;
    }
    if (actionId === "compactar-legendas-1-linha") {
      const count = onCompactCaptions();
      setAuditReport(null);
      setInstantFeedback(
        `Legendas compactadas em ${count} bloco(s) de 1 linha (até 5 palavras, sem conectivos soltos).`
      );
      return;
    }
    if (actionId === "ritmo-dinamico-4s") {
      const count = onApplyDynamicPacing();
      setAuditReport(null);
      setInstantFeedback(
        `Ritmo dinâmico aplicado na timeline com ${count} marcações visuais de até 4 segundos.`
      );
      return;
    }
    if (actionId === "revisao-tecnica") {
      const report = auditProjectQuality(project, socialCard);
      setAuditReport(report);
      setInstantFeedback(
        report.warningCount === 0
          ? "Revisão técnica aprovada: todos os itens estão prontos para exportar."
          : `Revisão técnica concluída: ${report.warningCount} ponto(s) com correção rápida disponível.`
      );
    }
  };

  const executeAgentAiCommand = async (params: {
    id: string;
    title: string;
    goal: string;
    customText?: string;
  }) => {
    setErrorMsg(null);
    setInstantFeedback(null);
    setAuditReport(null);
    setIsRunning(true);
    setActiveActionId(params.id);

    try {
      const activeSkillContext = buildSkillAiContext(activeSkill, profile, selectedFormat);
      const response = await fetch("/api/ai/quick-action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          actionId: params.id,
          actionTitle: params.title,
          actionGoal: params.goal,
          customInput: params.customText ?? commandInput.trim(),
          projectTitle: project.videoTitle,
          modelName: `${model.name} (${selectedFormat.label})`,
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
        throw new Error(parsed.error || "O Agente CorteVibe não pôde concluir este comando agora.");
      }

      const aiResult = parsed.data as unknown as QuickActionAiResult;
      const entry: AgentHistoryEntry = {
        id: `agent-${Date.now()}`,
        commandLabel: params.title,
        createdAt: new Date().toLocaleTimeString("pt-BR", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        result: aiResult,
      };
      setHistory((prev) => [entry, ...prev].slice(0, 8));
      setSelectedHistoryId(entry.id);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Falha ao executar comando no agente.");
    } finally {
      setIsRunning(false);
      setActiveActionId(null);
    }
  };

  const handleActionClick = (action: QuickActionDefinition) => {
    if (action.mode === "instant-local") {
      runInstantAction(action.id);
      return;
    }
    void executeAgentAiCommand({
      id: action.id,
      title: action.title,
      goal: action.aiGoal ?? action.description,
    });
  };

  const handleCommandSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = commandInput.trim();
    if (!clean) return;
    void executeAgentAiCommand({
      id: "comando-livre-agente",
      title: clean.length > 52 ? `${clean.slice(0, 52)}...` : clean,
      goal:
        "Atue como o Agente Editor CorteVibe e execute exatamente o pedido do cliente. Entregue resposta estruturada pronta para aplicar no Estúdio de vídeo (ganchos, roteiro, legenda do post, plano de cenas ou frases de impacto conforme fizer sentido).",
      customText: clean,
    });
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile(profileDraft);
    setBrandPresets((prev) => {
      const next = prev.map((b) =>
        b.id === activeBrandId ? { ...b, profile: profileDraft } : b
      );
      saveBrandPresets(next);
      return next;
    });
    setProfileSaved(true);
    window.setTimeout(() => setProfileSaved(false), 2000);
  };

  const handlePublishActiveSkill = async () => {
    if (!activeSkill || activeSkill.promptButtons.length === 0) return;
    setPublishError(null);
    setPublishNotice(null);
    setIsPublishingSkill(true);
    try {
      const res = await onPublishSkillButtons(activeSkill);
      setPublishNotice(
        `${res.publishedCount} botão(ões) do pacote "${activeSkill.name}" incorporado(s) permanentemente no CorteVibe para todos os clientes.`
      );
    } catch (err: unknown) {
      setPublishError(
        err instanceof Error
          ? err.message
          : "Não foi possível incorporar os botões agora. Verifique se entrou com a conta administradora."
      );
    } finally {
      setIsPublishingSkill(false);
    }
  };

  const handleCreateOfficialButtonSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBtnTitle.trim() || newBtnPrompt.trim().length < 10) return;
    setPublishError(null);
    setPublishNotice(null);
    setIsCreatingOfficialBtn(true);
    try {
      const created = await onCreatePublishedButton({
        title: newBtnTitle.trim(),
        category: newBtnCategory,
        promptText: newBtnPrompt.trim(),
      });
      setNewBtnTitle("");
      setNewBtnPrompt("");
      setShowNewOfficialForm(false);
      setPublishNotice(`Botão oficial "${created.title}" incorporado permanentemente no CorteVibe.`);
    } catch (err: unknown) {
      setPublishError(
        err instanceof Error ? err.message : "Não foi possível criar o botão oficial."
      );
    } finally {
      setIsCreatingOfficialBtn(false);
    }
  };

  const handleDeleteOfficial = async (buttonId: string, title: string) => {
    setPublishError(null);
    setDeletingOfficialId(buttonId);
    try {
      await onDeletePublishedButton(buttonId);
      setPublishNotice(`Botão "${title}" removido do catálogo oficial.`);
    } catch (err: unknown) {
      setPublishError(err instanceof Error ? err.message : "Não foi possível remover o botão.");
    } finally {
      setDeletingOfficialId(null);
    }
  };

  const visiblePublishedButtons = publishedButtons.filter((btn) => {
    if (categoryFilter === "todos") return true;
    return btn.category === categoryFilter;
  });

  const visibleActions = QUICK_ACTIONS_CATALOG.filter((action) => {
    if (categoryFilter === "todos") return true;
    return action.category === categoryFilter;
  });

  return (
    <div data-testid="cortevibe-agent-studio" className="space-y-6">
      {/* Header / Commercial Agent Banner */}
      <section className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-white/10">
        <div className="max-w-3xl space-y-1.5 min-w-0">
          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-y-0.5 sm:gap-x-2 text-xs text-slate-400">
            <span className="text-sky-300 font-semibold">Agente Editor CorteVibe</span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span>Nativo e 100% original do CorteVibe Studio</span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span>Modelo ativo: {model.name}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Dirija roteiros, ganchos, cortes e revisão em 1 clique
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            Seu agente de edição já vem instalado no CorteVibe Studio para criar aberturas,
            organizar legendas limpas, estruturar B-roll e revisar antes da exportação 1080p.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
          <button
            type="button"
            data-testid="agent-toggle-profile-btn"
            onClick={() => {
              setProfileDraft(profile);
              setShowProfileEditor((v) => !v);
            }}
            className="px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold text-slate-200 bg-white/5 hover:bg-white/10 border border-white/10 inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <SlidersHorizontal className="w-4 h-4 text-sky-400" />
            <span>{showProfileEditor ? "Ocultar perfis" : `Perfis (${brandPresets.length})`}</span>
          </button>

          <button
            type="button"
            data-testid="agent-export-brief-btn"
            onClick={handleExportBrief}
            className="px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold text-slate-200 bg-white/5 hover:bg-white/10 border border-white/10 inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Download className="w-4 h-4 text-sky-400" />
            <span>Baixar Plano .md</span>
          </button>

          {isAdmin && (
            <button
              type="button"
              data-testid="agent-admin-skills-btn"
              onClick={onOpenSkillInstaller}
              className="px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold text-amber-200 bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/35 inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <FolderUp className="w-4 h-4 text-amber-300" />
              <span>{activeSkill ? `Skills Admin: ${activeSkill.name}` : "Skills (.zip) · Admin"}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onGoToStudio}
            className="px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-sky-400 hover:bg-sky-300 text-slate-950 inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <span>Abrir no Estúdio</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Collapsible Multi-Brand Profile Bar */}
      {showProfileEditor && (
        <form
          onSubmit={handleSaveProfile}
          data-testid="agent-inline-profile-form"
          className="bg-[#131926] border border-white/10 rounded-xl p-5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-white">Perfis de marca e clientes</h2>
              <p className="text-xs text-slate-400">
                Salve perfis separados para seu canal ou clientes da agência — o Agente CorteVibe aplica tom e CTA automaticamente.
              </p>
            </div>
            {profileSaved && (
              <span className="text-xs font-semibold text-emerald-400">Perfil salvo</span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 pb-3 border-b border-white/10">
            {brandPresets.map((preset) => {
              const selected = preset.id === activeBrandId;
              return (
                <div
                  key={preset.id}
                  className={`inline-flex items-center rounded-lg border text-xs font-semibold ${
                    selected
                      ? "bg-sky-400/15 border-sky-400/50 text-sky-200"
                      : "bg-[#0B0F17] border-white/10 text-slate-300"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleSelectBrandPreset(preset.id)}
                    className="px-3 py-1.5"
                  >
                    {preset.name}
                  </button>
                  {brandPresets.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleDeleteBrandPreset(preset.id)}
                      aria-label={`Remover perfil ${preset.name}`}
                      className="pr-2 text-slate-400 hover:text-rose-300"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
            <div className="flex items-center gap-1.5 ml-auto">
              <input
                type="text"
                value={newBrandName}
                onChange={(e) => setNewBrandName(e.target.value)}
                placeholder="Novo cliente / canal..."
                className="bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-2.5 py-1.5 text-xs text-white placeholder:text-slate-500 w-44"
              />
              <button
                type="button"
                data-testid="agent-add-brand-btn"
                onClick={handleAddBrandPreset}
                disabled={!newBrandName.trim()}
                className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white inline-flex items-center gap-1 disabled:opacity-40"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Criar</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="space-y-1">
              <label htmlFor="agent-niche" className="text-xs text-slate-300 font-medium">
                Nicho
              </label>
              <input
                id="agent-niche"
                type="text"
                value={profileDraft.niche}
                onChange={(e) => setProfileDraft((p) => ({ ...p, niche: e.target.value }))}
                placeholder="Ex.: Clínica estética, finanças..."
                className="w-full bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-3 py-2 text-sm text-white placeholder:text-slate-500"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="agent-audience" className="text-xs text-slate-300 font-medium">
                Público-alvo
              </label>
              <input
                id="agent-audience"
                type="text"
                value={profileDraft.audience}
                onChange={(e) => setProfileDraft((p) => ({ ...p, audience: e.target.value }))}
                placeholder="Ex.: Empreendedores locais"
                className="w-full bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-3 py-2 text-sm text-white placeholder:text-slate-500"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="agent-tone" className="text-xs text-slate-300 font-medium">
                Tom de voz
              </label>
              <input
                id="agent-tone"
                type="text"
                value={profileDraft.tone}
                onChange={(e) => setProfileDraft((p) => ({ ...p, tone: e.target.value }))}
                placeholder="Ex.: Direto e acolhedor"
                className="w-full bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-3 py-2 text-sm text-white placeholder:text-slate-500"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="agent-cta" className="text-xs text-slate-300 font-medium">
                Chamada final (CTA)
              </label>
              <input
                id="agent-cta"
                type="text"
                value={profileDraft.cta}
                onChange={(e) => setProfileDraft((p) => ({ ...p, cta: e.target.value }))}
                placeholder="Ex.: Comente QUERO no vídeo"
                className="w-full bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-3 py-2 text-sm text-white placeholder:text-slate-500"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 font-semibold text-xs sm:text-sm"
            >
              Salvar perfil do canal
            </button>
          </div>
        </form>
      )}

      {/* 7-Format Production Mode Switcher */}
      <section aria-label="Formato de produção do Agente CorteVibe" className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-300">
            Modo de produção ativo:{" "}
            <strong className="text-white">
              {selectedFormat.label} ({selectedFormat.aspectRatio})
            </strong>
          </span>
          <span className="text-xs text-slate-400">{selectedFormat.tagline}</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {CORTEVIBE_FORMAT_MODES.map((fmt) => {
            const active = fmt.id === selectedFormatId;
            return (
              <button
                key={fmt.id}
                type="button"
                data-testid={`agent-format-${fmt.id}`}
                onClick={() => setSelectedFormatId(fmt.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  active
                    ? "bg-sky-400 text-slate-950 border-sky-400"
                    : "bg-[#131926] text-slate-300 border-white/10 hover:border-white/25 hover:text-white"
                }`}
              >
                {fmt.label}{" "}
                <span className={active ? "text-slate-900/75" : "text-slate-500"}>
                  {fmt.aspectRatio}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 5-Step Guided Production Strip */}
      <section aria-label="Fluxo guiado do Agente CorteVibe" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {GUIDED_PIPELINE_STEPS.map((step) => {
          const action = QUICK_ACTIONS_CATALOG.find((a) => a.id === step.actionId);
          if (!action) return null;
          const isBusy = activeActionId === action.id;
          return (
            <button
              key={step.step}
              type="button"
              data-testid={`agent-step-${step.step}`}
              disabled={isRunning}
              onClick={() => handleActionClick(action)}
              className="text-left p-4 rounded-xl bg-[#131926] hover:bg-[#192133] border border-white/10 hover:border-sky-400/50 transition-colors flex flex-col justify-between gap-2 disabled:opacity-50"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono tabular-nums text-xs font-bold text-sky-400">
                  Etapa {step.step}
                </span>
                {isBusy ? (
                  <Loader2 className="w-4 h-4 animate-spin text-sky-400" />
                ) : action.mode === "instant-local" ? (
                  <Zap className="w-4 h-4 text-amber-400" />
                ) : (
                  <Sparkles className="w-4 h-4 text-sky-400" />
                )}
              </div>
              <div>
                <p className="text-sm font-bold text-white">{step.title}</p>
                <p className="text-xs text-slate-400 mt-0.5">{step.subtitle}</p>
              </div>
            </button>
          );
        })}
      </section>

      {/* Main Agent Command Bar */}
      <form
        onSubmit={handleCommandSubmit}
        className="bg-[#131926] border border-white/10 rounded-xl p-4 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="agent-command-input"
            className="text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5"
          >
            <Bot className="w-4 h-4 text-sky-400" />
            <span>Peça qualquer direção ao Agente Editor CorteVibe</span>
          </label>
          {!isPaidPlan(userPlan) && (
            <button
              type="button"
              onClick={onOpenPlans}
              className="text-xs font-semibold text-amber-300 hover:text-amber-200 transition-colors"
            >
              Incluído nos Planos Pro e Agência →
            </button>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            id="agent-command-input"
            data-testid="agent-command-input"
            type="text"
            value={commandInput}
            onChange={(e) => setCommandInput(e.target.value)}
            placeholder="Ex.: Crie 3 ganchos e um roteiro de 40s para vender minha consultoria de finanças..."
            className="flex-1 bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-4 py-3 text-sm text-white placeholder:text-slate-500"
          />
          <button
            type="submit"
            data-testid="agent-command-submit"
            disabled={isRunning || !commandInput.trim()}
            className="px-5 py-3 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 font-semibold text-sm transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 disabled:opacity-50"
          >
            {isRunning ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            <span>{isRunning ? "Gerando..." : "Executar comando"}</span>
          </button>
        </div>
      </form>

      {/* Admin-Only Uploaded .zip / Folder Skill Preview + 1-Click Permanent Incorporation into CorteVibe */}
      {isAdmin && activeSkill && activeSkill.promptButtons.length > 0 && (
        <section
          data-testid="agent-uploaded-skill-section"
          aria-label="Botões carregados do seu pacote .zip"
          className="bg-amber-400/10 border border-amber-400/35 rounded-xl p-5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1 min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-amber-200 font-semibold">
                <span>Pacote carregado no preview: {activeSkill.name}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {activeSkill.promptButtons.length} botão(ões) prontos
                </span>
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">
                Estes botões já funcionam no seu navegador. Clique ao lado para incorporá-los
                permanentemente no CorteVibe para todos os clientes e dispositivos.
              </p>
            </div>

            <button
              type="button"
              data-testid="agent-publish-skill-buttons-btn"
              disabled={isPublishingSkill}
              onClick={() => void handlePublishActiveSkill()}
              className="w-full sm:w-auto justify-center px-4 py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-xs sm:text-sm inline-flex items-center gap-2 sm:whitespace-nowrap shrink-0 disabled:opacity-60"
            >
              {isPublishingSkill ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <CloudUpload className="w-4 h-4" />
              )}
              <span>
                {isPublishingSkill
                  ? "Incorporando..."
                  : isSignedIn
                  ? "Incorporar permanentemente no CorteVibe"
                  : "Entrar como admin e incorporar no CorteVibe"}
              </span>
            </button>
          </div>

          <div
            data-testid="agent-uploaded-skill-buttons-grid"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
          >
            {activeSkill.promptButtons.map((btn) => {
              const isBusy = activeActionId === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  disabled={isRunning}
                  onClick={() =>
                    void executeAgentAiCommand({
                      id: btn.id,
                      title: btn.title,
                      goal: btn.promptText,
                    })
                  }
                  className="text-left p-3.5 rounded-xl bg-[#0B0F17]/80 hover:bg-[#0B0F17] border border-amber-400/25 hover:border-amber-300/60 transition-colors flex flex-col justify-between gap-2 disabled:opacity-50"
                >
                  <div className="space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-bold text-white leading-snug">{btn.title}</span>
                      {isBusy ? (
                        <Loader2 className="w-4 h-4 animate-spin text-amber-300 shrink-0 mt-0.5" />
                      ) : (
                        <Play className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" />
                      )}
                    </div>
                    <p className="text-xs text-slate-300 line-clamp-2">{btn.promptText}</p>
                  </div>
                  <span className="text-[11px] text-amber-200/80 truncate">
                    Origem: {btn.sourceFile}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {publishNotice && (
        <div
          role="status"
          data-testid="agent-publish-success"
          className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-400/35 text-sm text-emerald-100 flex items-center gap-2.5"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{publishNotice}</span>
        </div>
      )}

      {publishError && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-rose-500/15 border border-rose-400/35 text-sm text-rose-100"
        >
          {publishError}
        </div>
      )}

      {/* Instant Feedback / Audit Report / Error */}
      {errorMsg && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-rose-500/15 border border-rose-400/35 text-sm text-rose-100"
        >
          {errorMsg}
        </div>
      )}

      {instantFeedback && (
        <div
          role="status"
          data-testid="agent-instant-feedback"
          className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-sm text-emerald-100 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{instantFeedback}</span>
          </div>
          <button
            type="button"
            onClick={onGoToStudio}
            className="px-3 py-1.5 rounded-lg bg-emerald-400 text-slate-950 text-xs font-semibold whitespace-nowrap shrink-0"
          >
            Ver no Estúdio
          </button>
        </div>
      )}

      {auditReport && (
        <section
          data-testid="agent-audit-panel"
          className="bg-[#131926] border border-white/10 rounded-xl p-5 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-white">
              Revisão técnica do projeto ({project.videoTitle})
            </h2>
            <span className="text-xs text-slate-400 font-mono tabular-nums">
              {auditReport.okCount} aprovado(s) · {auditReport.warningCount} ajuste(s) ·{" "}
              {auditReport.checkedAt}
            </span>
          </div>

          <div className="divide-y divide-white/10">
            {auditReport.items.map((item) => (
              <div
                key={item.id}
                className="py-3 flex flex-wrap items-center justify-between gap-3"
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
                    onClick={() => runInstantAction(item.fixActionId!)}
                    className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-sky-400 hover:bg-sky-300 text-slate-950 whitespace-nowrap shrink-0"
                  >
                    Corrigir agora
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Active AI Result Workspace */}
      {activeResultEntry && (
        <section
          data-testid="agent-ai-result"
          className="bg-[#131926] border border-sky-400/35 rounded-xl p-5 space-y-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-3">
            <div>
              <p className="text-xs text-sky-300 font-medium">
                Entrega do Agente · {activeResultEntry.createdAt}
              </p>
              <h2 className="text-lg font-bold text-white mt-0.5">
                {activeResultEntry.result.title}
              </h2>
              <p className="text-sm text-slate-300 mt-1 leading-relaxed">
                {activeResultEntry.result.summary}
              </p>
            </div>

            {history.length > 1 && (
              <div className="flex items-center gap-1.5 flex-wrap">
                {history.slice(0, 4).map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedHistoryId(item.id)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium ${
                      item.id === activeResultEntry.id
                        ? "bg-sky-400 text-slate-950 font-semibold"
                        : "bg-white/5 text-slate-300 hover:text-white"
                    }`}
                  >
                    #{history.length - idx} {item.createdAt}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Hooks */}
          {activeResultEntry.result.hooks && activeResultEntry.result.hooks.length > 0 && (
            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold text-slate-400">
                Opções de gancho (aplique em 1 clique)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {activeResultEntry.result.hooks.map((hook, idx) => (
                  <div
                    key={idx}
                    className="bg-[#0B0F17] border border-white/10 rounded-xl p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <p className="text-xs font-semibold text-sky-300">
                        {idx + 1}. {hook.angle}
                      </p>
                      <p className="text-sm font-bold text-white">{hook.topText}</p>
                      <p className="text-xs font-medium text-amber-200">{hook.bottomText}</p>
                      <p className="text-xs text-slate-300 pt-1">Fala: “{hook.openingLine}”</p>
                      <p className="text-[11px] text-slate-400">{hook.reason}</p>
                    </div>
                    <div className="flex items-center gap-2 pt-2 border-t border-white/10">
                      <button
                        type="button"
                        onClick={() => {
                          onApplyHookToStudio(hook);
                          setInstantFeedback(`Gancho "${hook.topText}" aplicado na abertura do Estúdio.`);
                        }}
                        className="flex-1 py-1.5 px-2.5 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 text-xs font-semibold"
                      >
                        Aplicar no vídeo
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onApplyHookToCard(hook);
                          setInstantFeedback("Gancho aplicado no Card Social.");
                        }}
                        className="py-1.5 px-2.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 text-xs font-semibold"
                      >
                        No Card
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Script */}
          {activeResultEntry.result.scriptText &&
            activeResultEntry.result.scriptText.trim().length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold text-slate-400">
                    Roteiro pronto para gravar
                  </h3>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        void copyText("agent-script", activeResultEntry.result.scriptText!)
                      }
                      className="px-2.5 py-1 rounded-md text-xs bg-white/5 hover:bg-white/10 text-slate-200 inline-flex items-center gap-1"
                    >
                      {copiedKey === "agent-script" ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedKey === "agent-script" ? "Copiado" : "Copiar"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onApplyScriptToStudio(activeResultEntry.result.scriptText!);
                        setInstantFeedback("Roteiro enviado para o Estúdio.");
                      }}
                      className="px-3 py-1 rounded-md text-xs font-semibold bg-sky-400 hover:bg-sky-300 text-slate-950"
                    >
                      Enviar para o Estúdio
                    </button>
                  </div>
                </div>
                <p className="p-3.5 rounded-xl bg-[#0B0F17] border border-white/10 text-sm text-slate-100 whitespace-pre-line leading-relaxed">
                  {activeResultEntry.result.scriptText}
                </p>
              </div>
            )}

          {/* Post Caption */}
          {activeResultEntry.result.postCaption &&
            activeResultEntry.result.postCaption.trim().length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold text-slate-400">Legenda do post</h3>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        void copyText("agent-caption", activeResultEntry.result.postCaption!)
                      }
                      className="px-2.5 py-1 rounded-md text-xs bg-white/5 hover:bg-white/10 text-slate-200 inline-flex items-center gap-1"
                    >
                      {copiedKey === "agent-caption" ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>{copiedKey === "agent-caption" ? "Copiado" : "Copiar"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onApplyPostCaptionToCard(activeResultEntry.result.postCaption!);
                        setInstantFeedback("Legenda do post enviada para o Card Social.");
                      }}
                      className="px-3 py-1 rounded-md text-xs font-semibold bg-amber-400 hover:bg-amber-300 text-slate-950"
                    >
                      Usar no Card Social
                    </button>
                  </div>
                </div>
                <p className="p-3.5 rounded-xl bg-[#0B0F17] border border-white/10 text-sm text-slate-200 whitespace-pre-line">
                  {activeResultEntry.result.postCaption}
                </p>
              </div>
            )}

          {/* Highlights */}
          {activeResultEntry.result.highlightsToApply &&
            activeResultEntry.result.highlightsToApply.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold text-slate-400">
                    Frases de impacto ({activeResultEntry.result.highlightsToApply.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      onApplyHighlightsToStudio(activeResultEntry.result.highlightsToApply!);
                      setInstantFeedback("Frases aplicadas nas legendas do Estúdio.");
                    }}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-sky-400 hover:bg-sky-300 text-slate-950"
                  >
                    Aplicar legendas no Estúdio
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {activeResultEntry.result.highlightsToApply.map((h, i) => (
                    <div
                      key={i}
                      className="p-2.5 rounded-lg bg-[#0B0F17] border border-white/10 text-xs flex items-baseline justify-between gap-2"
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
          {activeResultEntry.result.scenePlan &&
            activeResultEntry.result.scenePlan.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-xs font-semibold text-slate-400">
                  Plano visual cena a cena ({activeResultEntry.result.scenePlan.length} cenas)
                </h3>
                <div className="overflow-x-auto border border-white/10 rounded-xl bg-[#0B0F17]">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-white/10 text-slate-400">
                      <tr>
                        <th className="py-2.5 px-3 font-semibold">Tempo</th>
                        <th className="py-2.5 px-3 font-semibold">Fala</th>
                        <th className="py-2.5 px-3 font-semibold">Ação visual</th>
                        <th className="py-2.5 px-3 font-semibold">Plano / Câmera</th>
                        <th className="py-2.5 px-3 font-semibold">B-Roll</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10 text-slate-200">
                      {activeResultEntry.result.scenePlan.map((s, idx) => (
                        <tr key={idx}>
                          <td className="py-2.5 px-3 font-mono tabular-nums text-sky-300 whitespace-nowrap">
                            {s.timeRange}
                          </td>
                          <td className="py-2.5 px-3">{s.line}</td>
                          <td className="py-2.5 px-3">{s.visualAction}</td>
                          <td className="py-2.5 px-3 text-slate-300">
                            {s.shotType} · {s.camera}
                          </td>
                          <td className="py-2.5 px-3 text-amber-200">{s.brollIdea}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
        </section>
      )}

      {/* Full Native 1-Click Action Library */}
      <section aria-label="Biblioteca de botões do Agente CorteVibe" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {AGENT_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  categoryFilter === cat.id
                    ? "bg-white text-slate-950"
                    : "bg-[#131926] text-slate-300 hover:text-white"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-400 tabular-nums">
              {visiblePublishedButtons.length + visibleActions.length} botões prontos integrados ao CorteVibe
            </span>
            {isAdmin && (
              <button
                type="button"
                data-testid="agent-new-official-btn"
                onClick={() => setShowNewOfficialForm((v) => !v)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-sky-400/15 hover:bg-sky-400/25 border border-sky-400/40 text-sky-200 inline-flex items-center gap-1 whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{showNewOfficialForm ? "Cancelar" : "Novo botão oficial"}</span>
              </button>
            )}
          </div>
        </div>

        {isAdmin && showNewOfficialForm && (
          <form
            onSubmit={(e) => void handleCreateOfficialButtonSubmit(e)}
            data-testid="agent-new-official-form"
            className="bg-[#131926] border border-sky-400/35 rounded-xl p-4 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-white">
                Criar botão oficial permanente no CorteVibe
              </h3>
              <span className="text-xs text-slate-400">Visível para todos os clientes</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2 space-y-1">
                <label htmlFor="official-btn-title" className="text-xs text-slate-300 font-medium">
                  Nome do botão
                </label>
                <input
                  id="official-btn-title"
                  type="text"
                  required
                  value={newBtnTitle}
                  onChange={(e) => setNewBtnTitle(e.target.value)}
                  placeholder="Ex.: Roteiro de oferta direta 30s"
                  className="w-full bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-3 py-2 text-sm text-white placeholder:text-slate-500"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="official-btn-cat" className="text-xs text-slate-300 font-medium">
                  Categoria
                </label>
                <select
                  id="official-btn-cat"
                  value={newBtnCategory}
                  onChange={(e) => setNewBtnCategory(e.target.value as PublishedButtonCategory)}
                  className="w-full bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-3 py-2 text-sm text-white"
                >
                  <option value="ganchos">Ganchos</option>
                  <option value="montagem">Montagem</option>
                  <option value="legendas">Legendas</option>
                  <option value="roteiro">Roteiro e Copy</option>
                  <option value="motion">Cenas e B-Roll</option>
                  <option value="revisao">Revisão</option>
                </select>
              </div>
            </div>
            <div className="space-y-1">
              <label htmlFor="official-btn-prompt" className="text-xs text-slate-300 font-medium">
                Instrução / Prompt que o botão executa
              </label>
              <textarea
                id="official-btn-prompt"
                required
                rows={3}
                value={newBtnPrompt}
                onChange={(e) => setNewBtnPrompt(e.target.value)}
                placeholder="Descreva exatamente o que o Agente CorteVibe deve gerar quando o cliente clicar neste botão..."
                className="w-full bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-3 py-2 text-sm text-white placeholder:text-slate-500"
              />
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isCreatingOfficialBtn || !newBtnTitle.trim() || newBtnPrompt.trim().length < 10}
                className="px-4 py-2 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 font-semibold text-xs sm:text-sm disabled:opacity-50"
              >
                {isCreatingOfficialBtn ? "Salvando..." : "Salvar botão no CorteVibe"}
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {visiblePublishedButtons.map((btn) => {
            const isBusy = activeActionId === btn.id;
            const isDeleting = deletingOfficialId === btn.id;
            return (
              <div
                key={btn.id}
                data-testid={`agent-published-btn-${btn.id}`}
                className="rounded-xl bg-[#131926] hover:bg-[#192235] border border-sky-400/35 hover:border-sky-400/65 transition-colors flex flex-col justify-between"
              >
                <button
                  type="button"
                  disabled={isRunning || isDeleting}
                  onClick={() =>
                    void executeAgentAiCommand({
                      id: btn.id,
                      title: btn.title,
                      goal: btn.promptText,
                    })
                  }
                  className="text-left p-4 flex-1 flex flex-col justify-between gap-2 disabled:opacity-50"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-bold text-white leading-snug">{btn.title}</span>
                      {isBusy ? (
                        <Loader2 className="w-4 h-4 animate-spin text-sky-400 shrink-0 mt-0.5" />
                      ) : (
                        <Sparkles className="w-4 h-4 text-sky-300 shrink-0 mt-0.5" />
                      )}
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">
                      {btn.promptText}
                    </p>
                  </div>
                </button>

                <div className="px-4 py-2.5 border-t border-white/10 flex items-center justify-between gap-2 text-[11px] text-slate-400">
                  <span className="truncate text-sky-300 font-medium">
                    Oficial CorteVibe · {btn.sourcePack}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    {isAdmin && (
                      <button
                        type="button"
                        disabled={isDeleting}
                        aria-label={`Remover botão oficial ${btn.title}`}
                        onClick={() => void handleDeleteOfficial(btn.id, btn.title)}
                        className="p-1 rounded text-slate-400 hover:text-rose-300 hover:bg-rose-500/15 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={isRunning}
                      onClick={() =>
                        void executeAgentAiCommand({
                          id: btn.id,
                          title: btn.title,
                          goal: btn.promptText,
                        })
                      }
                      className="text-sky-300 font-semibold hover:text-sky-200"
                    >
                      Usar agora
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          {visibleActions.map((action) => {
            const isInstant = action.mode === "instant-local";
            const isBusy = activeActionId === action.id;
            return (
              <button
                key={action.id}
                type="button"
                disabled={isRunning}
                onClick={() => handleActionClick(action)}
                className="text-left p-4 rounded-xl bg-[#131926] hover:bg-[#192235] border border-white/10 hover:border-sky-400/45 transition-colors flex flex-col justify-between gap-3 disabled:opacity-50"
              >
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-sm font-bold text-white leading-snug">
                      {action.title}
                    </span>
                    {isBusy ? (
                      <Loader2 className="w-4 h-4 animate-spin text-sky-400 shrink-0 mt-0.5" />
                    ) : isInstant ? (
                      <Zap className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    ) : (
                      <Sparkles className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                    )}
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{action.description}</p>
                </div>

                <div className="pt-2.5 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400">
                  <span>{isInstant ? "Execução instantânea" : "Agente CorteVibe IA"}</span>
                  <span className="text-sky-300 font-semibold">Usar agora</span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
