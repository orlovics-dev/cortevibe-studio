import { useId } from "react";
import { getLetteringById } from "../lib/catalog";
import { splitHighlightPhrase } from "../lib/studioEngine";
import type { LetteringStyleId } from "../lib/types";

interface LetteringOverlayProps {
  letteringId: LetteringStyleId;
  kicker?: string;
  phrase: string;
  highlightWords: string;
  author?: string;
  compact?: boolean;
  animatedKey?: string | number;
  customFontFamily?: string;
}

function splitTwoLines(phrase: string, highlightWords: string): { top: string; bottom: string } {
  const clean = phrase.trim();
  const hl = highlightWords.trim();
  if (hl) {
    const idx = clean.toLowerCase().indexOf(hl.toLowerCase());
    if (idx > 0) {
      const before = clean.slice(0, idx).trim();
      const rest = clean.slice(idx).trim();
      if (before && rest) return { top: before, bottom: rest };
    } else if (idx === 0 && hl.length < clean.length) {
      const rest = clean.slice(hl.length).trim();
      if (rest) return { top: clean.slice(0, hl.length).trim(), bottom: rest };
    }
  }
  const words = clean.split(/\s+/);
  if (words.length <= 1) return { top: clean, bottom: "" };
  const mid = Math.max(1, Math.floor(words.length / 2));
  return {
    top: words.slice(0, mid).join(" "),
    bottom: words.slice(mid).join(" "),
  };
}

function splitThreeBands(
  phrase: string,
  highlightWords: string
): { top: string; middle: string; bottom: string } {
  const clean = phrase.trim();
  const hl = highlightWords.trim();
  if (hl) {
    const idx = clean.toLowerCase().indexOf(hl.toLowerCase());
    if (idx >= 0) {
      const before = clean.slice(0, idx).trim();
      const match = clean.slice(idx, idx + hl.length).trim();
      const after = clean.slice(idx + hl.length).trim();
      if (before || after) {
        return { top: before, middle: match, bottom: after };
      }
    }
  }
  const words = clean.split(/\s+/);
  if (words.length === 1) return { top: "", middle: words[0], bottom: "" };
  if (words.length === 2) return { top: words[0], middle: words[1], bottom: "" };
  const firstCut = Math.max(1, Math.floor(words.length / 3));
  const secondCut = Math.max(firstCut + 1, Math.ceil((words.length * 2) / 3));
  return {
    top: words.slice(0, firstCut).join(" "),
    middle: words.slice(firstCut, secondCut).join(" "),
    bottom: words.slice(secondCut).join(" "),
  };
}

function splitStackedRows(phrase: string, maxRows = 4): string[] {
  const words = phrase.trim().split(/\s+/).filter(Boolean);
  if (words.length <= maxRows) return words;
  const rows: string[] = [];
  const perRow = Math.ceil(words.length / maxRows);
  for (let i = 0; i < words.length; i += perRow) {
    rows.push(words.slice(i, i + perRow).join(" "));
  }
  return rows;
}

export function LetteringOverlay({
  letteringId,
  kicker,
  phrase,
  highlightWords,
  author,
  compact = false,
  animatedKey,
  customFontFamily,
}: LetteringOverlayProps) {
  const arcPathId = useId();
  const style = getLetteringById(letteringId);
  const segments = splitHighlightPhrase(phrase, highlightWords);
  const customFont = customFontFamily?.trim() ? customFontFamily.trim() : undefined;
  const pickFont = (fallback: string) => (customFont ? `'${customFont}', ${fallback}` : fallback);

  // --- 8 MOGRT Caption Styles ---
  // M1. Marca-Texto Editorial (DM Sans + italic serif inside solid red highlighter block)
  if (style.fontStyle === "mogrt-marca-texto") {
    return (
      <div
        key={animatedKey}
        className="animate-caption-pop flex flex-col items-center text-center select-none max-w-full"
      >
        <p
          className={`font-semibold leading-[1.28] tracking-[-0.015em] drop-shadow-[0_4px_14px_rgba(0,0,0,0.88)] ${
            compact ? "text-base sm:text-lg" : "text-2xl sm:text-3xl"
          }`}
          style={{ fontFamily: pickFont("'DM Sans', sans-serif"), color: "#FFFFFF" }}
        >
          {segments.map((seg, i) =>
            seg.highlighted ? (
              <span
                key={i}
                className="inline-block italic font-bold px-2 py-0.5 mx-0.5 rounded-[3px] shadow-[0_4px_16px_rgba(225,29,72,0.55)]"
                style={{
                  fontFamily: customFont
                    ? `'${customFont}', 'Times New Roman', serif`
                    : "'Times New Roman', 'Playfair Display', Georgia, serif",
                  backgroundColor: "#E11D48",
                  color: "#FFFFFF",
                }}
              >
                {seg.text}
              </span>
            ) : (
              <span key={i}>{seg.text}</span>
            )
          )}
        </p>
      </div>
    );
  }

  // M2. Círculo Caneta Editorial (DM Sans + italic serif encircled by hand-drawn red oval loop)
  if (style.fontStyle === "mogrt-circulo-caneta") {
    return (
      <div
        key={animatedKey}
        className="animate-caption-pop flex flex-col items-center text-center select-none max-w-full"
      >
        <p
          className={`font-semibold leading-[1.36] tracking-[-0.015em] drop-shadow-[0_4px_14px_rgba(0,0,0,0.9)] ${
            compact ? "text-base sm:text-lg" : "text-2xl sm:text-3xl"
          }`}
          style={{ fontFamily: pickFont("'DM Sans', sans-serif"), color: "#FFFFFF" }}
        >
          {segments.map((seg, i) =>
            seg.highlighted ? (
              <span
                key={i}
                className="relative inline-block italic font-bold px-2.5 py-0.5 mx-0.5"
                style={{
                  fontFamily: customFont
                    ? `'${customFont}', 'Times New Roman', serif`
                    : "'Times New Roman', 'Playfair Display', Georgia, serif",
                  color: "#FFFFFF",
                }}
              >
                <span className="relative z-10">{seg.text}</span>
                <svg
                  viewBox="0 0 180 64"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-x-1.5 -inset-y-1 w-[calc(100%+12px)] h-[calc(100%+8px)] overflow-visible"
                >
                  <path
                    d="M 16,36 C 10,12 64,4 114,7 C 160,10 176,24 166,42 C 156,58 92,62 42,56 C 14,52 6,36 22,22"
                    fill="none"
                    stroke="#EF4444"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            ) : (
              <span key={i}>{seg.text}</span>
            )
          )}
        </p>
      </div>
    );
  }

  // M3. Moderno Wide (Hanson Bold / Syne wide uppercase with subtle hollow echo + white/orange split)
  if (style.fontStyle === "mogrt-moderno-wide") {
    const { top, bottom } = splitTwoLines(phrase, highlightWords);
    return (
      <div
        key={animatedKey}
        className="animate-caption-pop flex flex-col items-center text-center leading-[0.98] gap-0.5 select-none max-w-full"
      >
        <span
          aria-hidden="true"
          className={`uppercase font-extrabold tracking-[0.08em] opacity-30 truncate max-w-full ${
            compact ? "text-xs" : "text-lg"
          }`}
          style={{
            fontFamily: pickFont("'Hanson Bold', 'Syne', sans-serif"),
            color: "transparent",
            WebkitTextStroke: "1px rgba(255,255,255,0.85)",
          }}
        >
          {(top || phrase).toUpperCase()}
        </span>
        {top && (
          <span
            className={`uppercase font-extrabold tracking-[0.06em] drop-shadow-[0_4px_14px_rgba(0,0,0,0.92)] ${
              compact ? "text-base sm:text-lg" : "text-2xl sm:text-3xl"
            }`}
            style={{
              fontFamily: pickFont("'Hanson Bold', 'Syne', sans-serif"),
              color: "#FFFFFF",
            }}
          >
            {top}
          </span>
        )}
        {bottom && (
          <span
            className={`uppercase font-extrabold tracking-[0.06em] drop-shadow-[0_6px_18px_rgba(249,115,22,0.45)] ${
              compact ? "text-lg sm:text-xl" : "text-3xl sm:text-4xl"
            }`}
            style={{
              fontFamily: pickFont("'Hanson Bold', 'Syne', sans-serif"),
              color: "#F97316",
            }}
          >
            {bottom}
          </span>
        )}
      </div>
    );
  }

  // M4. Typo Pop Inclinado (Bold italic slanted amber popping title + crisp Roboto subtitle)
  if (style.fontStyle === "mogrt-typo-pop") {
    const { top, bottom } = splitTwoLines(phrase, highlightWords);
    return (
      <div
        key={animatedKey}
        className="animate-caption-pop flex flex-col items-center text-center gap-1 select-none max-w-full"
      >
        {top && (
          <span
            className={`italic -skew-x-6 font-black uppercase tracking-tight leading-[0.96] drop-shadow-[0_6px_16px_rgba(0,0,0,0.9)] ${
              compact ? "text-xl sm:text-2xl" : "text-4xl sm:text-5xl"
            }`}
            style={{
              fontFamily: pickFont("'Montserrat', 'Bebas Neue', sans-serif"),
              color: "#F59E0B",
            }}
          >
            {top}
          </span>
        )}
        {bottom && (
          <span
            className={`font-bold tracking-[0.08em] uppercase px-2.5 py-0.5 rounded bg-black/55 border border-white/15 drop-shadow ${
              compact ? "text-[11px] sm:text-xs" : "text-sm sm:text-base"
            }`}
            style={{
              fontFamily: pickFont("'Roboto', 'Montserrat', sans-serif"),
              color: "#FFFFFF",
            }}
          >
            {bottom}
          </span>
        )}
      </div>
    );
  }

  // M5. Minimal Destaque (Crisp bold Montserrat white + emerald highlighted keyword + accent bar)
  if (style.fontStyle === "mogrt-minimal-verde") {
    return (
      <div
        key={animatedKey}
        className="animate-caption-pop flex flex-col items-center text-center gap-1.5 select-none max-w-full"
      >
        <p
          className={`font-extrabold leading-[1.18] tracking-[-0.02em] drop-shadow-[0_4px_14px_rgba(0,0,0,0.92)] ${
            compact ? "text-base sm:text-lg" : "text-2xl sm:text-3xl"
          }`}
          style={{ fontFamily: pickFont("'Montserrat', sans-serif"), color: "#FFFFFF" }}
        >
          {segments.map((seg, i) => (
            <span
              key={i}
              style={{ color: seg.highlighted ? "#34D399" : "#FFFFFF" }}
            >
              {seg.text}
            </span>
          ))}
        </p>
        <div
          aria-hidden="true"
          className={`rounded-full bg-[#34D399] shadow-[0_0_12px_rgba(52,211,153,0.7)] ${
            compact ? "h-0.5 w-12" : "h-1 w-20"
          }`}
        />
      </div>
    );
  }

  // M6. RGB Explosivo (Glitch) (Heavy Uni Sans / Montserrat uppercase with cyan & magenta chromatic split)
  if (style.fontStyle === "mogrt-rgb-glitch") {
    const rows = splitStackedRows(phrase, 3);
    const hlLower = highlightWords.trim().toLowerCase();
    return (
      <div
        key={animatedKey}
        className="animate-caption-pop flex flex-col items-center text-center leading-[0.94] gap-0.5 select-none max-w-full"
      >
        {rows.map((row, idx) => {
          const isHl =
            (hlLower && row.toLowerCase().includes(hlLower)) ||
            (!hlLower && idx === rows.length - 1);
          return (
            <span
              key={idx}
              className={`uppercase font-black tracking-[0.04em] ${
                compact ? "text-xl sm:text-2xl" : "text-4xl sm:text-5xl"
              }`}
              style={{
                fontFamily: pickFont("'Uni Sans', 'Montserrat', sans-serif"),
                color: isHl ? "#FFFFFF" : "#F8FAFC",
                textShadow: isHl
                  ? "-3px 0 #FF2A6D, 3px 0 #05D9E8, 0 5px 18px rgba(0,0,0,0.9)"
                  : "-2px 0 rgba(255,42,109,0.9), 2px 0 rgba(5,217,232,0.9), 0 4px 14px rgba(0,0,0,0.85)",
              }}
            >
              {row}
            </span>
          );
        })}
      </div>
    );
  }

  // M7. Caixa Minimal (Objective) (Editorial thin rules + solid inverted highlight block)
  if (style.fontStyle === "mogrt-caixa-minimal") {
    const { top, bottom } = splitTwoLines(phrase, highlightWords);
    return (
      <div
        key={animatedKey}
        className="animate-caption-pop flex flex-col items-center text-center gap-1.5 select-none max-w-full"
      >
        <div aria-hidden="true" className={compact ? "h-px w-16 bg-white/70" : "h-px w-28 bg-white/70"} />
        {top && (
          <span
            className={`uppercase font-bold tracking-[0.14em] drop-shadow-[0_3px_10px_rgba(0,0,0,0.9)] ${
              compact ? "text-xs sm:text-sm" : "text-lg sm:text-xl"
            }`}
            style={{
              fontFamily: pickFont("'Objective', 'Plus Jakarta Sans', 'Montserrat', sans-serif"),
              color: "#FFFFFF",
            }}
          >
            {top}
          </span>
        )}
        {bottom && (
          <span
            className={`uppercase font-extrabold tracking-[0.12em] bg-white text-[#0B0F17] shadow-[0_6px_18px_rgba(0,0,0,0.65)] ${
              compact ? "px-2.5 py-0.5 text-sm sm:text-base" : "px-4 py-1 text-xl sm:text-2xl"
            }`}
            style={{
              fontFamily: pickFont("'Objective', 'Plus Jakarta Sans', 'Montserrat', sans-serif"),
            }}
          >
            {bottom}
          </span>
        )}
        <div aria-hidden="true" className={compact ? "h-px w-16 bg-white/70" : "h-px w-28 bg-white/70"} />
      </div>
    );
  }

  // M8. Neon Laser (Montserrat) (Glowing cyan/violet neon bloom + luminous laser streak)
  if (style.fontStyle === "mogrt-neon-laser") {
    return (
      <div
        key={animatedKey}
        className="animate-caption-pop flex flex-col items-center text-center gap-1.5 select-none max-w-full"
      >
        <p
          className={`uppercase font-black tracking-[0.06em] leading-[1.08] ${
            compact ? "text-lg sm:text-xl" : "text-3xl sm:text-4xl"
          }`}
          style={{
            fontFamily: pickFont("'Montserrat', sans-serif"),
            color: "#FFFFFF",
            textShadow:
              "0 0 10px rgba(56,189,248,0.95), 0 0 24px rgba(168,85,247,0.8), 0 4px 12px rgba(0,0,0,0.9)",
          }}
        >
          {segments.map((seg, i) => (
            <span
              key={i}
              style={{
                color: seg.highlighted ? "#7DD3FC" : "#FFFFFF",
                textShadow: seg.highlighted
                  ? "0 0 12px #38BDF8, 0 0 28px #38BDF8, 0 0 42px #A855F7"
                  : undefined,
              }}
            >
              {seg.text}
            </span>
          ))}
        </p>
        <div
          aria-hidden="true"
          className={`rounded-full ${compact ? "h-[2px] w-28" : "h-[3px] w-48"}`}
          style={{
            background: "linear-gradient(90deg, transparent, #38BDF8, #C084FC, transparent)",
            boxShadow: "0 0 14px rgba(56,189,248,0.9)",
          }}
        />
      </div>
    );
  }

  // 1. Faixa Recorte (tilted white + yellow sticker strips, royal-blue Anton uppercase, faint outline echo behind)
  if (style.fontStyle === "faixa-recorte") {
    const { top, bottom } = splitTwoLines(phrase, highlightWords);
    return (
      <div
        key={animatedKey}
        className="animate-caption-pop relative flex flex-col items-center justify-center max-w-full select-none"
      >
        <span
          aria-hidden="true"
          className={`pointer-events-none uppercase tracking-wider leading-none opacity-25 text-center truncate max-w-full mb-1 ${
            compact ? "text-xl" : "text-4xl"
          }`}
          style={{
            fontFamily: "'Anton', sans-serif",
            color: "transparent",
            WebkitTextStroke: "1.5px rgba(255,255,255,0.85)",
          }}
        >
          {(top || phrase).toUpperCase()}
        </span>
        {top && (
          <div
            className={`-rotate-2 bg-white shadow-[0_6px_20px_rgba(0,0,0,0.55)] max-w-full ${
              compact ? "px-2.5 py-1" : "px-5 py-1.5"
            }`}
          >
            <span
              className={`block uppercase tracking-wide leading-none text-center break-words ${
                compact ? "text-base sm:text-lg" : "text-3xl sm:text-4xl"
              }`}
              style={{ fontFamily: "'Anton', sans-serif", color: "#1D4ED8" }}
            >
              {top}
            </span>
          </div>
        )}
        {bottom && (
          <div
            className={`-rotate-2 bg-[#FACC15] shadow-[0_8px_22px_rgba(0,0,0,0.6)] -mt-0.5 max-w-full ${
              compact ? "px-3 py-1" : "px-6 py-2"
            }`}
          >
            <span
              className={`block uppercase tracking-wide leading-none text-center break-words ${
                compact ? "text-base sm:text-lg" : "text-3xl sm:text-4xl"
              }`}
              style={{ fontFamily: "'Anton', sans-serif", color: "#1D4ED8" }}
            >
              {bottom}
            </span>
          </div>
        )}
      </div>
    );
  }

  // 2. Cartaz Gigante (giant tall stacked Bebas Neue uppercase stone-white poster)
  if (style.fontStyle === "cartaz-gigante") {
    const rows = splitStackedRows(phrase, 3);
    return (
      <div
        key={animatedKey}
        className="animate-caption-pop flex flex-col items-center justify-center text-center select-none"
      >
        <div className="flex flex-col items-center leading-[0.86]">
          {rows.map((row, idx) => (
            <span
              key={idx}
              className={`uppercase tracking-[0.02em] drop-shadow-[0_6px_22px_rgba(0,0,0,0.85)] ${
                compact ? "text-4xl sm:text-5xl" : "text-6xl sm:text-7xl"
              }`}
              style={{
                fontFamily: "'Bebas Neue', sans-serif",
                color: idx === rows.length - 1 ? "#FFFFFF" : "#E7E5E4",
              }}
            >
              {row}
            </span>
          ))}
        </div>
      </div>
    );
  }

  // 3. Contraste Sol (crisp bold white uppercase top + stair-stepped massive bright yellow highlight)
  if (style.fontStyle === "contraste-sol") {
    const { top, bottom } = splitTwoLines(phrase, highlightWords);
    return (
      <div
        key={animatedKey}
        className={`animate-caption-pop flex flex-col items-start text-left w-full max-w-full select-none ${
          compact ? "px-0.5" : "px-2"
        }`}
      >
        {top && (
          <span
            className={`font-display font-black uppercase tracking-normal leading-[1.02] max-w-full break-words drop-shadow-[0_4px_14px_rgba(0,0,0,0.9)] ${
              compact ? "text-base sm:text-lg" : "text-2xl sm:text-3xl"
            }`}
            style={{ color: "#FFFFFF" }}
          >
            {top}
          </span>
        )}
        {bottom && (
          <span
            className={`font-display font-black uppercase tracking-normal leading-[0.98] max-w-full break-words drop-shadow-[0_6px_18px_rgba(0,0,0,0.92)] ${
              compact ? "text-lg sm:text-xl pl-3" : "text-3xl sm:text-4xl pl-6"
            }`}
            style={{ color: "#FACC15" }}
          >
            {bottom}
          </span>
        )}
      </div>
    );
  }

  // 4. Eco Contorno (hollow white stroke outline cleanly on the left + solid white & yellow fill on the right)
  if (style.fontStyle === "eco-contorno") {
    const rows = splitStackedRows(phrase, 4);
    const hlLower = highlightWords.trim().toLowerCase();
    return (
      <div
        key={animatedKey}
        className="animate-caption-pop flex flex-col items-center justify-center gap-0.5 w-full overflow-hidden select-none"
      >
        {rows.map((row, idx) => {
          const isHl =
            (hlLower && row.toLowerCase().includes(hlLower)) ||
            (!hlLower && idx % 2 === 1) ||
            (hlLower &&
              hlLower.split(/\s+/).some((w) => w.length > 2 && row.toLowerCase().includes(w)));
          const compactSize = row.length > 8 ? "text-sm sm:text-base" : "text-lg sm:text-xl";
          const fullSize = row.length > 8 ? "text-xl sm:text-2xl" : "text-2xl sm:text-3xl";
          return (
            <div
              key={idx}
              className="flex items-center justify-center gap-1.5 sm:gap-2 leading-[1.02] max-w-full"
            >
              <span
                aria-hidden="true"
                className={`uppercase tracking-normal opacity-90 whitespace-nowrap ${
                  compact ? compactSize : fullSize
                }`}
                style={{
                  fontFamily: "'Anton', sans-serif",
                  color: "transparent",
                  WebkitTextStroke: "1.1px rgba(255,255,255,0.88)",
                }}
              >
                {row}
              </span>
              <span
                className={`uppercase tracking-normal whitespace-nowrap drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)] ${
                  compact ? compactSize : fullSize
                }`}
                style={{
                  fontFamily: "'Anton', sans-serif",
                  color: isHl ? "#FACC15" : "#FFFFFF",
                }}
              >
                {row}
              </span>
            </div>
          );
        })}
      </div>
    );
  }

  // 5. Mix Editorial (ultra-heavy sans + bright yellow + magenta Playfair italic serif hero word)
  if (style.fontStyle === "mix-editorial") {
    const { top, middle, bottom } = splitThreeBands(phrase, highlightWords);
    return (
      <div
        key={animatedKey}
        className="animate-caption-pop flex flex-col items-center text-center leading-[0.98] gap-0.5 select-none"
      >
        {top && (
          <span
            className={`font-display font-black uppercase tracking-tight drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)] ${
              compact ? "text-base sm:text-lg" : "text-2xl sm:text-3xl"
            }`}
            style={{ color: "#FFFFFF" }}
          >
            {top}
          </span>
        )}
        {middle && (
          <span
            className={`italic font-bold tracking-tight drop-shadow-[0_5px_16px_rgba(0,0,0,0.95)] ${
              compact ? "text-2xl sm:text-3xl" : "text-4xl sm:text-5xl"
            }`}
            style={{ fontFamily: "'Playfair Display', Georgia, serif", color: "#EC4899" }}
          >
            {middle}
          </span>
        )}
        {bottom && (
          <span
            className={`font-display font-black uppercase tracking-tight drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)] ${
              compact ? "text-lg sm:text-xl" : "text-3xl sm:text-4xl"
            }`}
            style={{ color: "#FACC15" }}
          >
            {bottom}
          </span>
        )}
      </div>
    );
  }

  // 6. Fita Urbana (bold crimson uppercase lines + tilted solid black sticker pill with white Caveat script)
  if (style.fontStyle === "fita-urbana") {
    const { top, middle, bottom } = splitThreeBands(phrase, highlightWords);
    return (
      <div
        key={animatedKey}
        className="animate-caption-pop flex flex-col items-center text-center leading-none select-none"
      >
        {top && (
          <span
            className={`uppercase tracking-tight drop-shadow-[0_4px_14px_rgba(0,0,0,0.9)] ${
              compact ? "text-2xl sm:text-3xl" : "text-4xl sm:text-5xl"
            }`}
            style={{ fontFamily: "'Anton', sans-serif", color: "#EF4444" }}
          >
            {top}
          </span>
        )}
        {middle && (
          <span
            className={`-rotate-3 -my-1 z-10 bg-[#09090B] text-white font-bold shadow-[0_8px_20px_rgba(0,0,0,0.8)] border border-white/10 ${
              compact ? "px-3.5 py-0.5 text-lg sm:text-xl" : "px-5 py-1 text-3xl sm:text-4xl"
            }`}
            style={{ fontFamily: "'Caveat', cursive" }}
          >
            {middle}
          </span>
        )}
        {bottom && (
          <span
            className={`uppercase tracking-tight drop-shadow-[0_4px_14px_rgba(0,0,0,0.9)] ${
              compact ? "text-2xl sm:text-3xl" : "text-4xl sm:text-5xl"
            }`}
            style={{ fontFamily: "'Anton', sans-serif", color: "#EF4444" }}
          >
            {bottom}
          </span>
        )}
      </div>
    );
  }

  // 7. Contorno Urbano (hollow white stroke outline top line + chunky solid white bottom line)
  if (style.fontStyle === "contorno-urbano") {
    const { top, bottom } = splitTwoLines(phrase, highlightWords);
    return (
      <div
        key={animatedKey}
        className="animate-caption-pop flex flex-col items-center text-center leading-[0.94] select-none"
      >
        {top && (
          <span
            className={`uppercase tracking-wide ${
              compact ? "text-2xl sm:text-3xl" : "text-4xl sm:text-5xl"
            }`}
            style={{
              fontFamily: "'Anton', sans-serif",
              color: "transparent",
              WebkitTextStroke: compact ? "1.5px #FFFFFF" : "2px #FFFFFF",
            }}
          >
            {top}
          </span>
        )}
        {bottom && (
          <span
            className={`uppercase tracking-wide drop-shadow-[0_6px_18px_rgba(0,0,0,0.92)] ${
              compact ? "text-2xl sm:text-3xl" : "text-4xl sm:text-5xl"
            }`}
            style={{ fontFamily: "'Anton', sans-serif", color: "#FFFFFF" }}
          >
            {bottom}
          </span>
        )}
      </div>
    );
  }

  // 8. Serifa & Script (warm cream-yellow Playfair serif + flowing Great Vibes cursive highlight)
  if (style.fontStyle === "serifa-script") {
    return (
      <div
        key={animatedKey}
        className="animate-caption-pop text-center flex flex-col items-center select-none"
      >
        <p
          className={`leading-[1.18] drop-shadow-[0_4px_16px_rgba(0,0,0,0.92)] ${
            compact ? "text-lg sm:text-xl" : "text-3xl sm:text-4xl"
          }`}
          style={{ fontFamily: "'Playfair Display', Georgia, serif", color: "#FEF08A" }}
        >
          {segments.map((seg, i) =>
            seg.highlighted ? (
              <span
                key={i}
                className={`inline-block font-normal px-1 ${
                  compact ? "text-3xl sm:text-4xl" : "text-5xl sm:text-6xl"
                }`}
                style={{
                  fontFamily: "'Great Vibes', cursive",
                  color: "#FFFBEB",
                  lineHeight: 0.9,
                }}
              >
                {seg.text}
              </span>
            ) : (
              <span key={i} className="font-semibold">
                {seg.text}
              </span>
            )
          )}
        </p>
      </div>
    );
  }

  // 9. Cinema Retorno (light wide-tracked framing lines + giant center word with gold/white split)
  if (style.fontStyle === "cinema-retorno") {
    const { top, middle, bottom } = splitThreeBands(phrase, highlightWords);
    const hero = (middle || top || phrase).toUpperCase();
    const splitAt = Math.max(1, Math.ceil(hero.length / 2));
    return (
      <div
        key={animatedKey}
        className="animate-caption-pop flex flex-col items-center text-center gap-1 select-none"
      >
        {top && (
          <span
            className={`font-sans font-medium uppercase tracking-[0.28em] drop-shadow ${
              compact ? "text-[10px] sm:text-xs" : "text-xs sm:text-sm"
            }`}
            style={{ color: "#E2E8F0" }}
          >
            {top}
          </span>
        )}
        <span
          className={`uppercase tracking-[0.06em] leading-[0.88] drop-shadow-[0_6px_22px_rgba(0,0,0,0.95)] ${
            compact ? "text-4xl sm:text-5xl" : "text-6xl sm:text-7xl"
          }`}
          style={{ fontFamily: "'Bebas Neue', sans-serif" }}
        >
          <span style={{ color: "#FACC15" }}>{hero.slice(0, splitAt)}</span>
          <span style={{ color: "#FFFFFF" }}>{hero.slice(splitAt)}</span>
        </span>
        {bottom && (
          <span
            className={`font-sans font-medium uppercase tracking-[0.28em] drop-shadow ${
              compact ? "text-[10px] sm:text-xs" : "text-xs sm:text-sm"
            }`}
            style={{ color: "#E2E8F0" }}
          >
            {bottom}
          </span>
        )}
      </div>
    );
  }

  // 10. Arco Poético (organic curved-path Caveat handwritten text via SVG textPath)
  if (style.fontStyle === "arco-poetico") {
    const clean = phrase.trim();
    const firstPart = segments
      .filter((s) => !s.highlighted)
      .map((s) => s.text)
      .join("")
      .trim();
    const hlPart = segments
      .filter((s) => s.highlighted)
      .map((s) => s.text)
      .join("")
      .trim();
    const useSingleArc = !firstPart || !hlPart || clean.length <= 24;

    return (
      <div key={animatedKey} className="animate-caption-pop w-full flex justify-center select-none">
        <svg
          viewBox="0 0 320 130"
          className={`w-full overflow-visible drop-shadow-[0_4px_12px_rgba(0,0,0,0.92)] ${
            compact ? "max-w-[260px]" : "max-w-[380px]"
          }`}
          role="img"
          aria-label={clean}
        >
          <defs>
            <path id={`${arcPathId}-a`} d="M 14,96 Q 160,18 306,82" fill="none" />
            <path id={`${arcPathId}-b`} d="M 24,116 Q 165,56 300,108" fill="none" />
          </defs>
          {useSingleArc ? (
            <text
              fill="#FFFFFF"
              fontSize={clean.length > 26 ? "23" : "28"}
              fontWeight="700"
              style={{ fontFamily: "'Caveat', cursive" }}
            >
              <textPath href={`#${arcPathId}-a`} startOffset="50%" textAnchor="middle">
                {segments.map((seg, i) => (
                  <tspan key={i} fill={seg.highlighted ? "#FDE047" : "#FFFFFF"}>
                    {seg.text}
                  </tspan>
                ))}
              </textPath>
            </text>
          ) : (
            <>
              <text
                fill="#FFFFFF"
                fontSize="24"
                fontWeight="700"
                style={{ fontFamily: "'Caveat', cursive" }}
              >
                <textPath href={`#${arcPathId}-a`} startOffset="50%" textAnchor="middle">
                  {firstPart}
                </textPath>
              </text>
              <text
                fill="#FDE047"
                fontSize="26"
                fontWeight="700"
                style={{ fontFamily: "'Caveat', cursive" }}
              >
                <textPath href={`#${arcPathId}-b`} startOffset="50%" textAnchor="middle">
                  {hlPart}
                </textPath>
              </text>
            </>
          )}
        </svg>
      </div>
    );
  }

  // 11. Tarja Cinema (massive bold white condensed uppercase over crimson paper-strip blocks)
  if (style.fontStyle === "tarja-cinema") {
    const { top, bottom } = splitTwoLines(phrase, highlightWords);
    return (
      <div
        key={animatedKey}
        className="animate-caption-pop flex flex-col items-center text-center gap-1 select-none"
      >
        {top && (
          <span
            className={`uppercase tracking-wide leading-none drop-shadow-[0_4px_14px_rgba(0,0,0,0.92)] ${
              compact ? "text-xl sm:text-2xl" : "text-3xl sm:text-4xl"
            }`}
            style={{ fontFamily: "'Anton', sans-serif", color: "#FFFFFF" }}
          >
            {top}
          </span>
        )}
        {bottom && (
          <span
            className={`-rotate-1 inline-block bg-[#B91C1C] shadow-[0_8px_22px_rgba(0,0,0,0.75)] uppercase tracking-wide leading-none ${
              compact ? "px-3 py-1 text-xl sm:text-2xl" : "px-5 py-1.5 text-3xl sm:text-4xl"
            }`}
            style={{ fontFamily: "'Anton', sans-serif", color: "#FFFFFF" }}
          >
            {bottom}
          </span>
        )}
      </div>
    );
  }

  // 12. Manuscrito Suave (soft pastel lilac & white Caveat brush handwriting + hand-drawn underline flourish)
  if (style.fontStyle === "manuscrito-suave") {
    return (
      <div
        key={animatedKey}
        className="animate-caption-pop flex flex-col items-center text-center select-none"
      >
        <p
          className={`font-bold leading-[1.06] drop-shadow-[0_4px_14px_rgba(0,0,0,0.9)] ${
            compact ? "text-2xl sm:text-3xl" : "text-4xl sm:text-5xl"
          }`}
          style={{ fontFamily: "'Caveat', cursive", color: "#FFFFFF" }}
        >
          {segments.map((seg, i) => (
            <span
              key={i}
              style={{ color: seg.highlighted ? "#F5D0FE" : "#FFFFFF" }}
            >
              {seg.text}
            </span>
          ))}
        </p>
        <svg
          viewBox="0 0 180 18"
          aria-hidden="true"
          className={compact ? "w-28 h-3 -mt-0.5" : "w-44 h-4 mt-0.5"}
        >
          <path
            d="M 8,12 Q 72,3 172,9"
            fill="none"
            stroke="#F5D0FE"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.9"
          />
        </svg>
      </div>
    );
  }

  // 13. Poster Vazado (tall Bebas Neue cover poster: solid crisp white top + hollow outlined hero word)
  if (style.fontStyle === "poster-vazado") {
    const { top, bottom } = splitTwoLines(phrase, highlightWords);
    return (
      <div
        key={animatedKey}
        className="animate-caption-pop flex flex-col items-center text-center leading-[0.86] select-none"
      >
        {top && (
          <span
            className={`uppercase tracking-[0.04em] drop-shadow-[0_6px_20px_rgba(0,0,0,0.85)] ${
              compact ? "text-3xl sm:text-4xl" : "text-5xl sm:text-6xl"
            }`}
            style={{ fontFamily: "'Bebas Neue', sans-serif", color: "#FFFFFF" }}
          >
            {top}
          </span>
        )}
        {bottom && (
          <span
            className={`uppercase tracking-[0.05em] ${
              compact ? "text-4xl sm:text-5xl" : "text-6xl sm:text-7xl"
            }`}
            style={{
              fontFamily: "'Bebas Neue', sans-serif",
              color: "rgba(255,255,255,0.12)",
              WebkitTextStroke: compact ? "1.6px #FFFFFF" : "2.2px #FFFFFF",
            }}
          >
            {bottom}
          </span>
        )}
      </div>
    );
  }

  // --- 6 Classic Styles ---
  if (style.fontStyle === "editorial-gold") {
    return (
      <div
        key={animatedKey}
        className={`animate-caption-pop flex flex-col justify-center ${
          compact ? "gap-1.5" : "gap-3"
        }`}
      >
        <span
          aria-hidden="true"
          className={`font-display font-extrabold leading-none select-none ${
            compact ? "text-2xl" : "text-5xl"
          }`}
          style={{ color: style.highlightColor }}
        >
          “
        </span>
        <p
          className={`font-display font-medium leading-[1.16] tracking-tight break-words ${
            compact ? "text-base sm:text-lg" : "text-2xl sm:text-3xl"
          }`}
          style={{ color: style.textColor }}
        >
          {segments.map((seg, i) =>
            seg.highlighted ? (
              <strong
                key={i}
                className="font-extrabold"
                style={{ color: style.highlightColor }}
              >
                {seg.text}
              </strong>
            ) : (
              <span key={i}>{seg.text}</span>
            )
          )}
        </p>
        {author && (
          <div className={compact ? "pt-1" : "pt-3"}>
            <div
              className={compact ? "h-0.5 w-8 mb-1.5" : "h-0.5 w-14 mb-3"}
              style={{ backgroundColor: style.highlightColor }}
            />
            <p
              className={`font-display font-bold tracking-[0.16em] uppercase ${
                compact ? "text-[10px]" : "text-xs sm:text-sm"
              }`}
              style={{ color: "#F8FAFC" }}
            >
              {author}
            </p>
          </div>
        )}
      </div>
    );
  }

  if (style.fontStyle === "italic-serif") {
    return (
      <div
        key={animatedKey}
        className={`animate-caption-pop text-center flex flex-col items-center ${
          compact ? "gap-0.5" : "gap-2"
        }`}
      >
        {kicker && (
          <span
            className={`font-display font-bold tracking-tight drop-shadow ${
              compact ? "text-[11px]" : "text-sm"
            }`}
            style={{ color: style.kickerColor }}
          >
            {kicker}
          </span>
        )}
        <p
          className={`italic font-serif font-bold leading-[1.08] drop-shadow-[0_4px_14px_rgba(0,0,0,0.8)] ${
            compact ? "text-lg sm:text-xl" : "text-3xl sm:text-4xl"
          }`}
          style={{ color: style.textColor }}
        >
          {segments.map((seg, i) => (
            <span
              key={i}
              style={{
                color: seg.highlighted ? style.highlightColor : style.textColor,
              }}
            >
              {seg.text}
            </span>
          ))}
        </p>
        {author && !compact && (
          <p className="mt-2 text-xs font-medium tracking-[0.14em] uppercase text-slate-200/90">
            {author}
          </p>
        )}
      </div>
    );
  }

  if (style.fontStyle === "bold-condensed") {
    return (
      <div
        key={animatedKey}
        className={`animate-caption-pop text-center flex flex-col items-center ${
          compact ? "gap-1" : "gap-2"
        }`}
      >
        {kicker && (
          <span
            className={`italic font-sans font-medium drop-shadow ${
              compact ? "text-xs" : "text-base"
            }`}
            style={{ color: style.kickerColor }}
          >
            {kicker}
          </span>
        )}
        <p
          className={`font-display font-extrabold uppercase tracking-tight leading-[1.02] drop-shadow-[0_4px_12px_rgba(0,0,0,0.85)] ${
            compact ? "text-lg sm:text-xl" : "text-3xl sm:text-4xl"
          }`}
          style={{ color: style.textColor }}
        >
          {segments.map((seg, i) => (
            <span
              key={i}
              style={{
                color: seg.highlighted ? style.highlightColor : style.textColor,
                textDecoration: seg.highlighted ? "underline" : "none",
                textUnderlineOffset: "4px",
              }}
            >
              {seg.text}
            </span>
          ))}
        </p>
        {author && !compact && (
          <p className="mt-2 text-xs font-semibold tracking-[0.14em] uppercase text-white/90">
            {author}
          </p>
        )}
      </div>
    );
  }

  if (style.fontStyle === "block-impact") {
    return (
      <div
        key={animatedKey}
        className={`animate-caption-pop text-center flex flex-col items-center ${
          compact ? "gap-1" : "gap-2.5"
        }`}
      >
        {kicker && (
          <span
            className={`font-display font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-sm ${
              compact ? "text-[10px]" : "text-xs"
            }`}
            style={{
              backgroundColor: style.kickerBg ?? "#EF4444",
              color: style.kickerColor,
            }}
          >
            {kicker}
          </span>
        )}
        <p
          className={`font-display font-extrabold uppercase tracking-tight leading-[1.02] drop-shadow-[0_5px_16px_rgba(0,0,0,0.9)] ${
            compact ? "text-lg sm:text-xl" : "text-3xl sm:text-4xl"
          }`}
          style={{ color: style.textColor }}
        >
          {segments.map((seg, i) => (
            <span
              key={i}
              style={{
                color: seg.highlighted ? style.highlightColor : style.textColor,
              }}
            >
              {seg.text}
            </span>
          ))}
        </p>
        {author && !compact && (
          <p className="mt-2 text-xs font-semibold tracking-[0.14em] uppercase text-slate-200">
            {author}
          </p>
        )}
      </div>
    );
  }

  if (style.fontStyle === "classic-serif") {
    return (
      <div
        key={animatedKey}
        className={`animate-caption-pop text-center flex flex-col items-center ${
          compact ? "gap-1.5" : "gap-2.5"
        }`}
      >
        {kicker && (
          <span
            className={`font-display font-bold uppercase tracking-[0.14em] px-2.5 py-0.5 rounded-xs ${
              compact ? "text-[9px]" : "text-[11px]"
            }`}
            style={{
              backgroundColor: style.kickerBg ?? "#FACC15",
              color: style.kickerColor,
            }}
          >
            {kicker}
          </span>
        )}
        <p
          className={`font-serif font-bold leading-[1.14] drop-shadow-[0_4px_14px_rgba(0,0,0,0.85)] ${
            compact ? "text-base sm:text-lg" : "text-2xl sm:text-3xl"
          }`}
          style={{ color: style.textColor }}
        >
          {segments.map((seg, i) => (
            <span
              key={i}
              style={{
                color: seg.highlighted ? style.highlightColor : style.textColor,
              }}
            >
              {seg.text}
            </span>
          ))}
        </p>
        {author && !compact && (
          <p className="mt-2 text-xs font-medium tracking-[0.14em] uppercase text-slate-200/90">
            {author}
          </p>
        )}
      </div>
    );
  }

  // clean-studio (minimalista limpo)
  return (
    <div
      key={animatedKey}
      className={`animate-caption-pop text-left flex flex-col ${
        compact ? "gap-1" : "gap-2"
      }`}
    >
      {kicker && (
        <span
          className={`font-mono font-medium tracking-wider uppercase ${
            compact ? "text-[10px]" : "text-xs"
          }`}
          style={{ color: style.kickerColor }}
        >
          {kicker}
        </span>
      )}
      <p
        className={`font-display font-semibold leading-[1.2] drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)] ${
          compact ? "text-sm sm:text-base" : "text-2xl sm:text-3xl"
        }`}
        style={{ color: style.textColor }}
      >
        {segments.map((seg, i) =>
          seg.highlighted ? (
            <span
              key={i}
              className="px-1.5 py-0.5 rounded-sm font-bold"
              style={{
                color: style.highlightColor,
                backgroundColor: style.highlightBg ?? "rgba(56, 189, 248, 0.2)",
              }}
            >
              {seg.text}
            </span>
          ) : (
            <span key={i}>{seg.text}</span>
          )
        )}
      </p>
      {author && !compact && (
        <p className="mt-1.5 text-xs font-medium tracking-[0.14em] uppercase text-slate-300">
          {author}
        </p>
      )}
    </div>
  );
}
