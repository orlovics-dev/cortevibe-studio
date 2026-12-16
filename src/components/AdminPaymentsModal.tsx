import { useEffect, useState } from "react";
import {
  Archive,
  Check,
  CheckCircle2,
  CloudUpload,
  CreditCard,
  Download,
  FileText,
  FolderUp,
  Globe,
  Loader2,
  Plus,
  RefreshCw,
  Save,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Trash2,
  Upload,
  Users,
  X,
  XCircle,
} from "lucide-react";
import { useAuthBilling } from "../context/AuthBillingContext";
import {
  formatBrl,
  getPlanDisplayLabel,
  type BillingConfig,
  type BillingCycle,
  type PaymentRequestDoc,
  type UserAccountDoc,
} from "../lib/billingEngine";
import {
  approvePaymentRequestAndUpgrade,
  listAllPaymentRequestsAdmin,
  listAllUsersAdmin,
  rejectPaymentRequestAdmin,
  updateUserPlanAdmin,
} from "../lib/billingService";
import type { InstalledSkillPackage } from "../lib/quickActionsEngine";
import {
  loadSkillFromDataTransfer,
  loadSkillFromFileList,
  loadSkillFromZipFile,
} from "../lib/skillArchiveLoader";
import type {
  PublishedButtonCategory,
  PublishedCorteVibeButton,
} from "../lib/publishedButtonsHelpers";
import type { UserPlan } from "../lib/types";
import { auth } from "../lib/firebase";

export type AdminPanelTab = "config" | "requests" | "users" | "skills" | "publish";

interface AdminPaymentsModalProps {
  open: boolean;
  initialTab?: AdminPanelTab;
  skills: InstalledSkillPackage[];
  publishedButtons: PublishedCorteVibeButton[];
  onClose: () => void;
  onInstallSkill: (skill: InstalledSkillPackage) => void;
  onToggleSkillActive: (skillId: string) => void;
  onDeleteSkill: (skillId: string) => void;
  onPublishSkillButtons: (skill: InstalledSkillPackage) => Promise<{ publishedCount: number }>;
  onCreatePublishedButton: (input: {
    title: string;
    category: PublishedButtonCategory;
    promptText: string;
  }) => Promise<PublishedCorteVibeButton>;
  onDeletePublishedButton: (buttonId: string) => Promise<void>;
}

export function AdminPaymentsModal({
  open,
  initialTab = "config",
  skills,
  publishedButtons,
  onClose,
  onInstallSkill,
  onToggleSkillActive,
  onDeleteSkill,
  onPublishSkillButtons,
  onCreatePublishedButton,
  onDeletePublishedButton,
}: AdminPaymentsModalProps) {
  const { isAdmin, billingConfig, saveBillingConfig } = useAuthBilling();
  const [activeTab, setActiveTab] = useState<AdminPanelTab>(initialTab);
  const [draft, setDraft] = useState<BillingConfig>(billingConfig);
  const [isSaving, setIsSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Admin-only Skills & Official Buttons state
  const [isImportingSkill, setIsImportingSkill] = useState(false);
  const [isDragOverSkill, setIsDragOverSkill] = useState(false);
  const [lastImportedSkill, setLastImportedSkill] = useState<InstalledSkillPackage | null>(null);
  const [publishingSkillId, setPublishingSkillId] = useState<string | null>(null);
  const [newBtnTitle, setNewBtnTitle] = useState("");
  const [newBtnCategory, setNewBtnCategory] = useState<PublishedButtonCategory>("ganchos");
  const [newBtnPrompt, setNewBtnPrompt] = useState("");
  const [isCreatingBtn, setIsCreatingBtn] = useState(false);
  const [deletingBtnId, setDeletingBtnId] = useState<string | null>(null);
  const [isDownloadingProjectZip, setIsDownloadingProjectZip] = useState(false);

  const [requests, setRequests] = useState<PaymentRequestDoc[]>([]);
  const [users, setUsers] = useState<UserAccountDoc[]>([]);
  const [loadingLists, setLoadingLists] = useState(false);
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);

  useEffect(() => {
    setDraft(billingConfig);
  }, [billingConfig, open]);

  useEffect(() => {
    if (open) {
      setActiveTab(initialTab);
    }
  }, [open, initialTab]);

  const loadAdminLists = async () => {
    if (!isAdmin) return;
    setLoadingLists(true);
    try {
      const [reqs, allUsers] = await Promise.all([
        listAllPaymentRequestsAdmin(),
        listAllUsersAdmin(),
      ]);
      setRequests(reqs);
      setUsers(allUsers);
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : "Erro ao carregar pedidos e clientes."
      );
    } finally {
      setLoadingLists(false);
    }
  };

  useEffect(() => {
    if (open && isAdmin && (activeTab === "requests" || activeTab === "users")) {
      void loadAdminLists();
    }
  }, [open, isAdmin, activeTab]);

  if (!open || !isAdmin) return null;

  const pendingCount = requests.filter((r) => r.status === "pending").length;

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveError(null);
    setSaveFeedback(null);
    setIsSaving(true);
    try {
      await saveBillingConfig(draft);
      setSaveFeedback(
        "Configurações de preços, Pix e links de pagamento salvas na nuvem para todos os clientes!"
      );
      window.setTimeout(() => setSaveFeedback(null), 4000);
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : "Não foi possível salvar as configurações."
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleApproveRequest = async (req: PaymentRequestDoc) => {
    setActionBusyId(req.id);
    setSaveError(null);
    try {
      await approvePaymentRequestAndUpgrade(req);
      setRequests((prev) =>
        prev.map((item) =>
          item.id === req.id ? { ...item, status: "approved", adminNote: "Aprovado" } : item
        )
      );
      setUsers((prev) =>
        prev.map((u) =>
          u.uid === req.userId
            ? { ...u, plan: req.requestedPlan, planStatus: "active", billingCycle: req.billingCycle }
            : u
        )
      );
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Erro ao aprovar pagamento.");
    } finally {
      setActionBusyId(null);
    }
  };

  const handleRejectRequest = async (req: PaymentRequestDoc) => {
    setActionBusyId(req.id);
    setSaveError(null);
    try {
      await rejectPaymentRequestAdmin(req.id);
      setRequests((prev) =>
        prev.map((item) =>
          item.id === req.id ? { ...item, status: "rejected" } : item
        )
      );
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Erro ao recusar solicitação.");
    } finally {
      setActionBusyId(null);
    }
  };

  const handleChangeUserPlan = async (
    targetUser: UserAccountDoc,
    nextPlan: UserPlan,
    nextCycle: BillingCycle
  ) => {
    setActionBusyId(targetUser.uid);
    setSaveError(null);
    try {
      await updateUserPlanAdmin(targetUser.uid, nextPlan, nextCycle);
      setUsers((prev) =>
        prev.map((u) =>
          u.uid === targetUser.uid
            ? {
                ...u,
                plan: nextPlan,
                planStatus: "active",
                billingCycle: nextPlan === "free" ? "none" : nextCycle,
              }
            : u
        )
      );
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Erro ao atualizar plano do cliente.");
    } finally {
      setActionBusyId(null);
    }
  };

  const handleAdminZipUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setIsImportingSkill(true);
    setSaveError(null);
    setSaveFeedback(null);
    try {
      const result = await loadSkillFromZipFile(file);
      onInstallSkill(result.skill);
      setLastImportedSkill(result.skill);
      setSaveFeedback(
        `Pacote "${result.skill.name}" carregado! ${result.importedCount} doc(s) e ${result.skill.promptButtons.length} botão(ões) prontos para incorporar no CorteVibe.`
      );
    } catch (err: unknown) {
      setSaveError(
        err instanceof Error ? err.message : "Não foi possível abrir o arquivo .zip."
      );
    } finally {
      setIsImportingSkill(false);
    }
  };

  const handleAdminFolderUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    e.target.value = "";
    if (files.length === 0) return;
    setIsImportingSkill(true);
    setSaveError(null);
    setSaveFeedback(null);
    try {
      const result = await loadSkillFromFileList(files, "folder");
      onInstallSkill(result.skill);
      setLastImportedSkill(result.skill);
      setSaveFeedback(
        `Pasta "${result.skill.name}" carregada com ${result.skill.promptButtons.length} botão(ões) prontos para incorporar.`
      );
    } catch (err: unknown) {
      setSaveError(
        err instanceof Error ? err.message : "Não foi possível importar esta pasta."
      );
    } finally {
      setIsImportingSkill(false);
    }
  };

  const handleAdminLooseFilesUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    e.target.value = "";
    if (files.length === 0) return;
    setIsImportingSkill(true);
    setSaveError(null);
    setSaveFeedback(null);
    try {
      const result = await loadSkillFromFileList(files, "files");
      onInstallSkill(result.skill);
      setLastImportedSkill(result.skill);
      setSaveFeedback(
        `Arquivos de "${result.skill.name}" lidos com ${result.skill.promptButtons.length} botão(ões) prontos para incorporar.`
      );
    } catch (err: unknown) {
      setSaveError(
        err instanceof Error ? err.message : "Não foi possível ler os arquivos selecionados."
      );
    } finally {
      setIsImportingSkill(false);
    }
  };

  const handleAdminSkillDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOverSkill(false);
    setIsImportingSkill(true);
    setSaveError(null);
    setSaveFeedback(null);
    try {
      const result = await loadSkillFromDataTransfer(e.dataTransfer);
      onInstallSkill(result.skill);
      setLastImportedSkill(result.skill);
      setSaveFeedback(
        `Pacote "${result.skill.name}" carregado com ${result.skill.promptButtons.length} botão(ões) prontos para incorporar.`
      );
    } catch (err: unknown) {
      setSaveError(
        err instanceof Error ? err.message : "Não foi possível ler o arquivo ou pasta arrastado."
      );
    } finally {
      setIsImportingSkill(false);
    }
  };

  const handlePublishSkillGlobal = async (skill: InstalledSkillPackage) => {
    setSaveError(null);
    setSaveFeedback(null);
    setPublishingSkillId(skill.id);
    try {
      const res = await onPublishSkillButtons(skill);
      setSaveFeedback(
        `${res.publishedCount} botão(ões) de "${skill.name}" incorporado(s) permanentemente no CorteVibe para todos os clientes!`
      );
    } catch (err: unknown) {
      setSaveError(
        err instanceof Error ? err.message : "Não foi possível incorporar os botões agora."
      );
    } finally {
      setPublishingSkillId(null);
    }
  };

  const handleCreateOfficialBtn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBtnTitle.trim() || newBtnPrompt.trim().length < 10) return;
    setSaveError(null);
    setSaveFeedback(null);
    setIsCreatingBtn(true);
    try {
      const created = await onCreatePublishedButton({
        title: newBtnTitle.trim(),
        category: newBtnCategory,
        promptText: newBtnPrompt.trim(),
      });
      setNewBtnTitle("");
      setNewBtnPrompt("");
      setSaveFeedback(`Botão oficial "${created.title}" publicado para todos os clientes.`);
    } catch (err: unknown) {
      setSaveError(err instanceof Error ? err.message : "Não foi possível criar o botão oficial.");
    } finally {
      setIsCreatingBtn(false);
    }
  };

  const handleDeleteOfficialBtn = async (buttonId: string, title: string) => {
    setSaveError(null);
    setDeletingBtnId(buttonId);
    try {
      await onDeletePublishedButton(buttonId);
      setSaveFeedback(`Botão oficial "${title}" removido do CorteVibe.`);
    } catch (err: unknown) {
      setSaveError(err instanceof Error ? err.message : "Não foi possível remover o botão.");
    } finally {
      setDeletingBtnId(null);
    }
  };

  const handleDownloadProjectZip = async () => {
    if (!isAdmin) return;
    setSaveError(null);
    setSaveFeedback(null);
    setIsDownloadingProjectZip(true);
    try {
      const currentUser = auth.currentUser;
      if (!currentUser) {
        throw new Error("Entre novamente com sua conta administradora para baixar o projeto.");
      }
      const idToken = await currentUser.getIdToken();
      const response = await fetch("/api/admin/export-project-zip", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${idToken}`,
        },
      });
      if (!response.ok) {
        let message = "Não foi possível baixar o pacote .zip do projeto.";
        try {
          const errBody = (await response.json()) as { error?: string };
          if (errBody?.error) message = errBody.error;
        } catch {
          // keep default message
        }
        throw new Error(message);
      }
      const blob = await response.blob();
      const downloadUrl = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = downloadUrl;
      anchor.download = "cortevibe-studio-github-render.zip";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(downloadUrl), 4000);
      setSaveFeedback(
        "Download iniciado! Extraia o arquivo cortevibe-studio-github-render.zip e suba os arquivos (com render.yaml e package.json na raiz) no seu GitHub."
      );
    } catch (err: unknown) {
      setSaveError(
        err instanceof Error ? err.message : "Não foi possível baixar o pacote .zip do projeto."
      );
    } finally {
      setIsDownloadingProjectZip(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Painel Administrativo do CorteVibe"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 overflow-y-auto"
    >
      <div className="w-full max-w-4xl bg-[#111622] border border-white/15 rounded-2xl p-5 sm:p-7 shadow-2xl my-auto max-h-[92vh] overflow-y-auto space-y-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/10">
          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Painel do Administrador · Controle Exclusivo CorteVibe</span>
            </p>
            <h2 className="mt-1 text-xl sm:text-2xl font-bold text-white">
              Pagamentos, Clientes, Skills (.zip) e Publicação
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar painel administrativo"
            className="h-9 w-9 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 flex items-center justify-center shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: "config", label: "Preços & Links", icon: CreditCard },
              {
                id: "requests",
                label: pendingCount > 0 ? `Pedidos (${pendingCount})` : "Pedidos de Pagamento",
                icon: CheckCircle2,
              },
              { id: "users", label: "Clientes & Planos", icon: Users },
              {
                id: "skills",
                label:
                  publishedButtons.length > 0
                    ? `Skills & Botões (${publishedButtons.length})`
                    : "Skills & Botões (.zip)",
                icon: FolderUp,
              },
              { id: "publish", label: "Publicação Web & Android", icon: Smartphone },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                data-testid={`admin-tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  active
                    ? "bg-sky-400 text-slate-950"
                    : "bg-[#182032] text-slate-300 hover:text-white border border-white/10"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {saveError && (
          <div
            role="alert"
            className="px-4 py-3 rounded-xl bg-rose-500/10 border border-rose-500/35 text-sm text-rose-200"
          >
            {saveError}
          </div>
        )}

        {saveFeedback && (
          <div
            role="status"
            className="px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-400/35 text-sm text-emerald-200 flex items-center gap-2"
          >
            <Check className="w-4 h-4 shrink-0" />
            <span>{saveFeedback}</span>
          </div>
        )}

        {/* TAB 1: Pricing, Checkout Links & Pix */}
        {activeTab === "config" && (
          <form onSubmit={handleSaveConfig} className="space-y-5">
            {/* Live Readiness Summary */}
            <div className="p-3.5 rounded-xl bg-[#161D2C] border border-white/10 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold text-white">
                  Conferência rápida para começar a receber
                </p>
                {(!draft.supportWhatsAppUrl.trim() ||
                  (draft.proMonthlyCheckoutUrl.includes("kiwify") &&
                    draft.providerName.toLowerCase().includes("mercado pago"))) && (
                  <button
                    type="button"
                    data-testid="admin-autofill-kiwify-whatsapp"
                    onClick={() => {
                      const pixDigits = draft.pixKey.replace(/\D/g, "");
                      const suggestedWhats =
                        !draft.supportWhatsAppUrl.trim() &&
                        (pixDigits.length === 10 || pixDigits.length === 11)
                          ? `https://wa.me/55${pixDigits}`
                          : draft.supportWhatsAppUrl;
                      const suggestedProvider = draft.proMonthlyCheckoutUrl.includes("kiwify")
                        ? "Kiwify / Pix"
                        : draft.providerName;
                      setDraft((prev) => ({
                        ...prev,
                        providerName: suggestedProvider,
                        supportWhatsAppUrl: suggestedWhats,
                      }));
                      setSaveFeedback(
                        "WhatsApp e nome do provedor preenchidos no formulário. Clique em 'Salvar configurações' abaixo para gravar na nuvem."
                      );
                    }}
                    className="px-2.5 py-1 rounded-md bg-amber-400 hover:bg-amber-300 text-slate-950 text-[11px] font-bold transition-colors"
                  >
                    Completar Kiwify + WhatsApp em 1 clique
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-2 text-[11px]">
                {[
                  { label: "Pix", ok: Boolean(draft.pixKey.trim()) },
                  { label: "Pro Mensal", ok: Boolean(draft.proMonthlyCheckoutUrl.trim()) },
                  { label: "Pro Anual", ok: Boolean(draft.proAnnualCheckoutUrl.trim()) },
                  { label: "Agência", ok: Boolean(draft.agencyMonthlyCheckoutUrl.trim()) },
                  { label: "Pack Extra", ok: Boolean(draft.packAddonCheckoutUrl.trim()) },
                  { label: "WhatsApp Suporte", ok: Boolean(draft.supportWhatsAppUrl.trim()) },
                ].map((item) => (
                  <span
                    key={item.label}
                    className={`px-2 py-1 rounded-md font-medium border ${
                      item.ok
                        ? "bg-emerald-500/10 border-emerald-400/30 text-emerald-200"
                        : "bg-amber-500/10 border-amber-400/30 text-amber-200"
                    }`}
                  >
                    {item.ok ? "✓" : "•"} {item.label}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div className="sm:col-span-2 lg:col-span-1">
                <label htmlFor="admin-provider" className="block text-xs text-slate-400 mb-1">
                  Gateway / Nome
                </label>
                <input
                  id="admin-provider"
                  type="text"
                  maxLength={40}
                  value={draft.providerName}
                  onChange={(e) => setDraft({ ...draft, providerName: e.target.value })}
                  placeholder="Mercado Pago / Pix"
                  className="w-full bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-3 py-2 text-sm text-white"
                />
              </div>

              <div>
                <label htmlFor="admin-pro-monthly" className="block text-xs text-slate-400 mb-1">
                  Pro Mensal (R$)
                </label>
                <input
                  id="admin-pro-monthly"
                  type="number"
                  step="0.01"
                  min={0}
                  max={10000}
                  value={draft.proMonthlyPrice}
                  onChange={(e) =>
                    setDraft({ ...draft, proMonthlyPrice: Number(e.target.value) || 0 })
                  }
                  className="w-full bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-3 py-2 text-sm font-mono text-white"
                />
              </div>

              <div>
                <label htmlFor="admin-pro-annual" className="block text-xs text-slate-400 mb-1">
                  Pro Anual total (R$)
                </label>
                <input
                  id="admin-pro-annual"
                  type="number"
                  step="0.01"
                  min={0}
                  max={50000}
                  value={draft.proAnnualPrice}
                  onChange={(e) =>
                    setDraft({ ...draft, proAnnualPrice: Number(e.target.value) || 0 })
                  }
                  className="w-full bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-3 py-2 text-sm font-mono text-white"
                />
              </div>

              <div>
                <label htmlFor="admin-agency-monthly" className="block text-xs text-slate-400 mb-1">
                  Agência Mensal (R$)
                </label>
                <input
                  id="admin-agency-monthly"
                  type="number"
                  step="0.01"
                  min={0}
                  max={25000}
                  value={draft.agencyMonthlyPrice}
                  onChange={(e) =>
                    setDraft({ ...draft, agencyMonthlyPrice: Number(e.target.value) || 0 })
                  }
                  className="w-full bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-3 py-2 text-sm font-mono text-white"
                />
              </div>

              <div>
                <label htmlFor="admin-pack-addon" className="block text-xs text-slate-400 mb-1">
                  Pack Avulso (R$)
                </label>
                <input
                  id="admin-pack-addon"
                  type="number"
                  step="0.01"
                  min={0}
                  max={10000}
                  value={draft.packAddonPrice}
                  onChange={(e) =>
                    setDraft({ ...draft, packAddonPrice: Number(e.target.value) || 0 })
                  }
                  className="w-full bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-3 py-2 text-sm font-mono text-white"
                />
              </div>
            </div>

            {/* External Checkout Links */}
            <div className="bg-[#161D2C] border border-white/10 rounded-xl p-4 space-y-3">
              <div>
                <h3 className="text-sm font-bold text-white">
                  Links de Checkout (Mercado Pago, Stripe Payment Links, Kiwify, Hotmart ou Asaas)
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Crie seus links na plataforma de pagamento abaixo e cole nos campos começando com{" "}
                  <code className="text-sky-300">https://</code>. Os botões de assinatura do app já
                  direcionam para eles automaticamente.
                </p>
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  {[
                    {
                      label: "Criar no Mercado Pago",
                      href: "https://www.mercadopago.com.br/ferramentas-para-vender/link-de-pagamento",
                    },
                    {
                      label: "Criar na Kiwify",
                      href: "https://dashboard.kiwify.com.br",
                    },
                    {
                      label: "Criar no Stripe",
                      href: "https://dashboard.stripe.com/payment-links",
                    },
                    {
                      label: "Criar no Asaas",
                      href: "https://www.asaas.com",
                    },
                  ].map((gw) => (
                    <a
                      key={gw.label}
                      href={gw.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1.5 rounded-lg bg-sky-400/10 hover:bg-sky-400/20 border border-sky-400/30 text-sky-200 text-[11px] font-semibold transition-colors"
                    >
                      {gw.label} ↗
                    </a>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="url-pro-monthly" className="block text-xs text-slate-300 mb-1">
                    Link Checkout — Pro Mensal
                  </label>
                  <input
                    id="url-pro-monthly"
                    type="url"
                    value={draft.proMonthlyCheckoutUrl}
                    onChange={(e) =>
                      setDraft({ ...draft, proMonthlyCheckoutUrl: e.target.value })
                    }
                    placeholder="https://buy.stripe.com/... ou https://mpago.la/..."
                    className="w-full bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-3 py-2 text-xs text-white placeholder:text-slate-600"
                  />
                </div>

                <div>
                  <label htmlFor="url-pro-annual" className="block text-xs text-slate-300 mb-1">
                    Link Checkout — Pro Anual
                  </label>
                  <input
                    id="url-pro-annual"
                    type="url"
                    value={draft.proAnnualCheckoutUrl}
                    onChange={(e) =>
                      setDraft({ ...draft, proAnnualCheckoutUrl: e.target.value })
                    }
                    placeholder="https://buy.stripe.com/... ou https://pay.kiwify.com.br/..."
                    className="w-full bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-3 py-2 text-xs text-white placeholder:text-slate-600"
                  />
                </div>

                <div>
                  <label htmlFor="url-agency-monthly" className="block text-xs text-slate-300 mb-1">
                    Link Checkout — Agência Mensal
                  </label>
                  <input
                    id="url-agency-monthly"
                    type="url"
                    value={draft.agencyMonthlyCheckoutUrl}
                    onChange={(e) =>
                      setDraft({ ...draft, agencyMonthlyCheckoutUrl: e.target.value })
                    }
                    placeholder="https://..."
                    className="w-full bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-3 py-2 text-xs text-white placeholder:text-slate-600"
                  />
                </div>

                <div>
                  <label htmlFor="url-pack-addon" className="block text-xs text-slate-300 mb-1">
                    Link Checkout — Pack Extra Avulso (opcional)
                  </label>
                  <input
                    id="url-pack-addon"
                    type="url"
                    value={draft.packAddonCheckoutUrl}
                    onChange={(e) =>
                      setDraft({ ...draft, packAddonCheckoutUrl: e.target.value })
                    }
                    placeholder="https://..."
                    className="w-full bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-3 py-2 text-xs text-white placeholder:text-slate-600"
                  />
                </div>
              </div>
            </div>

            {/* Direct Pix & Support */}
            <div className="bg-[#161D2C] border border-white/10 rounded-xl p-4 space-y-3">
              <h3 className="text-sm font-bold text-white">Pix Direto & Suporte ao Assinante</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="admin-pix-key" className="block text-xs text-slate-300 mb-1">
                    Chave Pix (e-mail, CNPJ, telefone ou aleatória)
                  </label>
                  <input
                    id="admin-pix-key"
                    type="text"
                    maxLength={140}
                    value={draft.pixKey}
                    onChange={(e) => setDraft({ ...draft, pixKey: e.target.value })}
                    placeholder="Ex.: financeiro@suaempresa.com.br"
                    className="w-full bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-3 py-2 text-xs text-white placeholder:text-slate-600"
                  />
                </div>

                <div>
                  <label htmlFor="admin-pix-name" className="block text-xs text-slate-300 mb-1">
                    Nome do recebedor no Pix
                  </label>
                  <input
                    id="admin-pix-name"
                    type="text"
                    maxLength={100}
                    value={draft.pixRecipientName}
                    onChange={(e) => setDraft({ ...draft, pixRecipientName: e.target.value })}
                    placeholder="CorteVibe Studio"
                    className="w-full bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-3 py-2 text-xs text-white"
                  />
                </div>

                <div>
                  <label htmlFor="admin-whatsapp" className="block text-xs text-slate-300 mb-1">
                    Link WhatsApp Suporte (opcional)
                  </label>
                  <input
                    id="admin-whatsapp"
                    type="url"
                    maxLength={300}
                    value={draft.supportWhatsAppUrl}
                    onChange={(e) => setDraft({ ...draft, supportWhatsAppUrl: e.target.value })}
                    placeholder="https://wa.me/5511999999999"
                    className="w-full bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-3 py-2 text-xs text-white placeholder:text-slate-600"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="admin-instructions" className="block text-xs text-slate-300 mb-1">
                  Instruções exibidas ao cliente na tela de pagamento
                </label>
                <textarea
                  id="admin-instructions"
                  rows={2}
                  maxLength={500}
                  value={draft.checkoutInstructions}
                  onChange={(e) => setDraft({ ...draft, checkoutInstructions: e.target.value })}
                  className="w-full bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-3 py-2 text-xs text-white"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                type="submit"
                disabled={isSaving}
                data-testid="admin-save-billing-btn"
                className="px-5 py-2.5 rounded-lg bg-sky-400 hover:bg-sky-300 disabled:opacity-50 text-slate-950 font-semibold text-sm inline-flex items-center gap-2 transition-colors"
              >
                {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                <span>{isSaving ? "Salvando..." : "Salvar configurações de pagamento"}</span>
              </button>
            </div>
          </form>
        )}

        {/* TAB 2: Customer Payment Confirmation Requests */}
        {activeTab === "requests" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs text-slate-400">
                Quando um cliente pagar via Pix ou link externo e enviar o código, aprove aqui para liberar o plano na hora.
              </p>
              <button
                type="button"
                onClick={() => void loadAdminLists()}
                disabled={loadingLists}
                className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-slate-200 inline-flex items-center gap-1.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingLists ? "animate-spin" : ""}`} />
                <span>Atualizar</span>
              </button>
            </div>

            {loadingLists ? (
              <div className="py-10 text-center text-sm text-slate-400">Carregando solicitações...</div>
            ) : requests.length === 0 ? (
              <div className="py-10 text-center rounded-xl bg-[#161D2C] border border-white/10 text-sm text-slate-400">
                Nenhuma solicitação de pagamento recebida ainda.
              </div>
            ) : (
              <div className="space-y-2.5">
                {requests.map((req) => (
                  <div
                    key={req.id}
                    className="p-4 rounded-xl bg-[#161D2C] border border-white/10 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-white">{req.userName || req.userEmail}</span>
                        <span className="text-xs text-slate-400">{req.userEmail}</span>
                        <span
                          className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                            req.status === "approved"
                              ? "bg-emerald-500/15 text-emerald-300"
                              : req.status === "rejected"
                                ? "bg-rose-500/15 text-rose-300"
                                : "bg-amber-400/15 text-amber-300"
                          }`}
                        >
                          {req.status === "approved"
                            ? "Aprovado"
                            : req.status === "rejected"
                              ? "Recusado"
                              : "Pendente"}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300">
                        Plano <strong className="text-sky-300">{getPlanDisplayLabel(req.requestedPlan)}</strong> (
                        {req.billingCycle === "annual" ? "Anual" : "Mensal"}) ·{" "}
                        <strong className="font-mono">{formatBrl(req.amountBrl)}</strong> · via{" "}
                        {req.paymentMethod === "pix"
                          ? "Pix"
                          : req.paymentMethod === "card"
                            ? "Cartão"
                            : "Link de Checkout"}
                      </p>
                      {req.receiptNote && (
                        <p className="text-xs text-slate-400">
                          Comprovante / Código: <span className="text-slate-200 font-mono">{req.receiptNote}</span>
                        </p>
                      )}
                    </div>

                    {req.status === "pending" && (
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          disabled={actionBusyId === req.id}
                          onClick={() => void handleApproveRequest(req)}
                          className="px-3.5 py-2 rounded-lg bg-emerald-400 hover:bg-emerald-300 disabled:opacity-50 text-slate-950 font-semibold text-xs inline-flex items-center gap-1.5"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Aprovar e liberar</span>
                        </button>
                        <button
                          type="button"
                          disabled={actionBusyId === req.id}
                          onClick={() => void handleRejectRequest(req)}
                          className="px-3 py-2 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-200 font-semibold text-xs inline-flex items-center gap-1.5"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Recusar</span>
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: Registered Customers & Direct Plan Control */}
        {activeTab === "users" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs text-slate-400">
                Altere manualmente o plano de qualquer conta cadastrada com atualização em tempo real.
              </p>
              <button
                type="button"
                onClick={() => void loadAdminLists()}
                disabled={loadingLists}
                className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-slate-200 inline-flex items-center gap-1.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingLists ? "animate-spin" : ""}`} />
                <span>Atualizar</span>
              </button>
            </div>

            {loadingLists ? (
              <div className="py-10 text-center text-sm text-slate-400">Carregando clientes...</div>
            ) : users.length === 0 ? (
              <div className="py-10 text-center rounded-xl bg-[#161D2C] border border-white/10 text-sm text-slate-400">
                Nenhum cliente cadastrado ainda.
              </div>
            ) : (
              <div className="overflow-x-auto border border-white/10 rounded-xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-white/5 text-slate-300 border-b border-white/10">
                      <th className="py-2.5 px-3 font-semibold">Cliente</th>
                      <th className="py-2.5 px-3 font-semibold">Plano Atual</th>
                      <th className="py-2.5 px-3 font-semibold text-right">Alterar Plano</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {users.map((u) => (
                      <tr key={u.uid} className="hover:bg-white/[0.02]">
                        <td className="py-2.5 px-3">
                          <p className="font-semibold text-white">{u.displayName || "Sem nome"}</p>
                          <p className="text-slate-400">{u.email}</p>
                        </td>
                        <td className="py-2.5 px-3">
                          <span
                            className={`inline-flex px-2 py-0.5 rounded-md font-semibold ${
                              u.plan === "agency"
                                ? "bg-sky-400/15 text-sky-300"
                                : u.plan === "pro"
                                  ? "bg-amber-400/15 text-amber-300"
                                  : "bg-white/10 text-slate-300"
                            }`}
                          >
                            {getPlanDisplayLabel(u.plan)}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            {(["free", "pro", "agency"] as const).map((tier) => (
                              <button
                                key={tier}
                                type="button"
                                disabled={actionBusyId === u.uid || u.plan === tier}
                                onClick={() =>
                                  void handleChangeUserPlan(
                                    u,
                                    tier,
                                    tier === "free" ? "none" : "monthly"
                                  )
                                }
                                className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${
                                  u.plan === tier
                                    ? "bg-sky-400 text-slate-950"
                                    : "bg-[#0B0F17] text-slate-300 hover:text-white border border-white/10"
                                }`}
                              >
                                {getPlanDisplayLabel(tier)}
                              </button>
                            ))}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: Admin-Only Skills (.zip / Folder) & Official Buttons */}
        {activeTab === "skills" && (
          <div data-testid="admin-skills-tab-panel" className="space-y-5">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragOverSkill(true);
              }}
              onDragLeave={() => setIsDragOverSkill(false)}
              onDrop={(e) => void handleAdminSkillDrop(e)}
              className={`rounded-xl border-2 border-dashed p-5 text-center transition-colors space-y-3.5 ${
                isDragOverSkill
                  ? "border-sky-400 bg-sky-400/10"
                  : "border-white/20 bg-[#0B0F17] hover:border-white/35"
              }`}
            >
              <div className="mx-auto w-11 h-11 rounded-xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center">
                {isImportingSkill ? (
                  <Loader2 className="w-5 h-5 text-amber-300 animate-spin" />
                ) : (
                  <Archive className="w-5 h-5 text-amber-300" />
                )}
              </div>

              <div className="max-w-xl mx-auto space-y-1">
                <h3 className="text-sm sm:text-base font-bold text-white">
                  Subir Skills (.zip ou Pasta) exclusivo do Administrador
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Apenas você vê esta área. Suba seu <strong className="text-white">.zip</strong> ou
                  pasta de prompts, confira os botões extraídos e clique em{" "}
                  <strong className="text-amber-200">Incorporar no CorteVibe</strong> para liberar
                  para todos os clientes.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                <label className="px-4 py-2 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 font-semibold text-xs cursor-pointer transition-colors inline-flex items-center gap-2 whitespace-nowrap">
                  <Archive className="w-4 h-4" />
                  <span>Enviar arquivo .zip</span>
                  <input
                    type="file"
                    data-testid="admin-skill-zip-input"
                    accept=".zip,application/zip,application/x-zip-compressed"
                    onChange={(e) => void handleAdminZipUpload(e)}
                    className="sr-only"
                  />
                </label>

                <label className="px-4 py-2 rounded-lg bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/40 text-amber-100 font-semibold text-xs cursor-pointer transition-colors inline-flex items-center gap-2 whitespace-nowrap">
                  <FolderUp className="w-4 h-4 text-amber-300" />
                  <span>Selecionar pasta inteira</span>
                  <input
                    type="file"
                    data-testid="admin-skill-folder-input"
                    multiple
                    {...({ webkitdirectory: "", directory: "" } as Record<string, string>)}
                    onChange={(e) => void handleAdminFolderUpload(e)}
                    className="sr-only"
                  />
                </label>

                <label className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-slate-200 font-semibold text-xs cursor-pointer transition-colors inline-flex items-center gap-2 whitespace-nowrap">
                  <Upload className="w-4 h-4 text-slate-300" />
                  <span>Arquivos (.md, .json, .txt)</span>
                  <input
                    type="file"
                    multiple
                    accept=".md,.markdown,.txt,.json,.csv,.zip"
                    onChange={(e) => void handleAdminLooseFilesUpload(e)}
                    className="sr-only"
                  />
                </label>
              </div>

              {lastImportedSkill && lastImportedSkill.promptButtons.length > 0 && (
                <div className="pt-2">
                  <button
                    type="button"
                    disabled={publishingSkillId === lastImportedSkill.id}
                    onClick={() => void handlePublishSkillGlobal(lastImportedSkill)}
                    className="px-4 py-2 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-semibold text-xs inline-flex items-center gap-1.5 disabled:opacity-60"
                  >
                    <CloudUpload className="w-4 h-4" />
                    <span>
                      Incorporar {lastImportedSkill.promptButtons.length} botão(ões) de "
                      {lastImportedSkill.name}" no CorteVibe
                    </span>
                  </button>
                </div>
              )}
            </div>

            {/* Uploaded local .zip packages awaiting or ready to publish */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-white">
                  Pacotes .zip carregados pelo Admin ({skills.length})
                </h3>
                <span className="text-xs text-slate-400">
                  Clientes nunca veem pacotes locais até você clicar em Incorporar
                </span>
              </div>

              {skills.length === 0 ? (
                <div className="p-4 rounded-xl bg-[#161D2C] border border-white/10 text-xs text-slate-400">
                  Nenhum pacote .zip carregado neste navegador ainda. Envie acima para extrair e
                  incorporar seus botões no CorteVibe.
                </div>
              ) : (
                <div className="space-y-2">
                  {skills.map((skill) => (
                    <div
                      key={skill.id}
                      className={`p-3.5 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${
                        skill.active
                          ? "bg-amber-400/10 border-amber-400/35"
                          : "bg-[#161D2C] border-white/10"
                      }`}
                    >
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <FileText className="w-4 h-4 text-amber-300 shrink-0" />
                          <span className="text-sm font-bold text-white">{skill.name}</span>
                          <span className="text-xs font-mono text-slate-400">
                            {skill.sourceType.toUpperCase()} · {skill.promptButtons.length}{" "}
                            botão(ões)
                          </span>
                        </div>
                        <p className="text-xs text-slate-300 line-clamp-1">{skill.summary}</p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {skill.promptButtons.length > 0 && (
                          <button
                            type="button"
                            data-testid="admin-publish-skill-btn"
                            disabled={publishingSkillId === skill.id}
                            onClick={() => void handlePublishSkillGlobal(skill)}
                            className="px-3 py-1.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-semibold text-xs inline-flex items-center gap-1.5 whitespace-nowrap disabled:opacity-60"
                          >
                            {publishingSkillId === skill.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <CloudUpload className="w-3.5 h-3.5" />
                            )}
                            <span>
                              {publishingSkillId === skill.id
                                ? "Incorporando..."
                                : "Incorporar no CorteVibe"}
                            </span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onToggleSkillActive(skill.id)}
                          className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-slate-200 font-semibold text-xs whitespace-nowrap"
                        >
                          {skill.active ? "Desativar prévia" : "Ativar prévia"}
                        </button>
                        <button
                          type="button"
                          aria-label={`Remover pacote ${skill.name}`}
                          onClick={() => onDeleteSkill(skill.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-rose-500/15"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Create a single official button directly */}
            <form
              onSubmit={(e) => void handleCreateOfficialBtn(e)}
              className="p-4 rounded-xl bg-[#161D2C] border border-white/10 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-white inline-flex items-center gap-1.5">
                  <Plus className="w-4 h-4 text-sky-400" />
                  <span>Criar novo botão oficial diretamente</span>
                </h3>
                <span className="text-xs text-slate-400">Publicado na hora para todos</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <input
                  type="text"
                  required
                  value={newBtnTitle}
                  onChange={(e) => setNewBtnTitle(e.target.value)}
                  placeholder="Nome do botão (ex.: Gancho de retenção 3s)"
                  className="sm:col-span-2 bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-3 py-2 text-xs text-white placeholder:text-slate-500"
                />
                <select
                  value={newBtnCategory}
                  onChange={(e) => setNewBtnCategory(e.target.value as PublishedButtonCategory)}
                  className="bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-3 py-2 text-xs text-white"
                >
                  <option value="ganchos">Ganchos</option>
                  <option value="montagem">Montagem</option>
                  <option value="legendas">Legendas</option>
                  <option value="roteiro">Roteiro e Copy</option>
                  <option value="motion">Cenas e B-Roll</option>
                  <option value="revisao">Revisão</option>
                </select>
              </div>
              <textarea
                required
                rows={2}
                value={newBtnPrompt}
                onChange={(e) => setNewBtnPrompt(e.target.value)}
                placeholder="Instrução completa do prompt que o Agente CorteVibe executa ao clicar..."
                className="w-full bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-3 py-2 text-xs text-white placeholder:text-slate-500"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={isCreatingBtn || !newBtnTitle.trim() || newBtnPrompt.trim().length < 10}
                  className="px-4 py-2 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 font-semibold text-xs disabled:opacity-50"
                >
                  {isCreatingBtn ? "Publicando..." : "Publicar botão oficial"}
                </button>
              </div>
            </form>

            {/* Currently published official CorteVibe buttons */}
            <div className="space-y-2.5">
              <h3 className="text-sm font-bold text-white">
                Botões oficiais publicados no CorteVibe ({publishedButtons.length})
              </h3>
              {publishedButtons.length === 0 ? (
                <div className="p-4 rounded-xl bg-[#161D2C] border border-white/10 text-xs text-slate-400">
                  Ainda não há botões extras publicados na nuvem. Suba um `.zip` ou crie um botão
                  acima para aparecer para todos os usuários.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {publishedButtons.map((btn) => (
                    <div
                      key={btn.id}
                      className="p-3 rounded-xl bg-[#161D2C] border border-sky-400/25 flex items-start justify-between gap-2.5"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <p className="text-xs font-bold text-white flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                          <span className="truncate">{btn.title}</span>
                        </p>
                        <p className="text-[11px] text-slate-400 line-clamp-2">{btn.promptText}</p>
                        <p className="text-[10px] text-sky-300/80">
                          {btn.category} · {btn.sourcePack}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={deletingBtnId === btn.id}
                        aria-label={`Remover botão oficial ${btn.title}`}
                        onClick={() => void handleDeleteOfficialBtn(btn.id, btn.title)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-rose-500/15 shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 5: Publish Readiness (Web + Android Play Store) */}
        {activeTab === "publish" && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-[#161D2C] border border-emerald-400/30 space-y-2.5">
                <p className="text-xs font-mono uppercase text-emerald-300 flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5" />
                  <span>Publicar Grátis (R$ 0) — Site + Celular (PWA)</span>
                </p>
                <h3 className="text-sm font-bold text-white">
                  Deploy Gratuito no Render.com (arquivo render.yaml já incluso)
                </h3>
                <ol className="text-xs text-slate-300 space-y-1.5 list-decimal list-inside">
                  <li>
                    Clique em <strong>Baixar Projeto (.zip p/ GitHub)</strong> abaixo, extraia o
                    arquivo no computador e suba os arquivos (com{" "}
                    <code className="text-sky-300">render.yaml</code> e{" "}
                    <code className="text-sky-300">package.json</code> na raiz) no seu{" "}
                    <strong>GitHub</strong>.
                  </li>
                  <li>
                    No <strong>Render.com</strong> (plano Free, sem cartão), clique em{" "}
                    <strong>New → Blueprint</strong> e selecione seu repositório (ele já lê o{" "}
                    <code className="text-sky-300">render.yaml</code> automaticamente).
                  </li>
                  <li>
                    Informe sua <code className="text-sky-300">GEMINI_API_KEY</code> gratuita do AI
                    Studio e aguarde o link HTTPS ficar pronto.
                  </li>
                  <li>
                    Adicione o domínio gerado pelo Render nos{" "}
                    <strong>Domínios Autorizados</strong> do Firebase para o login Google
                    funcionar.
                  </li>
                </ol>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    data-testid="admin-download-project-zip-btn"
                    disabled={isDownloadingProjectZip}
                    onClick={() => void handleDownloadProjectZip()}
                    className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs inline-flex items-center gap-1.5 transition-colors disabled:opacity-60"
                  >
                    {isDownloadingProjectZip ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Download className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {isDownloadingProjectZip
                        ? "Gerando .zip leve..."
                        : "Baixar Projeto (.zip p/ GitHub)"}
                    </span>
                  </button>
                  <a
                    href="https://dashboard.render.com/blueprints"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-bold text-xs transition-colors"
                  >
                    Abrir Render Blueprint ↗
                  </a>
                  <a
                    href="https://console.firebase.google.com/project/gen-lang-client-0042013199/authentication/settings"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-white font-semibold text-xs transition-colors"
                  >
                    Autorizar Domínio no Firebase ↗
                  </a>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#161D2C] border border-sky-400/30 space-y-2.5">
                <p className="text-xs font-mono uppercase text-sky-300 flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Celular imediato + Google Play (.AAB)</span>
                </p>
                <h3 className="text-sm font-bold text-white">Rodar no Android & iPhone</h3>
                <ul className="text-xs text-slate-300 space-y-1.5">
                  <li>
                    ✓ <strong>Hoje (grátis):</strong> ao abrir seu link no Chrome/Safari, o cliente
                    toca em <strong>Instalar</strong> no topo e o CorteVibe vira app na tela inicial.
                  </li>
                  <li>
                    ✓ <strong>Play Store (opcional depois):</strong> cole a URL HTTPS publicada no{" "}
                    <strong>pwabuilder.com</strong> para baixar o pacote Android{" "}
                    <strong>.aab</strong> e enviar no Google Play Console.
                  </li>
                </ul>
                <div className="flex flex-wrap gap-2 pt-1">
                  <a
                    href="https://www.pwabuilder.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-sky-400/15 hover:bg-sky-400/25 border border-sky-400/35 text-sky-200 font-semibold text-xs transition-colors"
                  >
                    Abrir PWABuilder ↗
                  </a>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#161D2C] border border-amber-400/30 space-y-3">
              <div>
                <h3 className="text-sm font-bold text-white">
                  Kit Kiwify, Google Play & Publicidade (Download em 1 clique)
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Baixe as artes prontas do CorteVibe Studio para subir na capa do produto, banner do checkout e anúncios.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  {
                    title: "Logo Oficial CorteVibe (1:1)",
                    subtitle: "Perfil, avatar e marca",
                    src: "/marketing/logo-cortevibe-oficial-1x1.jpg",
                    filename: "logo-cortevibe-oficial-1x1.jpg",
                  },
                  {
                    title: "Logo + Galeria (16:9)",
                    subtitle: "Banner publicidade horizontal",
                    src: "/marketing/cortevibe-logo-galeria-16x9.jpg",
                    filename: "cortevibe-logo-galeria-16x9.jpg",
                  },
                  {
                    title: "Logo + Galeria Feed (4:3)",
                    subtitle: "Anúncios e post de feed",
                    src: "/marketing/cortevibe-logo-galeria-feed-4x3.jpg",
                    filename: "cortevibe-logo-galeria-feed-4x3.jpg",
                  },
                  {
                    title: "Capa Kiwify (1:1)",
                    subtitle: "Imagem do produto e feed",
                    src: "/marketing/kiwify-capa-produto-1x1.jpg",
                    filename: "cortevibe-kiwify-capa-1x1.jpg",
                  },
                  {
                    title: "Banner Checkout (16:9)",
                    subtitle: "Topo Kiwify e Google Play",
                    src: "/marketing/kiwify-banner-checkout-16x9.jpg",
                    filename: "cortevibe-kiwify-banner-16x9.jpg",
                  },
                  {
                    title: "Anúncio Stories (9:16)",
                    subtitle: "Reels, Stories e TikTok",
                    src: "/marketing/anuncio-stories-reels-9x16.jpg",
                    filename: "cortevibe-anuncio-stories-9x16.jpg",
                  },
                  {
                    title: "Print Real do App",
                    subtitle: "Galeria de vendas e Play Store",
                    src: "/marketing/cortevibe-tela-real.png",
                    filename: "cortevibe-tela-real.png",
                  },
                ].map((asset) => (
                  <div
                    key={asset.filename}
                    className="rounded-lg bg-[#0B0F17] border border-white/10 overflow-hidden flex flex-col justify-between"
                  >
                    <div className="aspect-video bg-black/50 overflow-hidden">
                      <img
                        src={asset.src}
                        alt={asset.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-2.5 space-y-2">
                      <div>
                        <p className="text-xs font-bold text-white">{asset.title}</p>
                        <p className="text-[11px] text-slate-400">{asset.subtitle}</p>
                      </div>
                      <a
                        href={asset.src}
                        download={asset.filename}
                        className="w-full py-1.5 px-2.5 rounded-md bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs inline-flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Baixar</span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
