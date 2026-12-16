#!/usr/bin/env node
// Editron · gravar-html.mjs — grava uma animação HTML quadro a quadro, com desfoque de movimento.
// A página precisa ter window.quadro(t): função que desenha o estado no segundo t (ver modelos/motion-html/).
// Rode DENTRO da pasta do projeto (usa o navegador que o Remotion já instalou; não baixa nada).
//
//   node <skill>/scripts/gravar-html.mjs <arquivo.html> <saida.mp4> <duracao_s> [fps=30] [subquadros=4] [largura=1080] [altura=1920]
//
// Subquadros: 4 = desfoque de movimento (4 capturas misturadas por quadro); 1 = sem desfoque (4× mais rápido, bom para prévia).
// O MP4 sai sem áudio. Para usar dentro de um reel: coloque em public/ e use <OffthreadVideo> só no trecho de motion.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const [, , html, saida, durS, fpsS = "30", subS = "4", wS = "1080", hS = "1920"] = process.argv;
if (!html || !saida || !durS) {
  console.error("Uso: node <skill>/scripts/gravar-html.mjs <arquivo.html> <saida.mp4> <duracao_s> [fps=30] [subquadros=4] [largura=1080] [altura=1920]");
  process.exit(1);
}
if (!fs.existsSync(html)) {
  console.error(`Não achei o arquivo ${html}.`);
  process.exit(1);
}
let renderer;
try {
  const req = createRequire(path.join(process.cwd(), "package.json"));
  renderer = await import(pathToFileURL(req.resolve("@remotion/renderer")).href);
} catch {
  console.error("Não achei o Remotion nesta pasta. Rode o comando dentro do projeto Editron (depois do npm install).");
  process.exit(1);
}
const dur = Number(durS), fps = Number(fpsS), sub = Math.max(1, Number(subS)), W = Number(wS), H = Number(hS);
fs.mkdirSync(path.dirname(path.resolve(saida)), { recursive: true });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "editron-html-"));
const browser = await renderer.openBrowser("chrome", { chromiumOptions: { gl: process.env.GL || "angle" }, logLevel: "error" });
const page = await browser.newPage({ context: () => null, logLevel: "error", indent: false, pageIndex: 0, onBrowserLog: null, onLog: () => {} });
const cdp = page._client();
await cdp.send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1, mobile: false });
await page.goto({ url: pathToFileURL(path.resolve(html)).href, timeout: 60000 });
await page.evaluate(() => document.fonts.ready.then(() => true));
await new Promise((r) => setTimeout(r, 800));
if (!(await page.evaluate(() => typeof window.quadro === "function"))) {
  console.error("A página não tem window.quadro(t). Veja os modelos em modelos/motion-html/.");
  await browser.close({ silent: true });
  process.exit(1);
}
const total = Math.round(dur * fps * sub);
for (let i = 0; i < total; i++) {
  await page.evaluate(`window.quadro(${i / (fps * sub)})`);
  const r = await cdp.send("Page.captureScreenshot", { format: "jpeg", quality: 92, clip: { x: 0, y: 0, width: W, height: H, scale: 1 } });
  fs.writeFileSync(path.join(tmp, `${String(i).padStart(6, "0")}.jpg`), Buffer.from(r.value?.data ?? r.data, "base64"));
  if (i % (fps * sub) === 0) process.stdout.write(`\r${Math.round((i / total) * 100)}%`);
}
await browser.close({ silent: true });
const vf = sub > 1 ? `tmix=frames=${sub},fps=${fps}` : `fps=${fps}`;
const f = spawnSync("ffmpeg", ["-v", "error", "-y", "-framerate", String(fps * sub), "-i", path.join(tmp, "%06d.jpg"), "-vf", `${vf},format=yuv420p`, "-c:v", "libx264", "-crf", "17", "-preset", "medium", "-movflags", "+faststart", saida], { encoding: "utf8" });
fs.rmSync(tmp, { recursive: true, force: true });
if (f.status !== 0) {
  console.error(`\nO FFmpeg falhou:\n${f.stderr}`);
  process.exit(1);
}
console.log(`\rPronto: ${saida} (${dur} s, ${W}×${H}, ${sub} subquadros por quadro)`);
