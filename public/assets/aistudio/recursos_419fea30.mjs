#!/usr/bin/env node
// Editron · recursos.mjs (4.5.20) — não travar o computador da pessoa.
//
// Como comando (no primeiro uso, junto com o diagnóstico):
//   node <skill>/scripts/recursos.mjs                       mostra o computador e a classe (Leve / Médio / Forte)
//   node <skill>/scripts/recursos.mjs --gravar meu-perfil.md   idem + grava a linha "computador:" no perfil
//   node <skill>/scripts/recursos.mjs --json                saída em JSON
//
// Como módulo (os renders dos animados importam uma cópia que fica na pasta do vídeo):
//   quantosProcessos({ porProcessoGB, maximo, pedido })  quantas páginas/processos abrir (regra única para todos os motores)
//   freio(atual)        entre um bloco e outro: devolve quantas páginas seguir usando (fecha uma se a memória livre cair
//                       abaixo de ~15%; se ficar crítica, espera; se não melhorar, para e avisa — o render retoma com --pular)
//   travaRender(nome)   um render por vez neste computador (trava simples, solta sozinha no fim)
//
// A regra: nunca mais que núcleos − 1; gastar no máximo 60% da memória livre na hora (os outros ~40% ficam para o resto do computador); teto por
// classe (Leve 2, Médio 4, Forte o máximo do motor). --paginas / --processos continuam valendo como escolha manual.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const GB = 2 ** 30;
// teste de requisitos mínimos: EDITRON_SIMULAR="8,4,0" = 8 GB, 4 núcleos, sem placa de vídeo (só para medir; o render usa
// também --gl swiftshader para desenhar no processador)
const SIM = (process.env.EDITRON_SIMULAR || "").split(",").map(Number);
const simulando = SIM.length === 3 && SIM.every((x) => !Number.isNaN(x));
const rodar = (cmd, args, ms = 8000) => {
  try {
    const r = spawnSync(cmd, args, { encoding: "utf8", timeout: ms });
    return r.error || r.status !== 0 ? "" : r.stdout || "";
  } catch {
    return "";
  }
};

/** memória que dá para usar agora, em GB (no Mac, o os.freemem() conta só as páginas zeradas e engana: soma as inativas) */
export function memoriaLivreGB() {
  if (simulando) return Math.min(SIM[0] * 0.5, _memoriaLivreReal());
  return _memoriaLivreReal();
}
function _memoriaLivreReal() {
  if (process.platform === "darwin") {
    const s = rodar("vm_stat", [], 3000);
    const tam = Number((s.match(/page size of (\d+)/) || [])[1] || 16384);
    const pg = (nome) => Number((s.match(new RegExp(nome + ":\\s+(\\d+)")) || [])[1] || 0);
    const livres = pg("Pages free") + pg("Pages inactive") + pg("Pages speculative") + pg("Pages purgeable");
    if (livres > 0) return (livres * tam) / GB;
  }
  return os.freemem() / GB; // Linux (MemAvailable) e Windows (memória física disponível)
}

/** a placa de vídeo do sistema: { nome, real } (real = falso quando o desenho vai cair no processador) */
export function placaDeVideo() {
  if (simulando && !SIM[2]) return { nome: "simulada: sem placa de vídeo", real: false };
  let nome = "";
  if (process.platform === "darwin") {
    const s = rodar("system_profiler", ["SPDisplaysDataType"], 15000);
    nome = ((s.match(/Chipset Model:\s*(.+)/) || [])[1] || "").trim();
    if (!nome && os.arch() === "arm64") nome = "Apple Silicon";
  } else if (process.platform === "win32") {
    const s = rodar("powershell", ["-NoProfile", "-Command", "(Get-CimInstance Win32_VideoController).Name"], 15000);
    nome = s.split(/\r?\n/).map((x) => x.trim()).filter(Boolean).join(" + ");
  } else {
    const s = rodar("sh", ["-c", "lspci 2>/dev/null | grep -Ei 'vga|3d|display'"], 8000);
    nome = s.split("\n").map((x) => x.replace(/^.*?: /, "").trim()).filter(Boolean).join(" + ");
  }
  const software = !nome || /basic display|basic render|llvmpipe|swiftshader|softpipe|vmware svga|virtualbox|hyper-v|qxl|cirrus/i.test(nome);
  return { nome: nome || "não encontrada", real: !software };
}

/** espaço livre no disco da pasta, em GB */
export function discoLivreGB(pasta = process.cwd()) {
  try {
    const s = fs.statfsSync(pasta);
    return (s.bavail * s.bsize) / GB;
  } catch {
    return null;
  }
}

let _info = null;
/** o computador e a classe: { nucleos, memoriaGB, livreGB, placa, discoGB, sistema, classe } */
export function computador({ semPlaca = false } = {}) {
  if (_info && (semPlaca || _info.placa)) return _info;
  const nucleos = simulando ? SIM[1] : os.cpus().length || 1;
  const memoriaGB = simulando ? SIM[0] : os.totalmem() / GB;
  const placa = semPlaca ? null : placaDeVideo();
  const leve = memoriaGB <= 8.5 || nucleos <= 4 || (placa && !placa.real);
  const forte = memoriaGB >= 15.5 && nucleos >= 8 && (!placa || placa.real);
  _info = {
    nucleos,
    memoriaGB: +memoriaGB.toFixed(1),
    livreGB: +memoriaLivreGB().toFixed(1),
    placa,
    discoGB: discoLivreGB() == null ? null : +discoLivreGB().toFixed(0),
    sistema: `${{ darwin: "macOS", win32: "Windows", linux: "Linux" }[process.platform] || process.platform} ${os.release()} (${os.arch()})`,
    classe: leve ? "Leve" : forte ? "Forte" : "Médio",
  };
  return _info;
}

export const FRASE = {
  Leve: "Seu computador é leve: o vídeo vai levar mais tempo para ficar pronto, mas não vai travar (eu abro menos coisas ao mesmo tempo e deixo memória livre para o resto).",
  Médio: "Seu computador é médio: o vídeo sai num tempo normal, sem travar o resto.",
  Forte: "Seu computador é forte: dá para renderizar rápido, várias partes ao mesmo tempo.",
};
const TETO = { Leve: 2, Médio: 4 };

/** quantas páginas/processos abrir: o pedido manual vence; senão, a regra única (núcleos − 1, 60% da memória livre, teto da classe) */
export function quantosProcessos({ porProcessoGB = 0.9, maximo = 8, pedido } = {}) {
  if (pedido) return Math.max(1, Math.floor(+pedido));
  if (+process.env.EDITRON_PROCESSOS > 0) return Math.floor(+process.env.EDITRON_PROCESSOS); // escolha fixa de quem conhece a máquina
  const c = computador({ semPlaca: true });
  const sobra = 0.6 * memoriaLivreGB(); // gasta no máximo 60% do que está livre agora: os outros 40% ficam para o resto do computador
  const porMemoria = Math.floor(sobra / porProcessoGB);
  const teto = Math.min(maximo, TETO[c.classe] ?? maximo, Math.max(1, c.nucleos - 1));
  return Math.max(1, Math.min(teto, porMemoria));
}

const fracLivre = () => memoriaLivreGB() / (simulando ? SIM[0] : os.totalmem() / GB);
let _avisouFreio = false;
/** chamar entre um bloco de quadros e outro; devolve quantas páginas seguir usando (0 = parou: a função já encerra o processo) */
export async function freio(atual, { retomar = "--pular" } = {}) {
  let f = fracLivre();
  if (f >= 0.15) return atual;
  if (f >= 0.07) {
    const novo = Math.max(1, atual - 1);
    if (novo < atual || !_avisouFreio) console.log(`Memória livre baixa (${Math.round(f * 100)}%): sigo com ${novo} página(s) para não travar o computador.`);
    _avisouFreio = true;
    return novo;
  }
  console.log(`Memória quase cheia (${Math.round(f * 100)}% livre): pausei o render para o computador não travar. Feche outros programas; volto sozinho se liberar.`);
  for (let i = 0; i < 24; i++) {
    await new Promise((r) => setTimeout(r, 5000));
    f = fracLivre();
    if (f >= 0.1) {
      console.log(`Memória liberou (${Math.round(f * 100)}%): continuo com 1 página.`);
      return 1;
    }
  }
  console.log(`RENDER PAUSADO: a memória continuou cheia por 2 minutos. O que já foi feito está salvo. Feche outros programas e rode o MESMO comando com ${retomar}: ele continua de onde parou.`);
  process.exit(3);
}

/** distribui os itens (quadros) entre as páginas numa fila só, com o freio a cada `porBloco` itens: quando o freio
 *  baixa o número de páginas, as que sobram param de pegar trabalho (quem chama fecha/ignora). Devolve quantas ficaram. */
export async function repartir(paginas, itens, fazer, { porBloco = 48, retomar = "--pular" } = {}) {
  let ativos = paginas.length, prox = 0, desdeFreio = 0, freando = null;
  const checa = async () => {
    if (!freando) freando = freio(ativos, { retomar }).then((n) => { ativos = Math.min(ativos, n); freando = null; });
    await freando;
  };
  await Promise.all(paginas.map(async (p, k) => {
    while (prox < itens.length) {
      if (k >= ativos) return;
      const item = itens[prox++];
      await fazer(p, item, k);
      if (++desdeFreio >= porBloco) { desdeFreio = 0; await checa(); }
    }
  }));
  return ativos;
}

/** um render por vez neste computador: espera o outro terminar (a trava some sozinha no fim, com erro ou interrupção) */
export async function travaRender(nome = "render") {
  const arq = path.join(os.tmpdir(), "editron-render.lock");
  const vivo = (pid) => {
    try {
      process.kill(pid, 0);
      return true;
    } catch (e) {
      return e.code === "EPERM";
    }
  };
  let avisou = false;
  for (;;) {
    try {
      fs.writeFileSync(arq, JSON.stringify({ pid: process.pid, nome, desde: new Date().toISOString() }), { flag: "wx" });
      break;
    } catch {
      let d = {};
      try {
        d = JSON.parse(fs.readFileSync(arq, "utf8"));
      } catch {}
      if (!d.pid || d.pid === process.pid || !vivo(d.pid)) {
        try {
          fs.unlinkSync(arq);
        } catch {}
        continue;
      }
      if (!avisou) console.log(`Já tem um render rodando neste computador (${d.nome || "?"}, desde ${(d.desde || "").slice(11, 16)}): espero ele terminar para não travar.`);
      avisou = true;
      await new Promise((r) => setTimeout(r, 10000));
    }
  }
  const soltar = () => {
    try {
      const d = JSON.parse(fs.readFileSync(arq, "utf8"));
      if (d.pid === process.pid) fs.unlinkSync(arq);
    } catch {}
  };
  process.on("exit", soltar);
  for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => { soltar(); process.exit(130); });
  return soltar;
}

// ---------- como comando ----------
const comoComando = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (comoComando) {
  const args = process.argv.slice(2);
  const c = computador();
  const linha = `computador: ${c.classe} (${c.nucleos} núcleos, ${Math.round(c.memoriaGB)} GB de memória, placa de vídeo: ${c.placa.real ? c.placa.nome : "não (desenho no processador)"}; medido em ${new Date().toISOString().slice(0, 10)})`;
  if (args.includes("--json")) console.log(JSON.stringify({ ...c, processos: quantosProcessos(), frase: FRASE[c.classe], linha }, null, 2));
  else {
    console.log(`Computador: ${c.sistema}`);
    console.log(`  núcleos: ${c.nucleos} · memória: ${c.memoriaGB} GB (livre agora: ${c.livreGB} GB) · disco livre: ${c.discoGB ?? "?"} GB`);
    console.log(`  placa de vídeo: ${c.placa.nome}${c.placa.real ? "" : " → o desenho vai pelo processador (mais lento)"}`);
    console.log(`  classe: ${c.classe} · páginas por render: ${quantosProcessos()} (regra: núcleos − 1 e no máximo 60% da memória livre agora)`);
    if (c.discoGB != null && c.discoGB < 10) console.log("  ATENÇÃO: menos de 10 GB livres no disco; um vídeo animado usa de 2 a 6 GB enquanto renderiza.");
    console.log(`Para a pessoa: ${FRASE[c.classe]}`);
  }
  const i = args.indexOf("--gravar");
  if (i >= 0 && args[i + 1]) {
    const p = args[i + 1];
    let txt = fs.existsSync(p) ? fs.readFileSync(p, "utf8") : "";
    txt = /^computador:.*$/m.test(txt) ? txt.replace(/^computador:.*$/m, linha) : txt.replace(/\s*$/, "") + (txt ? "\n" : "") + linha + "\n";
    fs.writeFileSync(p, txt);
    console.log(`Gravado em ${p}: ${linha}`);
  }
}
