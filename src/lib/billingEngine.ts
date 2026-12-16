import type { UserPlan } from "./types";

export const ADMIN_BOOTSTRAP_EMAIL = "orlovics@gmail.com";

export type BillingCycle = "none" | "monthly" | "annual";
export type PlanStatus = "active" | "pending_payment" | "canceled";
export type PaymentMethod = "pix" | "checkout_link" | "card";
export type PaymentRequestStatus = "pending" | "approved" | "rejected";

export interface BillingConfig {
  providerName: string;
  currency: "BRL";
  proMonthlyPrice: number;
  proAnnualPrice: number;
  agencyMonthlyPrice: number;
  packAddonPrice: number;
  proMonthlyCheckoutUrl: string;
  proAnnualCheckoutUrl: string;
  agencyMonthlyCheckoutUrl: string;
  packAddonCheckoutUrl: string;
  pixKey: string;
  pixRecipientName: string;
  supportWhatsAppUrl: string;
  checkoutInstructions: string;
}

export interface UserAccountDoc {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  plan: UserPlan;
  planStatus: PlanStatus;
  billingCycle: BillingCycle;
  exportsThisMonth: number;
}

export interface PaymentRequestDoc {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  requestedPlan: "pro" | "agency";
  billingCycle: "monthly" | "annual";
  paymentMethod: PaymentMethod;
  amountBrl: number;
  receiptNote: string;
  status: PaymentRequestStatus;
  adminNote: string;
  createdAtMs: number;
}

export const DEFAULT_BILLING_CONFIG: BillingConfig = {
  providerName: "Mercado Pago / Pix",
  currency: "BRL",
  proMonthlyPrice: 49.9,
  proAnnualPrice: 358.8,
  agencyMonthlyPrice: 119.9,
  packAddonPrice: 67.0,
  proMonthlyCheckoutUrl: "",
  proAnnualCheckoutUrl: "",
  agencyMonthlyCheckoutUrl: "",
  packAddonCheckoutUrl: "",
  pixKey: "",
  pixRecipientName: "CorteVibe Studio",
  supportWhatsAppUrl: "",
  checkoutInstructions:
    "Após realizar o pagamento pelo link seguro ou Pix, informe o código/comprovante abaixo para liberação imediata do seu plano.",
};

export function isPaidPlan(plan: UserPlan): boolean {
  return plan === "pro" || plan === "agency";
}

export function getPlanDisplayLabel(plan: UserPlan): string {
  if (plan === "agency") return "Agência";
  if (plan === "pro") return "Pro";
  return "Grátis";
}

export function formatBrl(value: number): string {
  const safe = Number.isFinite(value) ? Math.max(0, value) : 0;
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe);
}

/**
 * Verbatim enforcement of firebase-blueprint.json pattern `^(|https://.+)$` and maxLength.
 * Rejects javascript:, data:, http:, and malformed URLs to prevent XSS/open-redirect risks.
 */
export function sanitizeOptionalHttpsUrl(
  raw: string,
  maxLength: number
): { valid: boolean; value: string; error?: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: true, value: "" };
  }
  if (trimmed.length > maxLength) {
    return {
      valid: false,
      value: trimmed,
      error: `URL excede o limite de ${maxLength} caracteres.`,
    };
  }
  if (!/^https:\/\/.+/i.test(trimmed)) {
    return {
      valid: false,
      value: trimmed,
      error: "O link deve começar com https://",
    };
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") {
      return {
        valid: false,
        value: trimmed,
        error: "Somente links seguros https:// são permitidos.",
      };
    }
    return { valid: true, value: trimmed };
  } catch {
    return {
      valid: false,
      value: trimmed,
      error: "Informe um link HTTPS válido.",
    };
  }
}

export function clampPrice(raw: number, max: number): number {
  if (!Number.isFinite(raw) || raw < 0) return 0;
  return Math.round(Math.min(max, raw) * 100) / 100;
}

export function validateBillingConfigDraft(
  draft: BillingConfig
): { ok: true; value: BillingConfig } | { ok: false; error: string } {
  const providerName = draft.providerName.trim().slice(0, 40);
  if (providerName.length < 2) {
    return { ok: false, error: "Informe o nome do provedor de pagamento (mínimo 2 caracteres)." };
  }

  const urlsToCheck: Array<{ label: string; raw: string; max: number }> = [
    { label: "Link Pro Mensal", raw: draft.proMonthlyCheckoutUrl, max: 500 },
    { label: "Link Pro Anual", raw: draft.proAnnualCheckoutUrl, max: 500 },
    { label: "Link Agência Mensal", raw: draft.agencyMonthlyCheckoutUrl, max: 500 },
    { label: "Link Pack Extra", raw: draft.packAddonCheckoutUrl, max: 500 },
    { label: "Link WhatsApp Suporte", raw: draft.supportWhatsAppUrl, max: 300 },
  ];

  const cleanUrls: string[] = [];
  for (const item of urlsToCheck) {
    const checked = sanitizeOptionalHttpsUrl(item.raw, item.max);
    if (!checked.valid) {
      return { ok: false, error: `${item.label}: ${checked.error}` };
    }
    cleanUrls.push(checked.value);
  }

  const proMonthlyPrice = clampPrice(Number(draft.proMonthlyPrice), 10000);
  const proAnnualPrice = clampPrice(Number(draft.proAnnualPrice), 50000);
  const agencyMonthlyPrice = clampPrice(Number(draft.agencyMonthlyPrice), 25000);
  const packAddonPrice = clampPrice(Number(draft.packAddonPrice), 10000);

  return {
    ok: true,
    value: {
      providerName,
      currency: "BRL",
      proMonthlyPrice,
      proAnnualPrice,
      agencyMonthlyPrice,
      packAddonPrice,
      proMonthlyCheckoutUrl: cleanUrls[0],
      proAnnualCheckoutUrl: cleanUrls[1],
      agencyMonthlyCheckoutUrl: cleanUrls[2],
      packAddonCheckoutUrl: cleanUrls[3],
      pixKey: draft.pixKey.trim().slice(0, 140),
      pixRecipientName: draft.pixRecipientName.trim().slice(0, 100),
      supportWhatsAppUrl: cleanUrls[4],
      checkoutInstructions: draft.checkoutInstructions.trim().slice(0, 500),
    },
  };
}

export function getCheckoutSummaryForSelection(
  config: BillingConfig,
  plan: "pro" | "agency",
  cycle: "monthly" | "annual"
): {
  amountBrl: number;
  monthlyEquivalentBrl: number;
  annualDiscountPct: number;
  checkoutUrl: string;
  planTitle: string;
} {
  if (plan === "agency") {
    const annualTotal = Math.round(config.agencyMonthlyPrice * 10 * 100) / 100;
    const amountBrl = cycle === "annual" ? annualTotal : config.agencyMonthlyPrice;
    return {
      amountBrl,
      monthlyEquivalentBrl: cycle === "annual" ? Math.round((annualTotal / 12) * 100) / 100 : config.agencyMonthlyPrice,
      annualDiscountPct: cycle === "annual" ? 17 : 0,
      checkoutUrl: config.agencyMonthlyCheckoutUrl,
      planTitle: cycle === "annual" ? "Plano Agência (Anual)" : "Plano Agência (Mensal)",
    };
  }

  const amountBrl = cycle === "annual" ? config.proAnnualPrice : config.proMonthlyPrice;
  const monthlyEquivalentBrl =
    cycle === "annual"
      ? Math.round((config.proAnnualPrice / 12) * 100) / 100
      : config.proMonthlyPrice;
  const fullYear = config.proMonthlyPrice * 12;
  const annualDiscountPct =
    cycle === "annual" && fullYear > 0 && config.proAnnualPrice < fullYear
      ? Math.round(((fullYear - config.proAnnualPrice) / fullYear) * 100)
      : 0;

  return {
    amountBrl,
    monthlyEquivalentBrl,
    annualDiscountPct,
    checkoutUrl: cycle === "annual" ? config.proAnnualCheckoutUrl : config.proMonthlyCheckoutUrl,
    planTitle: cycle === "annual" ? "Plano Pro (Anual)" : "Plano Pro (Mensal)",
  };
}

export function isBootstrapAdminEmail(email: string | null | undefined, emailVerified?: boolean): boolean {
  if (!email || !emailVerified) return false;
  return email.trim().toLowerCase() === ADMIN_BOOTSTRAP_EMAIL;
}
