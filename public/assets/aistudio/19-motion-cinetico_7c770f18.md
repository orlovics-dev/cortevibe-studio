# 19 — Motion cinético 2.1 (referência principal de motion)

Aprovado pelo titular em 22/10/2026 a partir de três testes só de motion: "tá muito melhor". **Nos próximos vídeos, as partes de motion usam esta linguagem primeiro.** A estrutura de cada formato não muda: split, solo, zoom, legenda comum, cortes, hooks, sons e regras de tela continuam como em [04](04-reels.md), [13](13-padrao-motion.md) e [15](15-horizontal.md). Muda só como o motion se move.

Implementação pronta: `biblioteca/src/cinetico.tsx` (cenas e técnicas), `desfoque.tsx` (desfoque de movimento) e o exemplo `ExemploCinetico` (≈29 s) registrado no projeto-modelo. Modelos HTML equivalentes em `modelos/motion-html/` (peças avulsas, ver no fim).

Para escolher **qual** animação cada frase pede, use o acervo de 703 referências em [20](20-referencias-motion.md); esta página define **como** ela se move.

## Duas proibições do titular (23/10/2026)

- **Nada de letras embaralhadas** (scramble/decode, letras e símbolos sorteados que viram a palavra): "fica muito ruim". Removido da biblioteca; mesmo que uma referência do acervo sugira, use letra a letra com mola ou máscara.
- **Nada de tela vazia**: no máximo 0,5 s sem nada em qualquer parte de motion. O primeiro elemento entra até 0,2 s depois do início da cena; se a palavra-chave só é falada depois, entra antes um elemento de espera ligado ao assunto e a palavra chega na fala.

## As técnicas

| Técnica | Como é | Onde usar |
| --- | --- | --- |
| Mola fechada (`molaS`) | Fórmula fechada de mola amortecida em segundos: sobe, passa um pouco e assenta. Sem estado, então qualquer frame dá sempre o mesmo resultado. | Toda entrada. Nada de easing linear. |
| Letra a letra com mola (`LetrasMola`) | Cada letra sobe ~0,9 em, sai de um desfoque de 12 px e ganha opacidade, uma a cada 1/16 de batida (0,0625 s). Saída: sobe e desfoca, escalonada pela metade. | Frase de impacto, título de cena, assinatura. |
| Revelação por máscara (`RevelaMascara`) | O texto aparece atrás de uma borda que varre; uma faixa da cor da marca acompanha a borda. | Virada ("A IA EDITA."), resposta, promessa. |
| Desregistro de impressão | No golpe, duas cópias deslocadas 2–4 px (cor da marca e ciano) piscam por 0,2 s. | Só no impacto da entrada. Nunca contínuo. |
| Punch-in de câmera (`punchIn`) | A cena dá um soco de ~4% de escala que assenta em ~0,5 s a cada golpe. | Cada entrada importante. |
| Física simples | Queda com gravidade, quique com alturas decrescentes e achatamento no contato, líquido que sobe com onda e agita a cada item. | Itens que entram num recipiente; ponto que leva o olhar. |
| Ritmo humano de digitação | ~17 letras/s, pausa curta depois de cada espaço, cursor pisca só no fim. | Pergunta, prompt, busca. |
| Destaque que percorre cartões | Um brilho da cor da marca passa por cada cartão, em sequência, deslocando-o 14 px. | Lista de 2–4 respostas já na tela, para não ficar parada. |
| Desfoque de movimento (`DesfoqueMovimento`) | O trecho é renderizado em vários instantes por frame e misturado (obturador de câmera). | Envolver só as cenas cinéticas. |

## As cenas prontas

Tempos em **segundos da montagem**. Sem `cheia`, a cena ocupa o topo do split (1080×990) e fica inteira acima de y≈820, longe da legenda (843–970). Com `cheia`, ocupa a tela toda (peça sem apresentador, tela cheia do reel).

```tsx
import { CenaBusca, CenaImpacto, CenaReceita, duracaoBusca } from "./editron-lib/cinetico";
import { DesfoqueMovimento } from "./editron-lib/desfoque";

// golpes tipográficos: até 3 frases curtas, cada uma com sua técnica; marca opcional
<CenaImpacto ate={8} golpes={[
  { at: 0.1, linhas: ["PARE DE", "EDITAR NA MÃO"] },
  { at: 1.9, linhas: ["SÓ", "GRAVA."] },
  { at: 3.5, linhas: ["A IA", "EDITA."], tecnica: "mascara" },
]} marca={{ at: 5.4, texto: ["EDIT", "RON"], frase: "VOCÊ CRIA · O EDITRON EDITA" }} />

// receita: itens caem e o recipiente enche até o resultado
<CenaReceita de={8} ate={17.6} titulo={["RECEITA", "do reel perfeito"]}
  itens={[{ at: 9.6, nome: "1 vídeo bruto", detalhe: "gravado de uma vez", icone: "video" }, /* ... até 6 */]}
  pronto={{ at: 14.8, titulo: "REEL", italico: "pronto" }} rodape="NÃO PRECISA PROGRAMA DE EDIÇÃO" />

// busca: ponto quica → barra → pergunta digitada → respostas em cascata (duracaoBusca diz quanto tempo ela pede)
<CenaBusca de={17.6} ate={27} selo="PERGUNTA REAL" pergunta="como editar um reel em minutos?"
  respostas={[{ titulo: "Grava de uma vez", detalhe: "sem se preocupar com erro" }, /* 2–4 */]} />
```

Ícones da receita: `video`, `corte`, `legenda`, `zoom`, `3d`, `som`, `texto`, `check`. Cor da marca: troque `CIN.cor` (ou o tema do projeto) — não espalhe cores novas.

**Sons:** cada cena traz os seus (pop, teclas, check, impacto, concluído) do banco de efeitos `sons/` ([08](08-audio-midias.md)). Padrão `voz` = vídeo com narração: banco com a faixa da fala recortada e cada efeito nivelado sob a voz (−36 LUFS momentâneo, 08). Peça sem fala: `voz={false}`. `som={false}` desliga. Os sons tocam mesmo dentro do `DesfoqueMovimento` (ele descartaria o áudio; a biblioteca toca por fora). Outro componente com som: deixe o som fora do `DesfoqueMovimento`.

### CenaPromptAurora (2.3) — "você pede e ele faz"

Card de vidro sobre uma aurora de luz (três manchas desfocadas que flutuam e brilhos que piscam). O pedido é digitado com ritmo humano, sobe como balão da conversa, o agente responde com 1–4 etapas que se completam (barra de progresso e ✓) e o card encolhe até a pílula final com a marca. Tela cheia em qualquer proporção (9:16, 4:5 do carrossel, 16:9). Aprovada pelo titular em 23/10/2026; a lógica da aurora veio de um preset público estudado e foi reescrita (créditos em [12](12-fontes.md)).

```tsx
import { CenaPromptAurora, duracaoPromptAurora } from "./editron-lib/aurora";
<CenaPromptAurora de={12.4} pedido="edita meu vídeo bruto no padrão reels"
  etapas={[{ texto: "Cortando pausas e erros", detalhe: "silêncios e tropeços fora" }, { texto: "Legenda em 1 linha" }]}
  marca="minha-marca/logo.png"            // opcional; PNG com fundo preto
  pronto={{ texto: "MP4 pronto", frase: "VOCÊ GRAVA · O EDITRON EDITA" }}
  cores={{ a: "#F12E42", b: "#6F1020", c: "#b3132a" }} />   // duracaoPromptAurora(pedido, nEtapas) → s
```

Use em: demonstração de produto/agente/app, "você manda e ele faz", abertura ou CTA de anúncio, pergunta → resposta. Num reel com apresentador ela ocupa a tela cheia (o apresentador sai), como um B-roll de motion. Textos do pedido e das etapas vêm da fala; detalhes sem números inventados.

### CenaPalavrasBatida (2.5) — palavras que batem na tela

Uma palavra por vez, no instante em que é falada: entra grande e desfocada (1,6× → 1 com mola), assenta e é empurrada pela próxima (cresce e some rápido, sem ficar por trás da nova). Destaques na cor da marca com desregistro e punch-in; pulso de luz no fundo a cada batida; um som por batida. **Tamanho padrão aprovado: no máximo 190 px e 72% da largura** (o titular achou o original grande demais). Aprovada em 23/10/2026; lógica estudada de um preset público e reescrita (créditos em [12](12-fontes.md)).

```tsx
import { CenaPalavrasBatida, palavrasDaFala } from "./editron-lib/palavras";
<CenaPalavrasBatida ate={6.1} palavras={[
  { texto: "VOCÊ", at: 0.2 }, { texto: "SÓ", at: 0.72 }, { texto: "GRAVA.", at: 1.2, destaque: true },
]} />                                   // topo do split; `cheia` para tela toda; `tamanho` e `largura` mudam o padrão
// direto da transcrição: palavrasDaFala(palavras, 0.1, 6.1, ["GRAVA", "EDITA"])
```

Use em: hook falado em frases curtas, virada, manifesto, chamada final ("você só grava. o EDITRON edita."). Uma palavra por batida, 3–8 batidas; destaque em 1 de cada 2 ou 3. A legenda comum some no trecho (a própria cena escreve a fala).

### Estilo holograma (2.4) — cubos e elementos parecidos

Regra: todo cubo, caixa, prisma ou painel com espessura usa este estilo ([13](13-padrao-motion.md)). Aprovado pelo titular em 23/10/2026; lógica estudada de um preset público e reescrita (créditos em [12](12-fontes.md)).

```tsx
import { CaixaHolograma, CenaCuboHolograma, FundoHolograma, HOLO_EDITRON, PlayHolograma } from "./editron-lib/holograma";
// cena pronta (tela cheia): faces chegam e se encaixam, uma função por face, play no centro, assinatura
<CenaCuboHolograma de={20} ate={28} rotulos={["CORTE", "LEGENDA", "MOTION", "ZOOM", "SOM", "B-ROLL"]}
  assinatura={{ at: 25.2, texto: ["EDIT", "RON"], frase: "SEU AGENTE DE EDIÇÃO COM IA" }} />
// peça solta: qualquer caixa (ex.: painel 16:9 fino) sobre o fundo holograma
<FundoHolograma de={20} />
<CaixaHolograma at={20.2} x={540} y={760} largura={640} altura={360} profundidade={70} rotulos={["PAINEL"]}
  giro={{ velocidade: 14, x: 12, balanco: 5 }} centro={<PlayHolograma />} />
```

Rótulos: frente, trás, direita, esquerda, topo, base. `montagem={0}` deixa a caixa já montada. Cores: `HOLO_EDITRON` ou `{ aresta, brilho, grade, fundo }` da marca. No topo do split, use `CaixaHolograma` dentro da área (até y≈820) sem o `FundoHolograma` de tela cheia.

## Como encaixar num reel (sem mudar a estrutura)

1. Plano de cenas como sempre ([04](04-reels.md)). Onde o plano já pedia motion, escolher primeiro uma cena cinética que conte a fala:
   - frase de impacto / virada / hook sem apresentador → `CenaImpacto`;
   - frase curta falada palavra por palavra, manifesto, chamada final → `CenaPalavrasBatida`;
   - "o que vai em…", passo a passo, ingredientes de um método → `CenaReceita`;
   - pergunta do público, "como fazer X?", dúvida comum → `CenaBusca`;
   - algo que "tem várias faces" (funções de um produto, pilares de um método), "bloco", "caixa", "pacote" → `CenaCuboHolograma` ou `CaixaHolograma`;
   - "você pede e ele faz", demonstração de app/agente, abertura ou CTA de produto → `CenaPromptAurora` (tela cheia).
2. Os textos vêm da fala (palavras curtas, até ~14 letras por linha). Não inventar números, medidas ou resultados.
3. `at` de cada golpe/item = momento em que a palavra é dita (transcrição). A cena começa ~0,3 s antes da primeira palavra.
4. Envolver só a cena em `<DesfoqueMovimento>`; o apresentador, a legenda e cenas 3D (Three.js) ficam fora.
5. A legenda comum continua, salvo quando a própria cena escreve exatamente a frase falada (regra de [04](04-reels.md)). Nada sobreposto: a cena não invade a legenda nem a testa ([13](13-padrao-motion.md)).
6. Uma cena cinética por trecho de motion; 2–3 por vídeo de 60 s, intercaladas com as cenas 3D e swing que encaixarem melhor.
7. Revisar com `revisar.mjs stills` nos instantes de golpe e no meio de cada transição antes do render final.

**Custo:** o desfoque renderiza o trecho envolvido 5× (padrão `amostras={5}`). O exemplo inteiro (29 s, tudo com desfoque) levou ~40 s num Mac Apple Silicon. Prévia rápida: `<DesfoqueMovimento ligado={false}>`.

## Modelos HTML (peças avulsas)

`modelos/motion-html/impacto.html`, `receita.html` e `busca.html` são as três peças originais (10 s, 1080×1920). Servem para:

- ver a referência exata do movimento aprovado;
- fazer uma peça só de motion rápida trocando os textos (anúncio, abertura, story).

Regra de toda página: `window.quadro(t)` desenha o estado no segundo `t`, sem `setTimeout`, transição de CSS ou animação contínua. Gravar dentro da pasta do projeto:

```sh
node <skill>/scripts/gravar-html.mjs <skill>/modelos/motion-html/busca.html saida/busca.mp4 10
```

Sai um MP4 sem áudio, com desfoque de movimento (4 subquadros; `1` para prévia rápida). Para entrar num reel, preferir a cena Remotion equivalente; se usar o MP4, colocar em `public/` e tocar com `<OffthreadVideo>` só no trecho de motion.

## Checklist

- [ ] Cada entrada tem mola (passa e assenta), nada linear.
- [ ] Um golpe por vez; desregistro e punch-in só no golpe.
- [ ] Textos curtos tirados da fala; nenhum número inventado.
- [ ] No split, nada abaixo de y≈820; nada sobre a testa.
- [ ] Desfoque só nas cenas cinéticas; sons audíveis e abaixo da voz.
- [ ] Frame do meio da troca de cena limpo (a anterior já saiu).

Origem: técnicas estudadas em prompts públicos de animação e reescritas como implementação própria (créditos em [12 — Fontes](12-fontes.md)).
