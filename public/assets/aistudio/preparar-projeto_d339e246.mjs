#!/usr/bin/env node
// Editron · preparar-projeto.mjs — monta um projeto de edição pronto (Windows, macOS e Linux).
//
//   node preparar-projeto.mjs <pasta-do-novo-projeto>
//   node preparar-projeto.mjs <projeto-existente> --atualizar   (só biblioteca, sons e fontes)
//
// Copia o projeto-modelo (versões testadas), a biblioteca para src/editron-lib/, os sons e a
// transição para public/editron/, o banco de efeitos para public/editron/sons/ (com voz/), as músicas para
// public/editron/musica/ e as fontes para public/fonts/. Não instala nada: depois rode "npm install" dentro do projeto.
// Desde a 4.5.3 as mídias dos exemplos não vêm mais no pacote (o vídeo de exemplo fica no site): não há public/exemplos/.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SKILL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const atualizar = args.includes("--atualizar");
const destinoArg = args.find((a) => !a.startsWith("--"));

const sair = (msg) => {
  console.error(msg);
  process.exit(1);
};
if (!destinoArg) sair("uso: node preparar-projeto.mjs <pasta-do-projeto> [--atualizar]");
const destino = path.resolve(destinoArg);

const copiar = (de, para, filtro = () => true) => {
  if (!fs.existsSync(de)) sair(`não encontrei ${de} — a skill está completa? (copie a pasta da skill inteira, a que tem o SKILL.md)`);
  fs.mkdirSync(para, { recursive: true });
  let n = 0;
  for (const nome of fs.readdirSync(de)) {
    const a = path.join(de, nome);
    const b = path.join(para, nome);
    if (fs.statSync(a).isDirectory()) n += copiar(a, b, filtro);
    else if (filtro(nome)) {
      fs.copyFileSync(a, b);
      n++;
    }
  }
  return n;
};

const existe = fs.existsSync(destino);
const vazio = !existe || fs.readdirSync(destino).filter((n) => !n.startsWith(".")).length === 0;

if (atualizar) {
  if (!existe || !fs.existsSync(path.join(destino, "package.json"))) sair(`${destino} não parece um projeto (sem package.json). Para criar um novo, rode sem --atualizar.`);
} else if (!vazio) {
  sair(`${destino} já existe e não está vazia. Escolha uma pasta nova, ou use --atualizar para trocar só a biblioteca e os sons de um projeto Editron existente.`);
}

const relatorio = [];
if (!atualizar) {
  const modelo = path.join(SKILL, "projeto-modelo");
  const n = copiar(modelo, destino, (nome) => nome !== "LEIA-ME.md");
  // o .gitignore vai sem ponto no pacote (alguns extratores de ZIP escondem ou descartam arquivos com ponto)
  const gi = path.join(destino, "gitignore");
  if (fs.existsSync(gi)) fs.renameSync(gi, path.join(destino, ".gitignore"));
  fs.mkdirSync(path.join(destino, "projetos"), { recursive: true });
  fs.mkdirSync(path.join(destino, "saida"), { recursive: true });
  relatorio.push(`projeto-modelo: ${n} arquivos`);
}
relatorio.push(`biblioteca → src/editron-lib: ${copiar(path.join(SKILL, "biblioteca", "src"), path.join(destino, "src", "editron-lib"))} arquivos`);
const pub = path.join(destino, "public", "editron");
const sons = copiar(path.join(SKILL, "assets", "efeitos-sonoros"), pub, (nome) => /\.(mp3|wav)$/i.test(nome));
const trans = copiar(path.join(SKILL, "assets", "transicoes"), pub, (nome) => /\.mp4$/i.test(nome));
const musicas = copiar(path.join(SKILL, "assets", "musica"), path.join(pub, "musica"), (nome) => /\.mp3$/i.test(nome));
relatorio.push(`sons e transição → public/editron: ${sons + trans} arquivos (inclui sons/ e sons/voz/)`);
relatorio.push(`músicas de fundo → public/editron/musica: ${musicas} arquivos`);
relatorio.push(`fontes → public/fonts: ${copiar(path.join(SKILL, "biblioteca", "fontes"), path.join(destino, "public", "fonts"))} arquivos`);

// conferência: os caminhos que o código da biblioteca espera
const esperados = ["public/editron/whoosh.mp3", "public/editron/riser.mp3", "public/editron/transicao-screen.mp4", "public/editron/sons/pop.mp3", "public/editron/sons/voz/pop.mp3", "public/editron/musica/parte-misteriosa-curiosa-meio-tensao.mp3", "src/editron-lib/conteudo-minimalista/texto.tsx", "src/editron-lib/corte-podcast/CortePodcast.tsx", "src/editron-lib/musica.tsx", "public/fonts/Anton-Regular.ttf", "src/editron-lib/reels.tsx", "src/Root.tsx"];
const faltando = esperados.filter((p) => !fs.existsSync(path.join(destino, p)));

console.log(`Editron · projeto ${atualizar ? "atualizado" : "criado"} em ${destino}`);
for (const r of relatorio) console.log("  · " + r);
if (faltando.length) sair("FALTANDO: " + faltando.join(", "));
console.log("  · conferência de caminhos: OK");
const fin = path.join(SKILL, "scripts", "finalizar.mjs");
if (atualizar) {
  // dependências que versões novas da biblioteca passaram a usar (ex.: desfoque.tsx → @remotion/motion-blur, 2.1.0)
  const pkg = JSON.parse(fs.readFileSync(path.join(destino, "package.json"), "utf8"));
  const deps = { ...pkg.dependencies, ...pkg.devDependencies };
  const modelo = JSON.parse(fs.readFileSync(path.join(SKILL, "projeto-modelo", "package.json"), "utf8")).dependencies;
  const faltam = Object.keys(modelo).filter((d) => !deps[d]);
  if (faltam.length) {
    const rv = (deps.remotion || "").replace(/^[^\d]*/, "");
    const lista = faltam.map((d) => (d.startsWith("@remotion/") && rv ? `${d}@${rv}` : `${d}@${modelo[d]}`)).join(" ");
    console.log(`\nAVISO: a biblioteca nova usa pacotes que este projeto ainda não tem. Instale dentro do projeto:\n  npm i --save-exact ${lista}`);
  }
}
console.log(atualizar ? "\nPronto. Renderize um trecho do seu projeto para conferir." : `\nPróximos passos:\n  cd "${destino}"\n  npm install\n  node "${fin}" src/index.ts EditronExemplo saida/teste-editron.mp4`);
