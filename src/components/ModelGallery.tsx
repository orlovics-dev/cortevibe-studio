import { useEffect, useState } from "react";
import { ArrowRight, Check, Lock, Play, Upload } from "lucide-react";
import {
  CAPTION_VIDEO_TEMPLATES,
  FREE_MODELS,
  PRO_MODEL_TEASERS,
  PRO_MODELS_CATALOG_TOTAL,
} from "../lib/catalog";
import type { EditingModel, ModelCategory, UserPlan } from "../lib/types";
import type { InstalledSkillPackage } from "../lib/quickActionsEngine";
import type { PublishedCorteVibeButton } from "../lib/publishedButtonsHelpers";
import { canAccessModel } from "../lib/studioEngine";
import { LetteringOverlay } from "./LetteringOverlay";
import { QuickActionsHomeStrip, type QuickActionsPanelTab } from "./QuickActionsPanel";

interface ModelGalleryProps {
  selectedModelId: string;
  userPlan: UserPlan;
  quickBrief: string;
  activeSkill: InstalledSkillPackage | null;
  publishedButtons: PublishedCorteVibeButton[];
  isAdmin: boolean;
  onChangeQuickBrief: (val: string) => void;
  onSelectModel: (model: EditingModel) => void;
  onPreviewModel: (model: EditingModel) => void;
  onContinueToStudio: (model: EditingModel, uploadedFile?: File) => void;
  onOpenPlans: () => void;
  onTriggerQuickAction: (actionId: string) => void;
  onOpenQuickActionsPanel: (tab: QuickActionsPanelTab) => void;
  onOpenAdminSkills: () => void;
}

const CATEGORIES: ModelCategory[] = [
  "Todos",
  "Templates de Texto (13)",
  "Grátis (6)",
  "Pro (+50)",
  "Ritmo",
  "Autoridade",
  "Didático",
  "Narrativa",
];

export function ModelGallery({
  selectedModelId,
  userPlan,
  quickBrief,
  activeSkill,
  publishedButtons,
  isAdmin,
  onChangeQuickBrief,
  onSelectModel,
  onPreviewModel,
  onContinueToStudio,
  onOpenPlans,
  onTriggerQuickAction,
  onOpenQuickActionsPanel,
  onOpenAdminSkills,
}: ModelGalleryProps) {
  const [activeFilter, setActiveFilter] = useState<ModelCategory>("Todos");
  const [tickIndex, setTickIndex] = useState(0);

  // Advance live kinetic preview caption on all cards every 3.2 seconds
  useEffect(() => {
    const interval = window.setInterval(() => {
      setTickIndex((prev) => prev + 1);
    }, 3200);
    return () => window.clearInterval(interval);
  }, []);

  const allFreeAndTemplates = [...FREE_MODELS, ...CAPTION_VIDEO_TEMPLATES];
  const selectedModel =
    allFreeAndTemplates.find((m) => m.id === selectedModelId) ?? FREE_MODELS[0];

  const filteredFreeModels = FREE_MODELS.filter((model) => {
    if (activeFilter === "Pro (+50)" || activeFilter === "Templates de Texto (13)") return false;
    if (activeFilter === "Todos" || activeFilter === "Grátis (6)") return true;
    return model.category === activeFilter;
  });

  const filteredCaptionTemplates = CAPTION_VIDEO_TEMPLATES.filter((model) => {
    if (activeFilter === "Pro (+50)" || activeFilter === "Grátis (6)") return false;
    if (activeFilter === "Todos" || activeFilter === "Templates de Texto (13)") return true;
    return model.category === activeFilter;
  });

  const filteredProModels = PRO_MODEL_TEASERS.filter((model) => {
    if (activeFilter === "Grátis (6)" || activeFilter === "Templates de Texto (13)") return false;
    if (activeFilter === "Todos" || activeFilter === "Pro (+50)") return true;
    return model.category === activeFilter;
  });

  const handleQuickUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onContinueToStudio(selectedModel, file);
    }
  };

  return (
    <div className="space-y-7">
      {/* Hero + Quick Start Bar inspired by Reference Screenshot 1 */}
      <section className="space-y-4">
        <div className="max-w-3xl">
          <p className="text-xs font-medium text-slate-400">
            Etapa 1 de 3 · Escolha o modelo antes de editar · Clipes até 60s, cards e gráficos com IA
          </p>
          <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Escolha o estilo de edição e veja a prévia em vídeo antes de começar
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
            As ações de corte, ritmo, frases de destaque, card social a partir de frame e gráficos
            seguem o modelo que você escolher abaixo.
          </p>
        </div>

        {/* Upload or Describe Bar (matching dark obsidian input + bright sky-cyan CTA) */}
        <div className="bg-[#131926] border border-white/10 rounded-xl p-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <label htmlFor="quick-brief-input" className="sr-only">
              Descreva seu vídeo ou cole o roteiro
            </label>
            <input
              id="quick-brief-input"
              type="text"
              value={quickBrief}
              onChange={(e) => onChangeQuickBrief(e.target.value)}
              placeholder="Envie um vídeo de até 60s ou descreva sua edição (ex.: palestra sobre liderança com card de impacto)..."
              className="flex-1 bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-4 py-3 text-sm text-white placeholder:text-slate-500"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <label className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-sm font-medium text-slate-200 cursor-pointer transition-colors whitespace-nowrap">
                <Upload className="w-4 h-4 text-sky-400" />
                <span>Subir vídeo</span>
                <input
                  type="file"
                  accept="video/*"
                  onChange={handleQuickUpload}
                  className="sr-only"
                />
              </label>

              <span className="text-sm text-slate-400">
                Modelo selecionado:{" "}
                <strong className="text-sky-300 font-semibold">{selectedModel.name}</strong>
              </span>
            </div>

            <button
              type="button"
              onClick={() => onContinueToStudio(selectedModel)}
              className="px-5 py-2.5 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 font-semibold text-sm transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <span>Continuar</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 1-Click Quick Actions Strip (Skill management restricted to Admin) */}
        <QuickActionsHomeStrip
          activeSkill={isAdmin ? activeSkill : null}
          publishedButtons={publishedButtons}
          isAdmin={isAdmin}
          onTriggerAction={onTriggerQuickAction}
          onOpenPanel={onOpenQuickActionsPanel}
          onOpenAdminSkills={onOpenAdminSkills}
        />
      </section>

      {/* Filter Bar */}
      <section aria-label="Filtros de modelos de edição" className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {CATEGORIES.map((category) => {
              const active = activeFilter === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveFilter(category)}
                  className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? "bg-white text-slate-950"
                      : "bg-[#131926] text-slate-300 hover:text-white hover:bg-[#1B2335]"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <p className="text-xs text-slate-400 tabular-nums">
            {userPlan === "free"
              ? `Plano Grátis · 6 modelos + 13 templates de texto · +${PRO_MODELS_CATALOG_TOTAL} no Pro`
              : `Plano Pro ativo · ${6 + CAPTION_VIDEO_TEMPLATES.length + PRO_MODELS_CATALOG_TOTAL} modelos disponíveis`}
          </p>
        </div>

        {/* 13 Visual Text & Video Caption Templates Grid */}
        {filteredCaptionTemplates.length > 0 && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-white">
                  Templates de vídeo e legenda ({filteredCaptionTemplates.length} estilos de texto)
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  Modelos prontos de tipografia animada para gerar vídeos verticais com legendas sincronizadas
                </p>
              </div>
              {activeFilter !== "Templates de Texto (13)" && (
                <button
                  type="button"
                  onClick={() => setActiveFilter("Templates de Texto (13)")}
                  className="text-xs font-semibold text-sky-400 hover:text-sky-300 transition-colors whitespace-nowrap"
                >
                  Ver somente templates ({CAPTION_VIDEO_TEMPLATES.length})
                </button>
              )}
            </div>

            <div
              data-testid="caption-templates-grid"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
            >
              {filteredCaptionTemplates.map((tpl, idx) => {
                const isSelected = tpl.id === selectedModel.id;
                const cue = tpl.previewCues[tickIndex % tpl.previewCues.length];
                return (
                  <article
                    key={tpl.id}
                    className={`group rounded-xl overflow-hidden bg-[#131926] border transition-colors flex flex-col ${
                      isSelected
                        ? "border-sky-400 ring-1 ring-sky-400/60"
                        : "border-white/10 hover:border-white/25"
                    }`}
                  >
                    <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#090C12]">
                      <img
                        src={tpl.previewImage}
                        alt={`Prévia do template de legenda ${tpl.name}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover animate-ken-burns-slow"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/50" />

                      <div className="absolute top-3 left-3.5 right-3.5 flex items-center justify-between text-[11px] text-white/85">
                        <span className="font-mono tabular-nums">
                          T{String(idx + 1).padStart(2, "0")} · Texto
                        </span>
                        <span className="font-mono tabular-nums">{tpl.recommendedDuration}</span>
                      </div>

                      <div className="absolute inset-x-3 top-1/2 -translate-y-1/2">
                        <LetteringOverlay
                          letteringId={tpl.defaultLetteringId}
                          phrase={cue.phrase}
                          highlightWords={cue.highlightWords}
                          compact
                          animatedKey={`${tpl.id}-${tickIndex}`}
                        />
                      </div>

                      <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between gap-2">
                        <span className="font-display font-bold text-sm text-white truncate">
                          {tpl.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => onPreviewModel(tpl)}
                          aria-label={`Assistir prévia em vídeo do template ${tpl.name}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/70 hover:bg-black/90 border border-white/20 text-[11px] font-semibold text-white transition-colors whitespace-nowrap shrink-0"
                        >
                          <Play className="w-3 h-3 fill-current text-sky-400" />
                          <span>Prévia</span>
                        </button>
                      </div>
                    </div>

                    <div className="p-3.5 flex-1 flex flex-col justify-between gap-3">
                      <div>
                        <p className="text-[11px] text-slate-400">{tpl.shortTag}</p>
                        <p className="mt-1 text-xs text-slate-300 leading-relaxed line-clamp-2">
                          {tpl.description}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 pt-2.5 border-t border-white/10">
                        <button
                          type="button"
                          onClick={() => onSelectModel(tpl)}
                          className={`flex-1 py-2 px-2.5 rounded-lg text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1 whitespace-nowrap ${
                            isSelected
                              ? "bg-sky-400/15 text-sky-300 border border-sky-400/40"
                              : "bg-white/5 hover:bg-white/10 text-white"
                          }`}
                        >
                          {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                          <span>{isSelected ? "Selecionado" : "Escolher"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onContinueToStudio(tpl)}
                          aria-label={`Usar template ${tpl.name} no estúdio`}
                          className="py-2 px-3 rounded-lg text-xs font-semibold bg-sky-400 hover:bg-sky-300 text-slate-950 transition-colors inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                        >
                          <span>Usar modelo</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* 6 Initial Free Models Grid */}
        {filteredFreeModels.length > 0 && (
          <div className="space-y-4 pt-2">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="text-xl font-bold text-white">
                Modelos iniciais gratuitos
              </h2>
              <span className="text-xs text-slate-400">
                Clique em qualquer modelo para selecionar ou assista à prévia em vídeo
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredFreeModels.map((model, idx) => {
                const isSelected = model.id === selectedModel.id;
                const cue = model.previewCues[tickIndex % model.previewCues.length];
                const isFast = model.id === "cortes-com-ritmo" || model.id === "explicacao-rapida";

                return (
                  <article
                    key={model.id}
                    className={`group rounded-xl overflow-hidden bg-[#131926] border transition-colors flex flex-col ${
                      isSelected
                        ? "border-sky-400 ring-1 ring-sky-400/60"
                        : "border-white/10 hover:border-white/25"
                    }`}
                  >
                    {/* 4:5 Portrait Video Preview Frame */}
                    <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#090C12]">
                      <img
                        src={model.previewImage}
                        alt={`Prévia visual do modelo ${model.name}`}
                        referrerPolicy="no-referrer"
                        className={`w-full h-full object-cover ${
                          isFast ? "animate-ken-burns-punch" : "animate-ken-burns-slow"
                        }`}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/45" />

                      {/* Top metadata text (no pill enclosures) */}
                      <div className="absolute top-3.5 left-4 right-4 flex items-center justify-between text-xs text-white/85">
                        <span className="font-mono tabular-nums">
                          0{idx + 1} · Grátis
                        </span>
                        <span className="font-mono tabular-nums">
                          {model.recommendedDuration}
                        </span>
                      </div>

                      {/* Kinetic Live Lettering Preview */}
                      <div
                        className={`absolute inset-x-4 ${
                          model.defaultLetteringId === "palestra-ouro"
                            ? "bottom-16"
                            : "top-1/2 -translate-y-1/2"
                        }`}
                      >
                        <LetteringOverlay
                          letteringId={model.defaultLetteringId}
                          phrase={cue.phrase}
                          highlightWords={cue.highlightWords}
                          author={
                            model.defaultLetteringId === "palestra-ouro"
                              ? model.demoAuthor
                              : undefined
                          }
                          compact
                          animatedKey={`${model.id}-${tickIndex}`}
                        />
                      </div>

                      {/* Bottom Bar inside Frame: Model Name + Watch Preview Button */}
                      <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between gap-2">
                        <span className="font-display font-bold text-base text-white truncate">
                          {model.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => onPreviewModel(model)}
                          aria-label={`Assistir prévia em vídeo de ${model.name}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black/70 hover:bg-black/90 border border-white/20 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0"
                        >
                          <Play className="w-3.5 h-3.5 fill-current text-sky-400" />
                          <span>Prévia</span>
                        </button>
                      </div>
                    </div>

                    {/* Clean Card Body */}
                    <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <p className="text-xs text-slate-400">{model.shortTag}</p>
                        <p className="mt-1.5 text-sm text-slate-300 leading-relaxed">
                          {model.description}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 pt-3 border-t border-white/10">
                        <button
                          type="button"
                          onClick={() => onSelectModel(model)}
                          className={`flex-1 py-2.5 px-3 rounded-lg text-sm font-semibold transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap ${
                            isSelected
                              ? "bg-sky-400/15 text-sky-300 border border-sky-400/40"
                              : "bg-white/5 hover:bg-white/10 text-white"
                          }`}
                        >
                          {isSelected && <Check className="w-4 h-4 shrink-0" />}
                          <span>{isSelected ? "Selecionado" : "Escolher modelo"}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onContinueToStudio(model)}
                          aria-label={`Editar vídeo com o modelo ${model.name}`}
                          className="py-2.5 px-3.5 rounded-lg text-sm font-semibold bg-sky-400 hover:bg-sky-300 text-slate-950 transition-colors inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                        >
                          <span>Editar</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* Pro 50+ Models Catalog Preview */}
        {filteredProModels.length > 0 && (
          <div className="space-y-4 pt-6 border-t border-white/10">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-amber-400">
                  Catálogo expandido · +{PRO_MODELS_CATALOG_TOTAL} modelos exclusivos no Plano Pro
                </p>
                <h2 className="mt-1 text-xl font-bold text-white">
                  Mais de 50 modelos adicionais para evoluir seu canal
                </h2>
              </div>
              <button
                type="button"
                onClick={onOpenPlans}
                className="px-4 py-2 rounded-lg text-sm font-semibold bg-amber-400/15 hover:bg-amber-400/25 text-amber-300 border border-amber-400/30 transition-colors whitespace-nowrap"
              >
                {userPlan === "pro" ? "Gerenciar Plano Pro" : "Ver Plano Pro (+50 modelos)"}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {filteredProModels.map((pro) => {
                const unlocked = canAccessModel("pro", userPlan);
                return (
                  <div
                    key={pro.id}
                    className="p-4 rounded-xl bg-[#131926] border border-white/10 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                        <span>{pro.category} · Pro</span>
                        {!unlocked && (
                          <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0" aria-hidden="true" />
                        )}
                      </div>
                      <h3 className="mt-2 text-base font-bold text-white">{pro.name}</h3>
                      <p className="mt-0.5 text-xs text-slate-400">{pro.paceLabel}</p>
                      <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                        {pro.description}
                      </p>
                    </div>

                    {unlocked ? (
                      <button
                        type="button"
                        aria-label={`Usar modelo Pro ${pro.name}`}
                        onClick={() => onContinueToStudio(selectedModel)}
                        className="w-full py-2 px-3 rounded-lg text-xs font-semibold bg-amber-400 text-slate-950 hover:bg-amber-300 transition-colors whitespace-nowrap"
                      >
                        Usar modelo Pro
                      </button>
                    ) : (
                      <button
                        type="button"
                        aria-label={`Desbloquear ${pro.name} no Plano Pro`}
                        onClick={onOpenPlans}
                        className="w-full py-2 px-3 rounded-lg text-xs font-semibold bg-white/5 hover:bg-white/10 text-amber-300 transition-colors whitespace-nowrap"
                      >
                        Desbloquear no Pro
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            <p className="text-xs text-slate-400">
              Exibindo {filteredProModels.length} destaques de um catálogo total de{" "}
              <span className="font-mono tabular-nums text-slate-200">
                {PRO_MODELS_CATALOG_TOTAL}
              </span>{" "}
              modelos Pro disponíveis após assinatura.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
