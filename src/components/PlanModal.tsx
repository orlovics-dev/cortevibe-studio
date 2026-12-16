import { useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Loader2,
  Lock,
  LogIn,
  QrCode,
  Send,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { useAuthBilling } from "../context/AuthBillingContext";
import {
  formatBrl,
  getCheckoutSummaryForSelection,
  getPlanDisplayLabel,
  type PaymentMethod,
} from "../lib/billingEngine";
import { PRO_MODELS_CATALOG_TOTAL } from "../lib/catalog";
import type { UserPlan } from "../lib/types";

interface PlanModalProps {
  open: boolean;
  currentPlan: UserPlan;
  onClose: () => void;
  onOpenAdminPayments?: () => void;
}

const COMPARISON_ROWS = [
  {
    feature: "Agente Editor CorteVibe (comandos e botões 1-clique)",
    free: "Revisão e ações locais",
    pro: "Agente completo com IA",
    agency: "Ilimitado + perfis de clientes",
  },
  {
    feature: "Modelos de edição guiada",
    free: "6 iniciais",
    pro: `${6 + PRO_MODELS_CATALOG_TOTAL} modelos`,
    agency: `${6 + PRO_MODELS_CATALOG_TOTAL} + pacotes ilimitados`,
  },
  {
    feature: "Legendas MOGRT & Fontes customizadas",
    free: "Básico",
    pro: "Todos os estilos",
    agency: "Todos + script .jsx AE",
  },
  {
    feature: "Galeria de 20 Gráficos + Vídeo 1080p Alpha",
    free: "PNG padrão",
    pro: "1080p Alpha completo",
    agency: "1080p Alpha + uso comercial",
  },
  {
    feature: "Iluminação, LUTs e Recorte de Cenário",
    free: "Prévia",
    pro: "Liberado em 1080p",
    agency: "Liberado + suporte prioritário",
  },
];

export function PlanModal({
  open,
  currentPlan,
  onClose,
  onOpenAdminPayments,
}: PlanModalProps) {
  const {
    firebaseUser,
    isAdmin,
    isSigningIn,
    authError,
    billingConfig,
    myPaymentRequests,
    signInWithGoogle,
    submitPaymentRequest,
  } = useAuthBilling();

  const [billingCycle, setBillingCycle] = useState<"monthly" | "annual">("monthly");
  const [selectedUpgradePlan, setSelectedUpgradePlan] = useState<"pro" | "agency" | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("pix");
  const [receiptNote, setReceiptNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [pixCopied, setPixCopied] = useState(false);

  if (!open) return null;

  const proSummary = getCheckoutSummaryForSelection(billingConfig, "pro", billingCycle);
  const agencySummary = getCheckoutSummaryForSelection(billingConfig, "agency", billingCycle);
  const activeCheckout = selectedUpgradePlan
    ? getCheckoutSummaryForSelection(billingConfig, selectedUpgradePlan, billingCycle)
    : null;

  const handleCopyPix = async () => {
    if (!billingConfig.pixKey) return;
    try {
      await navigator.clipboard.writeText(billingConfig.pixKey);
      setPixCopied(true);
      window.setTimeout(() => setPixCopied(false), 2200);
    } catch {
      // ignore clipboard errors in restricted iframes
    }
  };

  const handleConfirmPaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUpgradePlan || !activeCheckout) return;
    setSubmitError(null);
    setSubmitSuccess(null);
    setIsSubmitting(true);
    try {
      await submitPaymentRequest({
        requestedPlan: selectedUpgradePlan,
        billingCycle,
        paymentMethod,
        amountBrl: activeCheckout.amountBrl,
        receiptNote,
      });
      setReceiptNote("");
      setSubmitSuccess(
        "Confirmação enviada! Assim que o pagamento for validado, seu plano é liberado automaticamente na sua conta."
      );
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Não foi possível enviar a confirmação."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Planos e assinaturas CorteVibe Studio"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto"
    >
      <div className="w-full max-w-4xl bg-[#111622] border border-white/10 rounded-2xl p-5 sm:p-7 shadow-2xl my-auto max-h-[92vh] overflow-y-auto space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-amber-400">
              Planos CorteVibe Studio · Web e App Instalável (Android / iOS)
            </p>
            <h2 className="mt-1 text-2xl font-bold text-white">
              Escolha seu plano e libere todos os recursos do estúdio
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isAdmin && onOpenAdminPayments && (
              <button
                type="button"
                data-testid="open-admin-payments-from-plan-modal"
                onClick={() => {
                  onClose();
                  onOpenAdminPayments();
                }}
                className="px-3 py-2 rounded-lg bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/40 text-amber-200 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Ajustar pagamentos</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar janela de planos"
              className="h-9 w-9 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 flex items-center justify-center transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Billing Cycle Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#0B0F17] border border-white/10">
            <button
              type="button"
              data-testid="billing-cycle-monthly"
              onClick={() => setBillingCycle("monthly")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                billingCycle === "monthly"
                  ? "bg-sky-400 text-slate-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              Mensal
            </button>
            <button
              type="button"
              data-testid="billing-cycle-annual"
              onClick={() => setBillingCycle("annual")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                billingCycle === "annual"
                  ? "bg-sky-400 text-slate-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              Anual {proSummary.annualDiscountPct > 0 ? `(Economize ${proSummary.annualDiscountPct}%)` : ""}
            </button>
          </div>

          <p className="text-xs text-slate-400">
            Plano atual:{" "}
            <strong className="text-white">{getPlanDisplayLabel(currentPlan)}</strong>
            {firebaseUser ? ` · ${firebaseUser.email}` : " · Visitante"}
          </p>
        </div>

        {/* 3-Tier Plan Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Free */}
          <div
            className={`p-5 rounded-xl border flex flex-col justify-between gap-4 ${
              currentPlan === "free"
                ? "border-sky-400/60 bg-sky-400/5"
                : "border-white/10 bg-[#161D2C]"
            }`}
          >
            <div>
              <p className="text-xs text-slate-400">Para começar</p>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <h3 className="text-lg font-bold text-white">Grátis</h3>
                <span className="font-mono tabular-nums text-lg font-semibold text-white">
                  R$ 0
                </span>
              </div>
              <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                Acesso aos 6 modelos iniciais, prévia dos 20 gráficos e testes de legenda no navegador.
              </p>
            </div>
            <div className="py-2 px-3 rounded-lg text-center text-xs font-semibold bg-white/10 text-slate-200">
              {currentPlan === "free" ? "Seu plano atual" : "Incluído na conta"}
            </div>
          </div>

          {/* Pro */}
          <div
            className={`p-5 rounded-xl border flex flex-col justify-between gap-4 ${
              currentPlan === "pro" || selectedUpgradePlan === "pro"
                ? "border-amber-400 bg-amber-400/10"
                : "border-amber-400/45 bg-[#161D2C]"
            }`}
          >
            <div>
              <p className="text-xs font-semibold text-amber-300">Mais escolhido · Criadores</p>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <h3 className="text-lg font-bold text-white">Plano Pro</h3>
                <div className="text-right">
                  <span className="font-mono tabular-nums text-lg font-bold text-amber-300">
                    {formatBrl(proSummary.monthlyEquivalentBrl)}
                  </span>
                  <span className="text-[11px] text-slate-400">/mês</span>
                </div>
              </div>
              {billingCycle === "annual" && (
                <p className="text-[11px] text-emerald-300 mt-0.5">
                  Cobrança anual única de {formatBrl(proSummary.amountBrl)}
                </p>
              )}
              <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                Libera +{PRO_MODELS_CATALOG_TOTAL} modelos Pro, legendas MOGRT, gráficos 3D/Alpha em 1080p e iluminação/recorte.
              </p>
            </div>

            <button
              type="button"
              data-testid="select-plan-pro"
              onClick={() => {
                setSelectedUpgradePlan("pro");
                setSubmitSuccess(null);
                setSubmitError(null);
              }}
              className="w-full py-2.5 px-4 rounded-lg text-xs font-bold bg-amber-400 hover:bg-amber-300 text-slate-950 transition-colors flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-4 h-4" />
              <span>{currentPlan === "pro" ? "Plano Pro ativo" : "Assinar Plano Pro"}</span>
            </button>
          </div>

          {/* Agency */}
          <div
            className={`p-5 rounded-xl border flex flex-col justify-between gap-4 ${
              currentPlan === "agency" || selectedUpgradePlan === "agency"
                ? "border-sky-400 bg-sky-400/10"
                : "border-white/15 bg-[#161D2C]"
            }`}
          >
            <div>
              <p className="text-xs font-semibold text-sky-300">Produtoras & Social Media</p>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <h3 className="text-lg font-bold text-white">Agência</h3>
                <div className="text-right">
                  <span className="font-mono tabular-nums text-lg font-bold text-sky-300">
                    {formatBrl(agencySummary.monthlyEquivalentBrl)}
                  </span>
                  <span className="text-[11px] text-slate-400">/mês</span>
                </div>
              </div>
              {billingCycle === "annual" && (
                <p className="text-[11px] text-emerald-300 mt-0.5">
                  Cobrança anual única de {formatBrl(agencySummary.amountBrl)}
                </p>
              )}
              <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                Tudo do Pro + uso comercial para clientes, pacotes After Effects/Premiere (.jsx) e suporte prioritário.
              </p>
            </div>

            <button
              type="button"
              data-testid="select-plan-agency"
              onClick={() => {
                setSelectedUpgradePlan("agency");
                setSubmitSuccess(null);
                setSubmitError(null);
              }}
              className="w-full py-2.5 px-4 rounded-lg text-xs font-bold bg-sky-400 hover:bg-sky-300 text-slate-950 transition-colors flex items-center justify-center gap-1.5"
            >
              <span>{currentPlan === "agency" ? "Plano Agência ativo" : "Assinar Plano Agência"}</span>
            </button>
          </div>
        </div>

        {/* Inline Checkout & Payment Confirmation Drawer */}
        {selectedUpgradePlan && activeCheckout && (
          <section
            data-testid="plan-checkout-panel"
            className="rounded-xl bg-[#0B0F17] border border-sky-400/40 p-5 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10">
              <div>
                <p className="text-xs font-mono text-sky-300 uppercase">
                  Finalizar assinatura · {billingConfig.providerName}
                </p>
                <h3 className="text-base font-bold text-white mt-0.5">
                  {activeCheckout.planTitle} — {formatBrl(activeCheckout.amountBrl)}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUpgradePlan(null)}
                className="text-xs text-slate-400 hover:text-white underline"
              >
                Trocar plano
              </button>
            </div>

            {!firebaseUser ? (
              <div className="p-4 rounded-xl bg-[#161D2C] border border-white/10 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-white">
                    Entre com sua conta Google para vincular a assinatura
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Seu plano fica salvo na nuvem e sincronizado em qualquer navegador ou celular.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isSigningIn}
                  onClick={() => void signInWithGoogle()}
                  className="px-4 py-2.5 rounded-lg bg-sky-400 hover:bg-sky-300 disabled:opacity-50 text-slate-950 font-semibold text-xs inline-flex items-center gap-2 whitespace-nowrap"
                >
                  {isSigningIn ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
                  <span>Entrar com Google</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Left: Configured External Link + Pix Box */}
                <div className="lg:col-span-6 space-y-3">
                  {activeCheckout.checkoutUrl && (
                    <a
                      href={activeCheckout.checkoutUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-3 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition-colors"
                    >
                      <span>Pagar agora via {billingConfig.providerName}</span>
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}

                  {billingConfig.pixKey && (
                    <div className="p-3.5 rounded-xl bg-[#161D2C] border border-white/10 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-emerald-300 inline-flex items-center gap-1.5">
                          <QrCode className="w-3.5 h-3.5" />
                          <span>Pagamento rápido via Pix</span>
                        </p>
                        <span className="text-xs font-mono font-bold text-white">
                          {formatBrl(activeCheckout.amountBrl)}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400">
                        Recebedor: <strong className="text-slate-200">{billingConfig.pixRecipientName}</strong>
                      </p>
                      <div className="flex items-center gap-2">
                        <code className="flex-1 bg-[#0B0F17] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-sky-200 truncate">
                          {billingConfig.pixKey}
                        </code>
                        <button
                          type="button"
                          onClick={() => void handleCopyPix()}
                          className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white inline-flex items-center gap-1 shrink-0"
                        >
                          {pixCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{pixCopied ? "Copiado" : "Copiar"}</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {!activeCheckout.checkoutUrl && !billingConfig.pixKey && (
                    <div className="p-3.5 rounded-xl bg-amber-400/10 border border-amber-400/30 text-xs text-amber-100 space-y-2">
                      <p>
                        O link de checkout e a chave Pix ainda estão sendo configurados pelo administrador.
                        Você já pode enviar a solicitação ao lado para ativação.
                      </p>
                      {isAdmin && onOpenAdminPayments && (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onOpenAdminPayments();
                          }}
                          className="px-3 py-1.5 rounded-lg bg-amber-400 text-slate-950 font-bold text-xs"
                        >
                          Configurar link de checkout e Pix agora
                        </button>
                      )}
                    </div>
                  )}

                  {billingConfig.checkoutInstructions && (
                    <p className="text-xs text-slate-400 leading-relaxed">
                      {billingConfig.checkoutInstructions}
                    </p>
                  )}

                  {billingConfig.supportWhatsAppUrl && (
                    <a
                      href={billingConfig.supportWhatsAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 hover:text-emerald-200 underline"
                    >
                      <span>Falar com o suporte no WhatsApp</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>

                {/* Right: Payment Confirmation Form */}
                <form onSubmit={handleConfirmPaymentSubmit} className="lg:col-span-6 space-y-3 bg-[#161D2C] border border-white/10 rounded-xl p-4">
                  <p className="text-xs font-bold text-white">Já pagou? Solicite a liberação</p>

                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: "pix", label: "Pix" },
                        { id: "checkout_link", label: "Link / Boleto" },
                        { id: "card", label: "Cartão" },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setPaymentMethod(m.id)}
                        className={`py-1.5 px-2 rounded-lg text-xs font-semibold border transition-colors ${
                          paymentMethod === m.id
                            ? "bg-sky-400 text-slate-950 border-sky-300"
                            : "bg-[#0B0F17] text-slate-300 border-white/10 hover:text-white"
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>

                  <div>
                    <label htmlFor="receipt-note" className="block text-xs text-slate-300 mb-1">
                      Código do comprovante / ID da transação (opcional)
                    </label>
                    <input
                      id="receipt-note"
                      type="text"
                      maxLength={240}
                      value={receiptNote}
                      onChange={(e) => setReceiptNote(e.target.value)}
                      placeholder="Ex.: Pix E2E1234... ou nº do pedido Mercado Pago"
                      className="w-full bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-3 py-2 text-xs text-white placeholder:text-slate-500"
                    />
                  </div>

                  {submitError && (
                    <p role="alert" className="text-xs text-rose-300">
                      {submitError}
                    </p>
                  )}

                  {submitSuccess && (
                    <p role="status" className="text-xs text-emerald-300 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>{submitSuccess}</span>
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-2.5 px-4 rounded-lg bg-sky-400 hover:bg-sky-300 disabled:opacity-50 text-slate-950 font-bold text-xs inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                    <span>{isSubmitting ? "Enviando..." : "Confirmar pagamento e solicitar liberação"}</span>
                  </button>
                </form>
              </div>
            )}

            {authError && (
              <p role="alert" className="text-xs text-rose-300">
                {authError}
              </p>
            )}
          </section>
        )}

        {/* User's Recent Payment Requests */}
        {firebaseUser && myPaymentRequests.length > 0 && (
          <div className="rounded-xl bg-[#161D2C] border border-white/10 p-4 space-y-2">
            <p className="text-xs font-bold text-white">Suas solicitações recentes</p>
            <div className="space-y-1.5">
              {myPaymentRequests.slice(0, 3).map((r) => (
                <div
                  key={r.id}
                  className="flex flex-wrap items-center justify-between gap-2 text-xs py-1.5 border-b border-white/5 last:border-0"
                >
                  <span className="text-slate-200">
                    Plano <strong>{getPlanDisplayLabel(r.requestedPlan)}</strong> ({formatBrl(r.amountBrl)})
                  </span>
                  <span
                    className={`font-semibold ${
                      r.status === "approved"
                        ? "text-emerald-300"
                        : r.status === "rejected"
                          ? "text-rose-300"
                          : "text-amber-300"
                    }`}
                  >
                    {r.status === "approved"
                      ? "Aprovado e liberado"
                      : r.status === "rejected"
                        ? "Recusado"
                        : "Aguardando confirmação"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Comparison Table */}
        <div className="overflow-x-auto border border-white/10 rounded-xl">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-white/5 text-slate-300 border-b border-white/10">
                <th className="py-2.5 px-3.5 font-semibold">Recurso</th>
                <th className="py-2.5 px-3.5 font-semibold">Grátis</th>
                <th className="py-2.5 px-3.5 font-semibold text-amber-300">Pro</th>
                <th className="py-2.5 px-3.5 font-semibold text-sky-300">Agência</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {COMPARISON_ROWS.map((row) => (
                <tr key={row.feature} className="hover:bg-white/[0.02]">
                  <td className="py-2.5 px-3.5 text-slate-200 font-medium">{row.feature}</td>
                  <td className="py-2.5 px-3.5 text-slate-400">{row.free}</td>
                  <td className="py-2.5 px-3.5 text-slate-100 font-medium">
                    <span className="inline-flex items-center gap-1">
                      <Check className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      {row.pro}
                    </span>
                  </td>
                  <td className="py-2.5 px-3.5 text-slate-100 font-medium">
                    <span className="inline-flex items-center gap-1">
                      <Check className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                      {row.agency}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-xs text-slate-400 flex items-center gap-2">
          <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span>
            Sua conta e assinatura ficam salvas com segurança na nuvem. O acesso Pro ou Agência é
            liberado automaticamente assim que o pagamento é confirmado.
          </span>
        </p>
      </div>
    </div>
  );
}
