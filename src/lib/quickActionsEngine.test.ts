import test from "node:test";
import assert from "node:assert/strict";
import JSZip from "jszip";
import {
  applyActiveWordHighlights,
  applyDynamicPacingCuts,
  auditProjectQuality,
  buildAgentProjectBriefMarkdown,
  buildJumpCutsFromSpeechSegments,
  buildSkillAiContext,
  buildSkillPackageFromFiles,
  compactCaptionsToOneLine,
  CORTEVIBE_FORMAT_MODES,
  DEFAULT_CREATOR_PROFILE,
  endsWithWeakConnector,
  extractPromptButtonsFromDocs,
  isSupportedSkillTextFile,
  QUICK_ACTIONS_CATALOG,
  sanitizeSkillPath,
  splitPhraseIntoCleanLines,
} from "./quickActionsEngine";
import { detectSilenceJumpCuts } from "./audioAnalysis";
import { loadSkillFromZipBuffer } from "./skillArchiveLoader";
import type { VideoProjectState } from "./types";

test("splitPhraseIntoCleanLines caps lines at 5 words and avoids dangling Portuguese connectors", () => {
  const chunks = splitPhraseIntoCleanLines(
    "Você precisa organizar o roteiro de vendas para o cliente entender",
    5
  );
  assert.ok(chunks.length >= 2);
  for (const chunk of chunks) {
    assert.ok(chunk.split(/\s+/).length <= 5, `chunk too long: ${chunk}`);
  }
  // Non-final chunks must not end on weak connectors like "de", "para", "o"
  for (let i = 0; i < chunks.length - 1; i++) {
    assert.equal(endsWithWeakConnector(chunks[i]), false, `dangling connector in: ${chunks[i]}`);
  }
});

test("compactCaptionsToOneLine splits long captions and preserves monotonically increasing timestamps", () => {
  const compacted = compactCaptionsToOneLine(
    [
      {
        id: "h1",
        timestampSec: 0,
        endSec: 6,
        phrase: "A maioria das empresas perde clientes porque demora demais para responder",
        highlightWords: "perde clientes",
        kicker: "",
        reason: "",
      },
    ],
    20,
    5
  );
  assert.ok(compacted.length >= 3);
  for (let i = 0; i < compacted.length; i++) {
    assert.ok(compacted[i].phrase.split(/\s+/).length <= 5);
    assert.ok((compacted[i].endSec ?? 0) > compacted[i].timestampSec);
    if (i > 0) {
      assert.ok(compacted[i].timestampSec >= compacted[i - 1].timestampSec);
    }
  }
});

test("applyDynamicPacingCuts breaks static segments longer than 4s into <= 4s visual steps", () => {
  const cuts = applyDynamicPacingCuts(
    [
      {
        id: "c1",
        startSec: 0,
        endSec: 15,
        label: "Abertura",
        action: "Plano fixo",
        pacing: "Lento",
      },
    ],
    15,
    4
  );
  assert.equal(cuts.length, 4);
  for (const cut of cuts) {
    assert.ok(cut.endSec - cut.startSec <= 4.01);
  }
  assert.equal(cuts[0].startSec, 0);
  assert.equal(cuts[cuts.length - 1].endSec, 15);
});

test("auditProjectQuality flags long captions and slow cuts, then passes after instant fixes", () => {
  const project: VideoProjectState = {
    modelId: "cortes-ritmo",
    videoTitle: "Teste",
    videoUrl: null,
    videoDurationSec: 24,
    isDemoVideo: true,
    transcript: "Texto de teste para auditoria.",
    summary: "Resumo",
    cuts: [
      { id: "c1", startSec: 0, endSec: 12, label: "Bloco 1", action: "Fixo", pacing: "Normal" },
    ],
    highlights: [
      {
        id: "hl1",
        timestampSec: 0,
        endSec: 5,
        phrase: "Esta frase aqui tem bem mais de cinco palavras no total",
        highlightWords: "cinco palavras",
        kicker: "",
        reason: "",
      },
    ],
    activeHighlightId: "hl1",
    activeLetteringId: "impacto-amarelo",
  };

  const before = auditProjectQuality(project);
  assert.ok(before.warningCount >= 2);
  assert.ok(before.items.some((i) => i.id === "captions-length" && i.status === "corrigir"));
  assert.ok(before.items.some((i) => i.id === "pacing-4s" && i.status === "atencao"));

  const fixedProject: VideoProjectState = {
    ...project,
    highlights: compactCaptionsToOneLine(project.highlights, project.videoDurationSec, 5),
    cuts: applyDynamicPacingCuts(project.cuts, project.videoDurationSec, 4),
  };

  const after = auditProjectQuality(fixedProject);
  assert.equal(after.warningCount, 0);
});

test("sanitizeSkillPath blocks zip-slip and isSupportedSkillTextFile ignores binaries and __MACOSX", () => {
  assert.equal(sanitizeSkillPath("../../../etc/passwd"), "etc/passwd");
  assert.equal(sanitizeSkillPath("\\pasta\\sub\\SKILL.md"), "pasta/sub/SKILL.md");
  assert.equal(isSupportedSkillTextFile("minha-skill/SKILL.md"), true);
  assert.equal(isSupportedSkillTextFile("minha-skill/prompts.json"), true);
  assert.equal(isSupportedSkillTextFile("__MACOSX/minha-skill/._SKILL.md"), false);
  assert.equal(isSupportedSkillTextFile("minha-skill/scripts/rodar.py"), false);
  assert.equal(isSupportedSkillTextFile("minha-skill/scripts/exec.mjs"), false);
});

test("extractPromptButtonsFromDocs parses markdown sections into 1-click prompt buttons", () => {
  const buttons = extractPromptButtonsFromDocs([
    {
      path: "guia/PROMPTS.md",
      name: "PROMPTS.md",
      sizeBytes: 300,
      content: `# Guia de Prompts\n\n## 1. Abertura de impacto\nCrie três ganchos curtos para os primeiros três segundos sem repetir a fala.\n\n## 2. Revisão final\n\`\`\`\nVerifique legendas, ritmo visual de até 4 segundos e alinhamento de corte.\n\`\`\`\n`,
    },
  ]);
  assert.equal(buttons.length, 2);
  assert.equal(buttons[0].title, "Abertura de impacto");
  assert.equal(buttons[1].title, "Revisão final");
  assert.ok(buttons[1].promptText.includes("ritmo visual"));
});

test("loadSkillFromZipBuffer unpacks real .zip archive with nested folders and skips scripts", async () => {
  const zip = new JSZip();
  zip.file(
    "minha-skill-pro/SKILL.md",
    `---\nname: "Skill de Reels Pro"\ndescription: "Fluxo completo de roteiro e cortes rápidos"\n---\n\n## Gerar Gancho Forte\nEscreva três opções de abertura com alto contraste nos primeiros 3 segundos.\n`
  );
  zip.file(
    "minha-skill-pro/referencias/01-ritmo.md",
    `# Ritmo Dinâmico\nMantenha trocas de plano a cada 4 segundos e legenda limpa em uma linha com até 5 palavras.\n`
  );
  zip.file("minha-skill-pro/scripts/nao-importar.py", "print('skip me')");
  zip.file("__MACOSX/minha-skill-pro/._SKILL.md", "macos junk");

  const buffer = await zip.generateAsync({ type: "uint8array" });
  const result = await loadSkillFromZipBuffer(buffer, "minha-skill-pro.zip");

  assert.equal(result.importedCount, 2);
  assert.equal(result.skippedCount, 2);
  assert.equal(result.skill.name, "Skill de Reels Pro");
  assert.equal(result.skill.sourceType, "zip");
  assert.ok(result.skill.promptButtons.some((b) => b.title === "Gerar Gancho Forte"));

  const aiCtx = buildSkillAiContext(result.skill, {
    ...DEFAULT_CREATOR_PROFILE,
    niche: "Marketing digital",
    cta: "Comente EU QUERO",
  });
  assert.ok(aiCtx.includes("Marketing digital"));
  assert.ok(aiCtx.includes("Skill de Reels Pro"));
});

test("buildSkillPackageFromFiles handles fallback name cleanly", () => {
  const pkg = buildSkillPackageFromFiles({
    name: "meu_pacote-edicao.zip",
    sourceType: "folder",
    docs: [
      {
        path: "meu_pacote/guia.md",
        name: "guia.md",
        sizeBytes: 120,
        content: "## Checklist de publicação\nConfira áudio limpo, legenda legível em uma linha e CTA final claro.",
      },
    ],
  });
  assert.equal(pkg.name, "meu pacote edicao");
  assert.equal(pkg.promptButtons.length, 1);
});

test("detectSilenceJumpCuts removes dead pauses while keeping natural 0.1s breathing margin", () => {
  const sampleRate = 8000;
  const totalSec = 6;
  const samples = new Float32Array(sampleRate * totalSec);
  // Speech 0.0s - 1.5s, silence 1.5s - 3.5s (2s pause), speech 3.5s - 5.5s
  for (let i = 0; i < samples.length; i++) {
    const t = i / sampleRate;
    const isSpeech = (t >= 0.1 && t <= 1.5) || (t >= 3.5 && t <= 5.4);
    samples[i] = isSpeech ? Math.sin(2 * Math.PI * 240 * t) * 0.45 : 0.0005;
  }

  const analysis = detectSilenceJumpCuts(samples, sampleRate, {
    minSilenceSec: 0.45,
    breathMarginSec: 0.1,
  });

  assert.equal(analysis.segments.length, 2);
  assert.ok(analysis.totalSilenceRemovedSec > 1.5);
  assert.ok(analysis.segments[0].endSec <= 1.65);
  assert.ok(analysis.segments[1].startSec >= 3.35);

  const cuts = buildJumpCutsFromSpeechSegments(analysis.segments, totalSec);
  assert.equal(cuts.length, 2);
  assert.equal(cuts[0].pacing, "Corte de pausa (0,1s)");
});

test("applyActiveWordHighlights selects strongest content word without trailing punctuation", () => {
  const out = applyActiveWordHighlights([
    {
      id: "h1",
      timestampSec: 0,
      endSec: 2.5,
      phrase: "Pare de perder clientes hoje!",
      highlightWords: "",
      kicker: "",
      reason: "",
    },
  ]);
  assert.equal(out[0].highlightWords, "clientes");
});

test("CorteVibe Agent exposes 7 format modes, 20 original actions, and clean CorteVibe brief export", () => {
  assert.equal(CORTEVIBE_FORMAT_MODES.length, 7);
  assert.equal(QUICK_ACTIONS_CATALOG.length, 20);

  const brief = buildAgentProjectBriefMarkdown({
    project: {
      modelId: "cortes-ritmo",
      videoTitle: "Lançamento CorteVibe",
      videoUrl: null,
      videoDurationSec: 38,
      isDemoVideo: true,
      transcript: "Teste",
      summary: "",
      cuts: [],
      highlights: [
        {
          id: "b1",
          timestampSec: 0,
          endSec: 3,
          phrase: "Transforme vídeos em minutos",
          highlightWords: "Transforme",
          kicker: "",
          reason: "",
        },
      ],
      activeHighlightId: "b1",
      activeLetteringId: "faixa-recorte",
    },
    profile: { ...DEFAULT_CREATOR_PROFILE, niche: "Educação" },
    formatMode: CORTEVIBE_FORMAT_MODES[0],
    latestResult: null,
    auditReport: null,
  });

  assert.ok(brief.includes("# Plano de Produção — CorteVibe Studio"));
  assert.ok(brief.includes("Reels / TikTok (9:16)"));
  assert.ok(!brief.toLowerCase().includes("editron"));
});

test("sanitizePublishedButtonId enforces Firestore-safe IDs and inferButtonCategory classifies accurately", async () => {
  const { inferButtonCategory, sanitizePublishedButtonId } = await import(
    "./publishedButtonsHelpers"
  );

  const safeId = sanitizePublishedButtonId("Pacote CorteVibe / Ação #1: Gancho Rápido! 🚀", 0);
  assert.match(safeId, /^[a-zA-Z0-9_-]{1,64}$/);
  assert.ok(safeId.includes("pacote-cortevibe"));

  const fallbackId = sanitizePublishedButtonId("!!!", 2);
  assert.match(fallbackId, /^[a-zA-Z0-9_-]{1,64}$/);

  assert.equal(inferButtonCategory("Criar 3 ganchos fortes", "Abertura para retenção"), "ganchos");
  assert.equal(inferButtonCategory("Legenda 1 linha", "Ajustar tipografia e palavra ativa"), "legendas");
  assert.equal(inferButtonCategory("Remover pausas", "Corte de respiro em vídeo bruto"), "montagem");
  assert.equal(inferButtonCategory("Copy de oferta", "Escrever roteiro de anúncio com CTA"), "roteiro");
  assert.equal(inferButtonCategory("Auditoria final", "Revisão técnica antes de exportar"), "revisao");
  assert.equal(inferButtonCategory("Efeito 3D visual", "Animação cinética com B-roll"), "motion");
});


