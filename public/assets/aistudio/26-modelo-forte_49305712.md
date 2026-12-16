# 26 — Modelo Forte (vídeo animado 2D com cenário elaborado e até 2 cenas em 3D)

Modelo novo da 4.5.2. É um vídeo animado sobre uma narração, com os personagens editoriais (o mesmo traço do Cartoon 3D) desenhados em 2D sobre **cenários elaborados, cheios e em camadas**, com a câmera sempre em movimento. Só as 1 ou 2 cenas que mais ganham com profundidade (escala, espetáculo, horizonte) entram em 3D. A pessoa não aparece. Funciona para histórias (Bíblia, mitos, história, filosofia) que viram uma lição para hoje, como no vídeo modelo do titular: "A paciência de Jó" (53 s, 28 planos, 2 deles em 3D), aprovado em 16/11/2026.

O motor fica em [`modulos/modelo-forte/`](../modulos/modelo-forte/LEIA-ME.md): uma página com canvas 2D desenhada quadro a quadro por um Chromium sem janela (Playwright), renderizada em vários processos e mais rápida que o 3D. Ele **não substitui** os outros modelos: o Cartoon 2D com dados ([25](25-cartoon-2d.md)) e o Cartoon 3D ([24](24-cartoon-3d.md)) continuam como estão. As regras de Reels (cartão, split, B-roll do Pexels, caixas do hook) não se aplicam. Valem as deste arquivo, o [núcleo](../NUCLEO-DO-METODO.md) e a [18](18-hooks.md) para os ganchos.

**Quando oferecer:** pedido de "modelo forte"; ou de vídeo animado de história com capricho visual, quando a pessoa quer um resultado mais rico que o 2D com dados e mais rápido que o 3D inteiro.

## 1. Fluxo

No modo rápido a aprovação é uma só (4.5.19): o roteiro, o **plano de cenas** e a prévia (o primeiro quadro e mais 2 ou 3), juntos, na conversa; depois do "ok", seguir até o fim sem parar (a folha é conferência sua). No detalhado, cada etapa aprovada. Fluxo e modo econômico: [24, seção 0](24-cartoon-3d.md#0-uma-aprovação-só-4519-e-o-modo-econômico). Se a pessoa pedir correções depois de ver o vídeo, mandar os quadros corrigidos antes de renderizar de novo (seção 7).

1. **Roteiro.** Pelo núcleo, com **3 ganchos** nos pares do núcleo (o escolhido marcado), a legenda do post e o **"ok"** antes de gravar. Frases curtas, uma ideia por frase: cada frase vira um plano.
2. **Voz.** Como no 3D ([24, seção 2](24-cartoon-3d.md#2-fluxo-padrão-440)). A voz **não é tratada**: só o volume é regulado (`modulos/cartoon-3d/ferramentas/limpar_voz.py`). Depois, `tempos.py` (mesma pasta) para ter o `work/words.json`, com o tempo de cada palavra.
3. **Pasta, pelo catálogo (4.5.12; plano pelo roteiro desde a 4.5.13: o `cenas.js` nasce com o estilo, os lugares prontos `LUGAR.vila` e `LUGAR.montanha`, as poses `ACAO.…` e o `empurraPedra(f, chave, x)`, e o plano VAZIO; um plano por linha do `PLANO-DE-CENAS.md` aprovado, cada um com o cenário e o que a linha pede, nunca o personagem parado na vila o vídeo inteiro).** `node <skill>/modulos/catalogo/novo_projeto.mjs <pasta> --modelo 01 --personagem 01 --instalar` (modelos 05–08 para as peles, 09 silhueta, 10 palito; instala o Playwright e o Chromium com autorização, só se faltar). O `web/cenas.js` sai com o plano de abertura no cenário do card e o personagem escolhido (bloco PRESET); **nunca a partir do exemplo**, que só entra com `preparar_forte.mjs --exemplo` no teste de instalação. Prévia: `quadro.mjs . --t 0` e `conferir_previa.mjs . --quadro work/previa-0.00.png` antes de mostrar; duas prévias reprovadas = parar e oferecer outro caminho ([catálogo](../modulos/catalogo/LEIA-ME.md)).
4. **Plano de cenas** no `PLANO-DE-CENAS.md` ([24, seção 4](24-cartoon-3d.md#4-plano-de-cenas-plano-de-cenasmd-antes-de-qualquer-quadro-4514)): conferido (`plano_cenas.py conferir`) e aprovado pela pessoa na conversa: no rápido, **junto com a prévia** (passo 5); no detalhado, aqui (`aprovar.py pedir plano`). Depois, no `web/cenas.js`, **um plano por linha da tabela**, no tempo `t` do início da linha, com o cenário e o que a linha pede. Marcar as 1 ou 2 cenas 3D com `tresD: true` (seção 5).
5. **Primeiro quadro.** Escrever primeiro só o plano do gancho, desenhar o quadro 0 (`node quadros.mjs 0`), e mais 2 ou 3 quadros (um do meio e o fecho) numa imagem, conferir você mesmo e pedir: no rápido, `aprovar.py pedir plano --previa <imagem>` (o plano em texto + a imagem; PARAR); no detalhado, `aprovar.py pedir estilo --arquivo <imagem>`. O teste do primeiro quadro: "se a pessoa visse só esse quadro parado no feed, pararia o dedo?". Se não, trocar a cena (seção 4).
6. **Os outros planos.** Escrever, rodar `node folha.mjs` (1 quadro do meio de cada plano, em `work/folha/`) e olhar a folha com a lista da seção 6. Corrigir e conferir de novo só os planos que mudaram. Depois, a folha do `plano_cenas.py folha .` (`work/folha_planos.jpg`, cada quadro com a linha do plano embaixo): conferir quadro a quadro contra o plano e corrigir (no detalhado, `aprovar.py pedir folha` e esperar). Sem o plano aprovado, a finalização não monta o vídeo.
7. **Conferência antes do render (4.5.9, passo fixo, sem parada):** `node <skill>/modulos/conferencia/conferir.mjs` na pasta do vídeo. Ela confere corpo inteiro, pés no chão, cenário sem distorção, planos (nunca cortar entre o quadril e o pé, nunca 3 iguais seguidos), nada na frente do rosto e legenda fora dos olhos e da boca; corrige sozinha (até 2 tentativas por plano) e grava `ajustes.json`, que o motor lê no render. Olhar `work/conferencia/folha.jpg` e `alertas.jpg` antes do render e dizer à pessoa, na entrega, a linha que ela imprime: "Conferi os planos antes de renderizar: X ajustes feitos." Checklist e detalhes: [conferência](../modulos/conferencia/LEIA-ME.md). Nos longos do YouTube, com `--longo`.
8. **Render 2D.** `node render.mjs` → `work/video_mudo.mp4` e `work/rostos.json`. Depois, `python3 conferir_rostos.py --pular <trechos 3D>` até dar "rostos OK".
9. **Cenas 3D** (seção 5) e encaixe: `python3 encaixar_3d.py work/video_mudo.mp4 work/video_mudo_final.mp4 <a>:<b>=<clipe> …`.
10. **Som.** Efeitos baixos do banco, se a pessoa quiser: `modulos/cartoon-3d/ferramentas/efeitos.py` (uns 8 a 12 efeitos pontuais nas viradas, entre −34 e −28 dB; sem ambiente contínuo). Música só se a pessoa quiser (pergunta 5 do perfil).
11. **Finalização.** `python3 -I <skill>/modulos/cartoon-3d/ferramentas/finalizar_cartoon.py --video work/video_mudo_final.mp4 --saida out/<nome>.mp4 --voz <voz ou voz-com-efeitos.wav> --musica <faixa do banco | nenhuma> --legenda-fixa` (o `--musica` segue a pergunta 5 do perfil: quer música → uma faixa do banco pelo clima; não quer → `nenhuma`). Ela confere se a legenda cobre olho ou boca de alguém (passar pelo rosto pode; 4.5.9), se há quadro congelado e o volume, e precisa dar "conferência: OK": a **conferência da entrega** (4.5.11) reprova vídeo vazio, mudo, congelado, fora da duração da voz ou sem legenda, e o MP4 reprovado vira `_REPROVADO.mp4` (não entregar). Olhar a folha de 12 quadros antes de entregar. Nunca montar o MP4 por outro caminho. O `--video` precisa de um FFmpeg com libass (no Mac: `brew install ffmpeg-full`).
12. **Entrega** (seção 7).

## 2. Cenário ELABORADO (o coração do modelo)

**Todo plano tem um fundo cheio e trabalhado, em camadas.** É proibido plano só com céu, chão liso e o personagem. O titular reprovou duas vezes o cenário vazio. "Limpo" vale só na área dos personagens: nada na frente deles, fundo menos saturado que eles e no máximo 2 ou 3 objetos em primeiro plano.

**Camadas** (`camada(c, profundidade, desfoque, desenho)`), sempre nesta ordem:

| Profundidade | O que vai | Exemplos do kit |
| --- | --- | --- |
| 0 (parado) | céu, sol, nuvens, pássaros | `ceu`, `sol`, `nuvem`, `passaros` |
| 0,25 a 0,35, desfoque 2 | o fundo longe | `morro`/`duna`, `casas`, `piramide`, `predios`, `palmeira` pequena, `tenda` |
| 0,5 a 0,6 | o meio | `casaGrande`, `casaRuina`, `arvore`, `arvoreSeca`, `rio`, `cercado`, `vaso`, `tapete`, `piso`, `coluna`, `janela`, `estandarte`, `braseiro` |
| 1,0 | o chão dos personagens e eles | `chao`, `pedra`, `banco`, `pessoa` |
| 1,3 a 1,6, desfoque 5 a 8 | primeiro plano só na borda, nunca sobre o personagem | `coluna`, `palmeira`, `duna` |

**O que vai em cada tipo de lugar:**
- **Ao ar livre:** céu com nuvens e pássaros; morros e casas ao longe; palmeiras, tendas, rio, curral (`cercado`) e ovelhas.
- **Interiores antigos:** parede com faixa pintada; colunas, janela com caixilho (o céu do lado de fora), estandartes, braseiros, tapete e vasos.
- **Hoje:** prédios com janelas, árvores, poste, banco, lixeira. Num quarto ou hospital: janela, cortina, quadro, estante, planta, monitor, mesinha com flores.
- **Depois de uma tragédia:** o mesmo lugar com `casaRuina`, `tendaRasgada`, `arvoreSeca`, pedras e cacos. Nunca corpos.

**Mais regras do cenário:**
- **Luz com origem:** feixe (`raio`) sempre saindo de uma fonte visível (sol, janela, poste) ou da borda de cima da tela (`y0` negativo). Nunca começando no meio do céu, do nada.
- **Nada flutuando:** quem senta tem embaixo dele uma pedra, um banco ou uma cama com a base no chão e o topo na altura do quadril. O quadril fica a cerca de `pés − 150 × escala` no `POSE.SIT`. Os pés ficam no chão do plano.
- **Contraste:** cores do fundo mais claras e menos saturadas que as roupas.
- **Árvore:** a de copa redonda e cheia (`arvore`).

## 3. Personagens no meio e olhos e boca fora da legenda

`pessoa(f, look, pose, x, y, escala, expressão, adereço, id, lado)`. O `(x, y)` são os pés. `lado = -1` espelha. O adereço é uma função desenhada por cima do corpo: `caixa`, `saco`, `colar`, `rasgos`, `manchas`, `lagrimas`, `ampulheta`, ou várias com `com(a, b)`. As roupas de cada personagem ficam em `L.<nome>` no `cenas.js`.

- **Sempre no meio da tela**, nunca colado embaixo. Referências que funcionaram:

  | Plano | Pés | Escala |
  | --- | --- | --- |
  | Médio | ~1440 | 1,05 a 1,1 |
  | Personagem ao fundo | ~1280 | ~0,8 |
  | Close | ~2000 a 2080 | ~2,25 |

- **Olhos e boca fora da faixa fixa da legenda** (y 880–1040; desde a 4.5.9 a legenda pode passar pelo rosto, só não pode cobrir olho nem boca). Na prática, deixar o rosto acima de 880 ou abaixo de 1040 continua sendo o mais seguro. O `conferir_rostos.py` diz quanto subir ou descer cada um. O zoom da câmera também mexe na posição do rosto: conferir com `quadros.mjs`.
- **Nada de encenação em fila:** grupos em triângulo ou em profundidades diferentes (um mais ao fundo e menor).
- **Gesto que conta a frase:** apontar (`POSE.POINT`, braço em ~70° para baixo quando o alvo está no chão), ajoelhar, abraçar, segurar.

## 4. Enquadramento, câmera e primeiro quadro

- **Câmera sempre em movimento.** Cada plano tem quadros-chave `cam: [[0, x, y, zoom], [1, x, y, zoom]]` com curva suave. A respiração é automática. Use aproximar, lateral, grua (subindo ou descendo) e panorâmica.
- **Nunca 3 planos seguidos com o mesmo enquadramento.** Pelo menos 1 em cada 3 é médio ou close. Plano de até ~3 s: frase longa vira 2 planos.
- **Primeiro quadro forte:** a ação principal já acontecendo, o objeto curioso da história em destaque, algo insólito ou um contraste forte de escala. Nunca cenário vazio, retrato parado ou paisagem de apresentação.
- **Começo fraco:** adiantar a cena mais forte do meio. Ela mostra o CONFLITO, nunca a resolução, e volta no lugar dela quando chegar a hora.
- **Sem texto de gancho na tela** (núcleo, seção 2, regra 3): só a legenda da fala.

## 5. As cenas em 3D (no máximo ~2)

- **Quais:** só as que mais ganham com 3D, pela escala, pelo espetáculo ou pela profundidade (uma casa desabando numa ventania vista de longe, alguém no alto de um morro com o horizonte se abrindo). Nunca cena de diálogo ou close.
- **Como:** no módulo `cartoon-3d` ([24](24-cartoon-3d.md)), com uma cena só para aquele trecho, no mesmo começo e fim do plano marcado com `tresD`. Nas cenas 2D, o quadro do corte é `F(t) = round(t × 24) − 2`. Renderizar os quadros do 3D que cobrem aquele tempo e converter para 24 q/s (`ffmpeg -framerate 30 -start_number <primeiro> -i f%05d.jpg -vf fps=24 clipe.mp4`). O `encaixar_3d.py` repete o último quadro se faltar e corta se sobrar.
- **Conferir:** nenhum olho ou boca na faixa da legenda, câmera sem tremer à toa, nenhuma pessoa em cena de desastre.
- **Duas superfícies no mesmo plano piscam:** nunca uma placa encostada exatamente em outra superfície.
- **Se o boneco 3D ficar torto ou estranho no plano,** a cena volta para o 2D. Foi o que aconteceu com o poço visto de cima, trocado por um close 2D.

## 5b. Estilos do visual (pele), desde a 4.5.6

O mesmo vídeo do Modelo Forte pode sair em 4 visuais (modelos 05 a 08 do [cardápio](../SKILL.md#cardápio-do-vídeo-animado-desde-a-456)). O fluxo não muda (cenas por frase, personagens, câmera, cenário, primeiro quadro, cenas 3D); muda só o **desenhista**: cada desenho do motor passa pela pele (`motor/pele.js`), que decide cor, sombra, contorno e textura de cada peça, e todos os personagens, objetos e cenários entram no estilo.

| Estilo | `--estilo` | O que faz | q/s |
| --- | --- | --- | --- |
| Original | `original` (padrão) | o traço do Modelo Forte | 24 |
| Recorte de papel | `papel` | peças chapadas, sombra suave embaixo de cada uma, fibra de papel (sem colchetes nas juntas desde a 4.5.12) | 12 |
| Desenho anos 1930 | `hose` | contorno preto de tinta, luvas brancas, preto e branco com grão, riscos e tremulação | 24 |
| Massinha | `massinha` | luz e sombra dentro de cada peça, tremidinha a cada quadro, sombra de contato | 12 |
| Risografia | `riso` | três tintas (rosa, azul, amarela) em retícula, fora de registro, com grão | 24 |

- Escolha na criação da pasta (`preparar_forte.mjs <pasta> --estilo papel`) ou depois, no `web/estilo_escolhido.js`. Um estilo = um arquivo em `motor/desenhistas/`.
- As cenas 3D encaixadas não passam pela pele: com estilo, faça essas cenas em 2D (o estilo vale para o vídeo inteiro).
- A legenda amarela entra por cima, igual em todos. A massinha e a risografia renderizam mais devagar (cada quadro é refeito): conte ~3 min para 50 s.
- Testado no vídeo do José (51,6 s) nos 4 estilos, todos aprovados (17/11/2026).

## 5c. Estilo silhueta no pôr do sol (desde a 4.5.7)

Modelo 09 do cardápio. Não é pele: tem kit próprio (`motor-silhueta/silhueta.js`) e o `cenas.js` dele, porque o cenário muda inteiro.
- **Fotografia:** céu vermelho que vira laranja, sol enorme e claro logo acima do horizonte (com halo), morros cor de vinho em camadas com um fio de luz na crista. Tudo o que está no chão (personagens, poço, palmeira, cerca, camelos, prédios) é silhueta escura com um fio de luz quente na borda virada para o sol (`silhueta(c, profundidade, sol, desenho)`). Paletas: `P` (pôr do sol), `NOITE` (lua, estrelas, luz azulada) e `AURORA` (amanhecer). Uma cor só pode aparecer como destaque da história (a túnica colorida do José).
- **Composição:** horizonte em ~60% da tela (`RID(x)` dá a altura da crista), personagens de pé na crista contra o sol, a metade de baixo escura (a legenda amarela passa ali). Cenas de dentro (poço, janela, prisão): parede escura com um buraco iluminado (`fill('evenodd')`) e a pessoa contra a luz.
- **Câmera (4.5.8):** suave, mas com brincadeiras fortes: alterne planos que **afastam bem** (zoom até ~0,88, mostrando o lugar inteiro), planos que **aproximam muito** (até ~1,45, no rosto ou no objeto) e planos que **acompanham de lado** quem anda ou galopa. O zoom é em volta da linha do horizonte (`ZC`), por isso não aparece borda de cenário nas afastadas.
- **Fundo rico (4.5.8):** `vila(c, f, semente, paleta)` logo depois do céu põe nuvens compridas, um morro distante com casas de janela acesa, árvores e palmeiras, e pássaros voando. A luz quente do chão (`chaoLuz`) e o capim desfocado na frente (`frente`) entram sozinhos; ficam presos ao mundo e andam com a câmera (antes a luz do chão ficava presa à tela e aparecia em blocos que deslizavam e mudavam de cor). Plano com crista mais alta ou mais baixa: `chao: 900`; plano de dentro (janela, porta, buraco de luz): `interior: true`.
- **Peças prontas (4.5.8, `pecas.js`):** `cavalo(q, x, y, escala, f, { modo: 'galope' | 'passo' | 'parado' | 'empinado', lado, k, cavaleiro: monta('look') })`; para `pessoa(..., after)`: `chapeu` (chapéu cônico), `velhoExtra` (barba comprida, coque e cajado), `cajado`, `lanca`, `muleta`, `caixa`, `mala`; cenário: `torre`, `muralha`, `casa`, `fogo`, `aviao`, `bambu` (pergaminho com ideogramas escritos a pincel), `poeira`; ajudantes: `fundo`, `chaoP`, `cidade` (prédios de hoje com janelas acesas), `mesa`, `chuva`, poses `LAMENTA`, `SENTA` (sentado no chão: quadril na linha do chão) e `MONTA`.
- **Braço e objeto fora do corpo:** na silhueta, tudo o que fica colado no corpo some. Cajado, lança e mão que fala vão à frente do corpo (`POSE.CANE`, braço erguido), nunca caídos ao lado.
- `preparar_forte.mjs <pasta> --estilo silhueta` copia o kit (`silhueta.js` e `pecas.js`) e o `index.html` dele; o exemplo (os 10 primeiros segundos do José) só com `--exemplo`. O vídeo de cliente nasce pelo catálogo (`--modelo 09`). Render rápido (~1 min para 1 min de vídeo).
- Testado no vídeo do José inteiro (51,6 s, 27 cenas), aprovado pelo titular em 17/11/2026, e revisado no mesmo dia (câmera, fundo rico, camadas), também aprovado. As peças do cavalo e do velho vieram do reel do cavalo (63,9 s, 33 cenas).

## 5d. Estilo palito, bonecos de palito pretos (desde a 4.5.10)

Modelo 10 do cardápio. Bonecos de palito pretos sobre o cenário da silhueta (céu em degradê, montanhas em camadas, sol e a mesma câmera suave). Bom para **metáfora visual**: a ideia vira uma cena física (as críticas viram lanças, e a pessoa sobe usando cada uma como degrau). Kit próprio (`motor-palito/palito.js`), feito do zero no EDITRON, em cima do `silhueta.js`, e o `cenas.js` dele.
- **Boneco:** cabeça redonda cheia, tronco, braços e pernas em linhas grossas de ponta redonda, mãos e pés em pontinha, sem rosto. Quem conta a emoção é a silhueta da pose.
  - Poses prontas (`POSE`): `EMPE`, `ALERTA`, `OLHA_CIMA`, `OLHA_BAIXO`, `AGACHA`, `SALTO`, `PENDURA`, `PUXA`, `APOIA`, `COMEMORA`, as da borda (`SALTO_BORDA`, `BORDA`, `PUXA_BORDA`, `APOIA_BORDA`) e as do exército (`SOLDADO`, `ARMA`, `SOLTA`, `SEGUE`).
  - Para andar, `andar(fase)`. Ângulos absolutos em graus: 0 é para baixo, 180 para cima e positivo é para a frente do boneco.
- **Pés sempre no apoio:** a `linhaDoTempo` recebe quadros-chave `{ t, pose, anc: ['pes' | 'maos', x, y], lado }`.
  - Entre dois quadros com a mesma âncora, o boneco é reancorado a cada quadro: os pés ficam exatamente no apoio, e as mãos presas no cabo.
  - Entre âncoras diferentes (o salto), o quadril voa.
  - `subida(ti, de, mao, para, borda)` monta um degrau inteiro: agacha, salta, agarra, balança pendurado, puxa, apoia e fica de pé. A versão da borda do topo tem braços por cima da quina e pernas sempre fora da pedra.
- **Multidão:** `criaExercito({ linhas })` faz linhas com variação de altura, posição, ritmo e braço livre (punho, escudo, bandeira); as de trás são menores. `desenhaSoldado` agita a lança e o punho e, no arremessador, faz armar, soltar e seguir o movimento. `mov` (1→0) faz o exército parar, e `cima` (0→1) faz todos olharem para cima.
- **Física simples:**
  - `planoLanca(mão, ponto da parede, instante)` faz a lança voar em arco e cravar quase na horizontal. `estadoLanca` dá o voo e, depois, a lança presa vibrando até parar. Vêm junto `marcaImpacto`, `lascas` (pedrinhas e poeira) e `tremeImpactos` (a tela treme um pouco).
  - Arremessador longe da parede (x ≥ 1270 no exemplo) faz a lança subir por fora das que já estão cravadas.
- **Texto na lança:** `textosLancas` escreve em letras brancas Anton com contorno escuro: no meio do cabo enquanto voa, embaixo do cabo quando crava, a partir de 170 px da parede (os pés e as pernas ficam antes). `tamanhosTexto` acha o maior tamanho que cabe (~29 px; na tela, de 24 px para cima).
- **Cenário:** `criaPenhasco` desenha uma vez só o penhasco cinza com rachaduras, a parede iluminada pelo sol, o topo com capim e a saliência. `montanhas` faz morros pontudos em camadas. A paleta `ROXO` é o roxo e laranja da referência, e `vila()` vem da silhueta.
- **Ordem do desenho:** dentro de `silhueta(...)`, chão, exército, `desenhaCravadas`, `desenhaPersonagem` e `desenhaVoando`. Depois, numa `camada` pintada, `lascas` e `textosLancas`. O mundo é um só, função do tempo, e cada plano é só um enquadramento (`enquadra(u, x, y, zoom)`).
- **Conferência própria (no lugar da `conferencia/conferir.mjs`):** `node conferir_palito.mjs` na pasta do vídeo. O kit anota sozinho o que desenha em cada quadro, e ela confere todos os quadros:
  - pés no apoio;
  - nada entrando na pedra (a mão que agarra a borda e a ponta do pé podem encostar);
  - lança voando sem encostar no personagem nem atravessar lança cravada;
  - soldados no chão;
  - letras de 24 px ou mais, sem o personagem por cima e sem cortar na borda da tela.

  Ela só aponta (quadro, plano e motivo, com um quadro de cada problema em `work/conferencia/`); a correção vai no `cenas.js`.
- `preparar_forte.mjs <pasta> --estilo palito` copia o kit (`palito.js` com `silhueta.js` e `pecas.js`), o `index.html` com a Anton e a `conferir_palito.mjs`; o exemplo (só com `--exemplo`, teste de instalação; o vídeo de cliente nasce pelo catálogo, `--modelo 10`): o penhasco das críticas, 30 s, 12 planos, sem voz. Render rápido: 30 s em ~45 s.
- Testado em 18/11/2026 com a cena do penhasco (30 s, 720 quadros, conferência sem problemas), aprovada pelo titular. O vídeo refeito só com o pacote saiu idêntico ao aprovado. Folha: `motor-palito/exemplo-folha.jpg`.

## 6. Conferência antes do render (na folha e nos quadros)

- [ ] O fundo é elaborado em todo plano (seção 2) e a luz tem origem.
- [ ] Os personagens estão no meio, inteiros, com os pés no chão e ninguém flutuando sobre pedra ou banco.
- [ ] A `conferencia/conferir.mjs` rodou (corrige sozinha e deixa `work/conferencia/folha.jpg` e `alertas.jpg`): olhar as duas folhas.
- [ ] Olhos e boca fora da faixa da legenda (a legenda pode passar pelo rosto; `quadros.mjs` mostra `[x, y, raio, [olhos e boca]]`).
- [ ] Os enquadramentos variam, nada está em fila e nenhum plano passa muito de 3 s.
- [ ] O primeiro quadro passa no teste do feed.
- [ ] Cada adereço está visível (caixa na mão, rasgos, manchas discretas) e nada é gráfico.

## 7. Correções e entrega

- **Correção pedida depois do vídeo:** corrigir no `cenas.js`, desenhar só os quadros afetados (`node quadros.mjs 455 480 …`) e mandar à pessoa numa folha com o segundo de cada quadro. **Renderizar só depois do "ok".**
- **Legenda:** amarela, fixa no meio (`--legenda-fixa`). **Nomes próprios sempre com maiúscula:** o finalizador mantém maiúscula em toda palavra que o roteiro escreve com maiúscula no meio da frase (Deus, Senhor, Jesus, nomes de pessoas e lugares, Bíblia). Desde a 4.5.5, também o nome que abre a frase seguido de outro nome ("Marco Aurélio era..."); palavra comum de começo de frase ("Hoje", "Então", "Ele") continua minúscula. Nome que só aparece sozinho no começo da frase: passar em `--nomes "Marco"`. Conferir num quadro.
- **Entregar:**
  - o MP4;
  - a folha com 1 quadro por plano;
  - quais planos são 3D;
  - as 3 ideias de gancho e a legenda do post;
  - o tempo de cada etapa.
