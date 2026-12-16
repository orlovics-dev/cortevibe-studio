import { useState } from "react";
import { Check, LayoutGrid } from "lucide-react";
import {
  CHART_GALLERY_CATEGORIES,
  CHART_GALLERY_MODELS,
  filterChartGalleryModels,
  type ChartGalleryCategory,
} from "../lib/chartGalleryCatalog";
import type { ChartType, DataVizSpec } from "../lib/types";
import { InfographicChart, type InfographicTheme } from "./InfographicChart";

interface ChartModelGalleryProps {
  spec: DataVizSpec;
  activeChartType: ChartType;
  theme: InfographicTheme;
  onApplyChartModel: (chartType: ChartType) => void;
}

export function ChartModelGallery({
  spec,
  activeChartType,
  theme,
  onApplyChartModel,
}: ChartModelGalleryProps) {
  const [category, setCategory] = useState<ChartGalleryCategory>("Todos");
  const visibleModels = filterChartGalleryModels(category);

  return (
    <section
      aria-label="Galeria de modelos de gráficos"
      data-testid="chart-models-gallery"
      className="bg-[#131926] border border-white/10 rounded-xl p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <p className="text-xs text-sky-300 flex items-center gap-1.5">
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Galeria completa · {CHART_GALLERY_MODELS.length} modelos infográficos e 3D</span>
          </p>
          <h2 className="mt-1 text-xl font-bold text-white">
            Escolha o modelo de gráfico para aplicar e baixar
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Todas as miniaturas já mostram seus dados atuais ao vivo. Clique em aplicar para editar a tabela, exportar PNG/Alpha ou gerar o vídeo animado em 1080p.
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filtrar modelos de gráfico por categoria"
          className="flex flex-wrap items-center gap-1 p-1 bg-[#0B0F17] border border-white/10 rounded-xl"
        >
          {CHART_GALLERY_CATEGORIES.map((cat) => {
            const count = filterChartGalleryModels(cat).length;
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`chart-gallery-filter-${cat}`}
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? "bg-sky-400 text-slate-950"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* 4-Column Live SVG Chart Models Grid */}
      <div
        data-testid="chart-models-gallery-grid"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {visibleModels.map((model) => {
          const isSelected = activeChartType === model.id;
          return (
            <article
              key={model.id}
              data-testid={`chart-gallery-card-${model.id}`}
              className={`rounded-xl border transition-all flex flex-col justify-between overflow-hidden ${
                isSelected
                  ? "bg-sky-400/10 border-sky-400 ring-1 ring-sky-400/50"
                  : "bg-[#0B0F17] border-white/10 hover:border-white/25"
              }`}
            >
              {/* Live SVG Mini Preview */}
              <button
                type="button"
                onClick={() => onApplyChartModel(model.id)}
                aria-label={`Visualizar e aplicar modelo de gráfico ${model.name}`}
                className="block w-full p-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                <InfographicChart
                  spec={spec}
                  chartType={model.id}
                  theme={theme}
                  compact
                />
              </button>

              {/* Unboxed Metadata + Apply CTA */}
              <div className="px-3.5 pb-3.5 pt-1 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <p className="text-[11px] text-slate-400 truncate">
                    <span>{model.category}</span>
                    <span className="mx-1.5 text-slate-600" aria-hidden="true">·</span>
                    <span className="text-sky-300">{model.styleLabel}</span>
                  </p>
                  <h3 className="mt-0.5 text-sm font-bold text-white truncate">
                    {model.name}
                  </h3>
                  <p className="mt-1 text-xs text-slate-400 leading-relaxed line-clamp-2">
                    {model.description}
                  </p>
                </div>

                <button
                  type="button"
                  data-testid={`apply-chart-model-${model.id}`}
                  onClick={() => onApplyChartModel(model.id)}
                  className={`w-full py-2 px-3 rounded-lg text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap ${
                    isSelected
                      ? "bg-sky-400 text-slate-950"
                      : "bg-white/5 hover:bg-sky-400 hover:text-slate-950 text-slate-100 border border-white/10"
                  }`}
                >
                  {isSelected ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Modelo aplicado</span>
                    </>
                  ) : (
                    <span>Aplicar modelo</span>
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
