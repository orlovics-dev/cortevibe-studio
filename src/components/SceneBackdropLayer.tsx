import { useEffect, useRef } from "react";
import {
  getLightingPresetById,
  getLutPresetById,
  isScenarioOverlayActive,
  isScenarioReplaced,
  paintScenarioBackdropCanvas,
} from "../lib/sceneLookEngine";
import type { SceneLookSettings } from "../lib/types";

interface SceneScenarioBackdropProps {
  look?: SceneLookSettings;
  width?: number;
  height?: number;
}

/**
 * Renders the replaced scenario backdrop ONLY when opt-in cutout is enabled
 * (or Alpha checkerboard for transparent PNG export).
 */
export function SceneScenarioBackdrop({
  look,
  width = 360,
  height = 640,
}: SceneScenarioBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const replaced = isScenarioReplaced(look);

  useEffect(() => {
    if (!replaced || !look) return;
    if (look.scenarioId === "custom" || look.scenarioId === "transparente") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    paintScenarioBackdropCanvas(ctx, look.scenarioId, width, height, null, look.scenarioBlurPx);
  }, [replaced, look?.scenarioId, look?.scenarioBlurPx, width, height]);

  if (!replaced || !look) return null;

  if (look.scenarioId === "transparente") {
    return (
      <div
        data-testid="scene-backdrop-layer"
        aria-hidden="true"
        className="absolute inset-0 z-0 alpha-checkerboard pointer-events-none"
      />
    );
  }

  if (look.scenarioId === "custom" && look.customScenarioUrl) {
    return (
      <img
        data-testid="scene-backdrop-layer"
        src={look.customScenarioUrl}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 z-0 w-full h-full object-cover pointer-events-none scale-105"
        style={{
          filter: look.scenarioBlurPx > 0 ? `blur(${look.scenarioBlurPx}px)` : undefined,
        }}
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      data-testid="scene-backdrop-layer"
      aria-hidden="true"
      className="absolute inset-0 z-0 w-full h-full object-cover pointer-events-none"
    />
  );
}

interface SceneScenarioOverlayProps {
  look?: SceneLookSettings;
  width?: number;
  height?: number;
  zIndexClass?: string;
}

/**
 * Renders a chosen scenario/ambiance as a clean, non-destructive atmospheric OVERLAY
 * on top of the intact video/image — zero chroma cutout holes or skin-tone artifacts!
 */
export function SceneScenarioOverlay({
  look,
  width = 360,
  height = 640,
  zIndexClass = "z-[22]",
}: SceneScenarioOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const active = isScenarioOverlayActive(look);

  useEffect(() => {
    if (!active || !look) return;
    if (look.scenarioId === "custom") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    paintScenarioBackdropCanvas(ctx, look.scenarioId, width, height, null, look.scenarioBlurPx);
  }, [active, look?.scenarioId, look?.scenarioBlurPx, width, height]);

  if (!active || !look) return null;

  const opacity = Math.max(0.12, Math.min(0.75, (look.scenarioOverlayOpacity ?? 35) / 100));

  if (look.scenarioId === "custom" && look.customScenarioUrl) {
    return (
      <img
        data-testid="scene-scenario-overlay"
        src={look.customScenarioUrl}
        alt=""
        aria-hidden="true"
        className={`absolute inset-0 ${zIndexClass} w-full h-full object-cover pointer-events-none scale-105`}
        style={{
          opacity,
          mixBlendMode: "soft-light",
          filter: look.scenarioBlurPx > 0 ? `blur(${look.scenarioBlurPx}px)` : undefined,
        }}
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      data-testid="scene-scenario-overlay"
      aria-hidden="true"
      className={`absolute inset-0 ${zIndexClass} w-full h-full object-cover pointer-events-none`}
      style={{
        opacity,
        mixBlendMode: "soft-light",
      }}
    />
  );
}

interface SceneLightingAndGradeOverlayProps {
  look?: SceneLookSettings;
  zIndexClass?: string;
}

/**
 * Renders the selected model lighting beams (Arco Poético, Cinema, Contraste de Sol, Palco, Estúdio Neon)
 * and the non-destructive LUT color-grade overlay cleanly over the video/image.
 */
export function SceneLightingAndGradeOverlay({
  look,
  zIndexClass = "z-[25]",
}: SceneLightingAndGradeOverlayProps) {
  if (!look) return null;
  const lighting = getLightingPresetById(look.lightingId);
  const lut = getLutPresetById(look.lutId);

  const hasLighting = lighting.id !== "nenhuma";
  const hasGrade = lut.id !== "natural" && lut.gradeOpacity > 0;
  if (!hasLighting && !hasGrade) return null;

  const lightOpacity = Math.max(0.15, Math.min(1, (look.lightingIntensity ?? 75) / 100));
  const lutScale = Math.max(0.15, Math.min(1, (look.lutIntensity ?? 65) / 100));

  return (
    <>
      {hasGrade && (
        <div
          data-testid="scene-lut-overlay"
          aria-hidden="true"
          className={`absolute inset-0 ${zIndexClass} pointer-events-none`}
          style={{
            background: lut.gradeOverlayCss,
            mixBlendMode: lut.gradeBlendMode,
            opacity: lut.gradeOpacity * lutScale,
          }}
        />
      )}
      {hasLighting && (
        <div
          data-testid="scene-lighting-overlay"
          aria-hidden="true"
          className={`absolute inset-0 ${zIndexClass} pointer-events-none`}
          style={{
            background: lighting.cssOverlay,
            mixBlendMode: lighting.blendMode,
            opacity: lightOpacity,
            boxShadow: lighting.rimGlowCss !== "none" ? lighting.rimGlowCss : undefined,
          }}
        />
      )}
    </>
  );
}
