#!/usr/bin/env node
// Editron · revisar.mjs — revisão visual barata: UMA imagem pequena por passada.
// Funciona em Windows, macOS e Linux (substitui o antigo revisar.sh). Rode DENTRO da pasta do projeto.
//
// Stills de uma composição (sem renderizar o vídeo inteiro), lado a lado numa imagem:
//   node <skill>/scripts/revisar.mjs stills <entry> <composicao> <saida.jpg> <segundo1> [segundo2 ...]
// Folha de contato de um MP4 pronto (1 quadro por segundo por padrão):
//   node <skill>/scripts/revisar.mjs video <arquivo.mp4> <saida.jpg> [quadros_por_segundo]
//
// Variáveis opcionais: PORTA (3456), ESCALA (0.3), GL (angle), FPS (30 — o padrão das composições Editron).
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const PORTA = process.env.PORTA || "3456";
const ESCALA = process.env.ESCALA || "0.3";
const GL = process.env.GL || "angle";
const FPS = Number(process.env.FPS || 30);
const [modo, ...a] = process.argv.slice(2);
const run = (cmd, args) => spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });

const acharCli = () => {
  let d = process.cwd();
  for (;;) {
    const c = path.join(d, "node_modules", "@remotion", "cli", "remotion-cli.js");
    if (fs.existsSync(c)) return c;
    const up = path.dirname(d);
    if (up === d) return null;
    d = up;
  }
};

if (modo === "stills") {
  const [entry, comp, saida, ...segs] = a;
  if (!segs.length) {
    console.error("uso: node revisar.mjs stills <entry> <composicao> <saida.jpg> <segundo1> [segundo2 ...]");
    process.exit(2);
  }
  const cli = acharCli();
  if (!cli) {
    console.error("Remotion não encontrado nesta pasta. Rode dentro do projeto, depois de \"npm install\".");
    process.exit(1);
  }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "editron-revisar-"));
  const imgs = [];
  for (const [i, s] of segs.entries()) {
    const img = path.join(tmp, `s_${i}.jpg`);
    const r = run(process.execPath, [cli, "still", entry, comp, img, `--frame=${Math.round(Number(s) * FPS)}`, `--gl=${GL}`, `--port=${PORTA}`, `--scale=${ESCALA}`]);
    if (r.status !== 0) {
      const logf = path.join(tmp, `log_${i}.txt`);
      fs.writeFileSync(logf, (r.stdout || "") + (r.stderr || ""));
      console.error(`falhou em ${s}s (veja ${logf})`);
      process.exit(1);
    }
    imgs.push(img);
  }
  const out = path.resolve(saida);
  if (imgs.length === 1) fs.copyFileSync(imgs[0], out);
  else {
    const r = run("ffmpeg", ["-v", "error", "-y", ...imgs.flatMap((x) => ["-i", x]), "-filter_complex", `hstack=${imgs.length}`, out]);
    if (r.status !== 0) {
      console.error("ffmpeg falhou ao juntar os quadros:\n" + r.stderr);
      process.exit(1);
    }
  }
  console.log(`folha: ${out} (${imgs.length} quadros)`);
} else if (modo === "video") {
  const [vid, saida, fps = "1"] = a;
  if (!saida) {
    console.error("uso: node revisar.mjs video <arquivo.mp4> <saida.jpg> [quadros_por_segundo]");
    process.exit(2);
  }
  const r = run("ffmpeg", ["-v", "error", "-y", "-i", vid, "-vf", `fps=${fps},scale=100:-1,tile=20x8`, "-frames:v", "1", path.resolve(saida)]);
  if (r.status !== 0) {
    console.error(r.stderr);
    process.exit(1);
  }
  console.log(`folha: ${path.resolve(saida)}`);
} else {
  console.error("modo: stills | video");
  process.exit(2);
}
