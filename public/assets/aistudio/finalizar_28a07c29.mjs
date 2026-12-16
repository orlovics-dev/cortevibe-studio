#!/usr/bin/env node
// Editron · finalizar.mjs — render completo + limitador de pico + verificação em poucas linhas.
// Funciona em Windows, macOS e Linux (substitui o antigo finalizar.sh). Rode DENTRO da pasta do projeto.
//
//   node <skill>/scripts/finalizar.mjs <entry> <composicao> <saida-final.mp4> [-- opções extras do remotion]
//   ex.: node .../finalizar.mjs src/index.ts EditronExemplo saida/teste.mp4
//        node .../finalizar.mjs src/index.ts Carrossel1 saida/slide1.mp4 -- --muted
//
// - log do render vai para <saida>.log (não polui o contexto do agente);
// - limitador transparente só nos picos (teto ≈ −1,4 dBFS): a voz não é processada além disso;
// - mantém <saida>-bruto.mp4 (sem limitador) para conferência;
// - imprime: dimensões/duração, decodificação, loudness integrado e pico.
// Variáveis opcionais: PORTA (3456 — evita conflito com servidor na 3000), GL (angle).
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PORTA = process.env.PORTA || "3456";
const GL = process.env.GL || "angle";
const sep = process.argv.indexOf("--");
const pos = process.argv.slice(2, sep < 0 ? undefined : sep);
const extra = sep < 0 ? [] : process.argv.slice(sep + 1);
if (pos.length < 3) {
  console.error("uso: node finalizar.mjs <entry> <composicao> <saida-final.mp4> [-- opções do remotion]");
  process.exit(2);
}
const [entry, comp, saida] = pos;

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
const cli = acharCli();
if (!cli) {
  console.error("Remotion não encontrado nesta pasta. Rode o comando dentro do projeto, depois de \"npm install\".");
  process.exit(1);
}
const run = (cmd, args, opts = {}) => spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, ...opts });

const out = path.resolve(saida);
fs.mkdirSync(path.dirname(out), { recursive: true });
const base = out.replace(/\.mp4$/i, "");
const bruto = base + "-bruto.mp4";
const log = base + ".log";

// Navegador do render (desde a 4.5.16): o Remotion usa um navegador próprio (Chrome Headless Shell, ~100 MB), baixado
// UMA vez por projeto, em node_modules/.remotion. Sem internet (ou com a internet bloqueada pelo agente, como no Codex),
// o download falha com um erro técnico em inglês; aqui ele vira uma mensagem simples, com o que fazer.
const SEM_REDE = /ENOTFOUND|EAI_AGAIN|EPERM|ECONNREFUSED|ECONNRESET|ETIMEDOUT|ENETUNREACH|EHOSTUNREACH|getaddrinfo|socket hang up|fetch failed|certificate|self[- ]signed/i;
const avisoNavegador = (onde) => {
  console.error(
    "\nO render precisa baixar, uma vez só, o navegador que desenha os vídeos (Chrome Headless Shell, cerca de 100 MB), e o download não conseguiu acessar a internet." +
    "\nO que fazer:" +
    "\n  1. Confira se o computador está conectado à internet." +
    "\n  2. No Codex (ou outro agente que bloqueia a internet): quando ele pedir permissão para rodar o comando com acesso à rede, autorize; ou rode de novo este mesmo comando no Terminal do computador." +
    "\n  3. Rede de empresa ou antivírus podem bloquear o endereço remotion.media: libere ou use outra rede." +
    "\nDepois, rode de novo o mesmo comando. Comando que baixa só o navegador, dentro da pasta do projeto: npx remotion browser ensure" +
    `\n(detalhes técnicos: ${onde})`
  );
};
const fdN = fs.openSync(log, "w");
const nav = run(process.execPath, [cli, "browser", "ensure"], { stdio: ["ignore", fdN, fdN] });
fs.closeSync(fdN);
if (nav.status !== 0) {
  const txt = fs.readFileSync(log, "utf8");
  if (SEM_REDE.test(txt) || /Downloading/i.test(txt)) avisoNavegador(log);
  else console.error(`não consegui preparar o navegador do render (log completo: ${log})\n${txt.trim().split("\n").slice(-8).join("\n")}`);
  process.exit(1);
}

// 4.5.20 · não travar o computador: um render por vez e a concorrência do Remotion pela regra única (recursos.mjs);
// quem passar --concurrency depois do "--" escolhe à mão
let conc = [];
try {
  const R = await import(new URL("./recursos.mjs", import.meta.url));
  await R.travaRender(`Reels ${comp}`);
  if (!extra.some((x) => /^--concurrency/.test(x))) conc = [`--concurrency=${R.quantosProcessos({ maximo: 5, porProcessoGB: 0.8 })}`];
} catch {}
const fd = fs.openSync(log, "w");
const r = run(process.execPath, [cli, "render", entry, comp, bruto, "--codec=h264", `--gl=${GL}`, `--port=${PORTA}`, ...conc, ...extra], { stdio: ["ignore", fd, fd] });
fs.closeSync(fd);
if (r.status !== 0) {
  const txt = fs.readFileSync(log, "utf8");
  if (/Headless Shell|Downloading/i.test(txt) && SEM_REDE.test(txt)) {
    avisoNavegador(log);
    process.exit(1);
  }
  const fim = txt.trim().split("\n").slice(-8).join("\n");
  console.error(`render falhou (log completo: ${log})\n${fim}`);
  process.exit(1);
}

const temAudio = run("ffprobe", ["-v", "error", "-select_streams", "a", "-show_entries", "stream=index", "-of", "csv=p=0", bruto]).stdout.trim() !== "";
if (temAudio) {
  const l = run("ffmpeg", ["-v", "error", "-y", "-i", bruto, "-c:v", "copy", "-af", "alimiter=limit=0.85:attack=2:release=60:level=disabled", "-c:a", "aac", "-b:a", "256k", out]);
  if (l.status !== 0) {
    console.error("limitador falhou:\n" + l.stderr);
    process.exit(1);
  }
} else {
  fs.copyFileSync(bruto, out);
}

const info = run("ffprobe", ["-v", "error", "-show_entries", "format=duration:stream=codec_name,width,height", "-of", "compact", out]).stdout.trim().replace(/\n/g, " ");
console.log(info);
const dec = run("ffmpeg", ["-v", "error", "-i", out, "-f", "null", "-"]);
console.log(dec.status === 0 && !dec.stderr.trim() ? "decodifica: OK" : "decodifica: PROBLEMA\n" + dec.stderr.slice(0, 500));
if (temAudio) {
  const lu = run("ffmpeg", ["-i", out, "-af", "ebur128=peak=true", "-f", "null", "-"]).stderr;
  const linhas = lu.split("\n").filter((x) => /^\s+(I|Peak):/.test(x)).slice(-2);
  console.log(linhas.join("\n"));
} else {
  console.log("sem áudio (composição muda)");
}
// 4.5.11: conferência da entrega — reprova vídeo vazio (quadros pretos ou de uma cor só) e áudio mudo.
// A legenda e a imagem parada não são conferidas aqui (cada formato tem as suas regras); o Cartoon confere tudo no finalizar_cartoon.py.
const CONF = path.join(path.dirname(fileURLToPath(import.meta.url)), "conferir_entrega.py");
const py = process.platform === "win32" ? ["py", ["-3", "-I"]] : ["python3", ["-I"]];
// 4.5.16: o render de teste da instalação (EditronExemplo) só tem efeitos sonoros suaves, sem voz (média ≈ −45,6 dB): o mínimo dele é −60 dB,
// que ainda reprova áudio mudo de verdade. Nos vídeos, o mínimo continua −45 dB.
const minimo = comp === "EditronExemplo" ? ["--audio-minimo", "-60"] : [];
const c = run(py[0], [...py[1], CONF, out, "--sem-legenda", "--sem-congelado", ...(temAudio ? minimo : ["--sem-audio"])]);
if (c.error) console.log("aviso: não consegui rodar a conferência da entrega (Python não encontrado): olhe o vídeo antes de entregar.");
else {
  process.stdout.write(c.stdout);
  if (c.status === 3) process.exit(3);
}
console.log(`arquivo: ${out}`);
