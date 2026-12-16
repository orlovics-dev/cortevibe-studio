import type {
  ChartType,
  DataTableRow,
  DataVizSpec,
  EditingModel,
  HighlightPhrase,
  PreviewCaptionCue,
  TimelineCut,
  UserPlan,
} from "./types";

export const MAX_SOCIAL_CLIP_SECONDS = 60;

/**
 * Formats seconds as MM:SS for timeline and tabular display.
 */
export function formatTimecode(seconds: number): string {
  const safe = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

/**
 * Enforces the 60-second highlight window limit for social video cuts & cards.
 */
export function clampClipDuration(durationSec: number): number {
  if (!Number.isFinite(durationSec) || durationSec <= 0) return 30;
  return Math.min(MAX_SOCIAL_CLIP_SECONDS, Math.max(5, Math.round(durationSec)));
}

/**
 * Checks whether a user plan grants access to a given editing model tier.
 */
export function canAccessModel(modelTier: UserPlan, userPlan: UserPlan): boolean {
  if (modelTier === "free") return true;
  if (modelTier === "pro") return userPlan === "pro" || userPlan === "agency";
  return userPlan === "agency";
}

/**
 * Splits a quote or caption into segments so the highlighted words receive distinct lettering styling.
 */
export interface PhraseSegment {
  text: string;
  highlighted: boolean;
}

export function splitHighlightPhrase(phrase: string, highlightWords: string): PhraseSegment[] {
  const cleanPhrase = phrase.trim();
  const cleanHighlight = highlightWords.trim();
  if (!cleanPhrase) return [];
  if (!cleanHighlight) return [{ text: cleanPhrase, highlighted: false }];

  const lowerPhrase = cleanPhrase.toLowerCase();
  const lowerHighlight = cleanHighlight.toLowerCase();
  const idx = lowerPhrase.indexOf(lowerHighlight);

  if (idx === -1) {
    // Fallback: highlight last 2 words if exact substring isn't matched
    const words = cleanPhrase.split(/\s+/);
    if (words.length <= 2) {
      return [{ text: cleanPhrase, highlighted: true }];
    }
    const splitIndex = Math.max(1, words.length - 2);
    return [
      { text: `${words.slice(0, splitIndex).join(" ")} `, highlighted: false },
      { text: words.slice(splitIndex).join(" "), highlighted: true },
    ];
  }

  const segments: PhraseSegment[] = [];
  if (idx > 0) {
    segments.push({ text: cleanPhrase.slice(0, idx), highlighted: false });
  }
  segments.push({
    text: cleanPhrase.slice(idx, idx + cleanHighlight.length),
    highlighted: true,
  });
  const afterIdx = idx + cleanHighlight.length;
  if (afterIdx < cleanPhrase.length) {
    segments.push({ text: cleanPhrase.slice(afterIdx), highlighted: false });
  }
  return segments;
}

/**
 * Returns the active preview caption cue for a given playback time.
 */
export function getActiveCueAtTime(
  cues: PreviewCaptionCue[],
  currentTimeSec: number
): PreviewCaptionCue | null {
  if (cues.length === 0) return null;
  const match = cues.find((c) => currentTimeSec >= c.startSec && currentTimeSec < c.endSec);
  return match ?? cues[cues.length - 1];
}

/**
 * Returns the active timeline cut at a given playback second.
 */
export function getActiveCutAtTime(cuts: TimelineCut[], currentTimeSec: number): TimelineCut | null {
  if (cuts.length === 0) return null;
  return (
    cuts.find((c) => currentTimeSec >= c.startSec && currentTimeSec <= c.endSec) ?? cuts[0]
  );
}

/**
 * Builds deterministic initial cuts & highlights for a chosen editing model so the studio works immediately.
 */
export function buildInitialEditsForModel(model: EditingModel): {
  cuts: TimelineCut[];
  highlights: HighlightPhrase[];
  summary: string;
} {
  const cuts: TimelineCut[] = [
    {
      id: `${model.id}-cut-1`,
      startSec: 0,
      endSec: 8,
      label: "Abertura / Gancho",
      action: model.rules[0] ?? "Corte inicial imediato",
      pacing: model.paceLabel,
    },
    {
      id: `${model.id}-cut-2`,
      startSec: 8,
      endSec: 22,
      label: "Desenvolvimento Central",
      action: model.rules[1] ?? "Zoom suave e legenda ativa",
      pacing: model.paceLabel,
    },
    {
      id: `${model.id}-cut-3`,
      startSec: 22,
      endSec: 36,
      label: "Frase de Impacto",
      action: model.rules[2] ?? "Lettering de destaque na tela",
      pacing: "Ênfase",
    },
    {
      id: `${model.id}-cut-4`,
      startSec: 36,
      endSec: 45,
      label: "Fechamento & Card",
      action: model.rules[3] ?? "Frame limpo para card social",
      pacing: "Conclusão",
    },
  ];

  const highlights: HighlightPhrase[] = [
    {
      id: `${model.id}-hl-1`,
      timestampSec: 24,
      phrase: model.demoCardQuote,
      highlightWords: model.demoCardHighlight,
      kicker: model.previewCues[0]?.kicker ?? model.name.toUpperCase(),
      reason: `Frase âncora ideal para o estilo ${model.name} e card de impacto.`,
    },
    ...model.previewCues.slice(0, 3).map((cue, index) => ({
      id: `${model.id}-hl-${index + 2}`,
      timestampSec: Math.min(42, 6 + index * 12),
      phrase: cue.phrase,
      highlightWords: cue.highlightWords,
      kicker: cue.kicker,
      reason: `Momento de alta retenção sugerido pelas regras de ${model.name}.`,
    })),
  ];

  return {
    cuts,
    highlights,
    summary: `Edição estruturada no modelo ${model.name} (${model.paceLabel}) com foco em clipes de até 60 segundos e card de impacto.`,
  };
}

/**
 * Pure Data Visualization & Table helpers
 */
export function normalizeChartType(raw: string | undefined): ChartType {
  const valid: ChartType[] = [
    "bar",
    "segmented-blocks",
    "arrow-bars",
    "horizontal",
    "stacked-horizontal",
    "donut",
    "pie-exploded",
    "nightingale",
    "concentric-rings",
    "area",
    "line-nodes",
    "lollipop-curve",
    "combo-bar-line",
    "triangle-peaks",
    "radial",
    "funnel",
    "pyramid",
    "isometric-3d",
    "cylinders-3d",
    "radar-blob",
  ];
  if (raw && valid.includes(raw as ChartType)) {
    return raw as ChartType;
  }
  return "bar";
}

export function getTableSummary(rows: DataTableRow[]): {
  primaryTotal: number;
  secondaryTotal: number;
  primaryAverage: number;
  maxValue: number;
} {
  if (rows.length === 0) {
    return { primaryTotal: 0, secondaryTotal: 0, primaryAverage: 0, maxValue: 100 };
  }
  const primaryTotal = rows.reduce((sum, r) => sum + (Number(r.primary) || 0), 0);
  const secondaryTotal = rows.reduce((sum, r) => sum + (Number(r.secondary) || 0), 0);
  const maxValue = Math.max(
    1,
    ...rows.map((r) => Math.max(Number(r.primary) || 0, Number(r.secondary) || 0))
  );
  return {
    primaryTotal: Math.round(primaryTotal * 10) / 10,
    secondaryTotal: Math.round(secondaryTotal * 10) / 10,
    primaryAverage: Math.round((primaryTotal / rows.length) * 10) / 10,
    maxValue,
  };
}

export function updateTableRow(
  rows: DataTableRow[],
  rowId: string,
  patch: Partial<Omit<DataTableRow, "id">>
): DataTableRow[] {
  return rows.map((row) => (row.id === rowId ? { ...row, ...patch } : row));
}

export function addTableRow(rows: DataTableRow[], label = "Novo item"): DataTableRow[] {
  const nextIndex = rows.length + 1;
  return [
    ...rows,
    {
      id: `row-${Date.now()}-${nextIndex}`,
      label: `${label} ${nextIndex}`,
      primary: 50,
      secondary: 40,
      note: "Editável",
    },
  ];
}

export function removeTableRow(rows: DataTableRow[], rowId: string): DataTableRow[] {
  if (rows.length <= 1) return rows;
  return rows.filter((r) => r.id !== rowId);
}

export function sortTableRows(
  rows: DataTableRow[],
  key: "label" | "primary" | "secondary",
  direction: "asc" | "desc"
): DataTableRow[] {
  return [...rows].sort((a, b) => {
    if (key === "label") {
      return direction === "asc"
        ? a.label.localeCompare(b.label, "pt-BR")
        : b.label.localeCompare(a.label, "pt-BR");
    }
    return direction === "asc" ? a[key] - b[key] : b[key] - a[key];
  });
}

export function tableToCsv(spec: DataVizSpec): string {
  const escapeCell = (val: string | number) => {
    const str = String(val).replace(/"/g, '""');
    return /[",\n;]/.test(str) ? `"${str}"` : str;
  };
  const header = spec.columns.map(escapeCell).join(",");
  const body = spec.rows
    .map((r) => [r.label, r.primary, r.secondary, r.note].map(escapeCell).join(","))
    .join("\n");
  return `${header}\n${body}`;
}

export function computeDonutPercentages(rows: DataTableRow[]): Array<{
  id: string;
  label: string;
  value: number;
  percent: number;
}> {
  const total = rows.reduce((sum, r) => sum + Math.max(0, Number(r.primary) || 0), 0);
  if (total <= 0) {
    return rows.map((r) => ({ id: r.id, label: r.label, value: 0, percent: 0 }));
  }
  return rows.map((r) => {
    const value = Math.max(0, Number(r.primary) || 0);
    return {
      id: r.id,
      label: r.label,
      value,
      percent: Math.round((value / total) * 100),
    };
  });
}

export interface VideoRenderCue {
  startSec: number;
  endSec: number;
  kicker: string;
  phrase: string;
  highlightWords: string;
  cutLabel: string;
  zoomFrom: number;
  zoomTo: number;
}

/**
 * Finds the active highlight phrase synced to the video's current playback timestamp.
 * Strictly returns null outside spoken [timestampSec, endSec) windows so stale or
 * future captions never appear over unrelated audio.
 */
export function getActiveHighlightAtTime(
  highlights: HighlightPhrase[],
  currentTimeSec: number,
  syncOffsetSec = 0
): HighlightPhrase | null {
  if (highlights.length === 0) return null;
  const adjustedTime = currentTimeSec - syncOffsetSec;
  if (!Number.isFinite(adjustedTime)) return null;

  const sorted = [...highlights].sort((a, b) => a.timestampSec - b.timestampSec);

  for (let i = 0; i < sorted.length; i++) {
    const curr = sorted[i];
    const nextStart = sorted[i + 1]?.timestampSec;
    const rawEnd =
      typeof curr.endSec === "number" && curr.endSec > curr.timestampSec
        ? curr.endSec
        : nextStart !== undefined
          ? Math.min(nextStart, curr.timestampSec + 4.5)
          : curr.timestampSec + 4.5;

    // Never let a caption spill past the next caption's start
    const windowEnd =
      nextStart !== undefined && nextStart > curr.timestampSec
        ? Math.min(rawEnd, nextStart)
        : rawEnd;

    if (adjustedTime >= curr.timestampSec - 0.05 && adjustedTime < windowEnd) {
      return curr;
    }
  }

  return null;
}

/**
 * Parses timestamped transcript lines like "[00:02.5 - 00:05.8] Texto falado" or "[00:02] Texto".
 */
export interface ParsedTranscriptSegment {
  startSec: number;
  endSec: number;
  text: string;
}

export function parseTimestampedTranscript(
  raw: string,
  maxDurationSec: number
): ParsedTranscriptSegment[] {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const toSec = (mm: string, ss: string) => {
    const mins = Number(mm) || 0;
    const secs = Number(ss.replace(",", ".")) || 0;
    return Math.max(0, Math.min(maxDurationSec, mins * 60 + secs));
  };

  const parsed: Array<{ startSec: number; endSec: number | null; text: string }> = [];
  const rangeRegex =
    /^\[?(\d{1,2}):(\d{2}(?:[.,]\d+)?)\s*(?:-|–|—|->|a)\s*(\d{1,2}):(\d{2}(?:[.,]\d+)?)\]?\s*[-:]?\s*(.+)$/i;
  const singleRegex = /^\[?(\d{1,2}):(\d{2}(?:[.,]\d+)?)\]?\s*[-:]?\s*(.+)$/;

  for (const line of lines) {
    const rm = line.match(rangeRegex);
    if (rm) {
      const startSec = toSec(rm[1], rm[2]);
      const endSec = toSec(rm[3], rm[4]);
      const text = rm[5].trim();
      if (text) {
        parsed.push({
          startSec,
          endSec: endSec > startSec ? endSec : null,
          text,
        });
      }
      continue;
    }
    const sm = line.match(singleRegex);
    if (sm) {
      const startSec = toSec(sm[1], sm[2]);
      const text = sm[3].trim();
      if (text) {
        parsed.push({ startSec, endSec: null, text });
      }
    }
  }

  if (parsed.length === 0) return [];
  parsed.sort((a, b) => a.startSec - b.startSec);

  return parsed.map((item, idx) => {
    const nextStart = parsed[idx + 1]?.startSec;
    const fallbackEnd =
      nextStart !== undefined && nextStart > item.startSec
        ? Math.min(nextStart, item.startSec + 4.5)
        : Math.min(maxDurationSec, item.startSec + 3.5);
    const endSec =
      item.endSec !== null && item.endSec > item.startSec
        ? Math.min(maxDurationSec, nextStart !== undefined && nextStart > item.startSec ? Math.min(item.endSec, nextStart) : item.endSec)
        : fallbackEnd;
    return {
      startSec: Math.round(item.startSec * 100) / 100,
      endSec: Math.round(Math.max(item.startSec + 0.4, endSec) * 100) / 100,
      text: item.text,
    };
  });
}

/**
 * Builds deterministic timed cues for rendering the final edited vertical video (up to 60s).
 * When highlights have real spoken timestamps (endSec > timestampSec), preserves their EXACT
 * audio-synced windows without remapping them into artificial even slices.
 */
export function buildVideoRenderScript(
  highlights: HighlightPhrase[],
  cuts: TimelineCut[],
  targetDurationSec: number,
  isFastPaced: boolean,
  syncOffsetSec = 0
): VideoRenderCue[] {
  const safeDuration = Math.min(
    MAX_SOCIAL_CLIP_SECONDS,
    Math.max(1, Number.isFinite(targetDurationSec) && targetDurationSec > 0 ? targetDurationSec : 30)
  );
  if (highlights.length === 0) {
    return [];
  }

  const sorted = [...highlights].sort((a, b) => a.timestampSec - b.timestampSec);
  const hasExplicitTiming = sorted.some(
    (h) => typeof h.endSec === "number" && h.endSec > h.timestampSec
  );

  if (hasExplicitTiming) {
    const cues: VideoRenderCue[] = [];
    for (let idx = 0; idx < sorted.length; idx++) {
      const hl = sorted[idx];
      const shiftedStart = hl.timestampSec + syncOffsetSec;
      const nextStart =
        idx < sorted.length - 1 ? sorted[idx + 1].timestampSec + syncOffsetSec : safeDuration;
      const rawEnd =
        typeof hl.endSec === "number" && hl.endSec > hl.timestampSec
          ? hl.endSec + syncOffsetSec
          : Math.min(nextStart, shiftedStart + 4);

      if (shiftedStart >= safeDuration || rawEnd <= 0) continue;

      const startSec = Math.max(0, Math.round(shiftedStart * 100) / 100);
      const boundedEnd = Math.min(
        safeDuration,
        nextStart > startSec ? Math.min(rawEnd, nextStart) : rawEnd
      );
      const endSec = Math.max(startSec + 0.35, Math.round(boundedEnd * 100) / 100);

      const cut =
        cuts.find((c) => startSec >= c.startSec && startSec < c.endSec) ??
        cuts[idx % Math.max(1, cuts.length)];
      const zoomFrom = idx % 2 === 0 ? 1.0 : isFastPaced ? 1.07 : 1.04;
      const zoomTo = idx % 2 === 0 ? (isFastPaced ? 1.08 : 1.05) : 1.0;

      cues.push({
        startSec,
        endSec,
        kicker: hl.kicker,
        phrase: hl.phrase,
        highlightWords: hl.highlightWords,
        cutLabel: cut?.label ?? `Bloco ${idx + 1}`,
        zoomFrom,
        zoomTo,
      });
    }
    return cues;
  }

  // Fallback for template/demo highlights without explicit endSec
  const count = sorted.length;
  const sliceLen = safeDuration / count;

  return sorted.map((hl, idx) => {
    const startSec = Math.round(idx * sliceLen * 10) / 10;
    const endSec =
      idx === count - 1
        ? safeDuration
        : Math.round((idx + 1) * sliceLen * 10) / 10;
    const cut = cuts[idx % Math.max(1, cuts.length)];
    const zoomFrom = idx % 2 === 0 ? 1.0 : isFastPaced ? 1.07 : 1.04;
    const zoomTo = idx % 2 === 0 ? (isFastPaced ? 1.08 : 1.05) : 1.0;
    return {
      startSec,
      endSec,
      kicker: hl.kicker,
      phrase: hl.phrase,
      highlightWords: hl.highlightWords,
      cutLabel: cut?.label ?? `Bloco ${idx + 1}`,
      zoomFrom,
      zoomTo,
    };
  });
}

/**
 * Guarantees that both live preview and exported 1080p video always have usable timed captions:
 * 1) Uses real `highlights` whenever available.
 * 2) If `highlights` is empty (e.g. uploaded video before AI finishes or manual script typed),
 *    derives timed captions from `transcript` (timestamped lines or sentence chunks).
 * 3) Otherwise falls back to clean sample cues from the active model/lettering so selecting
 *    any caption style immediately previews and renders with captions.
 */
export function resolveEffectiveHighlights(
  highlights: HighlightPhrase[],
  transcript: string,
  model: EditingModel,
  durationSec: number,
  fallbackSampleText?: string,
  fallbackSampleHighlight?: string
): HighlightPhrase[] {
  const validExisting = highlights.filter((h) => h.phrase.trim().length > 0);
  if (validExisting.length > 0) {
    return validExisting;
  }

  const safeDur = Math.min(
    MAX_SOCIAL_CLIP_SECONDS,
    Math.max(4, Number.isFinite(durationSec) && durationSec > 0 ? durationSec : 30)
  );

  const cleanTranscript = transcript.trim();
  if (cleanTranscript.length > 0) {
    // 1. Try explicit timestamped transcript lines first
    const timed = parseTimestampedTranscript(cleanTranscript, safeDur);
    if (timed.length > 0) {
      return timed.map((seg, idx) => {
        const words = seg.text.split(/\s+/).filter(Boolean);
        return {
          id: `transcript-hl-${idx}`,
          timestampSec: seg.startSec,
          endSec: seg.endSec,
          phrase: seg.text,
          highlightWords: words.slice(-Math.min(2, words.length)).join(" "),
          kicker: "",
          reason: "",
        };
      });
    }

    // 2. Otherwise split plain text into punchy readable caption chunks across the clip
    const rawChunks = cleanTranscript
      .split(/(?<=[.!?])\s+|\r?\n+/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 2);

    const chunks: string[] = [];
    for (const chunk of rawChunks) {
      const words = chunk.split(/\s+/).filter(Boolean);
      if (words.length <= 9) {
        chunks.push(chunk);
      } else {
        for (let i = 0; i < words.length; i += 7) {
          chunks.push(words.slice(i, i + 7).join(" "));
        }
      }
    }

    const usable = chunks.slice(0, 12);
    if (usable.length > 0) {
      const slice = safeDur / usable.length;
      return usable.map((phrase, idx) => {
        const startSec = Math.round(idx * slice * 10) / 10;
        const endSec =
          idx === usable.length - 1
            ? safeDur
            : Math.round((idx + 1) * slice * 10) / 10;
        const words = phrase.split(/\s+/).filter(Boolean);
        return {
          id: `auto-script-hl-${idx}`,
          timestampSec: startSec,
          endSec: Math.max(startSec + 0.6, endSec),
          phrase,
          highlightWords: words.slice(-Math.min(2, words.length)).join(" "),
          kicker: "",
          reason: "",
        };
      });
    }
  }

  // 3. Last-resort fallback: clean model preview cues or lettering sample so selected caption style ALWAYS renders
  if (model.previewCues.length > 0) {
    const cues = model.previewCues.slice(0, 4);
    const slice = safeDur / cues.length;
    return cues.map((cue, idx) => {
      const startSec = Math.round(idx * slice * 10) / 10;
      const endSec =
        idx === cues.length - 1 ? safeDur : Math.round((idx + 1) * slice * 10) / 10;
      return {
        id: `preview-fallback-hl-${idx}`,
        timestampSec: startSec,
        endSec: Math.max(startSec + 0.8, endSec),
        phrase: cue.phrase,
        highlightWords: cue.highlightWords,
        kicker: "",
        reason: "",
      };
    });
  }

  const samplePhrase = (fallbackSampleText || model.demoCardQuote || "Legenda pronta").trim();
  const sampleHl = (fallbackSampleHighlight || model.demoCardHighlight || "").trim();
  return [
    {
      id: "lettering-fallback-hl-0",
      timestampSec: 0,
      endSec: safeDur,
      phrase: samplePhrase,
      highlightWords: sampleHl,
      kicker: "",
      reason: "",
    },
  ];
}

/**
 * Safely parses an API response body as JSON, preventing raw syntax crashes like
 * `Unexpected token '<', "<!doctype "... is not valid JSON` when a proxy or server
 * returns an HTML error page (e.g. 413 Payload Too Large, 502/504 timeout, or SPA fallback).
 */
export function parseApiJsonResponse<T extends Record<string, unknown>>(
  rawText: string,
  status: number,
  ok: boolean
): { data: T | null; error: string | null } {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return {
      data: null,
      error:
        status === 504 || status === 502 || status === 503
          ? "O servidor demorou para responder a transcrição. Aguarde alguns segundos e clique em transcrever novamente."
          : "O servidor retornou uma resposta vazia. Tente novamente em instantes.",
    };
  }

  const looksLikeHtml = /^<!doctype\s+html/i.test(trimmed) || /^<html[\s>]/i.test(trimmed) || trimmed.startsWith("<");
  if (looksLikeHtml) {
    if (status === 413) {
      return {
        data: null,
        error:
          "O arquivo de áudio ficou acima do limite de envio. Envie um clipe de até 60 segundos ou menor em tamanho.",
      };
    }
    if (status === 502 || status === 503 || status === 504) {
      return {
        data: null,
        error:
          "A transcrição demorou mais que o tempo limite do servidor. Clique novamente para tentar de novo — o áudio já está pronto.",
      };
    }
    return {
      data: null,
      error:
        "O servidor de análise estava reiniciando ou indisponível no momento. Aguarde alguns segundos e clique em transcrever novamente.",
    };
  }

  try {
    const parsed = JSON.parse(trimmed) as T;
    if (!ok) {
      const msg =
        typeof parsed?.error === "string" && parsed.error.trim()
          ? parsed.error.trim()
          : `Erro ao processar requisição (HTTP ${status}). Tente novamente em instantes.`;
      return { data: null, error: msg };
    }
    return { data: parsed, error: null };
  } catch {
    return {
      data: null,
      error:
        status === 413
          ? "O arquivo enviado ficou acima do limite aceito. Tente um vídeo mais curto (até 60s)."
          : "Resposta inesperada do servidor durante a transcrição. Tente novamente em alguns segundos.",
    };
  }
}
