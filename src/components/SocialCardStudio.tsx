import { useEffect, useRef, useState } from "react";
import { Check, Copy, Download, Image as ImageIcon, Upload } from "lucide-react";
import {
  FREE_MODELS,
  LETTERING_GALLERY,
  getLetteringById,
} from "../lib/catalog";
import {
  DEFAULT_SCENE_LOOK,
  buildLutFilterString,
  isScenarioOverlayActive,
  isScenarioReplaced,
  paintLightingAndLutCanvas,
  paintScenarioBackdropCanvas,
} from "../lib/sceneLookEngine";
import {
  createSubjectMaskBuffers,
  drawSubjectCutout,
  type SubjectMaskBuffers,
} from "../lib/subjectSegmentation";
import { formatTimecode, splitHighlightPhrase } from "../lib/studioEngine";
import type {
  CardAspectRatio,
  HighlightPhrase,
  LetteringStyleId,
  SceneLookSettings,
  SocialCardState,
} from "../lib/types";
import { LetteringOverlay } from "./LetteringOverlay";
import {
  SceneLightingAndGradeOverlay,
  SceneScenarioBackdrop,
  SceneScenarioOverlay,
} from "./SceneBackdropLayer";
import { SceneLookPanel } from "./SceneLookPanel";

interface SocialCardStudioProps {
  card: SocialCardState;
  highlights: HighlightPhrase[];
  onChangeCard: (patch: Partial<SocialCardState>) => void;
}

const ASPECT_OPTIONS: Array<{ id: CardAspectRatio; label: string; w: number; h: number }> = [
  { id: "4:5", label: "4:5 Feed", w: 1080, h: 1350 },
  { id: "9:16", label: "9:16 Reels", w: 1080, h: 1920 },
  { id: "1:1", label: "1:1 Quadrado", w: 1080, h: 1080 },
];

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const testLine = current ? `${current} ${word}` : word;
    if (ctx.measureText(testLine).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = testLine;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function SocialCardStudio({
  card,
  highlights,
  onChangeCard,
}: SocialCardStudioProps) {
  const sourceImgRef = useRef<HTMLImageElement | null>(null);
  const cutoutCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const maskBuffersRef = useRef<SubjectMaskBuffers | null>(null);

  const [copiedCaption, setCopiedCaption] = useState(false);
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const [imgLoadedTick, setImgLoadedTick] = useState(0);
  const [letteringFilter, setLetteringFilter] = useState<"template" | "classico" | "todos">(
    "template"
  );

  const selectedStyle = getLetteringById(card.letteringId);
  const sceneLook: SceneLookSettings = {
    ...DEFAULT_SCENE_LOOK,
    ...(card.sceneLook ?? {}),
  };
  const scenarioReplaced = isScenarioReplaced(sceneLook);
  const scenarioOverlayActive = isScenarioOverlayActive(sceneLook);
  const lutFilter = buildLutFilterString(sceneLook.lutId);

  const handleUpdateSceneLook = (patch: Partial<SceneLookSettings>) => {
    onChangeCard({
      sceneLook: {
        ...sceneLook,
        ...patch,
      },
    });
  };

  // Paint live foreground person cutout over the replaced scenario in Card Social preview
  useEffect(() => {
    if (!scenarioReplaced) return;
    const canvas = cutoutCanvasRef.current;
    const img = sourceImgRef.current;
    if (!canvas || !img || !img.complete || img.naturalWidth === 0) return;

    const spec = ASPECT_OPTIONS.find((a) => a.id === card.aspectRatio) ?? ASPECT_OPTIONS[0];
    const cw = Math.round(spec.w / 2.5);
    const ch = Math.round(spec.h / 2.5);
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }
    if (
      !maskBuffersRef.current ||
      maskBuffersRef.current.fullCanvas.width !== cw ||
      maskBuffersRef.current.fullCanvas.height !== ch
    ) {
      maskBuffersRef.current = createSubjectMaskBuffers(cw, ch, 144, Math.round((144 * ch) / cw));
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const imgRatio = img.naturalWidth / img.naturalHeight;
    const canvasRatio = cw / ch;
    let drawW = cw;
    let drawH = ch;
    let offsetX = 0;
    let offsetY = 0;
    if (imgRatio > canvasRatio) {
      drawH = ch;
      drawW = img.naturalWidth * (ch / img.naturalHeight);
      offsetX = card.scrimSide === "right" ? -(drawW - cw) * 0.25 : -(drawW - cw) / 2;
    } else {
      drawW = cw;
      drawH = img.naturalHeight * (cw / img.naturalWidth);
      offsetY = -(drawH - ch) * 0.25;
    }

    ctx.clearRect(0, 0, cw, ch);
    drawSubjectCutout(
      ctx,
      img,
      cw,
      ch,
      offsetX,
      offsetY,
      drawW,
      drawH,
      sceneLook.cutoutSensitivity,
      sceneLook.cutoutOutline,
      maskBuffersRef.current
    );
  }, [
    scenarioReplaced,
    card.frameUrl,
    card.aspectRatio,
    card.scrimSide,
    sceneLook.cutoutSensitivity,
    sceneLook.cutoutOutline,
    imgLoadedTick,
  ]);

  const handleUploadFrame = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onChangeCard({ frameUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCopyCaption = async () => {
    try {
      await navigator.clipboard.writeText(card.postCaption);
      setCopiedCaption(true);
      window.setTimeout(() => setCopiedCaption(false), 1800);
    } catch {
      setCopiedCaption(false);
    }
  };

  const handleExportPng = () => {
    const spec = ASPECT_OPTIONS.find((a) => a.id === card.aspectRatio) ?? ASPECT_OPTIONS[0];
    const canvas = document.createElement("canvas");
    canvas.width = spec.w;
    canvas.height = spec.h;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const loadImg = (src: string) =>
      new Promise<HTMLImageElement>((resolve, reject) => {
        const im = new Image();
        im.crossOrigin = "anonymous";
        im.onload = () => resolve(im);
        im.onerror = () => reject(new Error("Falha ao carregar imagem."));
        im.src = src;
      });

    const runExport = async () => {
      const img = await loadImg(card.frameUrl);
      let customScenarioImg: HTMLImageElement | null = null;
      if (
        (scenarioReplaced || scenarioOverlayActive) &&
        sceneLook.scenarioId === "custom" &&
        sceneLook.customScenarioUrl
      ) {
        try {
          customScenarioImg = await loadImg(sceneLook.customScenarioUrl);
        } catch {
          customScenarioImg = null;
        }
      }

      // Compute cover fit for subject image
      const imgRatio = img.width / img.height;
      const canvasRatio = canvas.width / canvas.height;
      let drawW = canvas.width;
      let drawH = canvas.height;
      let offsetX = 0;
      let offsetY = 0;
      if (imgRatio > canvasRatio) {
        drawH = canvas.height;
        drawW = img.width * (canvas.height / img.height);
        offsetX =
          card.scrimSide === "right" ? -(drawW - canvas.width) * 0.25 : -(drawW - canvas.width) / 2;
      } else {
        drawW = canvas.width;
        drawH = img.height * (canvas.width / img.width);
        offsetY = -(drawH - canvas.height) * 0.25;
      }

      const isAlphaBg = scenarioReplaced && sceneLook.scenarioId === "transparente";
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 1. Draw Scenario Backdrop OR Original Frame (with unifying LUT filter)
      ctx.save();
      if (lutFilter !== "none") {
        ctx.filter = lutFilter;
      }
      if (scenarioReplaced) {
        if (!isAlphaBg) {
          paintScenarioBackdropCanvas(
            ctx,
            sceneLook.scenarioId,
            canvas.width,
            canvas.height,
            customScenarioImg,
            sceneLook.scenarioBlurPx
          );
        }
        const buffers = createSubjectMaskBuffers(
          canvas.width,
          canvas.height,
          180,
          Math.round((180 * canvas.height) / canvas.width)
        );
        drawSubjectCutout(
          ctx,
          img,
          canvas.width,
          canvas.height,
          offsetX,
          offsetY,
          drawW,
          drawH,
          sceneLook.cutoutSensitivity,
          sceneLook.cutoutOutline,
          buffers
        );
      } else {
        ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
      }
      ctx.restore();

      // 1.5. Clean non-destructive Scenario Overlay (default mode — zero chroma cutout holes!)
      if (scenarioOverlayActive && !isAlphaBg) {
        const ovCanvas = document.createElement("canvas");
        ovCanvas.width = canvas.width;
        ovCanvas.height = canvas.height;
        const ovCtx = ovCanvas.getContext("2d");
        if (ovCtx) {
          paintScenarioBackdropCanvas(
            ovCtx,
            sceneLook.scenarioId,
            canvas.width,
            canvas.height,
            customScenarioImg,
            sceneLook.scenarioBlurPx
          );
          ctx.save();
          ctx.globalCompositeOperation = "soft-light";
          ctx.globalAlpha = Math.max(
            0.12,
            Math.min(0.75, (sceneLook.scenarioOverlayOpacity ?? 35) / 100)
          );
          ctx.drawImage(ovCanvas, 0, 0, canvas.width, canvas.height);
          ctx.restore();
        }
      }

      // 2. Apply clean non-destructive Lighting & LUT Color Overlay
      if (!isAlphaBg) {
        paintLightingAndLutCanvas(ctx, canvas.width, canvas.height, sceneLook);
      }

      // 3. Draw editorial contrast scrim (skipped when exporting pure transparent cutout PNG)
      if (!isAlphaBg) {
        if (card.scrimSide === "right") {
          const grad = ctx.createLinearGradient(canvas.width * 0.25, 0, canvas.width, 0);
          grad.addColorStop(0, "rgba(11, 15, 23, 0)");
          grad.addColorStop(0.45, `rgba(18, 22, 30, ${card.scrimIntensity * 0.85})`);
          grad.addColorStop(1, `rgba(28, 22, 10, ${card.scrimIntensity})`);
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        } else {
          const grad = ctx.createLinearGradient(0, canvas.height * 0.3, 0, canvas.height);
          grad.addColorStop(0, "rgba(11, 15, 23, 0)");
          grad.addColorStop(0.55, `rgba(11, 15, 23, ${card.scrimIntensity * 0.78})`);
          grad.addColorStop(1, `rgba(11, 15, 23, ${card.scrimIntensity})`);
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
      }

      // 4. Draw Crisp Typography
      const isRightEditorial = card.scrimSide === "right";
      const textX = isRightEditorial ? canvas.width * 0.5 : canvas.width * 0.09;
      const maxW = isRightEditorial ? canvas.width * 0.42 : canvas.width * 0.82;
      let cursorY = isRightEditorial ? canvas.height * 0.34 : canvas.height * 0.58;

      if (selectedStyle.fontStyle === "editorial-gold") {
        ctx.fillStyle = selectedStyle.highlightColor;
        ctx.font = "800 130px Outfit, sans-serif";
        ctx.fillText("“", textX, cursorY);
        cursorY += 56;
      } else if (card.kicker) {
        ctx.fillStyle = selectedStyle.kickerColor;
        ctx.font = "700 32px Outfit, sans-serif";
        ctx.fillText(card.kicker.toUpperCase(), textX, cursorY);
        cursorY += 54;
      }

      const segments = splitHighlightPhrase(card.quote, card.highlightWords);
      const fontSize = spec.id === "9:16" ? 64 : 58;
      const normalFont = `600 ${fontSize}px Outfit, sans-serif`;
      const boldFont = `800 ${fontSize}px Outfit, sans-serif`;

      // Tokenize segments into styled words so highlight color works cleanly even across line breaks
      const styledTokens: Array<{ word: string; highlighted: boolean }> = [];
      for (const seg of segments) {
        const words = seg.text.split(/\s+/).filter(Boolean);
        for (const word of words) {
          styledTokens.push({ word, highlighted: seg.highlighted });
        }
      }

      // Wrap styled tokens into lines matching maxW
      const styledLines: Array<Array<{ word: string; highlighted: boolean }>> = [];
      let currentLine: Array<{ word: string; highlighted: boolean }> = [];
      let currentLineW = 0;

      for (const tok of styledTokens) {
        ctx.font = tok.highlighted ? boldFont : normalFont;
        const spaceW = currentLine.length > 0 ? ctx.measureText(" ").width : 0;
        const wordW = ctx.measureText(tok.word).width;
        if (currentLine.length > 0 && currentLineW + spaceW + wordW > maxW) {
          styledLines.push(currentLine);
          currentLine = [tok];
          currentLineW = wordW;
        } else {
          currentLine.push(tok);
          currentLineW += spaceW + wordW;
        }
      }
      if (currentLine.length > 0) styledLines.push(currentLine);

      for (const lineTokens of styledLines) {
        let drawX = textX;
        for (let i = 0; i < lineTokens.length; i++) {
          const tok = lineTokens[i];
          ctx.font = tok.highlighted ? boldFont : normalFont;
          ctx.fillStyle = tok.highlighted
            ? selectedStyle.highlightColor
            : selectedStyle.textColor;
          const chunk = i < lineTokens.length - 1 ? `${tok.word} ` : tok.word;
          ctx.fillText(chunk, drawX, cursorY);
          drawX += ctx.measureText(chunk).width;
        }
        cursorY += fontSize * 1.22;
      }

      if (card.author) {
        cursorY += 20;
        ctx.fillStyle = selectedStyle.highlightColor;
        ctx.fillRect(textX, cursorY, 120, 5);
        cursorY += 48;
        ctx.fillStyle = "#F8FAFC";
        ctx.font = "700 32px Outfit, sans-serif";
        ctx.fillText(card.author.toUpperCase(), textX, cursorY);
      }

      const link = document.createElement("a");
      link.download = `cortevibe-card-${card.aspectRatio.replace(":", "x")}${isAlphaBg ? "-alpha" : ""}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
      setExportStatus(
        isAlphaBg
          ? "Card PNG com recorte Alpha transparente exportado com sucesso."
          : "Card PNG exportado com iluminação, LUT e cenário aplicados."
      );
      window.setTimeout(() => setExportStatus(null), 2800);
    };

    runExport().catch(() => {
      setExportStatus("Não foi possível carregar o frame para exportação PNG.");
    });
  };

  const aspectClass =
    card.aspectRatio === "9:16"
      ? "aspect-[9/16] max-w-[340px]"
      : card.aspectRatio === "1:1"
        ? "aspect-square max-w-[440px]"
        : "aspect-[4/5] max-w-[420px]";

  const presetFrames = FREE_MODELS.map((m) => ({
    label: m.name,
    url: m.previewImage,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <p className="text-xs text-slate-400">
            Card único de impacto a partir do frame do vídeo · Sem carrosséis · Clipes até 60s
          </p>
          <h1 className="mt-1 text-2xl font-bold text-white">
            Estúdio de Card Social com Frase de Destaque
          </h1>
        </div>

        <button
          type="button"
          onClick={handleExportPng}
          className="px-4 py-2.5 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 font-semibold text-sm transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4" />
          <span>Baixar Card PNG</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Live Social Impact Card Canvas (6 cols) */}
        <section
          aria-label="Prévia do card social de impacto"
          className="lg:col-span-6 bg-[#131926] border border-white/10 rounded-xl p-5 sm:p-6 flex flex-col items-center gap-4"
        >
          <div className="w-full flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <span className="font-mono tabular-nums">
              Frame em {formatTimecode(card.frameTimestampSec)} · Formato {card.aspectRatio}
            </span>
            <span>Estilo: {selectedStyle.name}</span>
          </div>

          {/* Card Preview with Unified Lighting, LUT, Cutout & Scenario Replacement */}
          <div
            data-testid="social-card-preview"
            className={`relative w-full ${aspectClass} rounded-xl overflow-hidden bg-[#090C12] border border-white/15 shadow-2xl`}
          >
            {/* Unified LUT & Scene Composition Wrapper */}
            <div
              className="absolute inset-0"
              style={{ filter: lutFilter !== "none" ? lutFilter : undefined }}
            >
              {/* Layer 0: Replaced Scenario Backdrop (or Alpha Checkerboard) */}
              <SceneScenarioBackdrop look={sceneLook} width={432} height={540} />

              {/* Source Frame Image (hidden visually when scenario is replaced, feeds cutout canvas) */}
              <img
                ref={sourceImgRef}
                src={card.frameUrl}
                alt="Frame selecionado do vídeo para o card de impacto"
                crossOrigin="anonymous"
                referrerPolicy="no-referrer"
                onLoad={() => setImgLoadedTick((t) => t + 1)}
                className={`w-full h-full object-cover ${
                  card.scrimSide === "right" ? "object-left" : "object-center"
                } ${scenarioReplaced ? "opacity-0 pointer-events-none" : "opacity-100"}`}
              />

              {/* Layer 1: Live Cutout Person (ONLY when explicit opt-in cutout is enabled) */}
              {scenarioReplaced && (
                <canvas
                  ref={cutoutCanvasRef}
                  data-testid="card-cutout-canvas"
                  aria-hidden="true"
                  className="absolute inset-0 z-10 w-full h-full pointer-events-none"
                />
              )}

              {/* Layer 1.5: Clean Non-Destructive Scenario Overlay (default mode) */}
              <SceneScenarioOverlay look={sceneLook} width={432} height={540} zIndexClass="z-[12]" />

              {/* Layer 2: Model Lighting & Clean LUT Color Overlay */}
              {!(scenarioReplaced && sceneLook.scenarioId === "transparente") && (
                <SceneLightingAndGradeOverlay look={sceneLook} zIndexClass="z-[15]" />
              )}
            </div>

            {/* Measured editorial contrast scrim (skipped on pure Alpha cutout mode) */}
            {!(scenarioReplaced && sceneLook.scenarioId === "transparente") &&
              (card.scrimSide === "right" ? (
                <div
                  className="absolute inset-0 z-20 pointer-events-none"
                  style={{
                    background: `linear-gradient(90deg, rgba(11,15,23,0.02) 0%, rgba(15,18,26,${
                      card.scrimIntensity * 0.72
                    }) 45%, rgba(28,22,10,${card.scrimIntensity}) 100%)`,
                  }}
                />
              ) : (
                <div
                  className="absolute inset-0 z-20 pointer-events-none"
                  style={{
                    background: `linear-gradient(180deg, rgba(11,15,23,0.12) 0%, rgba(11,15,23,${
                      card.scrimIntensity * 0.65
                    }) 52%, rgba(11,15,23,${card.scrimIntensity}) 100%)`,
                  }}
                />
              ))}

            {/* Text Placement */}
            {card.scrimSide === "right" ? (
              <div className="absolute inset-y-0 right-0 z-30 w-[58%] p-4 sm:p-5 flex flex-col justify-center overflow-hidden">
                <LetteringOverlay
                  letteringId={card.letteringId}
                  kicker={card.kicker}
                  phrase={card.quote}
                  highlightWords={card.highlightWords}
                  author={card.author}
                  compact
                  animatedKey={`${card.letteringId}-${card.scrimSide}`}
                />
              </div>
            ) : (
              <div className="absolute inset-x-0 bottom-0 z-30 p-6 sm:p-7">
                <LetteringOverlay
                  letteringId={card.letteringId}
                  kicker={card.kicker}
                  phrase={card.quote}
                  highlightWords={card.highlightWords}
                  author={card.author}
                  animatedKey={`${card.letteringId}-${card.scrimSide}`}
                />
              </div>
            )}
          </div>

          {exportStatus && (
            <p role="status" className="text-xs font-medium text-emerald-400">
              {exportStatus}
            </p>
          )}

          {/* Post Caption Box */}
          <div className="w-full pt-4 border-t border-white/10 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-300">
                Legenda sugerida para redes sociais
              </span>
              <button
                type="button"
                onClick={handleCopyCaption}
                className="text-xs font-medium text-sky-400 hover:text-sky-300 inline-flex items-center gap-1"
              >
                {copiedCaption ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCaption ? "Copiada" : "Copiar legenda"}</span>
              </button>
            </div>
            <textarea
              aria-label="Legenda sugerida para redes sociais"
              rows={2}
              value={card.postCaption}
              onChange={(e) => onChangeCard({ postCaption: e.target.value })}
              className="w-full bg-[#0B0F17] border border-white/10 rounded-lg px-3 py-2 text-xs text-slate-300 leading-relaxed focus:border-sky-400/70 focus:outline-none"
            />
          </div>
        </section>

        {/* Right: Controls (6 cols) */}
        <section className="lg:col-span-6 space-y-5">
          {/* Format & Layout Position */}
          <div className="bg-[#131926] border border-white/10 rounded-xl p-5 space-y-4">
            <h2 className="text-base font-bold text-white">Formato e composição do frame</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-medium text-slate-400 mb-2">Proporção do card</p>
                <div className="flex items-center gap-1.5">
                  {ASPECT_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onChangeCard({ aspectRatio: opt.id })}
                      className={`flex-1 py-2 px-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                        card.aspectRatio === opt.id
                          ? "bg-sky-400 text-slate-950"
                          : "bg-[#0B0F17] text-slate-300 hover:text-white border border-white/10"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-slate-400 mb-2">Posição da frase</p>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onChangeCard({ scrimSide: "right" })}
                    className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                      card.scrimSide === "right"
                        ? "bg-sky-400 text-slate-950"
                        : "bg-[#0B0F17] text-slate-300 hover:text-white border border-white/10"
                    }`}
                  >
                    Lateral direita
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeCard({ scrimSide: "bottom" })}
                    className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                      card.scrimSide === "bottom"
                        ? "bg-sky-400 text-slate-950"
                        : "bg-[#0B0F17] text-slate-300 hover:text-white border border-white/10"
                    }`}
                  >
                    Base inferior
                  </button>
                </div>
              </div>
            </div>

            {/* Frame Picker Strip */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-slate-400">
                  Escolher outro frame ou enviar foto
                </p>
                <label className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-400 hover:text-sky-300 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Subir imagem</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleUploadFrame}
                    className="sr-only"
                  />
                </label>
              </div>

              <div className="grid grid-cols-6 gap-2">
                {presetFrames.map((preset) => {
                  const active = card.frameUrl === preset.url;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => onChangeCard({ frameUrl: preset.url })}
                      aria-label={`Usar frame ${preset.label}`}
                      className={`relative aspect-[3/4] rounded-lg overflow-hidden border transition-all ${
                        active
                          ? "border-sky-400 ring-1 ring-sky-400"
                          : "border-white/10 hover:border-white/30"
                      }`}
                    >
                      <img
                        src={preset.url}
                        alt={preset.label}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Image Lighting, Predefined LUTs, Subject Cutout & Scenario Replacement */}
          <SceneLookPanel mode="image" look={sceneLook} onChange={handleUpdateSceneLook} />

          {/* Lettering Style Selector */}
          <div className="bg-[#131926] border border-white/10 rounded-xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-white">Galeria de Lettering</h2>
              <div className="flex items-center gap-1 bg-[#0B0F17] p-1 rounded-lg border border-white/10">
                {(
                  [
                    { id: "template", label: "Templates (13)" },
                    { id: "classico", label: "Clássicos (6)" },
                    { id: "todos", label: "Todos" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setLetteringFilter(tab.id)}
                    className={`px-2 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap ${
                      letteringFilter === tab.id
                        ? "bg-white text-slate-950"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-[260px] overflow-y-auto pr-1">
              {LETTERING_GALLERY.filter((style) => {
                if (letteringFilter === "todos") return true;
                return (style.group ?? "classico") === letteringFilter;
              }).map((style) => {
                const active = card.letteringId === style.id;
                return (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() =>
                      onChangeCard({
                        letteringId: style.id as LetteringStyleId,
                        scrimSide: style.id === "palestra-ouro" ? "right" : card.scrimSide,
                      })
                    }
                    className={`p-2.5 rounded-lg text-left border transition-colors ${
                      active
                        ? "bg-sky-400/10 border-sky-400 text-white"
                        : "bg-[#0B0F17] border-white/10 hover:border-white/25 text-slate-300"
                    }`}
                  >
                    <p className="text-xs font-semibold text-white truncate">{style.name}</p>
                    <p
                      className="text-[11px] font-bold truncate mt-0.5"
                      style={{ color: style.highlightColor }}
                    >
                      {style.sampleHighlight}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quote & Highlight Editor + AI Phrases */}
          <div className="bg-[#131926] border border-white/10 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-sky-400" />
                <span>Texto e frase de impacto</span>
              </h2>
            </div>

            {highlights.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-xs text-slate-400">Aplicar frase sugerida pela IA:</p>
                <div className="flex flex-wrap gap-1.5">
                  {highlights.slice(0, 4).map((hl) => (
                    <button
                      key={hl.id}
                      type="button"
                      onClick={() =>
                        onChangeCard({
                          quote: hl.phrase,
                          highlightWords: hl.highlightWords,
                          kicker: hl.kicker,
                          frameTimestampSec: hl.timestampSec,
                        })
                      }
                      className="px-2.5 py-1.5 rounded-lg bg-[#0B0F17] hover:bg-white/10 border border-white/10 text-xs text-slate-200 max-w-full truncate"
                    >
                      {hl.phrase}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label
                  htmlFor="card-quote-input"
                  className="block text-xs font-medium text-slate-300 mb-1"
                >
                  Frase principal do card
                </label>
                <textarea
                  id="card-quote-input"
                  rows={2}
                  value={card.quote}
                  onChange={(e) => onChangeCard({ quote: e.target.value })}
                  className="w-full bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-3.5 py-2 text-sm text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="card-highlight-input"
                    className="block text-xs font-medium text-slate-300 mb-1"
                  >
                    Trecho em destaque colorido
                  </label>
                  <input
                    id="card-highlight-input"
                    type="text"
                    value={card.highlightWords}
                    onChange={(e) => onChangeCard({ highlightWords: e.target.value })}
                    className="w-full bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-3.5 py-2 text-sm text-white"
                  />
                </div>

                <div>
                  <label
                    htmlFor="card-author-input"
                    className="block text-xs font-medium text-slate-300 mb-1"
                  >
                    Autor / Palestrante
                  </label>
                  <input
                    id="card-author-input"
                    type="text"
                    value={card.author}
                    onChange={(e) => onChangeCard({ author: e.target.value })}
                    className="w-full bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-3.5 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="card-kicker-input"
                    className="block text-xs font-medium text-slate-300 mb-1"
                  >
                    Subtítulo / Selo superior
                  </label>
                  <input
                    id="card-kicker-input"
                    type="text"
                    value={card.kicker}
                    onChange={(e) => onChangeCard({ kicker: e.target.value })}
                    className="w-full bg-[#0B0F17] border border-white/10 focus:border-sky-400/70 focus:outline-none rounded-lg px-3.5 py-2 text-sm text-white"
                  />
                </div>

                <div>
                  <label
                    htmlFor="card-scrim-range"
                    className="block text-xs font-medium text-slate-300 mb-1"
                  >
                    Contraste do fundo ({Math.round(card.scrimIntensity * 100)}%)
                  </label>
                  <input
                    id="card-scrim-range"
                    type="range"
                    min={0.55}
                    max={0.95}
                    step={0.02}
                    value={card.scrimIntensity}
                    onChange={(e) => onChangeCard({ scrimIntensity: Number(e.target.value) })}
                    className="w-full mt-2 accent-sky-400 cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
