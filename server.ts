import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import JSZip from "jszip";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";
import { isSafeExportRelativePath } from "./src/lib/projectExportFilter.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const ADMIN_EMAIL = "orlovics@gmail.com";

function getFirebaseWebApiKey(): string | null {
  try {
    const cfgPath = path.resolve(__dirname, "firebase-applet-config.json");
    const raw = fs.readFileSync(cfgPath, "utf8");
    const parsed = JSON.parse(raw) as { apiKey?: unknown };
    return typeof parsed.apiKey === "string" && parsed.apiKey.trim()
      ? parsed.apiKey.trim()
      : null;
  } catch {
    return null;
  }
}

async function verifyAdminBearerToken(
  authHeader: string | undefined
): Promise<{ ok: true; email: string } | { ok: false; status: number; error: string }> {
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return {
      ok: false,
      status: 401,
      error: "Autenticação obrigatória. Entre com sua conta administradora no CorteVibe.",
    };
  }
  const idToken = authHeader.slice("Bearer ".length).trim();
  if (!idToken || idToken.length > 4096) {
    return { ok: false, status: 401, error: "Token de sessão inválido." };
  }
  const apiKey = getFirebaseWebApiKey();
  if (!apiKey) {
    return { ok: false, status: 503, error: "Configuração do Firebase indisponível no servidor." };
  }
  try {
    const lookupRes = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!lookupRes.ok) {
      return {
        ok: false,
        status: 401,
        error: "Sessão expirada. Saia e entre novamente com sua conta Google administradora.",
      };
    }
    const payload = (await lookupRes.json()) as {
      users?: Array<{ email?: string; emailVerified?: boolean }>;
    };
    const user = payload.users?.[0];
    const email = (user?.email ?? "").trim().toLowerCase();
    if (!user || !user.emailVerified || email !== ADMIN_EMAIL) {
      return {
        ok: false,
        status: 403,
        error: "Acesso restrito exclusivamente à conta administradora do CorteVibe.",
      };
    }
    return { ok: true, email };
  } catch {
    return {
      ok: false,
      status: 502,
      error: "Não foi possível validar sua sessão administrativa agora. Tente novamente.",
    };
  }
}

function collectSafeProjectFiles(rootDir: string, currentDir = rootDir, acc: string[] = []): string[] {
  const entries = fs.readdirSync(currentDir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.isSymbolicLink()) continue;
    const fullPath = path.resolve(currentDir, entry.name);
    if (!fullPath.startsWith(rootDir + path.sep)) continue;
    const relPosix = path.relative(rootDir, fullPath).replace(/\\/g, "/");
    if (entry.isDirectory()) {
      const top = relPosix.split("/")[0];
      if (top === "src" || top === "public") {
        collectSafeProjectFiles(rootDir, fullPath, acc);
      }
    } else if (entry.isFile() && isSafeExportRelativePath(relPosix)) {
      acc.push(relPosix);
    }
  }
  return acc;
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

const FALLBACK_MODELS = ["gemini-4-hydrogen", "gemini-3.5-flash-lite"] as const;

function isTransientError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? "");
  return (
    msg.includes("503") ||
    msg.includes("UNAVAILABLE") ||
    msg.includes("high demand") ||
    msg.includes("429") ||
    msg.includes("overloaded") ||
    msg.includes("DEADLINE_EXCEEDED") ||
    msg.includes("404") ||
    msg.includes("NOT_FOUND")
  );
}

function formatServerAiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err ?? "");
  if (raw.includes("503") || raw.includes("UNAVAILABLE") || raw.includes("high demand")) {
    return {
      status: 503,
      message:
        "O servidor de IA está com pico temporário de acessos no momento. Aguarde alguns segundos e clique novamente para gerar.",
    };
  }
  if (raw.includes("429") || raw.includes("RESOURCE_EXHAUSTED")) {
    return {
      status: 429,
      message:
        "Limite temporário de requisições da IA atingido. Aguarde instantes ou verifique sua chave em Settings > Secrets.",
    };
  }
  if (raw.includes("403") || raw.includes("PERMISSION_DENIED") || raw.includes("API_KEY_INVALID")) {
    return {
      status: 403,
      message:
        "Chave da API Gemini inválida ou sem permissão. Verifique Settings > Secrets.",
    };
  }
  return {
    status: 500,
    message: "Não foi possível concluir a geração com IA agora. Tente novamente em instantes.",
  };
}

async function generateWithRetryAndFallback(
  ai: GoogleGenAI,
  params: {
    contents: unknown;
    config: Record<string, unknown>;
  }
) {
  let lastError: unknown;
  for (const model of FALLBACK_MODELS) {
    const thinkingLevel =
      model === "gemini-3.5-flash-lite" ? ThinkingLevel.MINIMAL : ThinkingLevel.LOW;
    try {
      return await ai.models.generateContent({
        model,
        contents: params.contents as never,
        config: {
          ...params.config,
          thinkingConfig: { thinkingLevel },
        } as never,
      });
    } catch (err) {
      lastError = err;
      if (!isTransientError(err)) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 400));
    }
  }
  throw lastError;
}

async function transcribeAudioTrack(
  ai: GoogleGenAI,
  audioBase64: string,
  audioMimeType: string,
  durationSec: number
): Promise<string> {
  const audioPart = {
    inlineData: {
      mimeType: audioMimeType,
      data: audioBase64,
    },
  };
  const promptPart = {
    text: `Transcreva fielmente em português do Brasil (ou no idioma original falado) CADA frase falada neste áudio de ${durationSec.toFixed(1)} segundos, do início ao fim.
FORMATO OBRIGATÓRIO — UMA LINHA POR FRASE CURTA (3 a 9 palavras por linha), com o segundo EXATO de início e fim no formato [MM:SS.S - MM:SS.S]:
[00:00.2 - 00:02.6] Primeira frase exata falada aqui
[00:02.7 - 00:05.4] Segunda frase exata falada aqui

REGRAS:
- Comece exatamente no segundo em que a primeira palavra é pronunciada (não pule o começo do vídeo!).
- Preserve exclamações e momentos de empolgação na voz.
- Todos os tempos devem estar rigorosamente entre 00:00.0 e 00:${String(Math.min(59, Math.floor(durationSec))).padStart(2, "0")}.${Math.round((durationSec % 1) * 10)}.
- Retorne SOMENTE as linhas transcritas com timestamps, sem explicações extras.`,
  };

  for (const transcribeModel of ["gemini-3.5-transcribe", "gemini-4-hydrogen", "gemini-3.5-flash-lite"] as const) {
    try {
      const config =
        transcribeModel === "gemini-4-hydrogen"
          ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
          : transcribeModel === "gemini-3.5-flash-lite"
            ? { thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL } }
            : undefined;
      const res = await ai.models.generateContent({
        model: transcribeModel,
        contents: { parts: [audioPart, promptPart] },
        ...(config ? { config } : {}),
      });
      const text = (res.text ?? "").trim();
      if (text.length > 0) return text;
    } catch (err) {
      if (!isTransientError(err) && transcribeModel !== "gemini-3.5-transcribe") {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 350));
    }
  }
  return "";
}

function normalizeHighlightsTiming(
  rawHighlights: unknown,
  maxDuration: number
): Array<Record<string, unknown>> {
  if (!Array.isArray(rawHighlights)) return [];
  const cleaned = rawHighlights
    .map((item) => {
      const h = (item ?? {}) as Record<string, unknown>;
      const phrase = String(h.phrase ?? "").trim();
      if (!phrase) return null;
      const rawStart = Number(h.timestampSec);
      const start = Number.isFinite(rawStart)
        ? Math.max(0, Math.min(Math.max(0, maxDuration - 0.4), Math.round(rawStart * 100) / 100))
        : 0;
      const rawEnd = Number(h.endSec);
      const end =
        Number.isFinite(rawEnd) && rawEnd > start
          ? Math.min(maxDuration, Math.round(rawEnd * 100) / 100)
          : Math.min(maxDuration, Math.round((start + 3.2) * 100) / 100);
      return {
        ...h,
        timestampSec: start,
        endSec: Math.max(start + 0.4, end),
        phrase,
        highlightWords: String(h.highlightWords ?? "").trim(),
        kicker: "",
        emotion: "",
        reason: "",
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null)
    .sort((a, b) => a.timestampSec - b.timestampSec);

  // Prevent overlapping windows so subtitles transition cleanly on the exact word
  for (let i = 0; i < cleaned.length - 1; i++) {
    const nextStart = cleaned[i + 1].timestampSec;
    if (cleaned[i].endSec > nextStart && nextStart > cleaned[i].timestampSec + 0.25) {
      cleaned[i].endSec = Math.round(nextStart * 100) / 100;
    }
  }
  return cleaned;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "30mb" }));

  // Lightweight health check for cloud hosts (Render, Cloud Run, etc.)
  app.get("/api/health", (_req, res) => {
    return res.status(200).json({ ok: true, service: "cortevibe-studio" });
  });

  // Admin-only clean project ZIP export (verified server-side via Firebase ID token)
  app.get("/api/admin/export-project-zip", async (req, res) => {
    const authCheck = await verifyAdminBearerToken(req.headers.authorization);
    if (!authCheck.ok) {
      return res.status(authCheck.status).json({ error: authCheck.error });
    }
    try {
      const rootDir = path.resolve(__dirname);
      const files = collectSafeProjectFiles(rootDir);
      const zip = new JSZip();
      for (const relPosix of files) {
        const absPath = path.resolve(rootDir, relPosix);
        if (!absPath.startsWith(rootDir + path.sep)) continue;
        zip.file(relPosix, fs.readFileSync(absPath));
      }
      const buffer = await zip.generateAsync({
        type: "nodebuffer",
        compression: "DEFLATE",
        compressionOptions: { level: 6 },
      });
      res.setHeader("Content-Type", "application/zip");
      res.setHeader(
        "Content-Disposition",
        'attachment; filename="cortevibe-studio-github-render.zip"'
      );
      res.setHeader("Cache-Control", "no-store");
      return res.status(200).send(buffer);
    } catch (err) {
      console.error("[/api/admin/export-project-zip]", err instanceof Error ? err.message : err);
      return res.status(500).json({
        error: "Não foi possível gerar o pacote .zip do projeto agora.",
      });
    }
  });

  // Endpoint 1: Analyze uploaded video audio + keyframes + context according to chosen editing model
  app.post("/api/ai/analyze", async (req, res) => {
    try {
      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error:
            "Chave da API Gemini não configurada no servidor. Verifique Settings > Secrets para ativar a geração com IA.",
        });
      }

      const {
        modelName,
        modelRules,
        letteringName,
        videoTitle,
        transcriptOrContext,
        durationSeconds,
        audioBase64,
        audioMimeType,
        energyPeaksSec,
        keyframes,
        keyframeBase64,
        keyframeMimeType,
      } = req.body ?? {};

      if (!modelName || typeof modelName !== "string") {
        return res.status(400).json({ error: "Selecione um modelo de edição antes de analisar." });
      }

      const hasAudio =
        typeof audioBase64 === "string" &&
        audioBase64.length > 100 &&
        typeof audioMimeType === "string" &&
        (audioMimeType.startsWith("audio/") || audioMimeType.startsWith("video/"));

      const userContext =
        typeof transcriptOrContext === "string" ? transcriptOrContext.trim() : "";

      if (!hasAudio && !userContext) {
        return res.status(400).json({
          error:
            "Envie um vídeo com áudio ou descreva a fala/roteiro para a IA criar as frases de impacto e o lettering.",
        });
      }

      const clampedDuration = Math.min(
        60,
        Math.max(1, Math.round((Number(durationSeconds) || 30) * 10) / 10)
      );

      // Stage 1: Real verbatim timestamped transcription of the attached video's audio
      let transcribedSpeech = "";
      if (hasAudio) {
        transcribedSpeech = await transcribeAudioTrack(
          ai,
          audioBase64,
          audioMimeType,
          clampedDuration
        );
      }

      const peaksList = Array.isArray(energyPeaksSec)
        ? energyPeaksSec
            .map((n: unknown) => Number(n))
            .filter((n: number) => Number.isFinite(n) && n >= 0 && n <= clampedDuration)
        : [];

      const hasTimestampedTranscript = /\d{1,2}:\d{2}/.test(transcribedSpeech);

      const sourceSpeechBlock = hasAudio
        ? `TRANSCRIÇÃO REAL COM TIMESTAMPS EXTRAÍDA DO ÁUDIO DO VÍDEO ANEXADO:
${transcribedSpeech || "(ouça diretamente o arquivo de áudio anexo para extrair exatamente as falas reais com segundos exatos)"}

PICOS DE EMPOLGAÇÃO / ENERGIA VOCAL DETECTADOS NO ÁUDIO (segundos):
${peaksList.length > 0 ? peaksList.map((s: number) => `${s}s`).join(", ") : "Identificar diretamente pela entonação e energia da voz"}
${userContext ? `\nOBSERVAÇÕES ADICIONAIS DO USUÁRIO:\n${userContext}` : ""}`
        : `ROTEIRO / FALA FORNECIDA PELO USUÁRIO:\n${userContext}`;

      const promptText = `Você é um diretor de edição de vídeo curto (estilo OpusClip) especializado em legendar fielmente a fala real do vídeo com sincronia exata de áudio e destacar as frases de maior IMPACTO ou EMPOLGAÇÃO no lettering.

MODELO DE EDIÇÃO ESCOLHIDO: ${modelName}
REGRAS DO MODELO: ${Array.isArray(modelRules) ? modelRules.join(" | ") : String(modelRules ?? "")}
ESTILO DE LETTERING ESCOLHIDO: ${letteringName || "Palestra Ouro"}
TÍTULO DO VÍDEO: ${videoTitle || "Vídeo anexado"}
DURAÇÃO EXATA DO ÁUDIO ANALISADO: ${clampedDuration.toFixed(1)} segundos (limite máximo 60s)

${sourceSpeechBlock}

REGRAS CRÍTICAS E OBRIGATÓRIAS:
1. FIDELIDADE E SINCRONIA TOTAL COM O ÁUDIO: Gere em highlights TODAS as falas principais do vídeo em ordem cronológica (de 4 até 16 blocos curtos de legenda cobrindo do início da primeira fala até o final do áudio), preservando EXATAMENTE os segundos decimais de início (timestampSec) e término (endSec) da transcrição real! NUNCA desloque timestamps e NUNCA invente frases que não foram ditas no vídeo!
2. APENAS O TEXTO LIMPO NA LEGENDA: Em cada bloco de highlights, retorne APENAS o texto falado limpo em phrase e as 1 a 3 palavras mais marcantes ditas naquele trecho em highlightWords para receberem cor de destaque no lettering. NÃO adicione rótulos de emoção, tipo de expressão, categoria ou tema da fala (ex.: nunca inclua "Empolgação", "Impacto", "Abertura", "Virada" no texto).
3. SEM SOBREPOSIÇÃO: Garanta que cada bloco termine no máximo no timestampSec do próximo bloco (0 <= timestampSec < endSec <= ${clampedDuration.toFixed(1)}).
4. TRANSCRIÇÃO LIMPA: Retorne em transcript o texto completo fiel das falas reais do vídeo (sem colchetes de timestamp, legível para o usuário).
5. CORTES, CARD SOCIAL E GRÁFICO: Gere de 4 a 6 cortes (cuts) cobrindo 0s até ${clampedDuration.toFixed(1)}s, 1 card de impacto (socialCard) usando a frase MAIS forte dita no vídeo, e 1 tabela/gráfico (dataViz) coerente com o assunto real do vídeo.`;

      const parts: Array<Record<string, unknown>> = [];

      // Only attach raw audio in Stage 2 if Stage 1 did not already produce a timestamped verbatim transcript
      // (avoids sending 3MB WAV twice, cutting latency in half and preventing timeouts)
      if (hasAudio && !hasTimestampedTranscript) {
        parts.push({
          inlineData: {
            mimeType: audioMimeType,
            data: audioBase64,
          },
        });
      }

      // Attach at most 1 lightweight keyframe for visual context
      if (Array.isArray(keyframes) && keyframes.length > 0) {
        const frame = keyframes[0];
        if (
          frame &&
          typeof frame.data === "string" &&
          frame.data.length > 50 &&
          typeof frame.mimeType === "string" &&
          frame.mimeType.startsWith("image/")
        ) {
          parts.push({
            inlineData: {
              mimeType: frame.mimeType,
              data: frame.data,
            },
          });
        }
      } else if (
        typeof keyframeBase64 === "string" &&
        keyframeBase64.length > 50 &&
        typeof keyframeMimeType === "string" &&
        keyframeMimeType.startsWith("image/")
      ) {
        parts.push({
          inlineData: {
            mimeType: keyframeMimeType,
            data: keyframeBase64,
          },
        });
      }

      parts.push({ text: promptText });

      const response = await generateWithRetryAndFallback(ai, {
        contents: { parts },
        config: {
          systemInstruction:
            "Responda exclusivamente em JSON válido seguindo o schema fornecido. Mantenha sincronia exata entre timestampSec/endSec e os momentos reais falados no áudio.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              transcript: {
                type: Type.STRING,
                description: "Transcrição fiel das falas reais do vídeo anexado.",
              },
              summary: {
                type: Type.STRING,
                description: "Resumo editorial da edição em 1 frase baseada no conteúdo real do vídeo.",
              },
              cuts: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    startSec: { type: Type.NUMBER },
                    endSec: { type: Type.NUMBER },
                    label: { type: Type.STRING },
                    action: { type: Type.STRING },
                    pacing: { type: Type.STRING },
                  },
                  required: ["startSec", "endSec", "label", "action", "pacing"],
                },
              },
              highlights: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    timestampSec: { type: Type.NUMBER },
                    endSec: { type: Type.NUMBER },
                    phrase: { type: Type.STRING },
                    highlightWords: { type: Type.STRING },
                  },
                  required: [
                    "timestampSec",
                    "endSec",
                    "phrase",
                    "highlightWords",
                  ],
                },
              },
              socialCard: {
                type: Type.OBJECT,
                properties: {
                  kicker: { type: Type.STRING },
                  quote: { type: Type.STRING },
                  highlightWords: { type: Type.STRING },
                  author: { type: Type.STRING },
                  recommendedSec: { type: Type.NUMBER },
                  postCaption: { type: Type.STRING },
                },
                required: ["kicker", "quote", "highlightWords", "author", "recommendedSec", "postCaption"],
              },
              dataViz: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  subtitle: { type: Type.STRING },
                  recommendedChartType: { type: Type.STRING },
                  unit: { type: Type.STRING },
                  columns: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  rows: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        label: { type: Type.STRING },
                        primary: { type: Type.NUMBER },
                        secondary: { type: Type.NUMBER },
                        note: { type: Type.STRING },
                      },
                      required: ["label", "primary", "secondary", "note"],
                    },
                  },
                },
                required: ["title", "subtitle", "recommendedChartType", "unit", "columns", "rows"],
              },
            },
            required: ["transcript", "summary", "cuts", "highlights", "socialCard", "dataViz"],
          },
        },
      });

      const raw = (response.text ?? "").trim();
      if (!raw) {
        return res.status(502).json({ error: "A IA retornou uma resposta vazia. Tente novamente." });
      }
      const parsed = JSON.parse(raw);
      parsed.highlights = normalizeHighlightsTiming(parsed.highlights, clampedDuration);

      if ((!parsed.transcript || !String(parsed.transcript).trim()) && transcribedSpeech) {
        parsed.transcript = transcribedSpeech.replace(/\[\d{1,2}:\d{2}[^\]]*\]\s*/g, "").trim();
      }
      return res.json(parsed);
    } catch (err: unknown) {
      const formatted = formatServerAiError(err);
      console.error("[/api/ai/analyze]", err instanceof Error ? err.message : err);
      return res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Endpoint 2: Dedicated AI Table & Infographic Chart generator
  app.post("/api/ai/data-viz", async (req, res) => {
    try {
      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error:
            "Chave da API Gemini não configurada no servidor. Verifique Settings > Secrets para ativar a geração com IA.",
        });
      }

      const { prompt, chartType, imageBase64, imageMimeType } = req.body ?? {};
      const hasImage =
        typeof imageBase64 === "string" &&
        imageBase64.length > 50 &&
        typeof imageMimeType === "string" &&
        imageMimeType.startsWith("image/");
      const cleanPrompt = typeof prompt === "string" ? prompt.trim() : "";

      if (!hasImage && !cleanPrompt) {
        return res.status(400).json({
          error: "Informe os dados ou envie uma imagem de gráfico para gerar a tabela estruturada.",
        });
      }

      const validChartTypesList =
        "bar, segmented-blocks, arrow-bars, horizontal, stacked-horizontal, donut, pie-exploded, nightingale, concentric-rings, area, line-nodes, lollipop-curve, combo-bar-line, triangle-peaks, radial, funnel, pyramid, isometric-3d, cylinders-3d, radar-blob";
      const instructionText = hasImage
        ? `Analise a imagem do gráfico enviado pelo usuário e extraia fielmente o título, subtítulo, unidade, nomes das colunas e todos os valores numéricos visíveis para preencher uma tabela editável em português do Brasil.
${cleanPrompt ? `Instrução extra do usuário: "${cleanPrompt}"` : ""}
Tipo de gráfico mais próximo (tipos válidos: ${validChartTypesList}): escolha o mais fiel à imagem ou use ${chartType || "bar"}.
Forneça entre 3 e 8 linhas com os valores reais lidos do gráfico, 4 nomes de colunas (Categoria, Série Principal, Série Comparativa, Observação) e unidade clara.`
        : `Crie uma tabela estruturada e um conjunto de dados limpo para gráfico infográfico em português do Brasil com base no pedido:
"${cleanPrompt}"
Tipo de gráfico preferido pelo usuário: ${chartType || "bar"} (tipos válidos: ${validChartTypesList}).
Forneça entre 4 e 6 linhas com valores numéricos coerentes e realistas, 4 nomes de colunas (Categoria, Série Principal, Série Comparativa, Observação) e unidade clara (ex: %, R$, min, visualizações).`;

      const contents = hasImage
        ? {
            parts: [
              { inlineData: { mimeType: imageMimeType, data: imageBase64 } },
              { text: instructionText },
            ],
          }
        : instructionText;

      const response = await generateWithRetryAndFallback(ai, {
        contents,
        config: {
          systemInstruction:
            "Responda estritamente em JSON válido seguindo o schema fornecido, em português do Brasil.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              subtitle: { type: Type.STRING },
              recommendedChartType: { type: Type.STRING },
              unit: { type: Type.STRING },
              columns: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              rows: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING },
                    primary: { type: Type.NUMBER },
                    secondary: { type: Type.NUMBER },
                    note: { type: Type.STRING },
                  },
                  required: ["label", "primary", "secondary", "note"],
                },
              },
            },
            required: ["title", "subtitle", "recommendedChartType", "unit", "columns", "rows"],
          },
        },
      });

      const raw = (response.text ?? "").trim();
      if (!raw) {
        return res.status(502).json({ error: "A IA não retornou dados estruturados. Tente novamente." });
      }
      return res.json(JSON.parse(raw));
    } catch (err: unknown) {
      const formatted = formatServerAiError(err);
      console.error("[/api/ai/data-viz]", err instanceof Error ? err.message : err);
      return res.status(formatted.status).json({ error: formatted.message });
    }
  });

  app.post("/api/ai/quick-action", async (req, res) => {
    try {
      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({
          error:
            "A chave GEMINI_API_KEY não está configurada no servidor. Configure em Settings > Secrets para usar as ações com IA.",
        });
      }

      const {
        actionId,
        actionTitle,
        actionGoal,
        customInput,
        projectTitle,
        modelName,
        transcript,
        durationSeconds,
        highlights,
        activeSkillContext,
      } = req.body ?? {};

      const cleanTitle = typeof actionTitle === "string" ? actionTitle.trim() : "";
      const cleanGoal = typeof actionGoal === "string" ? actionGoal.trim() : "";
      const cleanCustomInput = typeof customInput === "string" ? customInput.trim() : "";
      const cleanTranscript = typeof transcript === "string" ? transcript.trim() : "";
      const cleanSkillCtx =
        typeof activeSkillContext === "string" ? activeSkillContext.trim().slice(0, 4800) : "";

      if (!cleanTitle || !cleanGoal) {
        return res.status(400).json({
          error: "Ação rápida inválida. Escolha um botão de ação para continuar.",
        });
      }

      const safeDuration = Math.max(5, Math.min(60, Number(durationSeconds) || 35));
      const highlightsSummary = Array.isArray(highlights)
        ? highlights
            .slice(0, 14)
            .map((h: Record<string, unknown>) => {
              const s = Number(h.timestampSec) || 0;
              const e = Number(h.endSec) || s + 3;
              return `[${s.toFixed(1)}s-${e.toFixed(1)}s] ${String(h.phrase ?? "")}`;
            })
            .join("\n")
        : "";

      const systemInstruction = `Você é o diretor criativo e editor-chefe do CorteVibe Studio (especialista em vídeos curtos verticais 9:16, Reels, Shorts, TikTok, anúncios em motion e retenção).
Responda SEMPRE em português do Brasil natural, objetivo e pronto para aplicar no vídeo — sem jargões vazios, sem inventar números falsos e sem prometer viralização.
Respeite rigorosamente as preferências do Perfil do Criador e, quando houver uma Skill instalada ativa pelo usuário, siga as diretrizes dela com fidelidade.
Responda estritamente em JSON válido seguindo o schema solicitado.`;

      const userPrompt = `AÇÃO ESCOLHIDA: ${cleanTitle} (id: ${String(actionId ?? "custom")})
OBJETIVO DA AÇÃO:
${cleanGoal}

${cleanCustomInput ? `PEDIDO / TEMA ESPECÍFICO DO USUÁRIO:\n${cleanCustomInput}\n` : ""}
PROJETO ATUAL NO CORTEVIBE STUDIO:
- Título: ${String(projectTitle ?? "Corte social")}
- Modelo ativo: ${String(modelName ?? "Corte dinâmico 9:16")}
- Duração alvo: ${safeDuration}s
- Roteiro / Transcrição atual:
${cleanTranscript || "(Nenhum roteiro informado ainda — crie com base no tema/perfil)"}
${highlightsSummary ? `\n- Legendas atuais no estúdio:\n${highlightsSummary}` : ""}

${cleanSkillCtx ? `\nDIRETRIZES DO PERFIL E SKILL ATIVA:\n${cleanSkillCtx}` : ""}

INSTRUÇÕES DE PREENCHIMENTO DO JSON:
- title: título curto e claro do resultado.
- summary: resumo direto em 1 a 2 frases do que foi entregue e qual opção recomenda primeiro.
- hooks: preencha com 3 opções quando a ação envolver abertura, ganchos, roteiro ou montagem; caso contrário devolva array vazio [].
- scriptText: preencha com texto corrido pronto para gravar/locução quando a ação pedir roteiro ou copy; caso contrário devolva string vazia "".
- postCaption: legenda pronta para publicar no Instagram/Reels quando fizer sentido; caso contrário "".
- scenePlan: plano cena a cena (4 a 8 cenas) quando a ação envolver montagem, B-roll, motion, YouTube Shorts ou anúncio; caso contrário [].
- checklist: 3 a 5 verificações objetivas ou ajustes exatos quando a ação envolver revisão ou ajuste pontual; caso contrário [].
- highlightsToApply: 3 a 6 blocos curtos de legenda (até 5 palavras por frase, dentro de 0s a ${safeDuration}s) prontos para aplicar no Estúdio quando a ação envolver ganchos, frases de impacto ou legendas; caso contrário [].`;

      const responseSchema = {
        type: "object",
        properties: {
          title: { type: "string" },
          summary: { type: "string" },
          hooks: {
            type: "array",
            items: {
              type: "object",
              properties: {
                angle: { type: "string" },
                topText: { type: "string" },
                bottomText: { type: "string" },
                openingLine: { type: "string" },
                reason: { type: "string" },
              },
              required: ["angle", "topText", "bottomText", "openingLine", "reason"],
            },
          },
          scriptText: { type: "string" },
          postCaption: { type: "string" },
          scenePlan: {
            type: "array",
            items: {
              type: "object",
              properties: {
                timeRange: { type: "string" },
                line: { type: "string" },
                visualAction: { type: "string" },
                shotType: { type: "string" },
                camera: { type: "string" },
                brollIdea: { type: "string" },
              },
              required: ["timeRange", "line", "visualAction", "shotType", "camera", "brollIdea"],
            },
          },
          checklist: {
            type: "array",
            items: {
              type: "object",
              properties: {
                label: { type: "string" },
                tip: { type: "string" },
              },
              required: ["label", "tip"],
            },
          },
          highlightsToApply: {
            type: "array",
            items: {
              type: "object",
              properties: {
                timestampSec: { type: "number" },
                endSec: { type: "number" },
                phrase: { type: "string" },
                highlightWords: { type: "string" },
              },
              required: ["timestampSec", "endSec", "phrase", "highlightWords"],
            },
          },
        },
        required: [
          "title",
          "summary",
          "hooks",
          "scriptText",
          "postCaption",
          "scenePlan",
          "checklist",
          "highlightsToApply",
        ],
      };

      let interactionOutputText = "";
      let lastErr: unknown;

      for (const model of FALLBACK_MODELS) {
        try {
          const interaction = await ai.interactions.create({
            model,
            input: userPrompt,
            system_instruction: systemInstruction,
            store: false,
            ...(model === "gemini-4-hydrogen"
              ? { generation_config: { thinking_level: "low" } }
              : {}),
            response_format: {
              type: "text",
              mime_type: "application/json",
              schema: responseSchema,
            },
          });
          interactionOutputText = interaction.output_text?.trim() ?? "";
          if (interactionOutputText) break;
        } catch (err) {
          lastErr = err;
          if (!isTransientError(err)) {
            throw err;
          }
          await new Promise((resolve) => setTimeout(resolve, 400));
        }
      }

      if (!interactionOutputText) {
        if (lastErr) throw lastErr;
        return res.status(502).json({
          error: "A IA não retornou resposta para esta ação. Tente novamente.",
        });
      }

      const parsed = JSON.parse(interactionOutputText);
      return res.json({
        actionId: String(actionId ?? "custom"),
        ...parsed,
      });
    } catch (err: unknown) {
      const formatted = formatServerAiError(err);
      console.error("[/api/ai/quick-action]", err instanceof Error ? err.message : err);
      return res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // Never let unknown /api/* requests fall through to Vite/SPA index.html (<!doctype html>)
  app.use("/api", (_req, res) => {
    return res.status(404).json({
      error: "Rota de API não encontrada no servidor.",
    });
  });

  // Express error middleware: guarantee JSON errors (e.g. 413 PayloadTooLargeError or malformed JSON)
  // instead of Express's default HTML error page (<!DOCTYPE html>)
  app.use(
    (
      err: unknown,
      req: express.Request,
      res: express.Response,
      next: express.NextFunction
    ) => {
      if (!req.path.startsWith("/api/")) {
        return next(err);
      }
      const errObj = err as { status?: number; statusCode?: number; type?: string; message?: string };
      if (errObj?.type === "entity.too.large" || errObj?.status === 413 || errObj?.statusCode === 413) {
        return res.status(413).json({
          error:
            "O áudio/vídeo enviado ficou muito pesado para análise. Envie um clipe de até 60 segundos ou tente novamente.",
        });
      }
      if (errObj?.type === "entity.parse.failed" || errObj?.status === 400) {
        return res.status(400).json({
          error: "Requisição inválida enviada ao servidor de análise.",
        });
      }
      console.error("[/api error middleware]", errObj?.message ?? err);
      return res.status(500).json({
        error: "Erro interno ao processar o vídeo. Tente novamente em instantes.",
      });
    }
  );

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CorteVibe Studio rodando em http://localhost:${PORT}`);
  });
}

startServer();
