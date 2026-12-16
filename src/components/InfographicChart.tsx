import { useId, type RefObject } from "react";
import { computeDonutPercentages, getTableSummary } from "../lib/studioEngine";
import type { ChartType, DataVizSpec } from "../lib/types";

export type InfographicTheme = "dark" | "light" | "transparent";

interface InfographicChartProps {
  spec: DataVizSpec;
  chartType: ChartType;
  theme: InfographicTheme;
  svgRef?: RefObject<SVGSVGElement | null>;
  compact?: boolean;
}

const PALETTE = [
  "#0EA5E9", // sky-cyan
  "#C4E01B", // lime-chart (Ref 1)
  "#F59E0B", // amber-gold
  "#F43F5E", // coral-rose
  "#8B5CF6", // violet
  "#10B981", // emerald
];

const INFOGRAPHIC_3D_PALETTE = [
  { main: "#8B5CF6", light: "#C4B5FD", dark: "#5B21B6" }, // violet
  { main: "#F97316", light: "#FDBA74", dark: "#C2410C" }, // orange
  { main: "#EC4899", light: "#F9A8D4", dark: "#BE185D" }, // pink
  { main: "#06B6D4", light: "#67E8F9", dark: "#0E7490" }, // cyan
  { main: "#10B981", light: "#6EE7B7", dark: "#047857" }, // emerald
  { main: "#EAB308", light: "#FDE047", dark: "#A16207" }, // gold
];

const CYLINDER_PALETTE = [
  { shell: "#6EE7B7", fill: "#10B981", top: "#A7F3D0", dark: "#059669" },
  { shell: "#38BDF8", fill: "#0284C7", top: "#7DD3FC", dark: "#0369A1" },
  { shell: "#A78BFA", fill: "#6D28D9", top: "#C4B5FD", dark: "#4C1D95" },
  { shell: "#FB923C", fill: "#EA580C", top: "#FDBA74", dark: "#C2410C" },
  { shell: "#F472B6", fill: "#DB2777", top: "#F9A8D4", dark: "#9D174D" },
];

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function describePieWedge(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number
) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? "0" : "1";
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
}

export function InfographicChart({
  spec,
  chartType,
  theme,
  svgRef,
  compact = false,
}: InfographicChartProps) {
  const uid = useId().replace(/:/g, "");
  const isLight = theme === "light";
  const isTransparent = theme === "transparent";
  const bg = isTransparent ? "transparent" : isLight ? "#FFFFFF" : "#111A2E";
  const textPrimary = isLight ? "#0F172A" : "#F8FAFC";
  const textMuted = isLight ? "#64748B" : "#94A3B8";
  const gridColor = isLight ? "rgba(15,23,42,0.10)" : "rgba(148,163,184,0.18)";
  const neutralBar = isLight ? "#52525B" : "#64748B";

  const rows = spec.rows.length > 0 ? spec.rows : [
    { id: "fallback-1", label: "Item A", primary: 75, secondary: 52, note: "" },
    { id: "fallback-2", label: "Item B", primary: 92, secondary: 64, note: "" },
    { id: "fallback-3", label: "Item C", primary: 58, secondary: 40, note: "" },
  ];
  const summary = getTableSummary(rows);
  const maxVal = Math.max(10, Math.ceil(summary.maxValue / 10) * 10);

  const width = 680;
  const height = 380;
  const topOffset = compact ? 26 : 84;
  const bottomY = compact ? 344 : 316;

  return (
    <div
      className={`w-full rounded-xl border overflow-hidden ${
        isTransparent
          ? "alpha-checkerboard border-white/15"
          : isLight
            ? "bg-white border-slate-200"
            : "bg-[#111A2E] border-white/10"
      }`}
    >
      <svg
        ref={svgRef}
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`Gráfico ${chartType}: ${spec.title}`}
        className="w-full h-auto block"
        xmlns="http://www.w3.org/2000/svg"
      >
        {!isTransparent && <rect x="0" y="0" width={width} height={height} fill={bg} />}

        {/* Title & Subtitle (hidden in compact gallery thumbnails for clean visual focus) */}
        {!compact && (
          <>
            <text
              x="32"
              y="38"
              fill={textPrimary}
              fontFamily="Outfit, sans-serif"
              fontSize="19"
              fontWeight="700"
            >
              {spec.title}
            </text>
            <text
              x="32"
              y="58"
              fill={textMuted}
              fontFamily="DM Sans, sans-serif"
              fontSize="12"
            >
              {spec.subtitle}
            </text>
          </>
        )}

        {/* 1. BARRAS AGRUPADAS */}
        {chartType === "bar" && (() => {
          const left = compact ? 36 : 56;
          const right = width - 32;
          const top = topOffset + 4;
          const bottom = bottomY;
          const chartH = bottom - top;
          const chartW = right - left;
          const groupW = chartW / Math.max(1, rows.length);
          const barW = Math.min(36, groupW * 0.28);

          return (
            <g>
              {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                const y = bottom - t * chartH;
                return (
                  <g key={t}>
                    <line x1={left} y1={y} x2={right} y2={y} stroke={gridColor} strokeWidth="1" />
                    {!compact && (
                      <text
                        x={left - 10}
                        y={y + 4}
                        textAnchor="end"
                        fill={textMuted}
                        fontFamily="JetBrains Mono, monospace"
                        fontSize="11"
                      >
                        {Math.round(maxVal * t)}
                      </text>
                    )}
                  </g>
                );
              })}

              {rows.map((row, i) => {
                const cx = left + groupW * i + groupW / 2;
                const h1 = (Math.max(0, row.primary) / maxVal) * chartH;
                const h2 = (Math.max(0, row.secondary) / maxVal) * chartH;
                return (
                  <g key={row.id}>
                    <rect
                      x={cx - barW - 3}
                      y={bottom - h1}
                      width={barW}
                      height={h1}
                      rx="4"
                      fill="#0EA5E9"
                    />
                    {!compact && (
                      <text
                        x={cx - barW / 2 - 3}
                        y={bottom - h1 - 6}
                        textAnchor="middle"
                        fill={textPrimary}
                        fontFamily="JetBrains Mono, monospace"
                        fontSize="10"
                      >
                        {row.primary}
                      </text>
                    )}
                    <rect
                      x={cx + 3}
                      y={bottom - h2}
                      width={barW}
                      height={h2}
                      rx="4"
                      fill="#C4E01B"
                    />
                    {!compact && (
                      <>
                        <text
                          x={cx + barW / 2 + 3}
                          y={bottom - h2 - 6}
                          textAnchor="middle"
                          fill={textMuted}
                          fontFamily="JetBrains Mono, monospace"
                          fontSize="10"
                        >
                          {row.secondary}
                        </text>
                        <text
                          x={cx}
                          y={bottom + 20}
                          textAnchor="middle"
                          fill={textPrimary}
                          fontFamily="DM Sans, sans-serif"
                          fontSize="11"
                        >
                          {row.label.length > 14 ? `${row.label.slice(0, 13)}…` : row.label}
                        </text>
                      </>
                    )}
                  </g>
                );
              })}

              {!compact && (
                <g transform={`translate(${left}, 354)`}>
                  <rect x="0" y="-9" width="10" height="10" rx="2" fill="#0EA5E9" />
                  <text x="16" y="0" fill={textMuted} fontFamily="DM Sans, sans-serif" fontSize="11">
                    {spec.columns[1]}
                  </text>
                  <rect x="180" y="-9" width="10" height="10" rx="2" fill="#C4E01B" />
                  <text x="196" y="0" fill={textMuted} fontFamily="DM Sans, sans-serif" fontSize="11">
                    {spec.columns[2]}
                  </text>
                </g>
              )}
            </g>
          );
        })()}

        {/* 2. COLUNAS EM BLOCOS (Ref 1 top-right) */}
        {chartType === "segmented-blocks" && (() => {
          const left = compact ? 40 : 56;
          const right = width - 40;
          const top = topOffset + 8;
          const bottom = bottomY;
          const chartH = bottom - top;
          const chartW = right - left;
          const maxBlocks = 10;
          const blockGap = 5;
          const blockH = (chartH - blockGap * (maxBlocks - 1)) / maxBlocks;
          const colStep = chartW / Math.max(1, rows.length);
          const colW = Math.min(54, colStep * 0.58);
          const colors = [neutralBar, "#C4E01B", "#0EA5E9", neutralBar, "#06B6D4", "#C4E01B"];

          return (
            <g>
              {rows.map((row, i) => {
                const cx = left + colStep * i + colStep / 2;
                const filled = Math.max(1, Math.round((Math.max(0, row.primary) / maxVal) * maxBlocks));
                const color = colors[i % colors.length];
                return (
                  <g key={row.id}>
                    {Array.from({ length: maxBlocks }).map((_, b) => {
                      const y = bottom - (b + 1) * blockH - b * blockGap;
                      const active = b < filled;
                      return (
                        <rect
                          key={b}
                          x={cx - colW / 2}
                          y={y}
                          width={colW}
                          height={blockH}
                          rx="3"
                          fill={active ? color : gridColor}
                          opacity={active ? 1 : 0.35}
                        />
                      );
                    })}
                    {!compact && (
                      <>
                        <text
                          x={cx}
                          y={bottom - filled * (blockH + blockGap) - 4}
                          textAnchor="middle"
                          fill={textPrimary}
                          fontFamily="JetBrains Mono, monospace"
                          fontSize="11"
                          fontWeight="700"
                        >
                          {row.primary}
                          {spec.unit === "%" ? "%" : ""}
                        </text>
                        <text
                          x={cx}
                          y={bottom + 22}
                          textAnchor="middle"
                          fill={textPrimary}
                          fontFamily="DM Sans, sans-serif"
                          fontSize="11"
                        >
                          {row.label.length > 13 ? `${row.label.slice(0, 12)}…` : row.label}
                        </text>
                      </>
                    )}
                  </g>
                );
              })}
            </g>
          );
        })()}

        {/* 3. BARRAS PONTIAGUDAS / SETAS (Ref 1 row 2 col 3) */}
        {chartType === "arrow-bars" && (() => {
          const left = compact ? 38 : 56;
          const right = width - 36;
          const top = topOffset + 12;
          const bottom = bottomY;
          const chartH = bottom - top;
          const chartW = right - left;
          const colStep = chartW / Math.max(1, rows.length);
          const barW = Math.min(56, colStep * 0.56);
          const colors = ["#06B6D4", neutralBar, "#C4E01B", "#0EA5E9", "#10B981", "#F59E0B"];

          return (
            <g>
              {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                const y = bottom - t * chartH;
                return (
                  <g key={t}>
                    <line x1={left} y1={y} x2={right} y2={y} stroke={gridColor} strokeWidth="1" />
                    {!compact && (
                      <text
                        x={left - 10}
                        y={y + 4}
                        textAnchor="end"
                        fill={textMuted}
                        fontFamily="JetBrains Mono, monospace"
                        fontSize="11"
                      >
                        {Math.round(maxVal * t)}
                      </text>
                    )}
                  </g>
                );
              })}
              {rows.map((row, i) => {
                const cx = left + colStep * i + colStep / 2;
                const h = Math.max(24, (Math.max(0, row.primary) / maxVal) * chartH);
                const tipH = Math.min(26, h * 0.32);
                const yTop = bottom - h;
                const yShoulder = yTop + tipH;
                const pts = [
                  `${cx},${yTop}`,
                  `${cx + barW / 2},${yShoulder}`,
                  `${cx + barW / 2},${bottom}`,
                  `${cx - barW / 2},${bottom}`,
                  `${cx - barW / 2},${yShoulder}`,
                ].join(" ");
                return (
                  <g key={row.id}>
                    <polygon points={pts} fill={colors[i % colors.length]} />
                    {!compact && (
                      <>
                        <text
                          x={cx}
                          y={yTop - 8}
                          textAnchor="middle"
                          fill={textPrimary}
                          fontFamily="JetBrains Mono, monospace"
                          fontSize="11"
                          fontWeight="700"
                        >
                          {row.primary}
                          {spec.unit === "%" ? "%" : ""}
                        </text>
                        <text
                          x={cx}
                          y={bottom + 20}
                          textAnchor="middle"
                          fill={textPrimary}
                          fontFamily="DM Sans, sans-serif"
                          fontSize="11"
                        >
                          {row.label.length > 13 ? `${row.label.slice(0, 12)}…` : row.label}
                        </text>
                      </>
                    )}
                  </g>
                );
              })}
            </g>
          );
        })()}

        {/* 4. BARRAS HORIZONTAIS */}
        {chartType === "horizontal" && (() => {
          const left = compact ? 52 : 160;
          const maxBarW = compact ? 560 : 430;
          const startY = topOffset + 12;
          const rowStep = Math.min(58, (bottomY - startY) / Math.max(1, rows.length));

          return (
            <g>
              {rows.map((row, idx) => {
                const y = startY + idx * rowStep;
                const w1 = (Math.max(0, row.primary) / maxVal) * maxBarW;
                const w2 = (Math.max(0, row.secondary) / maxVal) * maxBarW;
                return (
                  <g key={row.id}>
                    {!compact && (
                      <text
                        x={left - 14}
                        y={y + 14}
                        textAnchor="end"
                        fill={textPrimary}
                        fontFamily="DM Sans, sans-serif"
                        fontSize="12"
                        fontWeight="500"
                      >
                        {row.label.length > 20 ? `${row.label.slice(0, 19)}…` : row.label}
                      </text>
                    )}
                    <rect x={left} y={y} width={w1} height={compact ? 18 : 14} rx="4" fill="#0EA5E9" />
                    {!compact && (
                      <text
                        x={left + w1 + 8}
                        y={y + 11}
                        fill={textPrimary}
                        fontFamily="JetBrains Mono, monospace"
                        fontSize="11"
                      >
                        {row.primary}
                        {spec.unit === "%" ? "%" : ""}
                      </text>
                    )}
                    <rect
                      x={left}
                      y={y + (compact ? 22 : 18)}
                      width={w2}
                      height={compact ? 12 : 10}
                      rx="3"
                      fill="#C4E01B"
                    />
                    {!compact && (
                      <text
                        x={left + w2 + 8}
                        y={y + 27}
                        fill={textMuted}
                        fontFamily="JetBrains Mono, monospace"
                        fontSize="10"
                      >
                        {row.secondary}
                        {spec.unit === "%" ? "%" : ""}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          );
        })()}

        {/* 5. BARRAS EMPILHADAS 100% (Ref 2 bottom-left) */}
        {chartType === "stacked-horizontal" && (() => {
          const left = compact ? 42 : 148;
          const totalW = compact ? 596 : 480;
          const startY = topOffset + 14;
          const rowStep = Math.min(62, (bottomY - startY) / Math.max(1, rows.length));
          const barH = compact ? 32 : 28;
          const segColors = ["#EF4444", "#F59E0B", "#475569", "#10B981", "#38BDF8"];

          return (
            <g>
              {rows.map((row, idx) => {
                const y = startY + idx * rowStep;
                const p = Math.max(1, row.primary);
                const s = Math.max(1, row.secondary);
                const rest = Math.max(8, Math.round((p + s) * 0.25));
                const segs = [
                  Math.round(s * 0.45),
                  Math.round(s * 0.55),
                  rest,
                  Math.round(p * 0.58),
                  Math.round(p * 0.42),
                ];
                const sum = segs.reduce((a, b) => a + b, 0) || 1;
                let accX = left;

                return (
                  <g key={row.id}>
                    {!compact && (
                      <text
                        x={left - 14}
                        y={y + barH / 2 + 4}
                        textAnchor="end"
                        fill={textPrimary}
                        fontFamily="DM Sans, sans-serif"
                        fontSize="12"
                        fontWeight="600"
                      >
                        {row.label.length > 18 ? `${row.label.slice(0, 17)}…` : row.label}
                      </text>
                    )}
                    {segs.map((val, sIdx) => {
                      const segW = (val / sum) * totalW;
                      const rx = accX;
                      accX += segW;
                      const pct = Math.round((val / sum) * 100);
                      return (
                        <g key={sIdx}>
                          <rect
                            x={rx}
                            y={y}
                            width={Math.max(2, segW - 2)}
                            height={barH}
                            rx="3"
                            fill={segColors[sIdx % segColors.length]}
                          />
                          {!compact && segW > 42 && (
                            <text
                              x={rx + segW / 2}
                              y={y + barH / 2 + 4}
                              textAnchor="middle"
                              fill="#FFFFFF"
                              fontFamily="JetBrains Mono, monospace"
                              fontSize="10"
                              fontWeight="700"
                            >
                              {pct}%
                            </text>
                          )}
                        </g>
                      );
                    })}
                  </g>
                );
              })}
            </g>
          );
        })()}

        {/* 6. ROSCA COM CALLOUT */}
        {chartType === "donut" && (() => {
          const slices = computeDonutPercentages(rows);
          const cx = compact ? width / 2 : 215;
          const cy = compact ? height / 2 : 222;
          const radius = compact ? 112 : 92;
          const strokeWidth = compact ? 42 : 34;
          const circumference = 2 * Math.PI * radius;
          let cumulativePct = 0;

          return (
            <g>
              <circle cx={cx} cy={cy} r={radius} fill="none" stroke={gridColor} strokeWidth={strokeWidth} />
              {slices.map((s, idx) => {
                const dash = (s.percent / 100) * circumference;
                const offset = -cumulativePct * (circumference / 100);
                cumulativePct += s.percent;
                return (
                  <circle
                    key={s.id}
                    cx={cx}
                    cy={cy}
                    r={radius}
                    fill="none"
                    stroke={PALETTE[idx % PALETTE.length]}
                    strokeWidth={strokeWidth}
                    strokeDasharray={`${Math.max(0, dash - 2)} ${circumference}`}
                    strokeDashoffset={offset}
                    transform={`rotate(-90 ${cx} ${cy})`}
                  />
                );
              })}
              <text
                x={cx}
                y={cy + (compact ? 8 : -4)}
                textAnchor="middle"
                fill={textPrimary}
                fontFamily="Outfit, sans-serif"
                fontSize={compact ? "30" : "26"}
                fontWeight="700"
              >
                {summary.primaryTotal}
                {spec.unit === "%" ? "" : ` ${spec.unit}`}
              </text>
              {!compact && (
                <>
                  <text
                    x={cx}
                    y={cy + 16}
                    textAnchor="middle"
                    fill={textMuted}
                    fontFamily="DM Sans, sans-serif"
                    fontSize="11"
                  >
                    Total · {spec.columns[1]}
                  </text>
                  <g transform="translate(365, 118)">
                    {slices.map((s, idx) => (
                      <g key={s.id} transform={`translate(0, ${idx * 38})`}>
                        <rect x="0" y="0" width="12" height="12" rx="3" fill={PALETTE[idx % PALETTE.length]} />
                        <text x="22" y="10" fill={textPrimary} fontFamily="DM Sans, sans-serif" fontSize="13" fontWeight="600">
                          {s.label}
                        </text>
                        <text x="270" y="10" textAnchor="end" fill={textMuted} fontFamily="JetBrains Mono, monospace" fontSize="12">
                          {s.value} ({s.percent}%)
                        </text>
                        <line x1="0" y1="24" x2="270" y2="24" stroke={gridColor} strokeWidth="1" />
                      </g>
                    ))}
                  </g>
                </>
              )}
            </g>
          );
        })()}

        {/* 7. PIZZA DESTACADA / EXPLODIDA (Ref 1 & Ref 4 top-left) */}
        {chartType === "pie-exploded" && (() => {
          const slices = computeDonutPercentages(rows);
          const cx = compact ? width / 2 : 220;
          const cy = compact ? height / 2 : 226;
          const r = compact ? 132 : 112;
          let angle = 0;
          const colors = ["#0EA5E9", "#C4E01B", "#6366F1", "#F59E0B", "#EC4899", "#10B981"];

          return (
            <g>
              {slices.map((s, idx) => {
                const sweep = Math.max(8, (s.percent / 100) * 360);
                const startA = angle;
                const endA = angle + sweep;
                const midA = startA + sweep / 2;
                angle = endA;
                const explode = idx === 0 ? 16 : 2;
                const rad = ((midA - 90) * Math.PI) / 180;
                const dx = Math.cos(rad) * explode;
                const dy = Math.sin(rad) * explode;
                const labelPos = polarToCartesian(cx + dx, cy + dy, r * 0.62, midA);

                return (
                  <g key={s.id}>
                    <path
                      d={describePieWedge(cx + dx, cy + dy, idx === 0 ? r + 4 : r, startA, endA)}
                      fill={colors[idx % colors.length]}
                      stroke={isLight ? "#FFFFFF" : "#0B0F17"}
                      strokeWidth="2.5"
                    />
                    <text
                      x={labelPos.x}
                      y={labelPos.y + 4}
                      textAnchor="middle"
                      fill="#0B0F17"
                      fontFamily="Outfit, sans-serif"
                      fontSize={compact ? "16" : "14"}
                      fontWeight="800"
                    >
                      {s.percent}%
                    </text>
                  </g>
                );
              })}

              {!compact && (
                <g transform="translate(385, 126)">
                  {slices.map((s, idx) => (
                    <g key={s.id} transform={`translate(0, ${idx * 40})`}>
                      <rect x="0" y="0" width="14" height="14" rx="4" fill={colors[idx % colors.length]} />
                      <text x="24" y="11" fill={textPrimary} fontFamily="DM Sans, sans-serif" fontSize="13" fontWeight="600">
                        {s.label}
                      </text>
                      <text x="255" y="11" textAnchor="end" fill={textMuted} fontFamily="JetBrains Mono, monospace" fontSize="12">
                        {s.percent}% · {s.value}
                      </text>
                    </g>
                  ))}
                </g>
              )}
            </g>
          );
        })()}

        {/* 8. PIZZA RADIAL 3D / NIGHTINGALE COXCOMB (Ref 3) */}
        {chartType === "nightingale" && (() => {
          const cx = width / 2;
          const cy = compact ? height / 2 : 226;
          const maxR = compact ? 142 : 122;
          const minR = 46;
          const count = Math.max(3, rows.length);
          const step = 360 / count;
          const colors = ["#0284C7", "#F97316", "#65A30D", "#DC2626", "#9333EA", "#EAB308"];

          return (
            <g>
              {[0.35, 0.65, 1].map((ring) => (
                <circle
                  key={ring}
                  cx={cx}
                  cy={cy}
                  r={maxR * ring}
                  fill="none"
                  stroke={gridColor}
                  strokeDasharray="3 3"
                />
              ))}

              {rows.map((row, idx) => {
                const startA = idx * step;
                const endA = startA + step - 2;
                const midA = startA + step / 2;
                const r = minR + (Math.max(0, row.primary) / maxVal) * (maxR - minR);
                const innerLabel = polarToCartesian(cx, cy, r * 0.65, midA);
                const outerEdge = polarToCartesian(cx, cy, r + 10, midA);
                const isRight = outerEdge.x >= cx;
                const calloutX = isRight ? outerEdge.x + 68 : outerEdge.x - 68;

                return (
                  <g key={row.id}>
                    <path
                      d={describePieWedge(cx, cy, r, startA, endA)}
                      fill={colors[idx % colors.length]}
                      opacity="0.93"
                    />
                    <text
                      x={innerLabel.x}
                      y={innerLabel.y + 4}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontFamily="Outfit, sans-serif"
                      fontSize={compact ? "14" : "12"}
                      fontWeight="800"
                    >
                      {row.primary}
                      {spec.unit === "%" ? "%" : ""}
                    </text>

                    {!compact && (
                      <g>
                        <polyline
                          points={`${innerLabel.x},${innerLabel.y} ${outerEdge.x},${outerEdge.y} ${calloutX},${outerEdge.y}`}
                          fill="none"
                          stroke={textMuted}
                          strokeWidth="1.2"
                        />
                        <text
                          x={isRight ? calloutX + 6 : calloutX - 6}
                          y={outerEdge.y + 4}
                          textAnchor={isRight ? "start" : "end"}
                          fill={textPrimary}
                          fontFamily="DM Sans, sans-serif"
                          fontSize="11"
                          fontWeight="600"
                        >
                          {row.label.length > 14 ? `${row.label.slice(0, 13)}…` : row.label}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </g>
          );
        })()}

        {/* 9. ANÉIS CONCÊNTRICOS (Ref 1 row 3 col 1) */}
        {chartType === "concentric-rings" && (() => {
          const items = rows.slice(0, 5);
          const cx = compact ? width / 2 : 210;
          const cy = compact ? height / 2 : 226;
          const outerR = compact ? 136 : 114;
          const gap = compact ? 24 : 21;
          const ringColors = ["#06B6D4", "#C4E01B", neutralBar, "#0EA5E9", "#F59E0B"];

          return (
            <g>
              {items.map((row, idx) => {
                const r = Math.max(24, outerR - idx * gap);
                const circ = 2 * Math.PI * r;
                const ratio = Math.max(0.18, Math.min(0.95, row.primary / maxVal));
                const dash = ratio * circ;
                return (
                  <g key={row.id}>
                    <circle cx={cx} cy={cy} r={r} fill="none" stroke={gridColor} strokeWidth="11" />
                    <circle
                      cx={cx}
                      cy={cy}
                      r={r}
                      fill="none"
                      stroke={ringColors[idx % ringColors.length]}
                      strokeWidth="11"
                      strokeLinecap="round"
                      strokeDasharray={`${dash} ${circ}`}
                      transform={`rotate(-90 ${cx} ${cy})`}
                    />
                  </g>
                );
              })}

              {!compact && (
                <g transform="translate(365, 120)">
                  {items.map((row, idx) => (
                    <g key={row.id} transform={`translate(0, ${idx * 42})`}>
                      <circle cx="6" cy="8" r="6" fill={ringColors[idx % ringColors.length]} />
                      <text x="22" y="12" fill={textPrimary} fontFamily="DM Sans, sans-serif" fontSize="13" fontWeight="600">
                        {row.label}
                      </text>
                      <text x="275" y="12" textAnchor="end" fill={textMuted} fontFamily="JetBrains Mono, monospace" fontSize="12">
                        {row.primary}
                        {spec.unit === "%" ? "%" : ` ${spec.unit}`}
                      </text>
                      <line x1="0" y1="26" x2="275" y2="26" stroke={gridColor} strokeWidth="1" />
                    </g>
                  ))}
                </g>
              )}
            </g>
          );
        })()}

        {/* 10. ANEL DE META SEGMENTADO (Ref 4 top-center "64% VALUE") */}
        {chartType === "radial" && (() => {
          const heroRow = rows[0] ?? { label: "Meta", primary: 64, secondary: 50, note: "" };
          const pct = Math.max(0, Math.min(100, heroRow.primary));
          const cx = compact ? width / 2 : 195;
          const cy = compact ? height / 2 : 224;
          const r = compact ? 112 : 88;
          const circ = 2 * Math.PI * r;
          const mainDash = (pct / 100) * circ;
          const dotColors = ["#F59E0B", "#EC4899", "#8B5CF6", "#0284C7", "#38BDF8"];

          return (
            <g>
              <circle cx={cx} cy={cy} r={r} fill="none" stroke={gridColor} strokeWidth="22" />
              <circle
                cx={cx}
                cy={cy}
                r={r}
                fill="none"
                stroke="#14B8A6"
                strokeWidth="22"
                strokeLinecap="round"
                strokeDasharray={`${mainDash} ${circ}`}
                transform={`rotate(-90 ${cx} ${cy})`}
              />
              {/* Segmented colored beads along the trailing arc like Ref 4 */}
              {dotColors.map((c, idx) => {
                const a = -90 - (idx + 1) * 20;
                const pt = polarToCartesian(cx, cy, r, a + 90);
                return <circle key={c} cx={pt.x} cy={pt.y} r="9" fill={c} />;
              })}

              <text
                x={cx}
                y={cy + 6}
                textAnchor="middle"
                fill={textPrimary}
                fontFamily="Outfit, sans-serif"
                fontSize={compact ? "42" : "36"}
                fontWeight="800"
              >
                {heroRow.primary}
                {spec.unit === "%" ? "%" : ""}
              </text>
              <text
                x={cx}
                y={cy + 28}
                textAnchor="middle"
                fill={textMuted}
                fontFamily="DM Sans, sans-serif"
                fontSize="12"
              >
                {heroRow.label}
              </text>

              {!compact && (
                <g transform="translate(345, 118)">
                  {rows.map((row, idx) => {
                    const barW = Math.max(12, (row.primary / maxVal) * 260);
                    return (
                      <g key={row.id} transform={`translate(0, ${idx * 54})`}>
                        <text x="0" y="12" fill={textPrimary} fontFamily="DM Sans, sans-serif" fontSize="12" fontWeight="600">
                          {row.label}
                        </text>
                        <text x="285" y="12" textAnchor="end" fill={textPrimary} fontFamily="JetBrains Mono, monospace" fontSize="12">
                          {row.primary}
                          {spec.unit === "%" ? "%" : ` ${spec.unit}`}
                        </text>
                        <rect x="0" y="20" width="285" height="10" rx="5" fill={gridColor} />
                        <rect x="0" y="20" width={barW} height="10" rx="5" fill={PALETTE[idx % PALETTE.length]} />
                      </g>
                    );
                  })}
                </g>
              )}
            </g>
          );
        })()}

        {/* 11. ÁREA EM CAMADAS */}
        {chartType === "area" && (() => {
          const left = compact ? 34 : 56;
          const right = width - 36;
          const top = topOffset + 8;
          const bottom = bottomY;
          const chartH = bottom - top;
          const chartW = right - left;
          const stepX = rows.length > 1 ? chartW / (rows.length - 1) : chartW;

          const pPoints = rows.map((r, i) => ({
            x: left + i * stepX,
            y: bottom - (Math.max(0, r.primary) / maxVal) * chartH,
            val: r.primary,
            label: r.label,
          }));
          const sPoints = rows.map((r, i) => ({
            x: left + i * stepX,
            y: bottom - (Math.max(0, r.secondary) / maxVal) * chartH,
            val: r.secondary,
          }));

          const pLine = pPoints.map((p) => `${p.x},${p.y}`).join(" ");
          const pArea = `${left},${bottom} ${pLine} ${pPoints[pPoints.length - 1]?.x ?? right},${bottom}`;
          const sLine = sPoints.map((p) => `${p.x},${p.y}`).join(" ");
          const sArea = `${left},${bottom} ${sLine} ${sPoints[sPoints.length - 1]?.x ?? right},${bottom}`;

          return (
            <g>
              <defs>
                <linearGradient id={`areaP-${uid}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0.55" />
                  <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0.04" />
                </linearGradient>
                <linearGradient id={`areaS-${uid}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#C4E01B" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#C4E01B" stopOpacity="0.03" />
                </linearGradient>
              </defs>

              {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                const y = bottom - t * chartH;
                return (
                  <g key={t}>
                    <line x1={left} y1={y} x2={right} y2={y} stroke={gridColor} strokeWidth="1" />
                    {!compact && (
                      <text x={left - 10} y={y + 4} textAnchor="end" fill={textMuted} fontFamily="JetBrains Mono, monospace" fontSize="11">
                        {Math.round(maxVal * t)}
                      </text>
                    )}
                  </g>
                );
              })}

              <polygon points={sArea} fill={`url(#areaS-${uid})`} />
              <polyline points={sLine} fill="none" stroke="#C4E01B" strokeWidth="2.5" />
              <polygon points={pArea} fill={`url(#areaP-${uid})`} />
              <polyline points={pLine} fill="none" stroke="#0EA5E9" strokeWidth="3" />

              {pPoints.map((pt, idx) => (
                <g key={idx}>
                  <circle cx={pt.x} cy={pt.y} r="5" fill={isTransparent ? "#0B0F17" : bg} stroke="#0EA5E9" strokeWidth="2.5" />
                  {!compact && (
                    <>
                      <text x={pt.x} y={pt.y - 11} textAnchor="middle" fill={textPrimary} fontFamily="JetBrains Mono, monospace" fontSize="11">
                        {pt.val}
                        {spec.unit === "%" ? "%" : ""}
                      </text>
                      <text x={pt.x} y={bottom + 20} textAnchor="middle" fill={textMuted} fontFamily="DM Sans, sans-serif" fontSize="11">
                        {pt.label}
                      </text>
                    </>
                  )}
                </g>
              ))}
            </g>
          );
        })()}

        {/* 12. LINHAS COM MARCADORES VAZADOS (Ref 1 row 2 col 1) */}
        {chartType === "line-nodes" && (() => {
          const left = compact ? 38 : 56;
          const right = width - 40;
          const top = topOffset + 12;
          const bottom = bottomY;
          const chartH = bottom - top;
          const chartW = right - left;
          const stepX = rows.length > 1 ? chartW / (rows.length - 1) : chartW;

          const pPts = rows.map((r, i) => ({
            x: left + i * stepX,
            y: bottom - (Math.max(0, r.primary) / maxVal) * chartH,
            val: r.primary,
            label: r.label,
          }));
          const sPts = rows.map((r, i) => ({
            x: left + i * stepX,
            y: bottom - (Math.max(0, r.secondary) / maxVal) * chartH,
            val: r.secondary,
          }));

          return (
            <g>
              {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                const y = bottom - t * chartH;
                return <line key={t} x1={left} y1={y} x2={right} y2={y} stroke={gridColor} strokeWidth="1" />;
              })}
              <polyline
                points={sPts.map((p) => `${p.x},${p.y}`).join(" ")}
                fill="none"
                stroke="#C4E01B"
                strokeWidth="3.2"
              />
              <polyline
                points={pPts.map((p) => `${p.x},${p.y}`).join(" ")}
                fill="none"
                stroke={isLight ? "#334155" : "#38BDF8"}
                strokeWidth="3.2"
              />
              {sPts.map((p, i) => (
                <circle key={`s-${i}`} cx={p.x} cy={p.y} r="7" fill={isTransparent ? "#0B0F17" : bg} stroke="#C4E01B" strokeWidth="3.5" />
              ))}
              {pPts.map((p, i) => (
                <g key={`p-${i}`}>
                  <circle cx={p.x} cy={p.y} r="7.5" fill={isTransparent ? "#0B0F17" : bg} stroke={isLight ? "#334155" : "#38BDF8"} strokeWidth="3.5" />
                  {!compact && (
                    <>
                      <text x={p.x} y={p.y - 14} textAnchor="middle" fill={textPrimary} fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700">
                        {p.val}
                        {spec.unit === "%" ? "%" : ""}
                      </text>
                      <text x={p.x} y={bottom + 20} textAnchor="middle" fill={textMuted} fontFamily="DM Sans, sans-serif" fontSize="11">
                        {p.label}
                      </text>
                    </>
                  )}
                </g>
              ))}
            </g>
          );
        })()}

        {/* 13. CURVA COM PINOS % (Ref 1 row 2 col 2) */}
        {chartType === "lollipop-curve" && (() => {
          const left = compact ? 42 : 56;
          const right = width - 42;
          const top = topOffset + 22;
          const bottom = bottomY;
          const chartH = bottom - top;
          const chartW = right - left;
          const sorted = [...rows].sort((a, b) => a.primary - b.primary);
          const sliceW = chartW / Math.max(1, sorted.length);
          const sliceColors = ["#0EA5E9", "#C4E01B", neutralBar, "#06B6D4", "#A3E635", "#38BDF8"];

          return (
            <g>
              {sorted.map((row, i) => {
                const x1 = left + i * sliceW;
                const x2 = x1 + sliceW;
                const cx = (x1 + x2) / 2;
                const prevVal = i === 0 ? Math.max(4, row.primary * 0.25) : sorted[i - 1].primary;
                const y1 = bottom - (Math.max(0, prevVal) / maxVal) * chartH * 0.72;
                const y2 = bottom - (Math.max(0, row.primary) / maxVal) * chartH * 0.72;
                const color = sliceColors[i % sliceColors.length];
                const pinTopY = top + 14;
                const pts = `${x1},${bottom} ${x1},${y1} ${x2},${y2} ${x2},${bottom}`;

                return (
                  <g key={row.id}>
                    <polygon points={pts} fill={color} opacity="0.92" />
                    <line x1={cx} y1={pinTopY} x2={cx} y2={(y1 + y2) / 2} stroke={color} strokeWidth="4" />
                    <circle cx={cx} cy={pinTopY} r="7" fill={color} />
                    <text
                      x={cx}
                      y={pinTopY - 12}
                      textAnchor="middle"
                      fill={textPrimary}
                      fontFamily="JetBrains Mono, monospace"
                      fontSize={compact ? "13" : "12"}
                      fontWeight="700"
                    >
                      {row.primary}
                      {spec.unit === "%" ? "%" : ""}
                    </text>
                    {!compact && (
                      <text x={cx} y={bottom + 20} textAnchor="middle" fill={textMuted} fontFamily="DM Sans, sans-serif" fontSize="11">
                        {row.label.length > 12 ? `${row.label.slice(0, 11)}…` : row.label}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          );
        })()}

        {/* 14. COMBO BARRAS + LINHA DE TENDÊNCIA (Ref 1 bottom-left) */}
        {chartType === "combo-bar-line" && (() => {
          const left = compact ? 38 : 56;
          const right = width - 38;
          const top = topOffset + 10;
          const bottom = bottomY;
          const chartH = bottom - top;
          const chartW = right - left;
          const colStep = chartW / Math.max(1, rows.length);
          const barW = Math.min(44, colStep * 0.56);
          const colors = ["#C4E01B", neutralBar, "#0EA5E9", "#C4E01B", "#64748B", "#06B6D4"];
          const linePts = rows.map((r, i) => ({
            x: left + colStep * i + colStep / 2,
            y: bottom - (Math.max(0, (r.primary + r.secondary) / 2) / maxVal) * chartH * 0.95 - 10,
          }));

          return (
            <g>
              {[0, 0.25, 0.5, 0.75, 1].map((t) => (
                <line key={t} x1={left} y1={bottom - t * chartH} x2={right} y2={bottom - t * chartH} stroke={gridColor} strokeWidth="1" />
              ))}
              {rows.map((row, i) => {
                const cx = left + colStep * i + colStep / 2;
                const h = (Math.max(0, row.primary) / maxVal) * chartH * 0.88;
                return (
                  <g key={row.id}>
                    <rect x={cx - barW / 2} y={bottom - h} width={barW} height={h} rx="3" fill={colors[i % colors.length]} opacity="0.9" />
                    {!compact && (
                      <text x={cx} y={bottom + 20} textAnchor="middle" fill={textMuted} fontFamily="DM Sans, sans-serif" fontSize="11">
                        {row.label.length > 12 ? `${row.label.slice(0, 11)}…` : row.label}
                      </text>
                    )}
                  </g>
                );
              })}
              <polyline
                points={linePts.map((p) => `${p.x},${p.y}`).join(" ")}
                fill="none"
                stroke="#38BDF8"
                strokeWidth="3.5"
              />
              {linePts.map((p, i) => (
                <circle key={i} cx={p.x} cy={p.y} r="5.5" fill="#38BDF8" stroke={isLight ? "#FFFFFF" : "#0B0F17"} strokeWidth="2" />
              ))}
            </g>
          );
        })()}

        {/* 15. PICOS TRIANGULARES (Ref 1 row 3 col 2) */}
        {chartType === "triangle-peaks" && (() => {
          const left = compact ? 38 : 56;
          const right = width - 38;
          const top = topOffset + 8;
          const bottom = bottomY;
          const chartH = bottom - top;
          const chartW = right - left;
          const step = chartW / Math.max(1, rows.length);
          const colors = [neutralBar, "#06B6D4", "#C4E01B", "#0EA5E9", "#64748B", "#A3E635"];

          return (
            <g>
              {[0, 0.25, 0.5, 0.75, 1].map((t) => (
                <line key={t} x1={left} y1={bottom - t * chartH} x2={right} y2={bottom - t * chartH} stroke={gridColor} strokeWidth="1" />
              ))}
              {rows.map((row, i) => {
                const cx = left + step * i + step / 2;
                const halfBase = step * 0.62;
                const h = (Math.max(0, row.primary) / maxVal) * chartH;
                const pts = `${cx - halfBase},${bottom} ${cx},${bottom - h} ${cx + halfBase},${bottom}`;
                return (
                  <g key={row.id}>
                    <polygon points={pts} fill={colors[i % colors.length]} opacity="0.88" />
                    {!compact && (
                      <>
                        <text x={cx} y={bottom - h - 8} textAnchor="middle" fill={textPrimary} fontFamily="JetBrains Mono, monospace" fontSize="11" fontWeight="700">
                          {row.primary}
                          {spec.unit === "%" ? "%" : ""}
                        </text>
                        <text x={cx} y={bottom + 20} textAnchor="middle" fill={textMuted} fontFamily="DM Sans, sans-serif" fontSize="11">
                          {row.label.length > 12 ? `${row.label.slice(0, 11)}…` : row.label}
                        </text>
                      </>
                    )}
                  </g>
                );
              })}
            </g>
          );
        })()}

        {/* 16. FUNIL 3D EM CAMADAS (Ref 4 bottom-left) */}
        {chartType === "funnel" && (() => {
          const topY = topOffset + 12;
          const totalH = bottomY - topY - 8;
          const count = Math.max(1, rows.length);
          const stepH = totalH / count;
          const centerX = compact ? width / 2 : width / 2 - 48;
          const maxW = compact ? 360 : 380;
          const funnelPalette = [
            { body: "#8B5CF6", rim: "#A78BFA" },
            { body: "#0284C7", rim: "#38BDF8" },
            { body: "#06B6D4", rim: "#67E8F9" },
            { body: "#14B8A6", rim: "#5EEAD4" },
            { body: "#10B981", rim: "#6EE7B7" },
          ];

          return (
            <g>
              {rows.map((row, idx) => {
                const ratioTop = Math.max(0.24, 1 - idx * (0.76 / count));
                const ratioBottom = Math.max(0.12, 1 - (idx + 1) * (0.78 / count));
                const wTop = maxW * ratioTop;
                const wBottom = maxW * ratioBottom;
                const y1 = topY + idx * stepH + 4;
                const y2 = topY + (idx + 1) * stepH - 6;
                const c = funnelPalette[idx % funnelPalette.length];

                const pts = [
                  `${centerX - wTop / 2},${y1}`,
                  `${centerX + wTop / 2},${y1}`,
                  `${centerX + wBottom / 2},${y2}`,
                  `${centerX - wBottom / 2},${y2}`,
                ].join(" ");

                return (
                  <g key={row.id}>
                    <polygon points={pts} fill={c.body} />
                    <ellipse cx={centerX} cy={y1} rx={wTop / 2} ry={compact ? 9 : 8} fill={c.rim} />
                    <ellipse cx={centerX} cy={y2} rx={wBottom / 2} ry={compact ? 7 : 6} fill={c.body} />
                    <text
                      x={centerX}
                      y={(y1 + y2) / 2 + 5}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontFamily="Outfit, sans-serif"
                      fontSize={compact ? "13" : "13"}
                      fontWeight="700"
                    >
                      {compact ? `${row.primary}${spec.unit === "%" ? "%" : ""}` : `${row.label} · ${row.primary}${spec.unit === "%" ? "%" : ` ${spec.unit}`}`}
                    </text>
                    {!compact && row.note && (
                      <text x={centerX + maxW / 2 + 16} y={(y1 + y2) / 2 + 4} fill={textMuted} fontFamily="DM Sans, sans-serif" fontSize="11">
                        {row.note.length > 22 ? `${row.note.slice(0, 21)}…` : row.note}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          );
        })()}

        {/* 17. PIRÂMIDE EM CAMADAS (Ref 1 bottom-col 3) */}
        {chartType === "pyramid" && (() => {
          const items = rows.slice(0, 5);
          const count = Math.max(1, items.length);
          const topY = topOffset + 8;
          const totalH = bottomY - topY;
          const stepH = totalH / count;
          const centerX = compact ? width / 2 : width / 2 - 42;
          const baseW = compact ? 340 : 360;
          const pyColors = ["#C4E01B", "#06B6D4", neutralBar, "#94A3B8", "#0EA5E9"];

          return (
            <g>
              {items.map((row, idx) => {
                const wTop = (idx / count) * baseW;
                const wBottom = ((idx + 1) / count) * baseW;
                const y1 = topY + idx * stepH + 2;
                const y2 = topY + (idx + 1) * stepH - 2;
                const pts = [
                  `${centerX - wTop / 2},${y1}`,
                  `${centerX + wTop / 2},${y1}`,
                  `${centerX + wBottom / 2},${y2}`,
                  `${centerX - wBottom / 2},${y2}`,
                ].join(" ");
                return (
                  <g key={row.id}>
                    <polygon points={pts} fill={pyColors[idx % pyColors.length]} />
                    <text
                      x={centerX}
                      y={(y1 + y2) / 2 + 5}
                      textAnchor="middle"
                      fill={idx === 0 ? "#0B0F17" : "#FFFFFF"}
                      fontFamily="Outfit, sans-serif"
                      fontSize="13"
                      fontWeight="800"
                    >
                      {row.primary}
                      {spec.unit === "%" ? "%" : ""}
                    </text>
                    {!compact && (
                      <text x={centerX + wBottom / 2 + 16} y={(y1 + y2) / 2 + 4} fill={textPrimary} fontFamily="DM Sans, sans-serif" fontSize="12" fontWeight="600">
                        {row.label}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          );
        })()}

        {/* 18. COLUNAS ISOMÉTRICAS 3D (Ref 4 bottom-center) */}
        {chartType === "isometric-3d" && (() => {
          const items = rows.slice(0, 5);
          const left = compact ? 95 : 110;
          const right = width - 95;
          const baseY = bottomY - 14;
          const maxH = compact ? 225 : 185;
          const step = (right - left) / Math.max(1, items.length);
          const halfW = Math.min(44, step * 0.34);
          const depthY = Math.round(halfW * 0.52);

          return (
            <g>
              {items.map((row, idx) => {
                const cx = left + step * idx + step / 2;
                const h = Math.max(36, (Math.max(0, row.primary) / maxVal) * maxH);
                const topY = baseY - h;
                const c = INFOGRAPHIC_3D_PALETTE[idx % INFOGRAPHIC_3D_PALETTE.length];

                const topFace = `${cx},${topY - depthY} ${cx + halfW},${topY} ${cx},${topY + depthY} ${cx - halfW},${topY}`;
                const leftFace = `${cx - halfW},${topY} ${cx},${topY + depthY} ${cx},${baseY + depthY} ${cx - halfW},${baseY}`;
                const rightFace = `${cx},${topY + depthY} ${cx + halfW},${topY} ${cx + halfW},${baseY} ${cx},${baseY + depthY}`;

                return (
                  <g key={row.id}>
                    <polygon points={leftFace} fill={c.dark} />
                    <polygon points={rightFace} fill={c.main} />
                    <polygon points={topFace} fill={c.light} />
                    <text
                      x={cx}
                      y={topY - depthY - 10}
                      textAnchor="middle"
                      fill={textPrimary}
                      fontFamily="Outfit, sans-serif"
                      fontSize={compact ? "14" : "12"}
                      fontWeight="800"
                    >
                      {row.primary}
                      {spec.unit === "%" ? "%" : ""}
                    </text>
                    {!compact && (
                      <text x={cx} y={baseY + depthY + 22} textAnchor="middle" fill={textMuted} fontFamily="DM Sans, sans-serif" fontSize="11" fontWeight="600">
                        {row.label.length > 13 ? `${row.label.slice(0, 12)}…` : row.label}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          );
        })()}

        {/* 19. CILINDROS 3D TRANSLÚCIDOS (Ref 4 bottom-right) */}
        {chartType === "cylinders-3d" && (() => {
          const items = rows.slice(0, 5);
          const left = compact ? 80 : 96;
          const right = width - 80;
          const topY = topOffset + 22;
          const baseY = bottomY - 22;
          const fullH = baseY - topY;
          const step = (right - left) / Math.max(1, items.length);
          const rx = Math.min(46, step * 0.34);
          const ry = Math.round(rx * 0.36);

          return (
            <g>
              {items.map((row, idx) => {
                const cx = left + step * idx + step / 2;
                const fillH = Math.max(24, (Math.max(0, row.primary) / maxVal) * fullH);
                const liquidY = baseY - fillH;
                const c = CYLINDER_PALETTE[idx % CYLINDER_PALETTE.length];

                return (
                  <g key={row.id}>
                    {/* Translucent glass cylinder shell */}
                    <rect x={cx - rx} y={topY} width={rx * 2} height={fullH} fill={c.shell} opacity="0.28" />
                    <ellipse cx={cx} cy={topY} rx={rx} ry={ry} fill={c.top} opacity="0.55" />
                    {/* Filled liquid portion */}
                    <rect x={cx - rx} y={liquidY} width={rx * 2} height={fillH} fill={c.fill} opacity="0.88" />
                    <ellipse cx={cx} cy={baseY} rx={rx} ry={ry} fill={c.dark} />
                    <ellipse cx={cx} cy={liquidY} rx={rx} ry={ry} fill={c.top} opacity="0.92" />
                    {/* Glass specular highlight */}
                    <rect x={cx - rx * 0.65} y={topY + 4} width={rx * 0.24} height={fullH - 8} rx="4" fill="#FFFFFF" opacity="0.22" />

                    <text
                      x={cx}
                      y={liquidY + fillH / 2 + 5}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontFamily="Outfit, sans-serif"
                      fontSize="13"
                      fontWeight="800"
                    >
                      {row.primary}
                      {spec.unit === "%" ? "%" : ""}
                    </text>
                    {!compact && (
                      <text x={cx} y={baseY + ry + 20} textAnchor="middle" fill={textPrimary} fontFamily="DM Sans, sans-serif" fontSize="11" fontWeight="600">
                        {row.label.length > 13 ? `${row.label.slice(0, 12)}…` : row.label}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          );
        })()}

        {/* 20. RADAR ORGÂNICO (Ref 4 top-right) */}
        {chartType === "radar-blob" && (() => {
          const items = rows.length >= 3 ? rows.slice(0, 6) : [
            ...rows,
            { id: "pad-1", label: "Alcance", primary: 65, secondary: 40, note: "" },
            { id: "pad-2", label: "Ritmo", primary: 80, secondary: 55, note: "" },
          ].slice(0, 5);
          const cx = width / 2;
          const cy = compact ? height / 2 : 226;
          const maxR = compact ? 132 : 112;
          const step = 360 / items.length;

          const pPts = items.map((r, i) => {
            const dist = Math.max(24, (Math.max(0, r.primary) / maxVal) * maxR);
            return polarToCartesian(cx, cy, dist, i * step);
          });
          const sPts = items.map((r, i) => {
            const dist = Math.max(18, (Math.max(0, r.secondary) / maxVal) * maxR);
            return polarToCartesian(cx, cy, dist, i * step);
          });

          return (
            <g>
              <defs>
                <linearGradient id={`radarGrad-${uid}`} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#06B6D4" stopOpacity="0.82" />
                  <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.82" />
                </linearGradient>
              </defs>

              {[0.33, 0.66, 1].map((ring) => (
                <circle key={ring} cx={cx} cy={cy} r={maxR * ring} fill="none" stroke={gridColor} strokeWidth="1" />
              ))}
              {items.map((row, i) => {
                const outer = polarToCartesian(cx, cy, maxR, i * step);
                const labelPt = polarToCartesian(cx, cy, maxR + 22, i * step);
                return (
                  <g key={row.id}>
                    <line x1={cx} y1={cy} x2={outer.x} y2={outer.y} stroke={gridColor} strokeWidth="1" />
                    <circle cx={outer.x} cy={outer.y} r="4.5" fill={PALETTE[i % PALETTE.length]} />
                    {!compact && (
                      <text
                        x={labelPt.x}
                        y={labelPt.y + 4}
                        textAnchor={labelPt.x > cx + 10 ? "start" : labelPt.x < cx - 10 ? "end" : "middle"}
                        fill={textPrimary}
                        fontFamily="DM Sans, sans-serif"
                        fontSize="11"
                        fontWeight="600"
                      >
                        {row.label} ({row.primary}
                        {spec.unit === "%" ? "%" : ""})
                      </text>
                    )}
                  </g>
                );
              })}

              <polygon
                points={sPts.map((p) => `${p.x},${p.y}`).join(" ")}
                fill="#14B8A6"
                fillOpacity="0.28"
                stroke="#14B8A6"
                strokeWidth="1.5"
              />
              <polygon
                points={pPts.map((p) => `${p.x},${p.y}`).join(" ")}
                fill={`url(#radarGrad-${uid})`}
                stroke="#38BDF8"
                strokeWidth="2.5"
              />
            </g>
          );
        })()}
      </svg>
    </div>
  );
}
