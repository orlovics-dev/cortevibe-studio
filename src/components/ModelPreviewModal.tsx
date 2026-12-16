import { useEffect, useState } from "react";
import { ArrowRight, Check, Pause, Play, RotateCcw, X } from "lucide-react";
import type { EditingModel } from "../lib/types";
import { formatTimecode, getActiveCueAtTime } from "../lib/studioEngine";
import { LetteringOverlay } from "./LetteringOverlay";

interface ModelPreviewModalProps {
  model: EditingModel | null;
  onClose: () => void;
  onSelectAndStart: (model: EditingModel) => void;
}

export function ModelPreviewModal({
  model,
  onClose,
  onSelectAndStart,
}: ModelPreviewModalProps) {
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentSec, setCurrentSec] = useState(0);

  useEffect(() => {
    if (!model) return;
    setCurrentSec(0);
    setIsPlaying(true);
  }, [model]);

  useEffect(() => {
    if (!model || !isPlaying) return;
    const timer = window.setInterval(() => {
      setCurrentSec((prev) => {
        const next = prev + 0.1;
        return next >= model.previewDurationSec ? 0 : next;
      });
    }, 100);
    return () => window.clearInterval(timer);
  }, [model, isPlaying]);

  if (!model) return null;

  const activeCue = getActiveCueAtTime(model.previewCues, currentSec);
  const progressPct = Math.min(100, (currentSec / model.previewDurationSec) * 100);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Prévia em vídeo do modelo ${model.name}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
    >
      <div className="w-full max-w-4xl bg-[#111622] border border-white/10 rounded-xl overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-12">
        {/* Left: Simulated Vertical Video Preview */}
        <div className="md:col-span-5 bg-[#090C12] p-5 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-white/10">
          <div className="relative w-full max-w-[280px] aspect-[9/16] rounded-lg overflow-hidden bg-slate-900 border border-white/10">
            <img
              src={model.previewImage}
              alt={`Prévia em vídeo do estilo ${model.name}`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-500 ease-out"
              style={{
                transform: `scale(${activeCue?.zoomScale ?? 1.02})`,
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/45" />

            {/* Top frame metadata */}
            <div className="absolute top-3 left-3 right-3 flex items-center justify-between text-[11px] font-mono tabular-nums text-white/85">
              <span>{model.name}</span>
              <span>
                {formatTimecode(currentSec)} / {formatTimecode(model.previewDurationSec)}
              </span>
            </div>

            {/* Active kinetic caption */}
            {activeCue && (
              <div
                className={`absolute inset-x-4 ${
                  model.defaultLetteringId === "palestra-ouro"
                    ? "bottom-12"
                    : "top-1/2 -translate-y-1/2"
                }`}
              >
                <LetteringOverlay
                  letteringId={model.defaultLetteringId}
                  phrase={activeCue.phrase}
                  highlightWords={activeCue.highlightWords}
                  author={model.defaultLetteringId === "palestra-ouro" ? model.demoAuthor : undefined}
                  compact
                  animatedKey={`${model.id}-${activeCue.startSec}`}
                />
              </div>
            )}

            {/* Progress bar */}
            <div className="absolute bottom-0 inset-x-0 h-1 bg-white/20">
              <div
                className="h-full transition-[width] duration-100"
                style={{ width: `${progressPct}%`, backgroundColor: model.accentHex }}
              />
            </div>
          </div>

          {/* Player controls */}
          <div className="w-full max-w-[280px] mt-4 flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              aria-label={isPlaying ? "Pausar prévia" : "Reproduzir prévia"}
              className="h-10 w-10 rounded-lg bg-white/10 hover:bg-white/15 text-white flex items-center justify-center transition-colors shrink-0"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
            <input
              type="range"
              aria-label="Linha do tempo da prévia em vídeo"
              min={0}
              max={model.previewDurationSec}
              step={0.1}
              value={currentSec}
              onChange={(e) => {
                setCurrentSec(Number(e.target.value));
                setIsPlaying(false);
              }}
              className="w-full accent-sky-400 cursor-pointer"
            />
            <button
              type="button"
              onClick={() => {
                setCurrentSec(0);
                setIsPlaying(true);
              }}
              aria-label="Reiniciar prévia"
              className="h-10 w-10 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 flex items-center justify-center transition-colors shrink-0"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right: Editing Rules & CTA */}
        <div className="md:col-span-7 p-6 sm:p-7 flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-slate-400">
                  Prévia do modelo · Grátis · {model.recommendedDuration}
                </p>
                <h2 className="mt-1 text-2xl font-bold text-white">{model.name}</h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar prévia do modelo"
                className="h-9 w-9 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 flex items-center justify-center transition-colors shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="mt-3 text-sm text-slate-300 leading-relaxed">{model.description}</p>

            <div className="mt-6 pt-5 border-t border-white/10">
              <h3 className="text-sm font-semibold text-white">
                O que a IA aplica automaticamente neste modelo
              </h3>
              <ul className="mt-3 space-y-2.5">
                {model.rules.map((rule) => (
                  <li key={rule} className="flex items-start gap-2.5 text-sm text-slate-300">
                    <Check className="w-4 h-4 text-sky-400 mt-0.5 shrink-0" />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 pt-5 border-t border-white/10 grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-slate-400">Cadência de corte</p>
                <p className="mt-0.5 font-medium text-white">{model.paceLabel}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Duração ideal</p>
                <p className="mt-0.5 font-mono tabular-nums text-white">
                  {model.recommendedDuration}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-white/5 transition-colors whitespace-nowrap"
            >
              Voltar à galeria
            </button>
            <button
              type="button"
              onClick={() => onSelectAndStart(model)}
              className="px-5 py-2.5 rounded-lg text-sm font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 transition-colors flex items-center gap-2 whitespace-nowrap"
            >
              <span>Usar modelo {model.name}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
