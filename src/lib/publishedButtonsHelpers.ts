import type { QuickActionCategory } from "./quickActionsEngine";

export type PublishedButtonCategory = Exclude<QuickActionCategory, "todos" | "skill">;

export interface PublishedCorteVibeButton {
  id: string;
  title: string;
  category: PublishedButtonCategory;
  promptText: string;
  sourcePack: string;
  active: boolean;
  createdBy: string;
}

export const VALID_PUBLISHED_BUTTON_CATEGORIES = new Set<PublishedButtonCategory>([
  "ganchos",
  "montagem",
  "legendas",
  "roteiro",
  "motion",
  "revisao",
]);

/**
 * Generates a Firestore-safe document ID matching ^[a-zA-Z0-9_\-]+$ (1..64 chars).
 */
export function sanitizePublishedButtonId(raw: string, fallbackIndex = 0): string {
  const normalized = raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 44);

  const suffix = Math.abs(
    raw.split("").reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) | 0, fallbackIndex + 7)
  )
    .toString(36)
    .slice(0, 8);

  const combined = `${normalized || "btn"}-${suffix}`.replace(/[^a-zA-Z0-9_-]/g, "");
  return combined.slice(0, 64) || `btn-${Date.now().toString(36)}`;
}

/**
 * Automatically maps an imported button title/prompt into one of the 6 CorteVibe categories.
 */
export function inferButtonCategory(
  title: string,
  promptText: string
): PublishedButtonCategory {
  const haystack = `${title} ${promptText}`.toLowerCase();
  if (/(gancho|hook|abertura|reten[cç][aã]o|caixa)/i.test(haystack)) return "ganchos";
  if (/(legenda|palavra|caption|fonte|tipografia|lettering)/i.test(haystack)) return "legendas";
  if (/(corte|pausa|bruto|ritmo|podcast|respiro|montagem)/i.test(haystack)) return "montagem";
  if (/(roteiro|copy|an[uú]ncio|carrossel|post|cta|oferta)/i.test(haystack)) return "roteiro";
  if (/(revis[aã]o|auditoria|export|corrig|ajuste|erro)/i.test(haystack)) return "revisao";
  return "motion";
}

export function clampPublishedString(
  val: string,
  minLen: number,
  maxLen: number,
  fallback: string
): string {
  const clean = val.replace(/\s+/g, " ").trim();
  if (clean.length < minLen) return fallback.slice(0, maxLen);
  return clean.slice(0, maxLen);
}
