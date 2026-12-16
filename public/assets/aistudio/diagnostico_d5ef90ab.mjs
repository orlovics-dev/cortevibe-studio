#!/usr/bin/env node
// Editron · diagnostico.mjs — confere o computador sem instalar nem alterar nada (Windows, macOS e Linux).
//
//   node <skill>/scripts/diagnostico.mjs            (rode na pasta do projeto para conferir também o Remotion)
//
// Mostra cada item como PRONTO / FALTA / OPCIONAL e o que fazer. Detalhes em references/02-preparacao.md.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const run = (cmd, args) => {
  try {
    const r = spawnSync(cmd, args, { encoding: "utf8", timeout: 20000 });
    return r.error ? null : r;
  } catch {
    return null;
  }
};
const primeiraLinha = (r) => ((r && (r.stdout || r.stderr)) || "").trim().split("\n")[0];
const linhas = [];
const add = (item, estado, detalhe, fazer = "") => linhas.push({ item, estado, detalhe, fazer });

// Node
const [maj, min] = process.versions.node.split(".").map(Number);
const nodeOk = (maj === 20 && min >= 19) || (maj === 22 && min >= 13) || maj >= 24;
add("Node.js", nodeOk ? "PRONTO" : "FALTA", `v${process.versions.node}`, nodeOk ? "" : "instale a versão LTS de nodejs.org (20.19+, 22.13+ ou 24+)");

// npm
const npm = run(process.platform === "win32" ? "npm.cmd" : "npm", ["--version"]) || run("npm", ["--version"]);
add("npm", npm && npm.status === 0 ? "PRONTO" : "FALTA", primeiraLinha(npm) || "não encontrado", npm && npm.status === 0 ? "" : "vem junto com o Node.js");

// FFmpeg / ffprobe
const ff = run("ffmpeg", ["-version"]);
const fp = run("ffprobe", ["-version"]);
add("FFmpeg", ff && ff.status === 0 ? "PRONTO" : "FALTA", ff ? primeiraLinha(ff).replace(/ Copyright.*/, "") : "não encontrado", ff ? "" : "macOS: brew install ffmpeg · Windows/Linux: ffmpeg.org/download.html (coloque no PATH)");
add("ffprobe", fp && fp.status === 0 ? "PRONTO" : "FALTA", fp ? "ok" : "não encontrado", fp ? "" : "vem junto com o FFmpeg");
if (ff && ff.status === 0) {
  const filtros = (run("ffmpeg", ["-hide_banner", "-filters"]) || {}).stdout || "";
  const z = / zscale /.test(filtros);
  const avc = process.platform === "darwin" && run("which", ["avconvert"])?.status === 0;
  add("Vídeo HDR (iPhone)", z || avc ? "PRONTO" : "OPCIONAL", z ? "ffmpeg com zscale" : avc ? "avconvert do macOS" : "sem zscale", z || avc ? "" : "para vídeos HDR, use um build do FFmpeg com zscale (ex.: builds 'full')");
}

// Python
let py = null;
for (const [cmd, pre] of [["python3", []], ["py", ["-3"]], ["python", []]]) {
  const r = run(cmd, [...pre, "--version"]);
  if (r && r.status === 0 && /Python 3\.(\d+)/.test(primeiraLinha(r))) {
    py = { cmd: [cmd, ...pre].join(" "), ver: primeiraLinha(r), minor: Number(primeiraLinha(r).match(/3\.(\d+)/)[1]) };
    break;
  }
}
add("Python 3", py && py.minor >= 8 ? "PRONTO" : "FALTA", py ? `${py.ver} (comando: ${py.cmd})` : "não encontrado", py ? "" : "instale de python.org (3.8+) — os scripts de análise, cortes e legendas usam Python");

// whisper.cpp
let wh = null;
for (const n of ["whisper-cli", "whisper-cpp"]) {
  const r = run(n, ["--help"]);
  if (r && !r.error && (r.status === 0 || /usage|whisper/i.test((r.stdout || "") + (r.stderr || "")))) {
    wh = n;
    break;
  }
}
add("Transcritor (whisper.cpp)", wh ? "PRONTO" : "FALTA", wh || "não encontrado", wh ? "" : "macOS: brew install whisper-cpp · Windows: em github.com/ggml-org/whisper.cpp/releases baixe whisper-bin-x64.zip (desde a 1.9 ele fica na pré-release com número de build, não na 'Latest') e coloque a pasta Release no PATH");

// modelo
const modelos = [process.env.EDITRON_WHISPER_MODEL, path.join(os.homedir(), ".cache", "editron", "ggml-small.bin"), "modelos/ggml-small.bin", "models/ggml-small.bin", path.join(os.homedir(), ".cache", "whisper", "ggml-small.bin"), path.join(os.homedir(), ".cache", "hyperframes", "whisper", "models", "ggml-small.bin")].filter(Boolean);
const modelo = modelos.find((p) => fs.existsSync(p));
add("Modelo de transcrição", modelo ? "PRONTO" : "FALTA", modelo || "ggml-small.bin não encontrado", modelo ? "" : `baixe ggml-small.bin (~466 MB) de huggingface.co/ggerganov/whisper.cpp e salve em ${path.join(os.homedir(), ".cache", "editron")}`);

// numpy (não é mais usado: o banco sintético saiu em 2.6)
if (py) {
  const [c, ...pre] = py.cmd.split(" ");
  const np = run(c, [...pre, "-c", "import numpy"]);
  add("numpy", np && np.status === 0 ? "PRONTO" : "OPCIONAL", np && np.status === 0 ? "ok" : "ausente", np && np.status === 0 ? "" : "não é usado (os efeitos já vêm prontos no pacote)");
}

// projeto Remotion na pasta atual
const cli = path.join(process.cwd(), "node_modules", "@remotion", "cli", "package.json");
if (fs.existsSync(path.join(process.cwd(), "package.json"))) {
  const v = fs.existsSync(cli) ? JSON.parse(fs.readFileSync(cli, "utf8")).version : null;
  const sons = fs.existsSync(path.join(process.cwd(), "public", "editron", "whoosh.mp3"));
  const lib = fs.existsSync(path.join(process.cwd(), "src", "editron-lib", "reels.tsx"));
  add("Projeto (pasta atual)", v && sons && lib ? "PRONTO" : "FALTA", `Remotion ${v || "não instalado"} · biblioteca ${lib ? "ok" : "ausente"} · sons ${sons ? "ok" : "ausentes"}`, v ? (sons && lib ? "" : "rode preparar-projeto.mjs com --atualizar") : "rode npm install nesta pasta");
} else {
  add("Projeto", "OPCIONAL", "pasta atual não é um projeto", "crie com: node <skill>/scripts/preparar-projeto.mjs <pasta-nova>");
}

// espaço em disco
try {
  const st = fs.statfsSync(process.cwd());
  const gb = (st.bavail * st.bsize) / 1e9;
  add("Espaço livre", gb >= 10 ? "PRONTO" : "ATENÇÃO", `${gb.toFixed(0)} GB`, gb >= 10 ? "" : "renders e proxies ocupam espaço; deixe pelo menos 10 GB livres");
} catch {
  /* Node antigo: sem statfs */
}

console.log(`Editron · diagnóstico — ${os.type()} ${os.release()} (${os.arch()})\n`);
const w = Math.max(...linhas.map((l) => l.item.length));
for (const l of linhas) console.log(`${l.estado.padEnd(8)} ${l.item.padEnd(w)}  ${l.detalhe}${l.fazer ? `\n${" ".repeat(9 + w)}  → ${l.fazer}` : ""}`);
const falta = linhas.filter((l) => l.estado === "FALTA").length;
console.log(`\n${falta ? `${falta} item(ns) faltando — resolva antes do primeiro vídeo.` : "Tudo pronto para editar."}`);

// 4.5.20: o computador (Leve / Médio / Forte) — os renders abrem menos coisas ao mesmo tempo num computador leve
try {
  const { computador, quantosProcessos, FRASE } = await import(new URL("./recursos.mjs", import.meta.url));
  const c = computador();
  console.log(`\nComputador: ${c.classe} · ${c.nucleos} núcleos · ${c.memoriaGB} GB de memória (livre agora: ${c.livreGB} GB) · placa de vídeo: ${c.placa.real ? c.placa.nome : "não encontrada (o desenho vai pelo processador)"} · ${quantosProcessos()} página(s) por render agora`);
  console.log(`Para a pessoa: ${FRASE[c.classe]}`);
  console.log("Grave no perfil: node <skill>/scripts/recursos.mjs --gravar meu-perfil.md");
} catch (e) {
  console.log(`\n(não consegui medir o computador: ${String(e.message || e).split("\n")[0]})`);
}
