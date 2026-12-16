#!/usr/bin/env node
// Editron · instalar-skill.mjs — deixa o EDITRON achável nas próximas conversas (Windows, macOS e Linux).
//
//   node instalar-skill.mjs <pasta-de-trabalho> [--agente claude|codex|todos] [--atualizar]
//
// Desde a 4.5.16 o ZIP abre numa pasta só, `editron/`, com o SKILL.md no primeiro nível e o resto do pacote junto (00-COMECE,
// VERSAO.json…); no formato antigo a skill ficava em skills/editron/ e o pacote dois níveis acima. Este script entende os dois.
// Rodado com a própria pasta da skill como destino, usa a pasta de cima como pasta de trabalho (copiar a skill para dentro dela
// mesma entraria em laço).
//
// Copia esta skill para <pasta>/.claude/skills/editron/ (Claude Code) e <pasta>/.agents/skills/editron/ (Codex) e, se a
// pasta ainda não tiver, cria um CLAUDE.md e um AGENTS.md curtos apontando para o EDITRON. Assim, abrindo essa mesma
// pasta numa conversa nova, o agente já encontra o método sem a pessoa explicar. Não apaga nem substitui nada: uma
// skill já instalada só é trocada com --atualizar (a anterior fica guardada em editron-skill-anterior/, com a data), e um CLAUDE.md ou
// AGENTS.md que já existe nunca é mexido.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SKILL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PACOTE = fs.existsSync(path.join(SKILL, "VERSAO.json")) ? SKILL : path.resolve(SKILL, "..", ".."); // 4.5.16: formato novo (pasta única) ou antigo
const args = process.argv.slice(2);
const atualizar = args.includes("--atualizar");
const iAg = args.indexOf("--agente");
const agente = iAg >= 0 ? args[iAg + 1] : "todos";
const pastaArg = args.find((a, i) => !a.startsWith("--") && (iAg < 0 || i !== iAg + 1));
if (!pastaArg) {
  console.error("uso: node instalar-skill.mjs <pasta-de-trabalho> [--agente claude|codex|todos] [--atualizar]");
  process.exit(1);
}
let pasta = path.resolve(pastaArg);
if (pasta === SKILL) {
  pasta = path.dirname(SKILL);
  console.log(`A pasta indicada é a própria pasta do EDITRON (a do SKILL.md). Vou usar a pasta de cima como pasta de trabalho: ${pasta}`);
} else {
  const dentro = path.relative(SKILL, pasta);
  if (dentro && !dentro.startsWith("..") && !path.isAbsolute(dentro)) {
    console.error(`A pasta ${pasta} fica dentro da pasta do EDITRON. Rode da pasta onde o ZIP foi extraído: node editron/scripts/instalar-skill.mjs .`);
    process.exit(1);
  }
}
if (!fs.existsSync(pasta)) {
  console.error(`A pasta ${pasta} não existe.`);
  process.exit(1);
}

const versao = (dir) => {
  try {
    const v = [path.join(dir, "VERSAO.json"), path.join(dir, "..", "..", "VERSAO.json")].find((f) => fs.existsSync(f));
    return JSON.parse(fs.readFileSync(v, "utf8")).versao;
  } catch {
    return null;
  }
};
const versaoPacote = (() => {
  try {
    return JSON.parse(fs.readFileSync(path.join(PACOTE, "VERSAO.json"), "utf8")).versao;
  } catch {
    return "?";
  }
})();

const destinos = [];
if (agente === "claude" || agente === "todos") destinos.push({ nome: "Claude Code", dir: path.join(pasta, ".claude", "skills", "editron"), entrada: "CLAUDE.md" });
if (agente === "codex" || agente === "todos") destinos.push({ nome: "Codex", dir: path.join(pasta, ".agents", "skills", "editron"), entrada: "AGENTS.md" });
if (!destinos.length) {
  console.error('--agente precisa ser "claude", "codex" ou "todos".');
  process.exit(1);
}

const hoje = new Date().toISOString().slice(0, 10);
let erro = false;
for (const d of destinos) {
  if (path.resolve(d.dir) === SKILL) {
    console.log(`${d.nome}: a skill já roda de ${d.dir}.`);
    continue;
  }
  if (fs.existsSync(path.join(d.dir, "SKILL.md"))) {
    if (!atualizar) {
      console.log(`${d.nome}: já existe uma skill do EDITRON em ${d.dir} (não mexi). Para trocar pela versão ${versaoPacote}, rode de novo com --atualizar.`);
      continue;
    }
    // fora da pasta de skills: duas pastas com a skill "editron" lá dentro confundiriam o agente
    const base = path.join(pasta, "editron-skill-anterior", `${d.entrada === "CLAUDE.md" ? "claude" : "codex"}-${hoje}`);
    const guarda = fs.existsSync(base) ? `${base}-${Date.now()}` : base;
    fs.mkdirSync(path.dirname(guarda), { recursive: true });
    // 5.0: até a 4.5.20 o Estrategista vinha DENTRO do EDITRON (modulos/estrategista); desde a 5.0 é vendido à parte.
    // Quem já tinha continua com ele: antes de guardar a skill antiga, o Estrategista vai para a pasta própria, ao lado
    // da skill do EDITRON (skills/editron-estrategista), onde o EDITRON 5.0 o encontra. Nada dele é apagado.
    const estratAntigo = path.join(d.dir, "modulos", "estrategista");
    const estratNovo = path.join(path.dirname(d.dir), "editron-estrategista");
    if (fs.existsSync(path.join(estratAntigo, "SKILL.md"))) {
      if (fs.existsSync(path.join(estratNovo, "SKILL.md"))) {
        console.log(`${d.nome}: o Estrategista já está em ${estratNovo} (não mexi).`);
      } else {
        fs.cpSync(estratAntigo, estratNovo, { recursive: true });
        fs.writeFileSync(path.join(estratNovo, "ORIGEM.txt"), `Estrategista mantido na atualização do EDITRON para a ${versaoPacote} (${hoje}). Até a 4.5.20 ele ficava dentro do EDITRON, em modulos/estrategista.\n`, "utf8");
        console.log(`${d.nome}: o seu Estrategista continua instalado, agora em ${estratNovo}.`);
      }
    }
    fs.renameSync(d.dir, guarda);
    console.log(`${d.nome}: a skill anterior foi guardada em ${guarda}`);
    // 5.0: o que é da pessoa nunca se perde na atualização. Se ela guardou a minha-biblioteca/ (perfil, preferências do diretor,
    // sugestões) ou o meu-perfil.md DENTRO da pasta da skill antiga, eles vão para a pasta de trabalho (sem sobrescrever nada que já esteja lá).
    for (const item of ["minha-biblioteca", "meu-perfil.md"]) {
      const de = path.join(guarda, item), para = path.join(pasta, item);
      if (!fs.existsSync(de)) continue;
      fs.cpSync(de, para, { recursive: true, force: false, errorOnExist: false });
      console.log(`${d.nome}: ${item} da skill anterior preservado em ${para} (nada foi sobrescrito).`);
    }
  }
  fs.mkdirSync(path.dirname(d.dir), { recursive: true });
  fs.cpSync(SKILL, d.dir, { recursive: true });
  // o VERSAO.json fica no topo do pacote (no formato novo, já veio junto): leva uma cópia para a skill instalada saber a própria versão
  if (PACOTE !== SKILL) try {
    fs.copyFileSync(path.join(PACOTE, "VERSAO.json"), path.join(d.dir, "VERSAO.json"));
  } catch {}
  if (!fs.existsSync(path.join(d.dir, "SKILL.md"))) {
    console.error(`${d.nome}: a cópia para ${d.dir} falhou.`);
    erro = true;
    continue;
  }
  console.log(`${d.nome}: skill instalada em ${d.dir} (versão ${versaoPacote}).`);

  const entrada = path.join(pasta, d.entrada);
  const rel = (p) => path.relative(pasta, p).split(path.sep).join("/") || ".";
  const skillRel = rel(d.dir);
  const comece = rel(path.join(PACOTE, "00-COMECE-AQUI.md"));
  const MARCA = "Esta pasta tem o **EDITRON** instalado"; // cabeçalho que só este instalador escreve
  const texto =
    `# EDITRON\n\n${MARCA} (versão ${versaoPacote}). Fale sempre em português do Brasil. O EDITRON **só cria vídeo**.\n\n` +
    `- Skill: \`${skillRel}/SKILL.md\`. Leia o tronco e, para cada vídeo, só a ficha do formato (o roteamento do SKILL diz qual) e o briefing do diretor de arte.\n` +
    `- Primeira vez, instalação ou dúvida de preparo: \`${comece}\`.\n` +
    `- Roteiro, gancho ou legenda do post: leia antes \`${skillRel}/NUCLEO-DO-METODO.md\`.\n` +
    `- Projeto de edição: \`editron-video/\` (se não existir, crie com \`node ${skillRel}/scripts/preparar-projeto.mjs editron-video\`).\n` +
    `- Escolhas de vídeo da pessoa: \`meu-perfil.md\` nesta pasta (ler no começo de toda conversa).\n` +
    `- Sem \`meu-perfil.md\` ou num chat sem pedido: \`${skillRel}/fichas/inicio.md\` (boas-vindas e as 4 opções: vídeo animado, vídeo gravado, anúncio, outro).\n` +
    `- EDITRON ESTRATEGISTA (vendido à parte): se existir \`${rel(path.join(path.dirname(d.dir), "editron-estrategista"))}/SKILL.md\`, a estratégia e a primeira conversa seguem ele (o padrão de antes).\n`;
  if (!fs.existsSync(entrada)) {
    fs.writeFileSync(entrada, texto, "utf8");
    console.log(`${d.nome}: criei ${d.entrada} nesta pasta, apontando para o EDITRON.`);
  } else if (atualizar && fs.readFileSync(entrada, "utf8").includes(MARCA)) {
    // 5.0: o arquivo foi escrito por este instalador numa versão anterior: troca só o bloco do EDITRON, do "# EDITRON" até o
    // próximo título de nível 1 (o bloco de outro produto, como o do Estrategista, e o que a pessoa escreveu ficam iguais).
    const atual = fs.readFileSync(entrada, "utf8");
    const ini = atual.indexOf("# EDITRON\n");
    if (ini >= 0) {
      const resto = atual.slice(ini + 1);
      const m = resto.search(/\n# (?!EDITRON\n)/);
      const fim = m >= 0 ? ini + 1 + m + 1 : atual.length;
      fs.writeFileSync(entrada, atual.slice(0, ini) + texto + (fim < atual.length ? "\n" + atual.slice(fim) : ""), "utf8");
      console.log(`${d.nome}: atualizei o bloco do EDITRON no ${d.entrada} (o resto do arquivo ficou igual).`);
    }
  } else {
    console.log(`${d.nome}: ${d.entrada} já existe na pasta; não mexi (a skill instalada basta).`);
  }
}
if (erro) process.exit(1);
console.log("\nPronto: nas próximas conversas, abra esta mesma pasta no Claude Code ou no Codex e o EDITRON já estará disponível.");
