import { getLetteringById } from "../lib/catalog";
import type { BehindTextMotion, LetteringStyleId } from "../lib/types";

interface BehindSubjectTextLayerProps {
  letteringId: LetteringStyleId;
  phrase: string;
  highlightWords: string;
  motion: BehindTextMotion;
  isPlaying: boolean;
}

export function BehindSubjectTextLayer({
  letteringId,
  phrase,
  highlightWords,
  motion,
}: BehindSubjectTextLayerProps) {
  const style = getLetteringById(letteringId);
  const cleanPhrase = (phrase || "").trim().toUpperCase();
  if (!cleanPhrase) return null;

  const accent = style.highlightColor === "#FFFFFF" ? "#FACC15" : style.highlightColor;
  const displayFont =
    style.fontStyle === "cartaz-gigante" ||
    style.fontStyle === "cinema-retorno" ||
    style.fontStyle === "poster-vazado"
      ? "'Bebas Neue', sans-serif"
      : style.fontStyle === "serifa-script" || style.fontStyle === "mix-editorial"
        ? "'Playfair Display', Georgia, serif"
        : "'Anton', sans-serif";

  if (motion === "marquee") {
    const repeated = `${cleanPhrase}  •  ${cleanPhrase}  •  ${cleanPhrase}  •  `;
    return (
      <div
        data-testid="behind-text-layer"
        className="absolute inset-0 z-10 overflow-hidden pointer-events-none flex flex-col justify-center gap-1 select-none"
      >
        {/* Row 1: Hollow outline scrolling left */}
        <div className="w-max flex whitespace-nowrap animate-behind-marquee-left opacity-80">
          <span
            className="text-5xl tracking-wide leading-none pr-6"
            style={{
              fontFamily: displayFont,
              color: "transparent",
              WebkitTextStroke: "1.5px rgba(255,255,255,0.85)",
            }}
          >
            {repeated}
          </span>
          <span
            aria-hidden="true"
            className="text-5xl tracking-wide leading-none pr-6"
            style={{
              fontFamily: displayFont,
              color: "transparent",
              WebkitTextStroke: "1.5px rgba(255,255,255,0.85)",
            }}
          >
            {repeated}
          </span>
        </div>

        {/* Row 2: Solid accent hero scrolling right */}
        <div className="w-max flex whitespace-nowrap animate-behind-marquee-right">
          <span
            className="text-6xl tracking-wide leading-none pr-6 drop-shadow-[0_6px_18px_rgba(0,0,0,0.65)]"
            style={{
              fontFamily: displayFont,
              color: accent,
            }}
          >
            {repeated}
          </span>
          <span
            aria-hidden="true"
            className="text-6xl tracking-wide leading-none pr-6 drop-shadow-[0_6px_18px_rgba(0,0,0,0.65)]"
            style={{
              fontFamily: displayFont,
              color: accent,
            }}
          >
            {repeated}
          </span>
        </div>

        {/* Row 3: Crisp white scrolling left */}
        <div className="w-max flex whitespace-nowrap animate-behind-marquee-left opacity-90">
          <span
            className="text-5xl tracking-wide leading-none pr-6 drop-shadow-[0_4px_14px_rgba(0,0,0,0.65)]"
            style={{
              fontFamily: displayFont,
              color: "#FFFFFF",
            }}
          >
            {repeated}
          </span>
          <span
            aria-hidden="true"
            className="text-5xl tracking-wide leading-none pr-6 drop-shadow-[0_4px_14px_rgba(0,0,0,0.65)]"
            style={{
              fontFamily: displayFont,
              color: "#FFFFFF",
            }}
          >
            {repeated}
          </span>
        </div>
      </div>
    );
  }

  // Stacked giant poster words behind the subject with float or pulse motion
  const words = cleanPhrase.split(/\s+/).filter(Boolean);
  const rows: string[] = [];
  const perRow = words.length > 6 ? 2 : 1;
  for (let i = 0; i < words.length; i += perRow) {
    rows.push(words.slice(i, i + perRow).join(" "));
  }
  const hlLower = highlightWords.trim().toLowerCase();

  return (
    <div
      data-testid="behind-text-layer"
      className="absolute inset-x-2 inset-y-8 z-10 pointer-events-none flex flex-col items-center justify-center text-center select-none overflow-hidden"
    >
      <div
        className={`flex flex-col items-center leading-[0.86] ${
          motion === "pulse" ? "animate-behind-pulse" : "animate-behind-float"
        }`}
      >
        {rows.slice(0, 4).map((row, idx) => {
          const isHl = hlLower.length > 0 && row.toLowerCase().includes(hlLower);
          const isOutline = idx === 0 && rows.length >= 3;
          return (
            <span
              key={idx}
              className="text-5xl sm:text-6xl uppercase tracking-wide drop-shadow-[0_8px_22px_rgba(0,0,0,0.75)]"
              style={{
                fontFamily: displayFont,
                color: isOutline ? "transparent" : isHl ? accent : "#FFFFFF",
                WebkitTextStroke: isOutline ? "1.6px rgba(255,255,255,0.9)" : undefined,
              }}
            >
              {row}
            </span>
          );
        })}
      </div>
    </div>
  );
}
