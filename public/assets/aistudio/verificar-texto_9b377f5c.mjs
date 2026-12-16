// Editron · verificar-texto.mjs (2.8.2) — varre o vídeo procurando texto com defeito, antes da entrega.
// PROIBIDO: palavra quebrada entre linhas ("LIBERDAD / E") e texto cortado pela caixa. A composição precisa ter
// <VerificaTexto /> (biblioteca/src/caixas.tsx) por último; este script renderiza quadros espaçados em baixa
// resolução, recolhe os avisos "EDITRON-TEXTO" do navegador e lista cada problema com o tempo (s).
//
//   node <skill>/scripts/verificar-texto.mjs <entry> <composicao> [passo_s=0.25] [de_s] [ate_s]
// Rodar da pasta do projeto (usa o Remotion instalado nele). Saída 0 = nenhum problema; 1 = há problemas.
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";

const [entry, comp, passoArg, deArg, ateArg] = process.argv.slice(2);
if (!entry || !comp) {
  console.error("uso: node verificar-texto.mjs <entry> <composicao> [passo_s=0.25]");
  process.exit(2);
}
const req = createRequire(path.join(process.cwd(), "package.json"));
const imp = async (nome) => import(pathToFileURL(req.resolve(nome)).href);
const { bundle } = await imp("@remotion/bundler");
const { openBrowser, renderStill, selectComposition } = await imp("@remotion/renderer");

// 4.5: PORTA (opcional) fixa a porta do servidor do render. Com um Remotion Studio aberto na 3000, o servidor podia
// abrir na mesma porta e o Chrome caía no Studio ("foreign page"); com PORTA=3456 (ou outra livre) isso não acontece.
const port = process.env.PORTA ? Number(process.env.PORTA) : null;
const serveUrl = await bundle({ entryPoint: path.resolve(entry) });
const browser = await openBrowser("chrome", { chromiumOptions: { gl: process.env.GL || "angle" } });
const composition = await selectComposition({ serveUrl, id: comp, puppeteerInstance: browser, timeoutInMilliseconds: 120000, port });
const fps = composition.fps;
const passo = Math.max(1, Math.round(Number(passoArg || 0.25) * fps));
const problemas = new Map();
let ativos = 0;
let n = 0;
const ini = Math.round(Number(deArg || 0) * fps);
const fim = ateArg ? Math.min(composition.durationInFrames, Math.round(Number(ateArg) * fps)) : composition.durationInFrames;
for (let frame = ini; frame < fim; frame += passo) {
  await renderStill({
    timeoutInMilliseconds: 120000,
    serveUrl,
    composition,
    frame,
    output: null,
    scale: 0.25,
    puppeteerInstance: browser,
    port,
    onBrowserLog: (log) => {
      if (log.text.startsWith("EDITRON-TEXTO-ATIVO")) ativos++;
      const m = /EDITRON-TEXTO frame (\d+): (.*)/.exec(log.text);
      if (!m) return;
      const lista = problemas.get(m[2]) ?? [];
      lista.push(Number(m[1]) / fps);
      problemas.set(m[2], lista);
    },
  });
  n++;
  if (n % 40 === 0) process.stdout.write(`  ${(frame / fps).toFixed(1)} s…\n`);
}
await browser.close({ silent: true });
if (ativos === 0) {
  console.log(`SEM VERIFICAÇÃO: a composição ${comp} não tem <VerificaTexto /> (biblioteca/src/caixas.tsx). Coloque por último na composição e rode de novo.`);
  process.exit(2);
}
if (problemas.size === 0) {
  console.log(`texto OK: ${n} quadros conferidos (a cada ${(passo / fps).toFixed(2)} s), nenhuma palavra quebrada nem texto cortado`);
  process.exit(0);
}
console.log(`PROBLEMAS DE TEXTO (${problemas.size}) — corrigir antes de entregar:`);
for (const [p, ts] of problemas) console.log(`  ${ts[0].toFixed(2)}–${ts[ts.length - 1].toFixed(2)} s · ${p}`);
process.exit(1);
