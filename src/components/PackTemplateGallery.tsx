import { useState } from "react";
import { Check, Layers, SlidersHorizontal } from "lucide-react";
import {
  DEFAULT_PACK_IMAGES,
  PACK_GALLERY_FILTERS,
  filterPackTemplates,
  type AdobePackTemplate,
  type PackGalleryFilter,
  type PackSourceFormat,
} from "../lib/adobePackEngine";

const FORMAT_LABELS: Record<PackSourceFormat, string> = {
  mogrt: "MOGRT",
  prproj: "PRPROJ",
  aepx: "AEPX",
  lottie: "LOTTIE",
  aep: "AEP",
  builtin: "PACOTE",
};

interface PackTemplateGalleryProps {
  templates: AdobePackTemplate[];
  selectedId: string;
  onSelectTemplate: (template: AdobePackTemplate) => void;
}

function getFieldPreviewText(tpl: AdobePackTemplate, keys: RegExp, fallbackIdx: number): string {
  const texts = tpl.fields.filter((f) => f.kind === "text" || f.kind === "textarea");
  const match = texts.find((f) => keys.test(f.sourceKey) || keys.test(f.label));
  return (match ?? texts[fallbackIdx])?.value ?? "";
}

export function PackTemplateGallery({
  templates,
  selectedId,
  onSelectTemplate,
}: PackTemplateGalleryProps) {
  const [activeFilter, setActiveFilter] = useState<PackGalleryFilter>("Todos");
  const visibleTemplates = filterPackTemplates(templates, activeFilter);

  return (
    <section
      aria-label="Galeria dos modelos de pacotes"
      data-testid="pack-templates-gallery"
      className="bg-[#131926] border border-white/10 rounded-xl p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <p className="text-xs text-sky-300 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5" />
            <span>Galeria de Pacotes · {templates.length} modelos After Effects & Premiere</span>
          </p>
          <h2 className="mt-1 text-xl font-bold text-white">
            Escolha o modelo do pacote para personalizar e baixar em 1080p
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Selecione qualquer modelo abaixo para preencher seus textos, trocar imagens, ajustar cores e exportar o vídeo Full HD ou script .jsx.
          </p>
        </div>

        {/* Aspect Ratio & Source Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filtrar galeria de pacotes por formato"
          className="flex flex-wrap items-center gap-1 p-1 bg-[#0B0F17] border border-white/10 rounded-xl"
        >
          {PACK_GALLERY_FILTERS.map((f) => {
            const count = filterPackTemplates(templates, f.id).length;
            const active = activeFilter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`pack-gallery-filter-${f.id}`}
                onClick={() => setActiveFilter(f.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? "bg-sky-400 text-slate-950"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                {f.label} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {visibleTemplates.length === 0 ? (
        <div className="rounded-xl bg-[#0B0F17] border border-white/10 p-8 text-center space-y-2">
          <p className="text-sm font-semibold text-white">
            Nenhum pacote importado ainda neste filtro.
          </p>
          <p className="text-xs text-slate-400">
            Use o botão <strong>Importar Pacote</strong> no topo para carregar seus arquivos .mogrt, .prproj, .aepx ou Lottie (.json), ou volte para a aba Todos.
          </p>
        </div>
      ) : (
        <div
          data-testid="pack-templates-gallery-grid"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {visibleTemplates.map((tpl) => {
            const isSelected = tpl.id === selectedId;
            const txtCount = tpl.fields.filter(
              (f) => f.kind === "text" || f.kind === "textarea"
            ).length;
            const imgCount = tpl.fields.filter((f) => f.kind === "image").length;
            const thumb =
              tpl.thumbnailUrl ||
              tpl.fields.find((f) => f.kind === "image")?.value ||
              DEFAULT_PACK_IMAGES.ritmo;
            const kickerText = getFieldPreviewText(tpl, /tag|selo|data|serie|alerta/i, 0);
            const headlineText = getFieldPreviewText(
              tpl,
              /titulo|headline|nome|chamada|frase|insight|promessa|gancho/i,
              1
            );
            const subText = getFieldPreviewText(
              tpl,
              /subtitulo|cargo|local|assinatura|autor|cta|contexto/i,
              2
            );

            return (
              <article
                key={tpl.id}
                data-testid={`pack-gallery-card-${tpl.id}`}
                className={`rounded-xl border transition-all flex flex-col justify-between overflow-hidden ${
                  isSelected
                    ? "bg-sky-400/10 border-sky-400 ring-1 ring-sky-400/50"
                    : "bg-[#0B0F17] border-white/10 hover:border-white/25"
                }`}
              >
                {/* Live Styled Composition Poster Preview */}
                <button
                  type="button"
                  onClick={() => onSelectTemplate(tpl)}
                  aria-label={`Abrir modelo de pacote ${tpl.name}`}
                  className="relative h-48 w-full overflow-hidden bg-gradient-to-br from-[#0F172A] to-[#090D16] border-b border-white/10 text-left block group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                >
                  <img
                    src={thumb}
                    alt={`Prévia do pacote ${tpl.name}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/25" />

                  {/* Layout-faithful miniature overlay */}
                  {tpl.layoutStyle === "palestrante-lower" ? (
                    <div className="absolute inset-x-3 bottom-3 bg-slate-950/85 backdrop-blur-sm border border-white/15 rounded-lg p-2.5 flex items-center gap-2.5">
                      <span
                        className="w-1 self-stretch rounded-full shrink-0"
                        style={{ backgroundColor: tpl.accentColor }}
                      />
                      <div className="min-w-0">
                        <p
                          className="text-[9px] font-mono uppercase tracking-wider truncate"
                          style={{ color: tpl.accentColor }}
                        >
                          {kickerText || tpl.category}
                        </p>
                        <p className="text-xs font-extrabold text-white truncate">
                          {headlineText || tpl.name}
                        </p>
                        {subText && (
                          <p className="text-[10px] text-slate-300 truncate">{subText}</p>
                        )}
                      </div>
                    </div>
                  ) : tpl.layoutStyle === "abertura-evento" ? (
                    <div className="absolute inset-0 p-3.5 flex flex-col items-center justify-center text-center">
                      <span
                        className="text-[9px] font-mono uppercase tracking-widest font-bold"
                        style={{ color: tpl.accentColor }}
                      >
                        {kickerText}
                      </span>
                      <p className="mt-1 text-base font-black uppercase leading-tight text-white drop-shadow line-clamp-2">
                        {headlineText || tpl.name}
                      </p>
                      <span
                        className="mt-2 h-1 w-10 rounded-full"
                        style={{ backgroundColor: tpl.accentColor }}
                      />
                    </div>
                  ) : tpl.layoutStyle === "destaque-editorial" ? (
                    <div className="absolute inset-0 p-3.5 flex flex-col justify-end">
                      <span
                        className="text-2xl leading-none font-serif font-bold"
                        style={{ color: tpl.accentColor }}
                        aria-hidden="true"
                      >
                        “
                      </span>
                      <p className="text-xs font-semibold text-white leading-snug line-clamp-3">
                        {headlineText || tpl.name}
                      </p>
                      <p
                        className="mt-1.5 text-[10px] font-mono uppercase tracking-wider truncate"
                        style={{ color: tpl.accentColor }}
                      >
                        {subText || kickerText}
                      </p>
                    </div>
                  ) : (
                    <div className="absolute inset-0 p-3.5 flex flex-col justify-between">
                      <span
                        className="text-[9px] font-mono uppercase tracking-wider font-bold truncate"
                        style={{ color: tpl.accentColor }}
                      >
                        {kickerText}
                      </span>
                      <div>
                        <p className="text-sm font-black uppercase leading-tight text-white line-clamp-2 drop-shadow">
                          {headlineText || tpl.name}
                        </p>
                        <div
                          className="mt-2 inline-block px-2 py-0.5 rounded text-[9px] font-extrabold text-slate-950 uppercase"
                          style={{ backgroundColor: tpl.accentColor }}
                        >
                          {tpl.aspectRatio} · 1080p
                        </div>
                      </div>
                    </div>
                  )}
                </button>

                {/* Unboxed Metadata + Primary Action */}
                <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <p className="text-[11px] text-slate-400 truncate">
                      <span className="text-sky-300 font-mono">{FORMAT_LABELS[tpl.sourceFormat]}</span>
                      <span className="mx-1.5 text-slate-600" aria-hidden="true">·</span>
                      <span>{tpl.aspectRatio}</span>
                      <span className="mx-1.5 text-slate-600" aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{tpl.durationSec}s</span>
                    </p>
                    <h3 className="mt-0.5 text-sm font-bold text-white truncate">
                      {tpl.name}
                    </h3>
                    <p className="mt-1 text-xs text-slate-400 truncate">
                      {txtCount} texto(s) · {imgCount} imagem(ns) · {tpl.category}
                    </p>
                  </div>

                  <button
                    type="button"
                    data-testid={`apply-pack-template-${tpl.id}`}
                    onClick={() => onSelectTemplate(tpl)}
                    className={`w-full py-2 px-3 rounded-lg text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap ${
                      isSelected
                        ? "bg-sky-400 text-slate-950"
                        : "bg-white/5 hover:bg-sky-400 hover:text-slate-950 text-slate-100 border border-white/10"
                    }`}
                  >
                    {isSelected ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Modelo em edição</span>
                      </>
                    ) : (
                      <>
                        <SlidersHorizontal className="w-3.5 h-3.5" />
                        <span>Aplicar e editar</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
