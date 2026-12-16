import { useEffect, useRef, useState } from "react";
import {
  Check,
  Code2,
  Download,
  ExternalLink,
  Film,
  FolderUp,
  Image as ImageIcon,
  Layers,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Type as TypeIcon,
  Upload,
} from "lucide-react";
import {
  BUILTIN_ADOBE_TEMPLATES,
  DEFAULT_PACK_IMAGES,
  buildAfterEffectsExtendScript,
  importAdobeTemplateFile,
  type AdobePackTemplate,
  type PackLayoutStyle,
  type PackTemplateField,
} from "../lib/adobePackEngine";
import {
  getPackDimensions,
  paintAdobePackFrame,
  renderAdobePackVideo1080p,
} from "../lib/adobePackRenderer";
import {
  MOGRT_CAPTION_PACKS,
  MOGRT_FREE_FONTS,
  buildAdobeTemplateFromMogrtPack,
  parseFontLinksFromText,
  registerCustomFontFromFile,
  type FreeFontResource,
  type InstalledCustomFont,
} from "../lib/mogrtFontPacks";
import { FREE_MODELS } from "../lib/catalog";
import type { LetteringStyleId } from "../lib/types";
import { LetteringOverlay } from "./LetteringOverlay";
import { PackTemplateGallery } from "./PackTemplateGallery";

const LAYOUT_OPTIONS: Array<{ id: PackLayoutStyle; label: string }> = [
  { id: "reels-produto", label: "Vitrine Reels" },
  { id: "palestrante-lower", label: "Lower Third" },
  { id: "abertura-evento", label: "Cartaz Evento" },
  { id: "destaque-editorial", label: "Card Editorial" },
];

const QUICK_IMAGES = FREE_MODELS.map((m) => ({
  label: m.name,
  url: m.previewImage,
}));

interface AdobePacksStudioProps {
  installedFonts?: InstalledCustomFont[];
  extraFontLinks?: FreeFontResource[];
  activeCustomFont?: string;
  onSelectCustomFont?: (fontFamily: string | undefined) => void;
  onInstallCustomFont?: (font: InstalledCustomFont, applyImmediately?: boolean) => void;
  onAddFontLinks?: (links: FreeFontResource[]) => void;
  onApplyMogrtCaptionToStudio?: (
    letteringId: LetteringStyleId,
    options?: {
      mode?: "replace" | "add";
      samplePhrase?: string;
      sampleHighlight?: string;
      customFontFamily?: string;
    }
  ) => void;
}

export function AdobePacksStudio({
  installedFonts = [],
  extraFontLinks = [],
  activeCustomFont,
  onSelectCustomFont,
  onInstallCustomFont,
  onAddFontLinks,
  onApplyMogrtCaptionToStudio,
}: AdobePacksStudioProps) {
  const [packsView, setPacksView] = useState<"templates" | "mogrt-legendas">("templates");
  const [templates, setTemplates] = useState<AdobePackTemplate[]>(() =>
    BUILTIN_ADOBE_TEMPLATES.map((t) => ({
      ...t,
      fields: t.fields.map((f) => ({ ...f })),
    }))
  );
  const [selectedId, setSelectedId] = useState<string>(BUILTIN_ADOBE_TEMPLATES[0].id);
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTimeSec, setCurrentTimeSec] = useState(1.8);
  const [importFeedback, setImportFeedback] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [fontStatus, setFontStatus] = useState<string | null>(null);

  const [isRendering, setIsRendering] = useState(false);
  const [renderPct, setRenderPct] = useState(0);
  const [renderedVideo, setRenderedVideo] = useState<{
    url: string;
    fileName: string;
    width: number;
    height: number;
  } | null>(null);
  const [jsxExported, setJsxExported] = useState(false);

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const packEditorWorkspaceRef = useRef<HTMLDivElement | null>(null);
  const imagesCacheRef = useRef<Record<string, HTMLImageElement>>({});
  const [imageLoadTick, setImageLoadTick] = useState(0);

  const activeTemplate =
    templates.find((t) => t.id === selectedId) ?? templates[0];

  // Keep loaded HTMLImageElement cache in sync with every image field on the active template
  useEffect(() => {
    const imgFields = activeTemplate.fields.filter((f) => f.kind === "image");
    imgFields.forEach((field) => {
      const existing = imagesCacheRef.current[field.id];
      if (existing && existing.dataset.src === field.value) return;
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.dataset.src = field.value;
      img.onload = () => setImageLoadTick((t) => t + 1);
      img.src = field.value;
      imagesCacheRef.current[field.id] = img;
    });
  }, [activeTemplate]);

  // Cleanup rendered video blob URL on unmount
  useEffect(() => {
    return () => {
      if (renderedVideo?.url) {
        URL.revokeObjectURL(renderedVideo.url);
      }
    };
  }, [renderedVideo]);

  // Live animated Canvas playback loop
  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    let lastTs = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;
      setCurrentTimeSec((prev) => {
        const next = prev + dt;
        return next >= activeTemplate.durationSec ? 0 : next;
      });
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, activeTemplate.durationSec]);

  // Paint preview canvas whenever frame time, template fields, or swapped images change
  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    const { width: fullW, height: fullH } = getPackDimensions(activeTemplate.aspectRatio);
    const previewScale = fullW >= 1920 ? 0.42 : 0.48;
    const cw = Math.round(fullW * previewScale);
    const ch = Math.round(fullH * previewScale);

    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    paintAdobePackFrame(ctx, activeTemplate, imagesCacheRef.current, cw, ch, currentTimeSec);
  }, [activeTemplate, currentTimeSec, imageLoadTick]);

  const updateActiveTemplate = (updater: (tpl: AdobePackTemplate) => AdobePackTemplate) => {
    setTemplates((prev) =>
      prev.map((t) => (t.id === activeTemplate.id ? updater(t) : t))
    );
  };

  const handleFieldChange = (fieldId: string, value: string) => {
    updateActiveTemplate((tpl) => ({
      ...tpl,
      accentColor:
        tpl.fields.find((f) => f.id === fieldId)?.kind === "color" ? value : tpl.accentColor,
      fields: tpl.fields.map((f) => (f.id === fieldId ? { ...f, value } : f)),
    }));
  };

  const handleUploadImageForField = (
    fieldId: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        handleFieldChange(fieldId, reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleAddField = (kind: "text" | "image") => {
    const count = activeTemplate.fields.filter((f) =>
      kind === "image" ? f.kind === "image" : f.kind === "text" || f.kind === "textarea"
    ).length;
    const newField: PackTemplateField =
      kind === "image"
        ? {
            id: `custom-img-${Date.now()}`,
            label: `Imagem extra ${count + 1}`,
            kind: "image",
            value: DEFAULT_PACK_IMAGES.podcast,
            sourceKey: `MEDIA_EXTRA_${count + 1}`,
          }
        : {
            id: `custom-txt-${Date.now()}`,
            label: `Texto extra ${count + 1}`,
            kind: "text",
            value: "Nova frase do modelo",
            sourceKey: `TEXTO_EXTRA_${count + 1}`,
          };
    updateActiveTemplate((tpl) => ({
      ...tpl,
      fields: [...tpl.fields, newField],
    }));
  };

  const handleRemoveField = (fieldId: string) => {
    updateActiveTemplate((tpl) => ({
      ...tpl,
      fields: tpl.fields.filter((f) => f.id !== fieldId),
    }));
  };

  const handleImportFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;
    setImportError(null);
    setImportFeedback(null);

    const files = Array.from(fileList);
    const imported: AdobePackTemplate[] = [];
    const failedNames: string[] = [];

    for (const file of files) {
      try {
        const tpl = await importAdobeTemplateFile(file);
        imported.push(tpl);
      } catch {
        failedNames.push(file.name);
      }
    }

    if (imported.length > 0) {
      setTemplates((prev) => [...imported, ...prev]);
      setSelectedId(imported[0].id);
      setPacksView("templates");
      setCurrentTimeSec(1.8);
      setRenderedVideo(null);
      setImportFeedback(
        imported.length === 1
          ? `Modelo "${imported[0].name}" importado com ${imported[0].fields.length} campo(s) editável(is).`
          : `${imported.length} modelos do pacote importados com sucesso!`
      );
    }

    if (failedNames.length > 0) {
      setImportError(
        `Não foi possível ler: ${failedNames.join(", ")}. Envie arquivos .mogrt, .prproj, .aepx, Lottie (.json) ou .aep.`
      );
    }
    e.target.value = "";
  };

  const allFreeFonts: FreeFontResource[] = [
    ...MOGRT_FREE_FONTS,
    ...extraFontLinks.filter(
      (ext) =>
        !MOGRT_FREE_FONTS.some(
          (base) => base.downloadUrl.toLowerCase() === ext.downloadUrl.toLowerCase()
        )
    ),
  ];

  const handleInstallFontOrLinks = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    if (files.length === 0) return;
    setFontStatus(null);
    let installedCount = 0;
    let extractedLinks = 0;

    for (const file of files) {
      const lower = file.name.toLowerCase();
      if (lower.endsWith(".txt") || lower.endsWith(".html") || lower.endsWith(".htm")) {
        const text = await file.text();
        const links = parseFontLinksFromText(text);
        if (links.length > 0) {
          onAddFontLinks?.(links);
          extractedLinks += links.length;
        }
      } else {
        try {
          const installed = await registerCustomFontFromFile(file);
          onInstallCustomFont?.(installed, true);
          installedCount += 1;
        } catch {
          setFontStatus(`Arquivo inválido: ${file.name}. Use .ttf, .otf, .woff, .woff2 ou .txt/.html com links.`);
        }
      }
    }

    if (installedCount > 0) {
      setFontStatus(
        installedCount === 1
          ? "Fonte instalada no navegador! Ela já está ativa nas pré-visualizações e no Estúdio."
          : `${installedCount} fontes instaladas e disponíveis para suas legendas.`
      );
    } else if (extractedLinks > 0) {
      setFontStatus(`${extractedLinks} link(s) gratuito(s) de fonte adicionado(s) à lista abaixo.`);
    }
    e.target.value = "";
  };

  const handleAddMogrtToPackTemplates = (pack: (typeof MOGRT_CAPTION_PACKS)[number]) => {
    const newTpl = buildAdobeTemplateFromMogrtPack(pack);
    setTemplates((prev) => [newTpl, ...prev]);
    setSelectedId(newTpl.id);
    setPacksView("templates");
    setImportFeedback(`Legenda MOGRT "${pack.name}" adicionada aos seus pacotes editáveis.`);
  };

  const handleResetActiveTemplate = () => {
    const original = BUILTIN_ADOBE_TEMPLATES.find((t) => t.id === activeTemplate.id);
    if (!original) return;
    updateActiveTemplate(() => ({
      ...original,
      fields: original.fields.map((f) => ({ ...f })),
    }));
  };

  const handleExportVideo1080p = async () => {
    if (isRendering) return;
    setIsRendering(true);
    setRenderPct(0);
    setIsPlaying(false);
    try {
      const result = await renderAdobePackVideo1080p(
        activeTemplate,
        imagesCacheRef.current,
        (pct) => setRenderPct(pct)
      );
      setRenderedVideo((prev) => {
        if (prev?.url) URL.revokeObjectURL(prev.url);
        return {
          url: result.url,
          fileName: result.fileName,
          width: result.width,
          height: result.height,
        };
      });
    } catch (err) {
      setImportError(
        err instanceof Error ? err.message : "Erro ao gerar o vídeo 1080p do modelo."
      );
    } finally {
      setIsRendering(false);
      setIsPlaying(true);
    }
  };

  const handleExportExtendScript = () => {
    const scriptText = buildAfterEffectsExtendScript(activeTemplate);
    const blob = new Blob([scriptText], { type: "text/javascript;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const safe = activeTemplate.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "modelo-ae";
    link.download = `${safe}-preencher-ae.jsx`;
    link.href = url;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    setJsxExported(true);
    window.setTimeout(() => setJsxExported(false), 2400);
  };

  const textFields = activeTemplate.fields.filter(
    (f) => f.kind === "text" || f.kind === "textarea"
  );
  const imageFields = activeTemplate.fields.filter((f) => f.kind === "image");
  const colorFields = activeTemplate.fields.filter((f) => f.kind === "color");

  const previewFrameClass =
    activeTemplate.aspectRatio === "16:9"
      ? "aspect-video w-full"
      : activeTemplate.aspectRatio === "1:1"
        ? "aspect-square max-w-[400px] w-full"
        : "aspect-[9/16] max-w-[300px] w-full";

  return (
    <div className="space-y-6">
      {/* Header + Pack Importer */}
      <section className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <p className="text-xs text-slate-400">
            Leitor de pacotes After Effects & Premiere Pro · .mogrt, .prproj, .aepx, Lottie (.json) e .aep
          </p>
          <h1 className="mt-1 text-2xl font-bold text-white">
            Pacotes de Modelos Editáveis (Texto e Imagens)
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label className="px-4 py-2.5 rounded-lg bg-[#131926] hover:bg-white/10 border border-white/15 text-white font-semibold text-sm transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap">
            <FolderUp className="w-4 h-4 text-sky-400" />
            <span>Importar Pacote (.mogrt / .prproj / .aepx / .json)</span>
            <input
              data-testid="adobe-pack-file-input"
              type="file"
              multiple
              accept=".mogrt,.prproj,.aepx,.aep,.json,.zip"
              onChange={handleImportFiles}
              className="sr-only"
            />
          </label>

          <button
            type="button"
            disabled={isRendering}
            onClick={handleExportVideo1080p}
            className="px-4 py-2.5 rounded-lg bg-sky-400 hover:bg-sky-300 disabled:opacity-60 text-slate-950 font-semibold text-sm transition-colors inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Film className="w-4 h-4" />
            <span>
              {isRendering ? `Renderizando 1080p (${renderPct}%)...` : "Exportar Vídeo 1080p"}
            </span>
          </button>
        </div>
      </section>

      {importFeedback && (
        <div
          role="status"
          data-testid="pack-import-status"
          className="px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-sm text-emerald-200 flex items-center justify-between gap-3"
        >
          <span>{importFeedback}</span>
          <span className="text-xs font-mono text-emerald-300/90">
            {activeTemplate.sourceFileName}
          </span>
        </div>
      )}

      {importError && (
        <div
          role="alert"
          className="px-4 py-3 rounded-xl bg-rose-500/10 border border-rose-400/30 text-sm text-rose-200"
        >
          {importError}
        </div>
      )}

      {/* Mode Switcher: Galeria de Pacotes vs Legendas MOGRT & Fontes Grátis */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 bg-[#131926] p-1 rounded-xl border border-white/10">
          <button
            type="button"
            data-testid="packs-tab-templates"
            onClick={() => setPacksView("templates")}
            className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap ${
              packsView === "templates"
                ? "bg-sky-400 text-slate-950"
                : "text-slate-300 hover:text-white"
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Galeria de Pacotes ({templates.length})</span>
          </button>
          <button
            type="button"
            data-testid="packs-tab-mogrt-legendas"
            onClick={() => setPacksView("mogrt-legendas")}
            className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap ${
              packsView === "mogrt-legendas"
                ? "bg-white text-slate-950"
                : "text-slate-300 hover:text-white"
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Legendas MOGRT ({MOGRT_CAPTION_PACKS.length}) & Fontes Grátis</span>
          </button>
        </div>

        {activeCustomFont && (
          <div className="flex items-center gap-2 text-xs text-sky-300 bg-sky-400/10 border border-sky-400/30 px-3 py-1.5 rounded-lg">
            <span>
              Fonte ativa nas legendas: <strong className="text-white">{activeCustomFont}</strong>
            </span>
            <button
              type="button"
              onClick={() => onSelectCustomFont?.(undefined)}
              className="text-slate-300 hover:text-white underline"
            >
              Usar padrão
            </button>
          </div>
        )}
      </div>

      {packsView === "mogrt-legendas" && (
        <div className="space-y-6">
          {/* Free Fonts Directory & Local .TTF/.OTF Installer */}
          <section
            aria-label="Fontes gratuitas dos MOGRTs e instalador local"
            className="bg-[#131926] border border-white/10 rounded-xl p-5 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <TypeIcon className="w-4 h-4 text-sky-400" />
                  <span>Fontes Gratuitas dos MOGRTs & Instalador (.ttf / .otf / .woff2)</span>
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Baixe gratuitamente nos links oficiais dos pacotes MOGRT e suba o arquivo .ttf ou .otf aqui para instalar e aplicar na hora nas legendas.
                </p>
              </div>

              <label className="px-3.5 py-2 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap">
                <Upload className="w-4 h-4" />
                <span>Instalar Fonte (.ttf / .otf) ou Links (.txt)</span>
                <input
                  data-testid="packs-font-upload-input"
                  type="file"
                  multiple
                  accept=".ttf,.otf,.woff,.woff2,.txt,.html"
                  onChange={handleInstallFontOrLinks}
                  className="sr-only"
                />
              </label>
            </div>

            {fontStatus && (
              <div
                role="status"
                data-testid="packs-font-status"
                className="px-3.5 py-2 rounded-lg bg-emerald-500/10 border border-emerald-400/30 text-xs text-emerald-200"
              >
                {fontStatus}
              </div>
            )}

            {installedFonts.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-slate-400">Fontes instaladas:</span>
                {installedFonts.map((f) => {
                  const isActive = activeCustomFont === f.familyName;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => onSelectCustomFont?.(isActive ? undefined : f.familyName)}
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold border transition-colors ${
                        isActive
                          ? "bg-sky-400 text-slate-950 border-sky-400"
                          : "bg-[#0B0F17] text-white border-white/15 hover:border-sky-400/60"
                      }`}
                    >
                      {f.familyName} {isActive ? "✓" : ""}
                    </button>
                  );
                })}
              </div>
            )}

            <div
              data-testid="mogrt-free-fonts-grid"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5"
            >
              {allFreeFonts.map((font) => (
                <div
                  key={font.id}
                  className="bg-[#0B0F17] border border-white/10 rounded-lg p-3 flex flex-col justify-between gap-2.5"
                >
                  <div className="min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p
                        className="text-sm font-bold text-white truncate"
                        style={{ fontFamily: font.cssFamily }}
                      >
                        {font.name}
                      </p>
                      {font.webReady && (
                        <span className="text-[10px] font-mono text-emerald-400 shrink-0">
                          Pronta
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400 truncate mt-0.5">
                      {font.sourceLabel}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <a
                      href={font.downloadUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-sky-300 hover:text-sky-200 inline-flex items-center gap-1"
                    >
                      <span>Baixar grátis</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    {font.webReady && (
                      <button
                        type="button"
                        onClick={() => onSelectCustomFont?.(font.name.split(" (")[0])}
                        className="text-[11px] text-slate-300 hover:text-white underline"
                      >
                        Usar agora
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 8 MOGRT Caption Styles Gallery with Replace / Add Actions */}
          <section aria-label="Modelos de legenda MOGRT prontos" className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-white">
                Legendas MOGRT Prontas — Substituir ou Adicionar no Vídeo
              </h2>
              <span className="text-xs text-slate-400">
                Todos os 8 modelos dos seus MOGRTs com prévia real e exportação em 1080p
              </span>
            </div>

            <div
              data-testid="mogrt-captions-grid"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
            >
              {MOGRT_CAPTION_PACKS.map((pack) => {
                const requiredFonts = pack.fontIds
                  .map((id) => MOGRT_FREE_FONTS.find((f) => f.id === id)?.name)
                  .filter(Boolean)
                  .join(" + ");

                return (
                  <div
                    key={pack.id}
                    data-testid={`mogrt-pack-card-${pack.letteringId}`}
                    className="bg-[#131926] border border-white/10 rounded-xl overflow-hidden flex flex-col justify-between"
                  >
                    {/* Live Mini Caption Preview */}
                    <div className="relative h-40 bg-gradient-to-br from-[#0F172A] via-[#0B0F17] to-[#111827] border-b border-white/10 p-4 flex items-center justify-center overflow-hidden">
                      <div
                        className="pointer-events-none absolute inset-0 opacity-20"
                        style={{
                          background: `radial-gradient(circle at 50% 45%, ${pack.accentHex}, transparent 70%)`,
                        }}
                      />
                      <div className="relative z-10 w-full">
                        <LetteringOverlay
                          letteringId={pack.letteringId}
                          customFontFamily={activeCustomFont}
                          phrase={pack.samplePhrase}
                          highlightWords={pack.sampleHighlight}
                          compact
                        />
                      </div>
                    </div>

                    {/* Metadata + Replace / Add Actions */}
                    <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                      <div>
                        <p className="text-[10px] font-mono uppercase text-sky-300">
                          {pack.sourceLabel}
                        </p>
                        <h3 className="text-sm font-bold text-white mt-0.5">{pack.name}</h3>
                        <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                          {pack.subtitle}
                        </p>
                        <p className="text-[11px] text-slate-300 mt-2">
                          Fontes: <span className="text-white font-medium">{requiredFonts}</span>
                        </p>
                      </div>

                      <div className="space-y-1.5 pt-2 border-t border-white/10">
                        <button
                          type="button"
                          data-testid={`replace-caption-${pack.letteringId}`}
                          onClick={() =>
                            onApplyMogrtCaptionToStudio?.(pack.letteringId, {
                              mode: "replace",
                              customFontFamily: activeCustomFont,
                            })
                          }
                          className="w-full py-2 px-3 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 font-semibold text-xs transition-colors"
                        >
                          Substituir legenda no Estúdio
                        </button>
                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            data-testid={`add-caption-${pack.letteringId}`}
                            onClick={() =>
                              onApplyMogrtCaptionToStudio?.(pack.letteringId, {
                                mode: "add",
                                samplePhrase: pack.samplePhrase,
                                sampleHighlight: pack.sampleHighlight,
                                customFontFamily: activeCustomFont,
                              })
                            }
                            className="py-1.5 px-2 rounded-lg bg-[#0B0F17] hover:bg-white/10 border border-white/10 text-slate-200 font-medium text-[11px] transition-colors"
                          >
                            + Adicionar frase
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAddMogrtToPackTemplates(pack)}
                            className="py-1.5 px-2 rounded-lg bg-[#0B0F17] hover:bg-white/10 border border-white/10 text-slate-200 font-medium text-[11px] transition-colors"
                          >
                            Editar no Pacote
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {packsView === "templates" && (
        <>
          {/* Full Visual Gallery of Pack Models */}
          <PackTemplateGallery
            templates={templates}
            selectedId={activeTemplate.id}
            onSelectTemplate={(tpl) => {
              setSelectedId(tpl.id);
              setCurrentTimeSec(1.8);
              setRenderedVideo(null);
              window.setTimeout(() => {
                packEditorWorkspaceRef.current?.scrollIntoView({
                  behavior: "smooth",
                  block: "start",
                });
              }, 60);
            }}
          />

      {/* Main Split Workspace: Live Canvas Preview (Left 5 cols) + Dynamic Fields Form (Right 7 cols) */}
      <div
        ref={packEditorWorkspaceRef}
        className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      >
        {/* Left: Live Animated Motion Preview */}
        <section
          aria-label="Prévia animada do modelo selecionado"
          className="lg:col-span-5 bg-[#131926] border border-white/10 rounded-xl p-5 flex flex-col items-center gap-4"
        >
          <div className="w-full flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <span className="font-semibold text-white truncate">{activeTemplate.name}</span>
            <span className="font-mono tabular-nums">
              {currentTimeSec.toFixed(1)}s / {activeTemplate.durationSec}s ·{" "}
              {getPackDimensions(activeTemplate.aspectRatio).width}×
              {getPackDimensions(activeTemplate.aspectRatio).height}
            </span>
          </div>

          <div
            className={`${previewFrameClass} rounded-xl overflow-hidden bg-[#090D16] border border-white/15 shadow-2xl flex items-center justify-center`}
          >
            <canvas
              ref={previewCanvasRef}
              data-testid="adobe-pack-preview-canvas"
              className="w-full h-full object-contain block"
            />
          </div>

          {/* Playback & Scrubber Bar */}
          <div className="w-full flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              aria-label={isPlaying ? "Pausar prévia animada" : "Reproduzir prévia animada"}
              className="w-9 h-9 rounded-lg bg-[#0B0F17] hover:bg-white/10 border border-white/10 flex items-center justify-center text-white shrink-0"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
            <input
              type="range"
              aria-label="Linha do tempo da animação do modelo"
              min={0}
              max={activeTemplate.durationSec}
              step={0.1}
              value={currentTimeSec}
              onChange={(e) => {
                setIsPlaying(false);
                setCurrentTimeSec(Number(e.target.value));
              }}
              className="flex-1 accent-sky-400 cursor-pointer"
            />
          </div>

          {/* Aspect Ratio + Layout Style Switcher */}
          <div className="w-full pt-3 border-t border-white/10 space-y-3">
            <div className="grid grid-cols-3 gap-1.5">
              {(["9:16", "16:9", "1:1"] as const).map((ratio) => (
                <button
                  key={ratio}
                  type="button"
                  onClick={() =>
                    updateActiveTemplate((tpl) => ({ ...tpl, aspectRatio: ratio }))
                  }
                  className={`py-1.5 px-2 rounded-lg text-xs font-semibold transition-colors ${
                    activeTemplate.aspectRatio === ratio
                      ? "bg-sky-400 text-slate-950"
                      : "bg-[#0B0F17] text-slate-300 hover:text-white border border-white/10"
                  }`}
                >
                  {ratio === "9:16"
                    ? "9:16 Reels"
                    : ratio === "16:9"
                      ? "16:9 HD"
                      : "1:1 Feed"}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {LAYOUT_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    updateActiveTemplate((tpl) => ({ ...tpl, layoutStyle: opt.id }))
                  }
                  className={`py-1.5 px-2.5 rounded-lg text-xs font-medium transition-colors ${
                    activeTemplate.layoutStyle === opt.id
                      ? "bg-white text-slate-950 font-semibold"
                      : "bg-[#0B0F17] text-slate-300 hover:text-white border border-white/10"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Secondary Action: Export AE ExtendScript (.jsx) */}
          <div className="w-full pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleExportExtendScript}
              className="px-3 py-2 rounded-lg bg-[#0B0F17] hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 transition-colors"
            >
              {jsxExported ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Code2 className="w-3.5 h-3.5 text-sky-400" />
              )}
              <span>
                {jsxExported ? "Script .jsx baixado!" : "Baixar Script After Effects (.jsx)"}
              </span>
            </button>

            {activeTemplate.sourceFormat === "builtin" && (
              <button
                type="button"
                onClick={handleResetActiveTemplate}
                className="px-2.5 py-2 rounded-lg text-xs text-slate-400 hover:text-white inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restaurar</span>
              </button>
            )}
          </div>

          {/* Rendered Video Download Box */}
          {renderedVideo && (
            <div className="w-full pt-3 border-t border-white/10 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-emerald-400">
                  Vídeo {renderedVideo.width}×{renderedVideo.height} pronto!
                </span>
                <a
                  href={renderedVideo.url}
                  download={renderedVideo.fileName}
                  className="px-3 py-1.5 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-semibold text-xs inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Baixar .webm</span>
                </a>
              </div>
              <video
                src={renderedVideo.url}
                controls
                playsInline
                className="w-full max-h-[220px] rounded-lg bg-black border border-white/10"
              />
            </div>
          )}
        </section>

        {/* Right: Editable Text Fields, Color Controls & Image Swappers */}
        <section
          aria-label="Campos editáveis de texto e imagens do modelo"
          className="lg:col-span-7 space-y-5"
        >
          {activeTemplate.notes && (
            <div className="bg-[#131926] border border-sky-400/25 rounded-xl px-4 py-3 text-xs text-slate-300 leading-relaxed">
              <strong className="text-sky-300">Origem: {activeTemplate.sourceFileName}</strong> —{" "}
              {activeTemplate.notes}
            </div>
          )}

          {/* 1. Text Fields Card */}
          <div className="bg-[#131926] border border-white/10 rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <TypeIcon className="w-4 h-4 text-sky-400" />
                <span>Campos de texto do modelo ({textFields.length})</span>
              </h2>
              <button
                type="button"
                onClick={() => handleAddField("text")}
                className="px-2.5 py-1.5 rounded-lg bg-[#0B0F17] hover:bg-white/10 border border-white/10 text-xs font-medium text-sky-300 inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Adicionar texto</span>
              </button>
            </div>

            <div className="space-y-3.5">
              {textFields.map((field) => (
                <div key={field.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor={`pack-field-${field.id}`}
                      className="text-xs font-semibold text-slate-200"
                    >
                      {field.label}
                    </label>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-slate-500">
                        {field.sourceKey}
                      </span>
                      {textFields.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveField(field.id)}
                          aria-label={`Remover campo ${field.label}`}
                          className="text-slate-500 hover:text-rose-400 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  {field.kind === "textarea" ? (
                    <textarea
                      id={`pack-field-${field.id}`}
                      rows={2}
                      value={field.value}
                      onChange={(e) => handleFieldChange(field.id, e.target.value)}
                      className="w-full bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-3.5 py-2 text-sm text-white"
                    />
                  ) : (
                    <input
                      id={`pack-field-${field.id}`}
                      type="text"
                      value={field.value}
                      onChange={(e) => handleFieldChange(field.id, e.target.value)}
                      className="w-full bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-3.5 py-2 text-sm text-white"
                    />
                  )}
                </div>
              ))}
            </div>

            {/* Color Controls */}
            {colorFields.length > 0 && (
              <div className="pt-3 border-t border-white/10 flex flex-wrap items-center gap-4">
                {colorFields.map((cf) => (
                  <label
                    key={cf.id}
                    className="inline-flex items-center gap-2.5 text-xs font-medium text-slate-200 cursor-pointer"
                  >
                    <input
                      type="color"
                      value={cf.value}
                      onChange={(e) => handleFieldChange(cf.id, e.target.value)}
                      className="w-8 h-8 rounded-md bg-transparent border border-white/20 cursor-pointer"
                    />
                    <div>
                      <span className="block">{cf.label}</span>
                      <span className="font-mono text-[10px] text-slate-400">{cf.value}</span>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* 2. Image / Media Swap Card */}
          <div className="bg-[#131926] border border-white/10 rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-sky-400" />
                <span>Trocar imagens do modelo ({imageFields.length})</span>
              </h2>
              <button
                type="button"
                onClick={() => handleAddField("image")}
                className="px-2.5 py-1.5 rounded-lg bg-[#0B0F17] hover:bg-white/10 border border-white/10 text-xs font-medium text-sky-300 inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Adicionar imagem</span>
              </button>
            </div>

            <div className="space-y-4">
              {imageFields.map((imgField) => (
                <div
                  key={imgField.id}
                  className="bg-[#0B0F17] border border-white/10 rounded-xl p-3.5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={imgField.value}
                        alt={imgField.label}
                        className="w-14 h-14 rounded-lg object-cover border border-white/15 shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate">
                          {imgField.label}
                        </p>
                        <p className="text-[11px] font-mono text-slate-500 truncate">
                          Slot: {imgField.sourceKey}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <label className="px-3 py-2 rounded-lg bg-sky-400/15 hover:bg-sky-400/25 border border-sky-400/40 text-xs font-semibold text-sky-200 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Subir imagem</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleUploadImageForField(imgField.id, e)}
                          className="sr-only"
                        />
                      </label>
                      {imageFields.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveField(imgField.id)}
                          aria-label={`Remover imagem ${imgField.label}`}
                          className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-white/5"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Quick photo swap strip */}
                  <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
                    <span className="text-[11px] text-slate-400 whitespace-nowrap shrink-0">
                      Troca rápida:
                    </span>
                    {QUICK_IMAGES.map((preset) => {
                      const active = imgField.value === preset.url;
                      return (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => handleFieldChange(imgField.id, preset.url)}
                          aria-label={`Aplicar foto ${preset.label} em ${imgField.label}`}
                          className={`w-10 h-10 rounded-md overflow-hidden border shrink-0 transition-all ${
                            active
                              ? "border-sky-400 ring-1 ring-sky-400"
                              : "border-white/10 hover:border-white/30"
                          }`}
                        >
                          <img
                            src={preset.url}
                            alt={preset.label}
                            className="w-full h-full object-cover"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
        </>
      )}
    </div>
  );
}
