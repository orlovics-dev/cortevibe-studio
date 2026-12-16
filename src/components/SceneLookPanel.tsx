import { useState } from "react";
import {
  Check,
  Image as ImageIcon,
  Palette,
  RotateCcw,
  Scissors,
  Sparkles,
  Sun,
  Upload,
} from "lucide-react";
import {
  DEFAULT_SCENE_LOOK,
  LIGHTING_PRESETS,
  LUT_PRESETS,
  SCENARIO_PRESETS,
  getLightingPresetById,
  getLutPresetById,
  getScenarioPresetById,
  type ScenarioPreset,
} from "../lib/sceneLookEngine";
import type { SceneLookSettings } from "../lib/types";

interface SceneLookPanelProps {
  mode: "video" | "image";
  look: SceneLookSettings;
  onChange: (patch: Partial<SceneLookSettings>) => void;
}

type LookTab = "lighting" | "lut" | "scenario";

export function SceneLookPanel({ mode, look, onChange }: SceneLookPanelProps) {
  const [activeTab, setActiveTab] = useState<LookTab>("lighting");

  const activeLighting = getLightingPresetById(look.lightingId);
  const activeLut = getLutPresetById(look.lutId);
  const activeScenario = getScenarioPresetById(look.scenarioId);

  const hasCustomLook =
    look.lightingId !== "nenhuma" ||
    look.lutId !== "natural" ||
    look.cutoutEnabled ||
    look.scenarioId !== "original";

  const scenarios =
    mode === "image"
      ? SCENARIO_PRESETS
      : SCENARIO_PRESETS.filter((s) => s.id !== "transparente");

  const handleSelectScenario = (scenario: ScenarioPreset) => {
    if (scenario.id === "original") {
      onChange({
        scenarioId: "original",
        cutoutEnabled: false,
      });
      return;
    }

    // Alpha Transparente explicitly requires cutout; all other scenarios default to clean OVERLAY
    // so real videos/photos never suffer chromatic cutout holes!
    const requiresCutout = scenario.id === "transparente";
    const patch: Partial<SceneLookSettings> = {
      cutoutEnabled: requiresCutout ? true : look.cutoutEnabled,
      scenarioId: scenario.id,
    };

    if (look.lightingId === "nenhuma" && scenario.recommendedLightingId) {
      patch.lightingId = scenario.recommendedLightingId;
    }
    if (look.lutId === "natural" && scenario.recommendedLutId) {
      patch.lutId = scenario.recommendedLutId;
    }
    onChange(patch);
  };

  const handleUploadCustomScenario = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onChange({
          scenarioId: "custom",
          customScenarioUrl: reader.result,
        });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleHarmonizeWithScenario = () => {
    if (!activeScenario.recommendedLightingId && !activeScenario.recommendedLutId) return;
    onChange({
      lightingId: activeScenario.recommendedLightingId ?? look.lightingId,
      lutId: activeScenario.recommendedLutId ?? look.lutId,
      lightingIntensity: 75,
      lutIntensity: 65,
    });
  };

  const lutIntensity = look.lutIntensity ?? 65;
  const scenarioOverlayOpacity = look.scenarioOverlayOpacity ?? 35;

  return (
    <div
      data-testid={`scene-look-panel-${mode}`}
      className="bg-[#131926] border border-white/10 rounded-xl p-5 space-y-4"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Sun className="w-4 h-4 text-amber-400" />
            <span>
              {mode === "video"
                ? "Iluminação, LUTs e Cenário (Sobreposição)"
                : "Iluminação, LUTs e Cenário (Sobreposição)"}
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {activeLighting.id !== "nenhuma" ? activeLighting.name : "Luz original"} ·{" "}
            {activeLut.id !== "natural" ? `LUT ${activeLut.name}` : "Cor natural"} ·{" "}
            {look.scenarioId !== "original"
              ? look.scenarioId === "custom"
                ? look.cutoutEnabled
                  ? "Cenário próprio (Recorte)"
                  : "Cenário próprio (Sobreposição)"
                : look.cutoutEnabled
                  ? `${activeScenario.name} (Recorte)`
                  : `${activeScenario.name} (Sobreposição)`
              : "Cenário original"}
          </p>
        </div>

        {hasCustomLook && (
          <button
            type="button"
            onClick={() => onChange({ ...DEFAULT_SCENE_LOOK })}
            className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white bg-[#0B0F17] border border-white/10 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restaurar</span>
          </button>
        )}
      </div>

      {/* 3 Sub-Tabs: Iluminação | LUTs | Cenário (Sobreposição) */}
      <div
        role="tablist"
        aria-label="Controles de iluminação, LUTs e cenário"
        className="grid grid-cols-3 gap-1.5 bg-[#0B0F17] p-1 rounded-lg border border-white/10"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "lighting"}
          onClick={() => setActiveTab("lighting")}
          className={`py-2 px-2.5 rounded-md text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap ${
            activeTab === "lighting"
              ? "bg-sky-400 text-slate-950"
              : "text-slate-300 hover:text-white"
          }`}
        >
          <Sun className="w-3.5 h-3.5 shrink-0" />
          <span>Iluminação</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "lut"}
          onClick={() => setActiveTab("lut")}
          className={`py-2 px-2.5 rounded-md text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap ${
            activeTab === "lut"
              ? "bg-sky-400 text-slate-950"
              : "text-slate-300 hover:text-white"
          }`}
        >
          <Palette className="w-3.5 h-3.5 shrink-0" />
          <span>LUTs (Cor)</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "scenario"}
          onClick={() => setActiveTab("scenario")}
          className={`py-2 px-2.5 rounded-md text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap ${
            activeTab === "scenario"
              ? "bg-sky-400 text-slate-950"
              : "text-slate-300 hover:text-white"
          }`}
        >
          <ImageIcon className="w-3.5 h-3.5 shrink-0" />
          <span>Cenário</span>
        </button>
      </div>

      {/* Tab 1: Lighting Presets (Clean Non-Destructive Overlay) */}
      {activeTab === "lighting" && (
        <div className="space-y-3.5">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {LIGHTING_PRESETS.map((preset) => {
              const active = look.lightingId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onChange({ lightingId: preset.id })}
                  className={`p-2.5 rounded-lg text-left border transition-colors space-y-1.5 ${
                    active
                      ? "bg-sky-400/15 border-sky-400 text-white"
                      : "bg-[#0B0F17] border-white/10 hover:border-white/25 text-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="w-7 h-4 rounded border border-white/20 shrink-0"
                      style={{ background: preset.swatchGradient }}
                    />
                    {active && <Check className="w-3.5 h-3.5 text-sky-400 shrink-0" />}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-white leading-tight">{preset.name}</p>
                    <p className="text-[11px] text-slate-400 leading-snug mt-0.5 line-clamp-2">
                      {preset.shortDesc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {look.lightingId !== "nenhuma" && (
            <div className="p-3 rounded-lg bg-[#0B0F17] border border-white/10">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <label
                  htmlFor={`lighting-intensity-${mode}`}
                  className="font-medium text-slate-300"
                >
                  Intensidade da luz ({activeLighting.name})
                </label>
                <span className="font-mono tabular-nums text-sky-300 font-semibold">
                  {look.lightingIntensity}%
                </span>
              </div>
              <input
                id={`lighting-intensity-${mode}`}
                type="range"
                min={20}
                max={100}
                step={5}
                value={look.lightingIntensity}
                onChange={(e) => onChange({ lightingIntensity: Number(e.target.value) })}
                className="w-full accent-amber-400 cursor-pointer"
              />
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Predefined LUTs (Pure Overlay — Zero Chromatic Glitches) */}
      {activeTab === "lut" && (
        <div className="space-y-3">
          <p className="text-xs text-slate-400 leading-relaxed">
            Os LUTs funcionam por sobreposição limpa sobre o vídeo/imagem, preservando os tons de
            pele sem falhas cromáticas.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {LUT_PRESETS.map((lut) => {
              const active = look.lutId === lut.id;
              return (
                <button
                  key={lut.id}
                  type="button"
                  onClick={() => onChange({ lutId: lut.id })}
                  className={`p-2.5 rounded-lg text-left border transition-colors space-y-1.5 ${
                    active
                      ? "bg-sky-400/15 border-sky-400 text-white"
                      : "bg-[#0B0F17] border-white/10 hover:border-white/25 text-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-0.5">
                      {lut.swatchColors.map((hex, i) => (
                        <span
                          key={i}
                          className="w-3.5 h-3.5 rounded-sm border border-white/15"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                    {active && <Check className="w-3.5 h-3.5 text-sky-400 shrink-0" />}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-white leading-tight">{lut.name}</p>
                    <p className="text-[11px] text-slate-400 leading-snug mt-0.5 line-clamp-2">
                      {lut.shortDesc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {look.lutId !== "natural" && look.lutId !== "editorial-pb" && (
            <div className="p-3 rounded-lg bg-[#0B0F17] border border-white/10">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <label htmlFor={`lut-intensity-${mode}`} className="font-medium text-slate-300">
                  Intensidade da sobreposição LUT ({activeLut.name})
                </label>
                <span className="font-mono tabular-nums text-sky-300 font-semibold">
                  {lutIntensity}%
                </span>
              </div>
              <input
                id={`lut-intensity-${mode}`}
                type="range"
                min={15}
                max={100}
                step={5}
                value={lutIntensity}
                onChange={(e) => onChange({ lutIntensity: Number(e.target.value) })}
                className="w-full accent-sky-400 cursor-pointer"
              />
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Scenario Atmospheric Overlay (with optional cutout only if explicitly requested) */}
      {activeTab === "scenario" && (
        <div className="space-y-4">
          {/* Scenario Gallery */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5 text-sky-400" />
                <span>Sobreposição de ambiente / cenário</span>
              </p>

              <label className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-sky-400/15 hover:bg-sky-400/25 border border-sky-400/35 text-xs font-semibold text-sky-300 cursor-pointer transition-colors">
                <Upload className="w-3.5 h-3.5" />
                <span>Enviar cenário próprio</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleUploadCustomScenario}
                  className="sr-only"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {scenarios.map((sc) => {
                const active = look.scenarioId === sc.id;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => handleSelectScenario(sc)}
                    className={`p-2 rounded-lg text-left border transition-colors space-y-1.5 ${
                      active
                        ? "bg-sky-400/15 border-sky-400 text-white"
                        : "bg-[#0B0F17] border-white/10 hover:border-white/25 text-slate-300"
                    }`}
                  >
                    <div
                      className="w-full h-10 rounded-md border border-white/15 relative overflow-hidden"
                      style={{ background: sc.swatchCss }}
                    >
                      {active && (
                        <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-sky-400 text-slate-950 flex items-center justify-center">
                          <Check className="w-2.5 h-2.5" />
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] font-semibold text-white truncate">{sc.name}</p>
                  </button>
                );
              })}

              {look.customScenarioUrl && (
                <button
                  type="button"
                  onClick={() => onChange({ scenarioId: "custom" })}
                  className={`p-2 rounded-lg text-left border transition-colors space-y-1.5 ${
                    look.scenarioId === "custom"
                      ? "bg-sky-400/15 border-sky-400 text-white"
                      : "bg-[#0B0F17] border-white/10 hover:border-white/25 text-slate-300"
                  }`}
                >
                  <img
                    src={look.customScenarioUrl}
                    alt="Cenário personalizado enviado"
                    className="w-full h-10 object-cover rounded-md border border-white/15"
                  />
                  <p className="text-[11px] font-semibold text-white truncate">Seu cenário</p>
                </button>
              )}
            </div>
          </div>

          {/* Overlay Intensity & Blur when Scenario is in Clean Overlay mode */}
          {look.scenarioId !== "original" && !look.cutoutEnabled && look.scenarioId !== "transparente" && (
            <div className="p-3.5 rounded-lg bg-[#0B0F17] border border-white/10 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor={`scene-overlay-opacity-${mode}`}
                    className="block text-[11px] font-medium text-slate-400 mb-1"
                  >
                    Opacidade da sobreposição ({scenarioOverlayOpacity}%)
                  </label>
                  <input
                    id={`scene-overlay-opacity-${mode}`}
                    type="range"
                    min={15}
                    max={70}
                    step={5}
                    value={scenarioOverlayOpacity}
                    onChange={(e) => onChange({ scenarioOverlayOpacity: Number(e.target.value) })}
                    className="w-full accent-sky-400 cursor-pointer"
                  />
                </div>
                <div>
                  <label
                    htmlFor={`scene-bg-blur-${mode}`}
                    className="block text-[11px] font-medium text-slate-400 mb-1"
                  >
                    Suavização da ambiência ({look.scenarioBlurPx}px)
                  </label>
                  <input
                    id={`scene-bg-blur-${mode}`}
                    type="range"
                    min={0}
                    max={16}
                    step={1}
                    value={look.scenarioBlurPx}
                    onChange={(e) => onChange({ scenarioBlurPx: Number(e.target.value) })}
                    className="w-full accent-sky-400 cursor-pointer"
                  />
                </div>
              </div>

              {(activeScenario.recommendedLightingId || activeScenario.recommendedLutId) && (
                <button
                  type="button"
                  onClick={handleHarmonizeWithScenario}
                  className="w-full py-2 px-3 rounded-lg bg-sky-400/15 hover:bg-sky-400/25 border border-sky-400/35 text-xs font-semibold text-sky-300 inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Aplicar luz e LUT ideais sobre {activeScenario.name}</span>
                </button>
              )}
            </div>
          )}

          {/* Mode Toggle: Sobreposição limpa (default) vs Recorte de fundo (opt-in) */}
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-lg bg-[#0B0F17] border border-white/10">
            <div className="flex items-center gap-2.5">
              <Scissors className="w-4 h-4 text-slate-400 shrink-0" />
              <div>
                <p className="text-xs font-semibold text-white">
                  Modo de aplicação do cenário
                </p>
                <p className="text-[11px] text-slate-400">
                  {look.cutoutEnabled
                    ? "Recorte de fundo ativo (ideal apenas para fundos lisos)"
                    : "Sobreposição limpa ativa — preserva rosto e roupas sem falhas cromáticas"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 bg-[#131926] p-1 rounded-lg border border-white/10">
              <button
                type="button"
                onClick={() =>
                  onChange({
                    cutoutEnabled: false,
                    scenarioId: look.scenarioId === "transparente" ? "original" : look.scenarioId,
                  })
                }
                className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors whitespace-nowrap ${
                  !look.cutoutEnabled
                    ? "bg-sky-400 text-slate-950"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Sobrepor
              </button>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    cutoutEnabled: true,
                    scenarioId: look.scenarioId === "original" ? "palco-dourado" : look.scenarioId,
                  })
                }
                className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors whitespace-nowrap ${
                  look.cutoutEnabled
                    ? "bg-amber-400 text-slate-950"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Recortar fundo
              </button>
            </div>
          </div>

          {/* Cutout sliders shown ONLY if user explicitly opted into Recortar fundo */}
          {look.cutoutEnabled && (
            <div className="p-3.5 rounded-lg bg-[#0B0F17] border border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor={`scene-cutout-sens-${mode}`}
                  className="block text-[11px] font-medium text-slate-400 mb-1"
                >
                  Sensibilidade do recorte ({look.cutoutSensitivity}%)
                </label>
                <input
                  id={`scene-cutout-sens-${mode}`}
                  type="range"
                  min={15}
                  max={90}
                  step={5}
                  value={look.cutoutSensitivity}
                  onChange={(e) => onChange({ cutoutSensitivity: Number(e.target.value) })}
                  className="w-full accent-sky-400 cursor-pointer"
                />
              </div>
              <div>
                <p className="text-[11px] font-medium text-slate-400 mb-1">Contorno do recorte</p>
                <div className="flex items-center gap-1">
                  {(
                    [
                      { id: "none", label: "Nenhum" },
                      { id: "yellow", label: "Amarelo" },
                      { id: "white", label: "Branco" },
                    ] as const
                  ).map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => onChange({ cutoutOutline: o.id })}
                      className={`flex-1 py-1 px-1.5 rounded text-[11px] font-semibold border transition-colors ${
                        look.cutoutOutline === o.id
                          ? "bg-amber-400/20 text-amber-300 border-amber-400/50"
                          : "bg-white/5 text-slate-400 hover:text-white border-white/10"
                      }`}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
