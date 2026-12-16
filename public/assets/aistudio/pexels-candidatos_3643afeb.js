// Editron · pexels-candidatos.js — rodar no console de uma aba aberta em https://www.pexels.com
// (ferramenta de JavaScript do navegador do agente). Sem chave de API, sem download.
//
// 1) Ajuste TERMOS e ORIENTACAO ("portrait" para reels, "landscape" para horizontal 16:9).
//    B-roll do GANCHO (references/08-audio-midias.md, "B-roll do gancho"): pelo menos 5 termos, um de cada
//    ângulo — literal, simbólico, emocional, ação e contraste — e pelo menos 8 candidatos no total.
// 2) Execute: devolve até 10 vídeos por termo (id + url da capa) e, em "todos", a lista única sem repetir id,
//    com o termo que trouxe cada um. Capa é só triagem: os finalistas são conferidos assistindo o clipe
//    (início, meio e fim) e recebem nota de 0 a 10; no gancho só entra média 8 ou mais.
// 3) Para ver as capas em UMA captura de tela, chame mostrarCapas(lista) com os pares devolvidos e tire um screenshot
//    (espere ~3 s: as capas carregam depois).
// 4) Tamanho exato antes de pedir autorização (terminal):
//      curl -sIL -A "Mozilla/5.0" https://www.pexels.com/download/video/ID/ | grep -i content-length | tail -1
// 5) Baixar SOMENTE após o usuário aprovar (nome, fonte e tamanho informados).
// Exemplo (vídeo sobre terapia com IA): literal, simbólico, emocional, ação, contraste
const TERMOS = [
  "person talking to phone at night",
  "hands typing emotional message",
  "woman crying relief",
  "therapy session talking",
  "lonely person bed phone",
];
const ORIENTACAO = "portrait";

// devolve [id, urlDaCapa] — a capa vem da própria página (o padrão de URL fixo falha em muitos vídeos)
async function candidatos(termo) {
  const r = await fetch("https://www.pexels.com/search/videos/" + encodeURIComponent(termo) + "/?orientation=" + ORIENTACAO);
  const h = await r.text();
  const imgs = [...h.matchAll(/https:\/\/images\.pexels\.com\/videos\/(\d+)\/([^"?\s]+?\.(?:jpe?g|png))/g)].map((m) => [m[1], m[0]]);
  const seen = new Set();
  return imgs.filter(([id]) => !seen.has(id) && seen.add(id)).slice(0, 10);
}

// lista = res.todos (ou parte dela); aceita [id, url] ou [id, url, termo]
function mostrarCapas(lista) {
  const v = ORIENTACAO === "portrait";
  const W = v ? 126 : 190, H = v ? 224 : 107;
  document.body.innerHTML =
    '<div style="display:flex;flex-wrap:wrap;gap:6px;background:#fff;padding:4px">' +
    lista
      .map(
        ([id, url, termo], i) =>
          `<div style="width:${W}px;font:12px sans-serif"><img src="${url}?auto=compress&w=400" style="width:${W}px;height:${H}px;object-fit:cover;background:#ddd"><br><b>${i + 1}</b> ${id}${termo ? "<br>" + termo : ""}</div>`,
      )
      .join("") +
    "</div>";
  return "ok";
}

(async () => {
  const res = { porTermo: {}, todos: [] };
  const vistos = new Set();
  for (const t of TERMOS) {
    res.porTermo[t] = await candidatos(t);
    for (const [id, url] of res.porTermo[t]) if (!vistos.has(id)) { vistos.add(id); res.todos.push([id, url, t]); }
  }
  return res;
})();
