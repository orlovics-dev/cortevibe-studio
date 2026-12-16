import test from "node:test";
import assert from "node:assert/strict";
import {
  formatTimecode,
  clampClipDuration,
  canAccessModel,
  splitHighlightPhrase,
  getActiveCueAtTime,
  getActiveCutAtTime,
  buildInitialEditsForModel,
  getTableSummary,
  updateTableRow,
  addTableRow,
  removeTableRow,
  sortTableRows,
  tableToCsv,
  computeDonutPercentages,
  buildVideoRenderScript,
  getActiveHighlightAtTime,
  parseTimestampedTranscript,
  resolveEffectiveHighlights,
  parseApiJsonResponse,
  normalizeChartType,
} from "./studioEngine";
import {
  DEFAULT_BILLING_CONFIG,
  formatBrl,
  getCheckoutSummaryForSelection,
  getPlanDisplayLabel,
  isBootstrapAdminEmail,
  isPaidPlan,
  validateBillingConfigDraft,
} from "./billingEngine";
import {
  detectVocalExcitementPeaks,
  downsampleBuffer,
  encodeMonoWavPcm16,
} from "./audioAnalysis";
import {
  CAPTION_VIDEO_TEMPLATES,
  FREE_MODELS,
  LETTERING_GALLERY,
  getModelById,
} from "./catalog";
import {
  computeForegroundAlphaMask,
  supportsBehindSubjectByDefault,
} from "./subjectSegmentation";
import {
  computeTableAnimationState,
  getAlphaCanvasDimensions,
} from "./tableAlphaRenderer";
import {
  DEFAULT_SCENE_LOOK,
  LIGHTING_PRESETS,
  LUT_PRESETS,
  SCENARIO_PRESETS,
  buildLutFilterString,
  getLightingPresetById,
  getLutPresetById,
  getScenarioPresetById,
  isScenarioOverlayActive,
  isScenarioReplaced,
} from "./sceneLookEngine";
import {
  BUILTIN_ADOBE_TEMPLATES,
  filterPackTemplates,
  scanZipEntries,
  readZipEntryBytes,
  parseMogrtDefinitionJson,
  parseLottieTemplateJson,
  parseAdobeXmlProject,
  buildAfterEffectsExtendScript,
} from "./adobePackEngine";
import {
  CHART_GALLERY_CATEGORIES,
  CHART_GALLERY_MODELS,
  filterChartGalleryModels,
  getChartGalleryModelById,
} from "./chartGalleryCatalog";
import {
  MOGRT_CAPTION_PACKS,
  MOGRT_FREE_FONTS,
  buildAdobeTemplateFromMogrtPack,
  parseFontLinksFromText,
  sanitizeFontFamilyName,
} from "./mogrtFontPacks";
import {
  CHART_MOTION_MODELS,
  computeChartMotionState,
  getChartMotionModelById,
  stripNearWhitePixels,
} from "./chartMotionRenderer";

test("formatTimecode formats seconds into MM:SS with zero padding", () => {
  assert.equal(formatTimecode(0), "00:00");
  assert.equal(formatTimecode(9), "00:09");
  assert.equal(formatTimecode(60), "01:00");
  assert.equal(formatTimecode(-4), "00:00");
});

test("clampClipDuration enforces 5s minimum and 60s social clip maximum", () => {
  assert.equal(clampClipDuration(2), 5);
  assert.equal(clampClipDuration(45), 45);
  assert.equal(clampClipDuration(128), 60);
  assert.equal(clampClipDuration(Number.NaN), 30);
});

test("canAccessModel restricts Pro models to Pro plan while allowing all 6 free models", () => {
  assert.equal(FREE_MODELS.length, 6);
  assert.equal(canAccessModel("free", "free"), true);
  assert.equal(canAccessModel("pro", "free"), false);
  assert.equal(canAccessModel("pro", "pro"), true);
});

test("splitHighlightPhrase splits matching highlight span accurately", () => {
  const segments = splitHighlightPhrase(
    "O verdadeiro líder não é o que manda, mas o que recebe.",
    "o que recebe."
  );
  assert.deepEqual(segments, [
    { text: "O verdadeiro líder não é o que manda, mas ", highlighted: false },
    { text: "o que recebe.", highlighted: true },
  ]);
});

test("splitHighlightPhrase gracefully highlights trailing words if substring not found", () => {
  const segments = splitHighlightPhrase("Clareza imediata acelera decisões", "inexistente");
  assert.equal(segments.length, 2);
  assert.equal(segments[1].highlighted, true);
  assert.equal(segments[1].text, "acelera decisões");
});

test("getActiveCueAtTime and getActiveCutAtTime locate segments for timestamp", () => {
  const palestra = FREE_MODELS.find((m) => m.id === "palestra")!;
  const cue = getActiveCueAtTime(palestra.previewCues, 5);
  assert.ok(cue);
  assert.equal(cue.kicker, "FRASE DE IMPACTO");

  const edits = buildInitialEditsForModel(palestra);
  const cut = getActiveCutAtTime(edits.cuts, 25);
  assert.ok(cut);
  assert.equal(cut.label, "Frase de Impacto");
});

test("table helpers update, add, remove, sort, summarize, and export CSV cleanly", () => {
  const initial = FREE_MODELS[0].demoDataViz;
  const summary = getTableSummary(initial.rows);
  assert.equal(summary.maxValue, 94);
  assert.equal(summary.primaryTotal, 319);

  const updated = updateTableRow(initial.rows, "r1", { primary: 99 });
  assert.equal(updated[0].primary, 99);

  const added = addTableRow(updated, "Extra");
  assert.equal(added.length, 5);

  const removed = removeTableRow(added, added[4].id);
  assert.equal(removed.length, 4);

  const sortedDesc = sortTableRows(initial.rows, "primary", "desc");
  assert.equal(sortedDesc[0].primary, 94);
  assert.equal(sortedDesc[3].primary, 67);

  const csv = tableToCsv(initial);
  assert.ok(csv.startsWith("Trecho,Com ritmo (%),Sem corte (%),Ação aplicada\n"));

  const donut = computeDonutPercentages(initial.rows);
  const percentSum = donut.reduce((acc, d) => acc + d.percent, 0);
  assert.ok(percentSum >= 98 && percentSum <= 102);
});

test("buildVideoRenderScript builds contiguous timed render cues clamped to 60s", () => {
  const palestra = FREE_MODELS.find((m) => m.id === "palestra")!;
  const edits = buildInitialEditsForModel(palestra);
  const cues = buildVideoRenderScript(edits.highlights, edits.cuts, 120, false);
  assert.equal(cues.length, edits.highlights.length);
  assert.equal(cues[0].startSec, 0);
  assert.equal(cues[cues.length - 1].endSec, 60);
  assert.ok(cues.every((c) => c.endSec > c.startSec && c.phrase.length > 0));
});

test("audioAnalysis downsamples, encodes valid WAV RIFF header, and detects vocal excitement peaks", () => {
  const sampleRate = 16000;
  const seconds = 15;
  const samples = new Float32Array(sampleRate * seconds);

  // Baseline quiet speech everywhere
  for (let i = 0; i < samples.length; i++) {
    samples[i] = 0.05 * Math.sin(i * 0.1);
  }
  // Excitement spikes at second 4 and second 11
  for (let i = 4 * sampleRate; i < 5 * sampleRate; i++) {
    samples[i] = 0.85 * Math.sin(i * 0.15);
  }
  for (let i = 11 * sampleRate; i < 12 * sampleRate; i++) {
    samples[i] = 0.9 * Math.sin(i * 0.15);
  }

  const downsampled = downsampleBuffer(samples, 48000, 16000);
  assert.equal(downsampled.length, Math.floor(samples.length / 3));

  const wav = encodeMonoWavPcm16(samples.subarray(0, 1600), sampleRate);
  assert.equal(wav.length, 44 + 1600 * 2);
  assert.equal(String.fromCharCode(wav[0], wav[1], wav[2], wav[3]), "RIFF");
  assert.equal(String.fromCharCode(wav[8], wav[9], wav[10], wav[11]), "WAVE");

  const peaks = detectVocalExcitementPeaks(samples, sampleRate, 2);
  assert.deepEqual(
    peaks.map((p) => p.second),
    [4, 11]
  );
});

test("getActiveHighlightAtTime stays strictly synced to spoken windows, returns null in gaps, and respects syncOffsetSec", () => {
  const highlights = [
    {
      id: "h1",
      timestampSec: 2,
      endSec: 6,
      phrase: "Isso mudou tudo!",
      highlightWords: "mudou tudo!",
      kicker: "EMPOLGAÇÃO",
      reason: "Pico vocal",
    },
    {
      id: "h2",
      timestampSec: 9,
      endSec: 14,
      phrase: "Nunca mais olhei para trás.",
      highlightWords: "nunca mais",
      kicker: "IMPACTO",
      reason: "Ênfase",
    },
  ];
  assert.equal(getActiveHighlightAtTime(highlights, 0.5), null);
  assert.equal(getActiveHighlightAtTime(highlights, 4)?.id, "h1");
  // Must return null in gap (7.5s) instead of leaking the last phrase!
  assert.equal(getActiveHighlightAtTime(highlights, 7.5), null);
  assert.equal(getActiveHighlightAtTime(highlights, 11)?.id, "h2");
  assert.equal(getActiveHighlightAtTime(highlights, 15), null);

  // With +0.5s sync offset, h1 [2, 6) appears at [2.5, 6.5)
  assert.equal(getActiveHighlightAtTime(highlights, 2.2, 0.5), null);
  assert.equal(getActiveHighlightAtTime(highlights, 6.2, 0.5)?.id, "h1");
});

test("parseTimestampedTranscript extracts exact decimal start and end seconds", () => {
  const raw = `[00:00.4 - 00:02.8] Olha o que aconteceu hoje!
[00:03.1 - 00:06.5] Isso mudou o jogo inteiro.`;
  const segs = parseTimestampedTranscript(raw, 20);
  assert.equal(segs.length, 2);
  assert.equal(segs[0].startSec, 0.4);
  assert.equal(segs[0].endSec, 2.8);
  assert.equal(segs[0].text, "Olha o que aconteceu hoje!");
  assert.equal(segs[1].startSec, 3.1);
  assert.equal(segs[1].endSec, 6.5);
});

test("buildVideoRenderScript preserves exact spoken timestamps instead of stretching into even slices", () => {
  const highlights = [
    {
      id: "h1",
      timestampSec: 1.5,
      endSec: 4.2,
      phrase: "Primeira fala real",
      highlightWords: "fala real",
      kicker: "IMPACTO",
      reason: "Audio",
    },
    {
      id: "h2",
      timestampSec: 7.0,
      endSec: 9.4,
      phrase: "Segunda fala real",
      highlightWords: "Segunda",
      kicker: "EMPOLGAÇÃO",
      reason: "Audio",
    },
  ];
  const cues = buildVideoRenderScript(highlights, [], 15, true, 0.2);
  assert.equal(cues.length, 2);
  assert.equal(cues[0].startSec, 1.7);
  assert.equal(cues[0].endSec, 4.4);
  assert.equal(cues[1].startSec, 7.2);
  assert.equal(cues[1].endSec, 9.6);
});

test("CAPTION_VIDEO_TEMPLATES exposes all 13 text templates with valid lettering styles and clean text-only cues", () => {
  assert.equal(CAPTION_VIDEO_TEMPLATES.length, 13);
  assert.equal(LETTERING_GALLERY.length, 27);
  const letteringIds = new Set(LETTERING_GALLERY.map((l) => l.id));

  for (const tpl of CAPTION_VIDEO_TEMPLATES) {
    assert.equal(tpl.tier, "free");
    assert.ok(letteringIds.has(tpl.defaultLetteringId), `Missing lettering for ${tpl.id}`);
    assert.equal(getModelById(tpl.id).id, tpl.id);
    assert.ok(tpl.previewCues.length >= 2);
    assert.ok(tpl.previewCues.every((c) => c.kicker === "" && c.phrase.trim().length > 0));
  }
});

test("computeForegroundAlphaMask cuts out uniform background borders while preserving central subject", () => {
  const w = 32;
  const h = 48;
  const rgba = new Uint8ClampedArray(w * h * 4);

  // Fill entire frame with uniform dark studio backdrop (#141824)
  for (let i = 0; i < w * h; i++) {
    rgba[i * 4] = 20;
    rgba[i * 4 + 1] = 24;
    rgba[i * 4 + 2] = 36;
    rgba[i * 4 + 3] = 255;
  }

  // Paint high-contrast warm foreground person silhouette in the center
  for (let y = 12; y < 44; y++) {
    for (let x = 9; x < 23; x++) {
      const off = (y * w + x) * 4;
      rgba[off] = 220;
      rgba[off + 1] = 165;
      rgba[off + 2] = 120;
      rgba[off + 3] = 255;
    }
  }

  const mask = computeForegroundAlphaMask(rgba, w, h, 55);
  assert.equal(mask.length, w * h);
  // Top-left and top-right corners must be cut out (alpha = 0)
  assert.equal(mask[0], 0);
  assert.equal(mask[w - 1], 0);
  // Center of the person must remain fully opaque (alpha = 255)
  assert.equal(mask[24 * w + 16], 255);

  assert.equal(supportsBehindSubjectByDefault("faixa-recorte"), true);
  assert.equal(supportsBehindSubjectByDefault("cartaz-gigante"), true);
  assert.equal(supportsBehindSubjectByDefault(FREE_MODELS[0].defaultLetteringId), false);
});

test("tableAlphaRenderer provides true 1080p Full HD dimensions and monotonic entrance animation", () => {
  assert.deepEqual(getAlphaCanvasDimensions("16:9"), { width: 1920, height: 1080 });
  assert.deepEqual(getAlphaCanvasDimensions("9:16"), { width: 1080, height: 1920 });

  const start = computeTableAnimationState(0, 6, 4);
  const mid = computeTableAnimationState(1.0, 6, 4);
  const end = computeTableAnimationState(5.5, 6, 4);

  assert.equal(start.headerProgress, 0);
  assert.ok(mid.headerProgress > 0.9);
  assert.equal(end.headerProgress, 1);
  assert.equal(end.rowProgresses.length, 4);
  assert.ok(end.rowProgresses.every((p) => p === 1));
  assert.equal(end.footerProgress, 1);
});

test("sceneLookEngine exposes overlay-only LUTs (no chromatic filter distortion) and clean scenario overlay mode", () => {
  const lightingIds = LIGHTING_PRESETS.map((p) => p.id);
  assert.ok(lightingIds.includes("arco-poetico"));
  assert.ok(lightingIds.includes("cinema"));
  assert.ok(lightingIds.includes("contraste-sol"));
  assert.ok(lightingIds.includes("palco"));

  assert.equal(getLightingPresetById("arco-poetico").name, "Luz de Arco Poético");
  assert.equal(getLutPresetById("cinema-teal-orange").id, "cinema-teal-orange");
  assert.ok(LUT_PRESETS.length >= 6);
  assert.ok(SCENARIO_PRESETS.some((s) => s.id === "palco-dourado"));
  assert.ok(SCENARIO_PRESETS.some((s) => s.id === "transparente"));

  // Color LUTs use pure overlay without hue-rotate/sepia distortion; only P&B uses grayscale
  assert.equal(buildLutFilterString("natural"), "none");
  assert.equal(buildLutFilterString("cinema-teal-orange"), "none");
  assert.equal(buildLutFilterString("arco-poetico-pastel"), "none");
  assert.ok(buildLutFilterString("editorial-pb").includes("grayscale(1)"));

  assert.equal(isScenarioReplaced(DEFAULT_SCENE_LOOK), false);
  assert.equal(isScenarioOverlayActive(DEFAULT_SCENE_LOOK), false);

  // Default scenario selection (cutoutEnabled: false) uses clean non-destructive overlay
  assert.equal(
    isScenarioOverlayActive({ ...DEFAULT_SCENE_LOOK, cutoutEnabled: false, scenarioId: "palco-dourado" }),
    true
  );
  assert.equal(
    isScenarioReplaced({ ...DEFAULT_SCENE_LOOK, cutoutEnabled: false, scenarioId: "palco-dourado" }),
    false
  );

  // Explicit opt-in cutout enables scenario replacement
  assert.equal(
    isScenarioReplaced({ ...DEFAULT_SCENE_LOOK, cutoutEnabled: true, scenarioId: "palco-dourado" }),
    true
  );
  assert.equal(
    isScenarioReplaced({
      ...DEFAULT_SCENE_LOOK,
      cutoutEnabled: true,
      scenarioId: "custom",
      customScenarioUrl: "data:image/png;base64,AAA",
    }),
    true
  );
  assert.equal(getScenarioPresetById("arco-poetico-ceu").recommendedLightingId, "arco-poetico");
});

test("resolveEffectiveHighlights guarantees captions exist from highlights, transcript, or model fallback", () => {
  const model = FREE_MODELS[0];

  // 1. Preserves real highlights when present
  const real = [
    {
      id: "r1",
      timestampSec: 1,
      endSec: 4,
      phrase: "Fala real do vídeo",
      highlightWords: "real",
      kicker: "",
      reason: "",
    },
  ];
  assert.deepEqual(resolveEffectiveHighlights(real, "", model, 20), real);

  // 2. Derives timed captions from plain transcript when highlights array is empty
  const fromScript = resolveEffectiveHighlights(
    [],
    "Primeira frase forte. Segunda frase emocionante.",
    model,
    20
  );
  assert.equal(fromScript.length, 2);
  assert.equal(fromScript[0].timestampSec, 0);
  assert.equal(fromScript[1].endSec, 20);
  assert.equal(fromScript[0].phrase, "Primeira frase forte.");

  // 3. Falls back cleanly to model preview cues when both highlights and transcript are empty
  const fallback = resolveEffectiveHighlights([], "", model, 15, "Texto exemplo", "exemplo");
  assert.ok(fallback.length >= 1);
  assert.equal(fallback[0].timestampSec, 0);
  assert.equal(fallback[fallback.length - 1].endSec, 15);
});

test("parseApiJsonResponse safely handles HTML doctype error pages, 413/504 statuses, and valid JSON", () => {
  const okRes = parseApiJsonResponse<{ transcript: string }>(
    '{"transcript":"Olá mundo"}',
    200,
    true
  );
  assert.equal(okRes.error, null);
  assert.equal(okRes.data?.transcript, "Olá mundo");

  const htmlTimeout = parseApiJsonResponse(
    "<!doctype html><html><body>504 Gateway Timeout</body></html>",
    504,
    false
  );
  assert.equal(htmlTimeout.data, null);
  assert.ok(htmlTimeout.error?.includes("tempo limite"));
  assert.ok(!htmlTimeout.error?.includes("Unexpected token"));

  const html413 = parseApiJsonResponse(
    "<!DOCTYPE html><html><title>413 Payload Too Large</title></html>",
    413,
    false
  );
  assert.equal(html413.data, null);
  assert.ok(html413.error?.includes("limite"));

  const htmlSpa = parseApiJsonResponse(
    "<!doctype html><html><head><title>CorteVibe</title></head></html>",
    200,
    true
  );
  assert.equal(htmlSpa.data, null);
  assert.ok(htmlSpa.error && htmlSpa.error.length > 10);

  const serverJsonErr = parseApiJsonResponse(
    '{"error":"Pico temporário de acessos."}',
    503,
    false
  );
  assert.equal(serverJsonErr.data, null);
  assert.equal(serverJsonErr.error, "Pico temporário de acessos.");
});

function buildSyntheticStoreZip(files: Array<{ name: string; content: string }>): Uint8Array {
  const enc = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const file of files) {
    const nameBytes = enc.encode(file.name);
    const dataBytes = enc.encode(file.content);

    const local = new Uint8Array(30 + nameBytes.length + dataBytes.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(8, 0, true); // STORE
    lv.setUint32(18, dataBytes.length, true);
    lv.setUint32(22, dataBytes.length, true);
    lv.setUint16(26, nameBytes.length, true);
    local.set(nameBytes, 30);
    local.set(dataBytes, 30 + nameBytes.length);
    localParts.push(local);

    const central = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(central.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(10, 0, true); // STORE
    cv.setUint32(20, dataBytes.length, true);
    cv.setUint32(24, dataBytes.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint32(42, offset, true);
    central.set(nameBytes, 46);
    centralParts.push(central);

    offset += local.length;
  }

  const cdOffset = offset;
  const cdSize = centralParts.reduce((s, p) => s + p.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, files.length, true);
  ev.setUint16(10, files.length, true);
  ev.setUint32(12, cdSize, true);
  ev.setUint32(16, cdOffset, true);

  const out = new Uint8Array(cdOffset + cdSize + eocd.length);
  let pos = 0;
  for (const p of [...localParts, ...centralParts, eocd]) {
    out.set(p, pos);
    pos += p.length;
  }
  return out;
}

test("adobePackEngine parses .mogrt ZIP archives, definition.json controls, Lottie JSON, XML projects, and generates .jsx", async () => {
  assert.equal(BUILTIN_ADOBE_TEMPLATES.length, 12);

  const defJson = JSON.stringify({
    capsuleName: "Abertura Promo Reels",
    frameSize: { x: 1080, y: 1920 },
    clientControls: [
      { id: "CTRL_TITLE", type: 2, uiName: { pt_BR: "Título Principal" }, value: { strDB: "SUPER OFERTA" } },
      { id: "CTRL_COLOR", type: 4, uiName: "Cor Destaque", value: [0.22, 0.74, 0.97, 1] },
      { id: "CTRL_MEDIA", type: 7, uiName: "Foto do Produto", canReplaceMedia: true },
    ],
  });

  // 1. Scan & extract from synthetic STORE ZIP (.mogrt)
  const zipBytes = buildSyntheticStoreZip([{ name: "definition.json", content: defJson }]);
  const entries = scanZipEntries(zipBytes);
  assert.equal(entries.length, 1);
  assert.equal(entries[0].name, "definition.json");

  const extractedBytes = await readZipEntryBytes(entries[0]);
  assert.ok(extractedBytes);
  const decodedJson = new TextDecoder().decode(extractedBytes);

  // 2. Parse MOGRT definition.json
  const mogrtTpl = parseMogrtDefinitionJson(decodedJson, "Abertura_Promo.mogrt");
  assert.equal(mogrtTpl.name, "Abertura Promo Reels");
  assert.equal(mogrtTpl.aspectRatio, "9:16");
  assert.equal(mogrtTpl.sourceFormat, "mogrt");
  assert.ok(mogrtTpl.fields.some((f) => f.kind === "text" && f.value === "SUPER OFERTA"));
  assert.ok(mogrtTpl.fields.some((f) => f.kind === "color" && f.value.startsWith("#")));
  assert.ok(mogrtTpl.fields.some((f) => f.kind === "image" && f.label === "Foto do Produto"));

  // 3. Parse Lottie JSON
  const lottieJson = JSON.stringify({
    nm: "Vinheta Podcast 16x9",
    w: 1920,
    h: 1080,
    fr: 30,
    ip: 0,
    op: 210,
    layers: [{ ty: 5, nm: "TITULO_EP", t: { d: { k: [{ s: { t: "EPISÓDIO ESPECIAL" } }] } } }],
    assets: [{ id: "img_0", p: "capa_host.png" }],
  });
  const lottieTpl = parseLottieTemplateJson(lottieJson, "vinheta.json");
  assert.equal(lottieTpl.aspectRatio, "16:9");
  assert.equal(lottieTpl.durationSec, 7);
  assert.ok(lottieTpl.fields.some((f) => f.value === "EPISÓDIO ESPECIAL"));
  assert.ok(lottieTpl.fields.some((f) => f.kind === "image" && f.sourceKey === "img_0"));

  // 4. Parse Premiere/AE XML (.aepx / .prproj)
  const sampleXml = `<PremiereData><Name>Chamada Principal</Name><SourceText>INSCREVA-SE HOJE</SourceText><File>banner_palco.jpg</File></PremiereData>`;
  const xmlTpl = parseAdobeXmlProject(sampleXml, "Evento_Pack.aepx", "aepx");
  assert.equal(xmlTpl.sourceFormat, "aepx");
  assert.ok(xmlTpl.fields.some((f) => f.value === "Chamada Principal"));
  assert.ok(xmlTpl.fields.some((f) => f.value === "INSCREVA-SE HOJE"));
  assert.ok(xmlTpl.fields.some((f) => f.kind === "image" && f.sourceKey === "banner_palco.jpg"));

  // 5. Generate After Effects ExtendScript (.jsx)
  const jsx = buildAfterEffectsExtendScript(mogrtTpl);
  assert.ok(jsx.includes('"CTRL_TITLE": "SUPER OFERTA"'));
  assert.ok(jsx.includes('"CTRL_MEDIA": "imagem_1.png"'));
  assert.ok(jsx.includes("applyCorteVibeTemplateData"));
});

test("mogrtFontPacks exposes all 8 free font links, 8 MOGRT caption styles, font link parser, and pack builder", () => {
  assert.equal(MOGRT_FREE_FONTS.length, 8);
  assert.equal(MOGRT_CAPTION_PACKS.length, 8);

  const mogrtGallery = LETTERING_GALLERY.filter((l) => l.group === "mogrt");
  assert.equal(mogrtGallery.length, 8);
  const mogrtIds = new Set(mogrtGallery.map((l) => l.id));

  for (const pack of MOGRT_CAPTION_PACKS) {
    assert.ok(mogrtIds.has(pack.letteringId), `Missing MOGRT style ${pack.letteringId}`);
    assert.ok(pack.fontIds.length >= 1);
    const tpl = buildAdobeTemplateFromMogrtPack(pack);
    assert.equal(tpl.sourceFormat, "mogrt");
    assert.ok(tpl.fields.some((f) => f.value === pack.samplePhrase));
  }

  assert.equal(sanitizeFontFamilyName("Hanson-Bold_v2.otf"), "Hanson Bold v2");
  assert.equal(sanitizeFontFamilyName("...ttf"), "Fonte Customizada");

  const parsed = parseFontLinksFromText(`
    Download free fonts:
    https://fonts.google.com/specimen/Montserrat
    https://befonts.com/hanson-bold-font.html
    https://www.dafontfree.io/custom-display-font/
    https://example.com/unrelated-page
  `);
  assert.equal(parsed.length, 3);
  assert.equal(parsed[0].name, "Montserrat");
  assert.equal(parsed[1].name, "Hanson Bold");
  assert.equal(parsed[2].name, "Custom Display");
});

test("chartMotionRenderer exposes 6 motion models, smooth keyframes, and white-background Alpha stripping", () => {
  assert.equal(CHART_MOTION_MODELS.length, 6);
  assert.equal(getChartMotionModelById("fatiado-colunas").name, "Colunas em Cascata");

  for (const model of CHART_MOTION_MODELS) {
    const start = computeChartMotionState(0, 6, model.id);
    const mid = computeChartMotionState(1.2, 6, model.id);
    const end = computeChartMotionState(5.5, 6, model.id);
    assert.equal(start.revealProgress, 0);
    assert.ok(mid.revealProgress > 0.3 && mid.revealProgress <= 1);
    assert.equal(end.revealProgress, 1);
    assert.equal(end.sliceProgresses.length, 5);
    assert.ok(end.sliceProgresses.every((p) => p === 1));
  }

  // Test white-background stripping preserves colored bars while making white pixels alpha=0
  const rgba = new Uint8ClampedArray([
    255, 255, 255, 255, // pure white backdrop -> alpha 0
    244, 245, 246, 255, // near-white backdrop -> alpha 0
    56, 189, 248, 255,  // sky-blue chart bar -> stays 255
    250, 204, 21, 255,  // bright yellow chart bar -> stays 255
  ]);
  const stripped = stripNearWhitePixels(rgba);
  assert.equal(stripped[3], 0);
  assert.equal(stripped[7], 0);
  assert.equal(stripped[11], 255);
  assert.equal(stripped[15], 255);
});

test("chartGalleryCatalog and pack gallery filters expose all 20 reference chart models and 12 pack models cleanly", () => {
  assert.equal(CHART_GALLERY_MODELS.length, 20);
  assert.equal(CHART_GALLERY_CATEGORIES.length, 5);
  assert.equal(filterChartGalleryModels("Todos").length, 20);
  assert.equal(filterChartGalleryModels("Barras & Colunas").length, 5);
  assert.equal(filterChartGalleryModels("Pizza & Anéis").length, 5);
  assert.equal(filterChartGalleryModels("Linhas & Curvas").length, 5);
  assert.equal(filterChartGalleryModels("3D & Infográficos").length, 5);

  for (const model of CHART_GALLERY_MODELS) {
    assert.equal(normalizeChartType(model.id), model.id);
    assert.equal(getChartGalleryModelById(model.id).id, model.id);
  }
  assert.equal(normalizeChartType("desconhecido"), "bar");

  assert.equal(filterPackTemplates(BUILTIN_ADOBE_TEMPLATES, "Todos").length, 12);
  assert.equal(filterPackTemplates(BUILTIN_ADOBE_TEMPLATES, "9:16").length, 6);
  assert.equal(filterPackTemplates(BUILTIN_ADOBE_TEMPLATES, "16:9").length, 3);
  assert.equal(filterPackTemplates(BUILTIN_ADOBE_TEMPLATES, "1:1").length, 3);
  assert.equal(filterPackTemplates(BUILTIN_ADOBE_TEMPLATES, "Importados").length, 0);
});

test("billingEngine validates prices, computes annual savings, blocks unsafe URLs, and supports Pro/Agency access", () => {
  assert.equal(canAccessModel("pro", "free"), false);
  assert.equal(canAccessModel("pro", "pro"), true);
  assert.equal(canAccessModel("pro", "agency"), true);
  assert.equal(isPaidPlan("free"), false);
  assert.equal(isPaidPlan("pro"), true);
  assert.equal(isPaidPlan("agency"), true);
  assert.equal(getPlanDisplayLabel("agency"), "Agência");
  assert.ok(formatBrl(49.9).includes("49,90"));

  const annualPro = getCheckoutSummaryForSelection(DEFAULT_BILLING_CONFIG, "pro", "annual");
  assert.equal(annualPro.amountBrl, 358.8);
  assert.equal(annualPro.monthlyEquivalentBrl, 29.9);
  assert.equal(annualPro.annualDiscountPct, 40);

  const valid = validateBillingConfigDraft({
    ...DEFAULT_BILLING_CONFIG,
    providerName: "Mercado Pago",
    proMonthlyCheckoutUrl: "https://mpago.la/cortevibe-pro",
    pixKey: "pagamentos@cortevibe.com.br",
  });
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.value.proMonthlyCheckoutUrl, "https://mpago.la/cortevibe-pro");
  }

  const invalid = validateBillingConfigDraft({
    ...DEFAULT_BILLING_CONFIG,
    proAnnualCheckoutUrl: "javascript:alert(1)",
  });
  assert.equal(invalid.ok, false);

  assert.equal(isBootstrapAdminEmail("orlovics@gmail.com", true), true);
  assert.equal(isBootstrapAdminEmail("orlovics@gmail.com", false), false);
});




