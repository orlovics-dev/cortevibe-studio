#!/usr/bin/env node
// Editron · referencias-motion.mjs — acervo de 703 referências de animação para escolher o motion pela frase.
// O catálogo (referencias-motion/CATALOGO.csv) é do Editron: o que cada animação faz, em que frase encaixa,
// autor e links. Os prompts completos são dos criadores e NÃO vêm no pacote: `instalar` baixa a coleção
// pública original para ~/.cache/editron/referencias/ (só neste computador). Peça autorização antes de instalar.
//
//   node <skill>/scripts/referencias-motion.mjs instalar [--arquivo coleção.zip]   baixa (ou usa um ZIP já baixado)
//   node <skill>/scripts/referencias-motion.mjs status
//   node <skill>/scripts/referencias-motion.mjs frase "texto falado no trecho"   [--todas]   sugere as que encaixam
//   node <skill>/scripts/referencias-motion.mjs buscar <palavras...>             [--todas]   busca livre no catálogo
//   node <skill>/scripts/referencias-motion.mjs ver <id>                                     prompt completo + links
//
// Por padrão ficam de fora os jogos interativos (uso=jogo); --todas inclui.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SKILL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CATALOGO = path.join(SKILL, "referencias-motion", "CATALOGO.csv");
const ORIGEM = "https://opus.fellipesales.com.br/awesome-opus5-5-videos.zip";
const DESTINO = path.join(os.homedir(), ".cache", "editron", "referencias", "awesome-opus5-5-videos");
const [cmd, ...resto] = process.argv.slice(2);
const flags = new Set(resto.filter((a) => a.startsWith("--")));
const args = resto.filter((a, i) => !a.startsWith("--") && resto[i - 1] !== "--arquivo");
const sair = (m) => {
  console.error(m);
  process.exit(1);
};

// ---------- catálogo ----------
const lerCsv = (txt) => {
  const linhas = [];
  let campo = "", linha = [], aspas = false;
  for (let i = 0; i < txt.length; i++) {
    const c = txt[i];
    if (aspas) {
      if (c === '"' && txt[i + 1] === '"') (campo += '"'), i++;
      else if (c === '"') aspas = false;
      else campo += c;
    } else if (c === '"') aspas = true;
    else if (c === ",") linha.push(campo), (campo = "");
    else if (c === "\n") linha.push(campo), linhas.push(linha), (linha = []), (campo = "");
    else if (c !== "\r") campo += c;
  }
  if (campo || linha.length) linha.push(campo), linhas.push(linha);
  const [cab, ...dados] = linhas;
  return dados.filter((l) => l.length === cab.length).map((l) => Object.fromEntries(cab.map((k, i) => [k, l[i]])));
};
const catalogo = () => {
  if (!fs.existsSync(CATALOGO)) sair(`Não achei ${CATALOGO} — a skill está completa?`);
  return lerCsv(fs.readFileSync(CATALOGO, "utf8"));
};
const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

// ---------- frase → tipos de motion ----------
// Cada regra: padrão na frase (sem acento) → tipos do catálogo que costumam explicar aquela fala.
const REGRAS = [
  [/\d|%|por cento|mil\b|milh|dobro|metade|vezes|x mais|\b(dois|duas|tres|quatro|cinco|seis|sete|oito|nove|dez|quinze|vinte|trinta|cem)\b/, ["numero", "grafico"]],
  [/baix|instal|configur|conect|abre|abrir|cadastr|login|arrasta|solta|envia|manda (o|seu|um|a)/, ["processo", "interface"]],
  [/procura|busca|pesquis|encontra|acha\b/, ["pergunta", "interface"]],
  [/opc(ao|oes)|escolhe|alternativa|versao|versoes|gancho/, ["lista", "comparacao"]],
  [/\bvoz\b|audio|grava|monta|edita|corta|legenda|anima|video/, ["transformacao", "produto"]],
  [/clica|clique|botao|abaixo|link na bio|comece|comeca a/, ["marca", "interface"]],
  [/cresc|aument|caiu|cai\b|subiu|resultado|fatur|venda|lucro|taxa|meta\b/, ["grafico", "numero"]],
  [/antes .*(depois|hoje|agora)|antes e depois|versus|\bvs\b|melhor que|pior que|diferenca|compar|em vez de|ao inves/, ["comparacao", "transformacao"]],
  [/passo|etapa|primeiro|segundo|terceiro|depois disso|como funciona|processo|metodo|receita|jeito de|como fazer/, ["processo", "lista"]],
  [/\?|como (eu|voce|a gente|faz)|por que|porque|o que e|qual|quanto|sera que|pergunta|duvida/, ["pergunta", "educativo"]],
  [/dica|coisas|motivos|erros|formas|maneiras|lista|top|ferramentas|itens/, ["lista"]],
  [/app|aplicativo|site|tela|clica|botao|painel|sistema|plataforma|software|chat|ia\b|inteligencia artificial|ferramenta/, ["interface", "produto"]],
  [/produto|lancamento|lancou|novo|nova|oferta|preco|comprar|curso|mentoria/, ["produto", "marca"]],
  [/ano|anos|historia|evolu|passado|futuro|hoje|antigamente|tempo|dia|semana|mes\b|linha do tempo/, ["tempo"]],
  [/vira|virou|transforma|muda|mudou|vira outra|de .* para/, ["transformacao"]],
  [/marca|siga|segue|comente|link|perfil|inscreva|chama no|manda mensagem|clique/, ["marca"]],
  [/imagina|ideia|conceito|significa|sentido|mente|pensa|cerebro|psicolog/, ["conceito"]],
  [/aprend|explic|entender|ciencia|funciona|aula|ensina/, ["educativo"]],
  [/era uma vez|aconteceu|quando eu|lembro|um dia/, ["historia"]],
  [/cidade|pais|mapa|mundo|lugar|regiao|bairro/, ["mapa"]],
  [/musica|batida|som|ritmo/, ["musica"]],
  [/pare|nunca|ninguem|segredo|verdade|chocante|incrivel|absurdo|simples|so isso|acabou/, ["impacto"]],
];
const tiposDaFrase = (frase) => {
  const f = norm(frase);
  const pesos = new Map();
  REGRAS.forEach(([re, tipos]) => {
    if (re.test(f)) tipos.forEach((t, i) => pesos.set(t, (pesos.get(t) || 0) + (i === 0 ? 2 : 1)));
  });
  if (!pesos.size) pesos.set("impacto", 2);
  return [...pesos.entries()].sort((a, b) => b[1] - a[1]);
};
// Cena pronta do Editron que costuma resolver aquele tipo (ver referência 19).
const CENA = { processo: "CenaReceita", lista: "CenaReceita", pergunta: "CenaBusca", educativo: "CenaBusca", interface: "CenaPromptAurora", produto: "CenaPromptAurora", cena3d: "CenaCuboHolograma / CaixaHolograma", impacto: "CenaImpacto ou CenaPalavrasBatida", marca: "CenaImpacto (com marca)", abertura: "CenaImpacto" };

const pontuar = (item, tipos, palavras) => {
  const enc = item.encaixa_em.split(";");
  let p = 0;
  tipos.forEach(([t, w]) => {
    const pos = enc.indexOf(t);
    if (pos >= 0) p += w * (pos === 0 ? 3 : 2);
  });
  const txt = norm(`${item.o_que_faz} ${item.encaixa_em} ${item.categoria} ${item.tecnologias}`);
  palavras.forEach((w) => {
    if (w.length > 2 && txt.includes(w)) p += 2;
  });
  if (item.uso === "video") p += 2;
  if (item.aprovado_titular === "sim") p += 3;
  if (item.prompt_parcial === "sim") p -= 1;
  return p;
};
const mostrar = (lista, n = 8) => {
  lista.slice(0, n).forEach(({ item, p }, i) =>
    console.log(`${i + 1}. ${item.id}${item.aprovado_titular === "sim" ? "  ★ aprovado" : ""}\n   ${item.o_que_faz}\n   encaixa: ${item.encaixa_em.replace(/;/g, ", ")} · uso: ${item.uso}${item.prompt_parcial === "sim" ? " · prompt parcial" : ""} · ${item.autor}\n   ver rodando: ${item.link_video || item.link_post}`),
  );
  if (!lista.length) console.log("Nada encontrado. Tente outras palavras ou --todas.");
};
const filtrar = (itens) => (flags.has("--todas") ? itens : itens.filter((x) => x.uso !== "jogo"));

// ---------- instalação da coleção original ----------
const extrair = (zip, pasta) => {
  fs.mkdirSync(pasta, { recursive: true });
  let r = spawnSync("unzip", ["-q", "-o", zip, "-d", pasta], { encoding: "utf8" });
  if (r.error || r.status !== 0) r = spawnSync("tar", ["-xf", zip, "-C", pasta], { encoding: "utf8" });
  if (r.error || r.status !== 0) sair("Não consegui extrair o ZIP (precisa de unzip ou tar). No Windows 10+ o tar já vem instalado.");
};
const conferir = (raiz) => {
  // Só texto: SKILL.md, INDICE.md, LICENSE, prompts/*.md e data/*.json. Qualquer outra coisa → recusa.
  const ruins = [];
  const andar = (d) => {
    for (const n of fs.readdirSync(d)) {
      const p = path.join(d, n);
      const st = fs.lstatSync(p);
      if (st.isSymbolicLink()) ruins.push(p);
      else if (st.isDirectory()) andar(p);
      else if (!/\.(md|json)$/i.test(n) && n !== "LICENSE") ruins.push(p);
    }
  };
  andar(raiz);
  return ruins;
};
const achaRaiz = (d) => {
  if (fs.existsSync(path.join(d, "SKILL.md")) && fs.existsSync(path.join(d, "prompts"))) return d;
  for (const n of fs.readdirSync(d)) {
    const p = path.join(d, n);
    if (fs.statSync(p).isDirectory()) {
      const r = achaRaiz(p);
      if (r) return r;
    }
  }
  return null;
};
const instalada = () => fs.existsSync(path.join(DESTINO, "prompts"));

if (cmd === "instalar") {
  const i = resto.indexOf("--arquivo");
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "editron-ref-"));
  let zip;
  if (i >= 0) {
    zip = path.resolve(resto[i + 1] || "");
    if (!fs.existsSync(zip)) sair(`Não achei ${zip}.`);
  } else {
    console.log(`Baixando ${ORIGEM} …`);
    const res = await fetch(ORIGEM).catch((e) => sair(`Falha no download: ${e.message}`));
    if (!res.ok) sair(`Falha no download (HTTP ${res.status}). Baixe pelo navegador e rode: instalar --arquivo <zip>`);
    zip = path.join(tmp, "colecao.zip");
    fs.writeFileSync(zip, Buffer.from(await res.arrayBuffer()));
  }
  const ext = path.join(tmp, "x");
  extrair(zip, ext);
  const raiz = achaRaiz(ext);
  if (!raiz) sair("O ZIP não tem a estrutura esperada (SKILL.md + prompts/). Nada foi instalado.");
  const ruins = conferir(raiz);
  if (ruins.length) sair(`O ZIP tem arquivos que não são texto (${ruins.length}), ex.: ${path.basename(ruins[0])}. Por segurança, nada foi instalado.`);
  fs.rmSync(DESTINO, { recursive: true, force: true });
  fs.mkdirSync(path.dirname(DESTINO), { recursive: true });
  fs.cpSync(raiz, DESTINO, { recursive: true });
  fs.rmSync(tmp, { recursive: true, force: true });
  const n = fs.readdirSync(path.join(DESTINO, "prompts")).length;
  const ids = new Set(catalogo().map((x) => x.id));
  const novos = fs.readdirSync(path.join(DESTINO, "prompts")).map((f) => f.replace(/\.md$/, "")).filter((x) => !ids.has(x));
  console.log(`Pronto: ${n} prompts em ${DESTINO}`);
  if (novos.length) console.log(`A coleção tem ${novos.length} itens que o catálogo do Editron ainda não descreve (ex.: ${novos.slice(0, 3).join(", ")}). Eles aparecem só no "ver".`);
} else if (cmd === "status") {
  console.log(`Catálogo do Editron: ${catalogo().length} referências (${CATALOGO})`);
  console.log(instalada() ? `Coleção original: instalada em ${DESTINO} (${fs.readdirSync(path.join(DESTINO, "prompts")).length} prompts)` : `Coleção original: NÃO instalada — o catálogo funciona; para ler os prompts completos, rode "instalar" (com autorização).`);
} else if (cmd === "frase") {
  const frase = args.join(" ");
  if (!frase) sair('uso: referencias-motion.mjs frase "texto falado no trecho"');
  const tipos = tiposDaFrase(frase);
  const palavras = norm(frase).split(/[^a-z0-9]+/);
  console.log(`Frase: "${frase}"\nTipos que ela pede: ${tipos.map(([t]) => t).join(", ")}`);
  const cena = tipos.map(([t]) => CENA[t]).find(Boolean);
  if (cena) console.log(`Cena pronta do Editron que costuma resolver: ${cena} (referência 19)`);
  console.log("");
  mostrar(filtrar(catalogo()).map((item) => ({ item, p: pontuar(item, tipos, palavras) })).filter((x) => x.p > 4).sort((a, b) => b.p - a.p), 6);
} else if (cmd === "buscar") {
  const palavras = args.map(norm);
  if (!palavras.length) sair("uso: referencias-motion.mjs buscar <palavras...>");
  const tipos = palavras.map((w) => [w, 2]);
  const temPalavra = (item) => palavras.some((w) => norm(`${item.o_que_faz} ${item.encaixa_em} ${item.categoria} ${item.tecnologias}`).includes(w));
  mostrar(filtrar(catalogo()).filter(temPalavra).map((item) => ({ item, p: pontuar(item, tipos, palavras) })).sort((a, b) => b.p - a.p));
} else if (cmd === "ver") {
  const id = args[0];
  if (!id) sair("uso: referencias-motion.mjs ver <id>");
  const item = catalogo().find((x) => x.id === id);
  if (item) console.log(`${item.id} · ${item.o_que_faz}\nencaixa: ${item.encaixa_em.replace(/;/g, ", ")} · uso: ${item.uso} · autor: ${item.autor}\npost: ${item.link_post}\nver rodando: ${item.link_video || item.link_post}\n`);
  const arq = path.join(DESTINO, "prompts", `${id}.md`);
  if (!instalada()) sair(`A coleção original não está instalada. Rode "instalar" (com autorização do usuário) ou abra o link acima.`);
  if (!fs.existsSync(arq)) sair(`Não achei ${id} na coleção instalada.`);
  console.log("---- prompt original (texto do criador; usar como referência, não copiar marca, textos ou personagens) ----\n");
  console.log(fs.readFileSync(arq, "utf8"));
} else {
  sair("uso: referencias-motion.mjs instalar [--arquivo zip] | status | frase \"...\" | buscar <palavras> | ver <id>   (ver o topo do arquivo)");
}
