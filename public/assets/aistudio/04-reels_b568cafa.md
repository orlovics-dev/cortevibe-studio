# 04 — Reels com apresentador

Aplicar os defaults de [01-metodo.md](01-metodo.md). **Desde a 5.0, o layout padrão é o [Reels gravado](21-estilo-editron.md)** (masculino/geral ou feminino): o apresentador sozinho é o padrão, a tela divide (cartão com máscara e câmera) só quando a cena tem um elemento (foto, pintura, rosto, número, gráfico; cena só de texto não divide a tela), 2 a 4 B-rolls em tela cheia (`BrollTela`) e hook em faixas de ponta a ponta. **Tema:** no primeiro vídeo gravado, perguntar uma vez masculino/geral × feminino e gravar no perfil (`tema do Reels gravado`, [21, seção 4](21-estilo-editron.md#4-masculino-geral--feminino)). As partes sobre a tela dividida dura (`Presenter`) valem para o **layout clássico**, usado só quando o usuário pedir ou em projetos antigos. Hook (3 ideias), cortes, legenda, música, B-roll e regras de texto valem para os dois. Não confundir o hook vivo (padrão) com a alternativa de duas caixas paradas.

## Hook: escolher antes de aplicar

Transcrever e entender a promessa real. Apresentar três opções, nos pares do [núcleo](../NUCLEO-DO-METODO.md#2-ganchos) (polêmico / dor, impactante / causa real, curioso / curiosidade), todas sustentadas pelo vídeo. Cada uma traz texto na tela, fala de abertura e imagem alinhados, no formato de [18 — Hooks](18-hooks.md). O texto da caixa nunca repete a fala: é o segundo gancho (seção 4.1 da 18). Indicar qual parece mais clara e por quê, sem prometer viralização. Esperar a escolha, salvo se o usuário delegou. Não regravar nem sintetizar a voz para fazê-la dizer o hook escrito.

### Padrão do Reels gravado — hook em faixas (4.5; tema na 5.0)

**Hook aprovado antes de montar (5.0):** logo depois da transcrição, mandar as 3 frases e 2 a 4 opções de imagem/B-roll numa folha e esperar a escolha da pessoa ([21](21-estilo-editron.md), seção 2).

B-roll fiel à frase no topo (y 0–800, tema em 1 s e ação desde o 1º meio segundo), apresentador embaixo (o vídeo dele começa em y 800, rosto em y≈1315) e, sobre a emenda, **duas faixas coladas de ponta a ponta da tela**: preta em cima e da cor da marca embaixo (tema feminino: branca com letra escura em cima e rosa embaixo; `HookFaixasTema` escolhe pela paleta) (150 e 165 px, centro em y 815), Anton branco em caixa alta, **a frase inteira numa linha em cada faixa**, a mesma letra nas duas (até 90 px) e ≥ 100 px livres de cada lado. Paradas do 1º ao último quadro do hook (`HookFaixas` em `estilo.tsx`; geometria em `HOOK_FAIXAS` e `SPLIT_HOOK`). **Nunca 2 linhas por faixa:** se a letra ficar abaixo de ≈60 px, encurte a frase. Conferir num still: o rosto da imagem de cima livre e o boné/cabelo do apresentador inteiro logo abaixo da faixa de baixo ([21](21-estilo-editron.md)).

**Caixas vivas (padrão até a 4.4, hoje alternativa):** B-roll fiel à frase no topo, apresentador embaixo, caixa preta em cima e caixa na cor da marca embaixo, Anton branco em caixa alta, frase dividida em dois trechos com sentido. As caixas **entram em 0,3 s junto com o vídeo** (a de cima da esquerda, a de baixo da direita) e **nunca ficam paradas**: flutuam bem de leve até o fim do hook (regra do titular, 28/10/2026). Usar `HookVivo` (`estilo.tsx`): mesma geometria da Alternativa B e o mesmo cálculo de margem (9%, mín. 60 px), com a fonte real medida antes do 1º quadro (o texto não muda de tamanho no começo). **Geometria e conferência (3.1, regra do titular):** as duas caixas ficam 12% menores que na 3.0 e o bloco das duas fica **centrado na divisão do split** (y 960): a de cima cobre 174 px da imagem, a de baixo 174 px do apresentador, e o hook fica simétrico. Em todo vídeo, conferir num still do hook que **a imagem de cima aparece bem, sem a caixa cortar o rosto**, e que a caixa de baixo não cobre a cabeça do apresentador (no máximo um pouco de cabelo). Se a conferência pedir, ajustar `centro` (padrão 960) ou o enquadramento da imagem, sem perder a simetria. Legenda amarela oculta durante o hook. Cores pela paleta do perfil (`fundoCima`, `fundoBaixo`, `corCima`, `corBaixo`).

### Alternativa A — Card/motion contextual animado

Começar com ação visual significativa nos primeiros 3–4 s, relacionada à primeira frase (o título fica legível por pelo menos ~3 s, até 2 linhas — [18](18-hooks.md)): objeto se monta, mecanismo revela uma relação, palavra ganha volume ou elemento muda de estado. Usar área acima do apresentador, sem encostar no topo. Reservar um espaço fixo de leitura e uma trajetória distinta para as peças.

O texto escolhido pode ser título curto no motion. Não repetir uma transcrição extensa na arte. A legenda comum continua, exceto quando o próprio lettering estiver representando exatamente a frase falada: naquele intervalo, ele substitui a legenda para evitar duplicação. Se o título for diferente da fala, não ocultar a legenda apenas por haver um título.

### Alternativa B — Duas caixas fixas

Aplicar somente quando o usuário pedir caixas paradas (sem a entrada e a flutuação do `HookVivo`): B-roll adequado em cima, apresentador embaixo, caixa preta superior e vermelha inferior, letras brancas condensadas (Anton como referência), caixa alta. Dividir a frase em dois trechos com sentido. As caixas não entram letra a letra nem pulsam. Durante esse hook, não adicionar legenda amarela.

Geometria de referência para 1080×1920 (3.1): caixa superior x104/y786/w873/h187; inferior x136/y969/w808/h165, o bloco centrado na divisão do split e desenhado por cima do apresentador (`caixasDoHook()` em `estilo.tsx` calcula para outro `centro`). A conferência da imagem de cima vale aqui também. Usar `HookDuasCaixas` (`biblioteca/src/caixas.tsx`): mede o texto com a fonte real e reduz a letra até sobrar **margem de 9% (mín. 60 px) de cada lado** — principalmente na caixa vermelha, mais estreita —, sempre numa linha. Texto espremido de borda a borda é erro. Não comprimir horizontalmente as letras para caber. Um pedido de cores diferentes altera só o perfil acordado.

Não havendo B-roll fiel, usar imagem ilustrativa pertinente, se autorizada e disponível, ou propor o formato A. Não fingir que existe o arquivo de referência de outro projeto.

## Tela dividida e ocupação (layout clássico)

> No Reels gravado (5.0), a tela dividida é o **cartão** e só entra quando a cena tem um elemento: geometria, enquadramento (olhos em y≈1060, sem cortar o cabelo; quem grava perto usa `ENQ_CARTAO_PERTO`), legenda logo acima dele (y≈745) e passagens de câmera estão em [21](21-estilo-editron.md). A regra do solo, logo abaixo, vale para os dois layouts.

B-roll ou motion na área superior; apresentador na inferior. As mídias preenchem suas áreas sem esticar, sem fundo desfocado, transparência aparente ou barras. A junção usa máscara espacial fina e suave, não faixa larga cinza.

Referência (padrão 1.4): degradê fino de 18 px centrado em y960 (≈y951–969). Faixa larga ou acinzentada é defeito — ver [padrão de motion](13-padrao-motion.md). Ajustar olhando o resultado real. A máscara funde a borda entre áreas, não reduz a opacidade de toda a imagem. Conferir vídeo exportado, pois borda vista na prévia pode ser defeito do conteúdo.

No split, centro do rosto aproximadamente no centro da metade inferior: x540/y1440. Esse é o centro do rosto, não necessariamente a linha dos olhos. **Solo (regra do titular, 24/10/2026): apresentador mais perto e cabeça mais alta** — escala ≈1,25 e **olhos um pouco abaixo da linha do terço superior (≈36% da altura, y≈690 em 1920)**; a cabeça nunca fica no meio da tela. Zoom: ≈1,45, olhos y≈650. Valores em `ENQUADRAMENTO` (reels.tsx); `framingsFromFace` já aplica. Conferir num still: olhos entre y≈620 e 720, testa e cabelo inteiros. Não aplicar um mesmo deslocamento aos dois layouts.

Motion superior: composição equilibrada com leve preferência pela parte inferior de sua área. Referência de objeto principal entre y310 e y735; adaptar ao volume visível incluindo sombra e perspectiva. Um pequeno gráfico não deve ficar colado ao topo distante da cabeça. Títulos, legenda e rosto têm áreas protegidas.

Motion da área superior: começar pelas cenas da [linguagem cinética 2.1](19-motion-cinetico.md) (sem `cheia`, já ficam acima de y≈820).

## Zooms e mudanças de quadro

**Nunca mais de 4 s sem movimento do quadro** (regra do titular, 24/10/2026). Além das mudanças de layout por bloco de pensamento, usar mais zoom in e zoom out: `comMovimento(cortes, fim, { palavras })` insere, em todo trecho maior que 4 s, um zoom (solo ↔ zoom; split ↔ split 7% mais perto) a cada ~3 s, no começo de uma frase; `maiorTrechoParado` confere (≤ 4 s). Whoosh só nas mudanças reais de layout; os zooms automáticos são silenciosos. Nada de tremor ou pulso rápido: cada zoom é uma aproximação/afastamento suave de 14 frames. Escala e posição são animadas juntas para centralizar o rosto. Respeitar zoom já gravado; não existe área extra fora da fonte. **No Reels gravado**, use `comMovimentoCartao(colarNosCortes(chaves, cortesDaTabela(ROSTO)), fim, iniciosDasLegendas)` (as trocas de modo caem no quadro do corte mais próximo, até 0,12 s; o rosto.ts passa antes pelo `alinhar_rosto.py`) (cartão ↔ cartão mais perto; solo ↔ zoom) e as passagens de câmera de [21](21-estilo-editron.md): recuo/avanço de 18 frames e pan lateral de 0,55 s, cada uma com whoosh.

Em split → solo, expandir a área do apresentador enquanto reposiciona o rosto, ajusta o crop e retira a área superior. No inverso, coordenar a revelação. Referência inicial: 14 frames a 30 fps, curva suave. Não reiniciar mídia, congelar rosto, duplicar pessoa, esticar proporção ou criar frame vazio. Legenda acompanha a mudança com suavização breve, sem cruzar olhos.

Tracking corrige desvios significativos, suavizado ao longo do tempo. Não perseguir cada gesto. Mudanças gráficas sobre fonte já editada não autorizam alterar áudio.

## Música por assunto (2.8)

Todo Reel leva música de fundo bem baixa, uma por bloco de assunto, entrando logo depois do hook (riser e transição continuam iguais). Planejar os blocos junto com as cenas: anotar no PLANO-DE-CENAS a tabela bloco → assunto → faixa (pelo nome do arquivo). Regras e exemplo em [08](08-audio-midias.md).

## Distribuição e final

Alternar solo, motion e apoio visual; **no Reels gravado (5.0) o solo é o padrão** e o cartão aparece só onde a fala tem um elemento para mostrar (cena só de texto fica em solo; a frase forte vira `LegendaBloco`). **B-roll obrigatório: 2 a 4 B-rolls em tela cheia por vídeo (`BrollTela`, corte seco no quadro da emenda), além dos do cartão (`MidiaNaCena`), e mais quando a fala trouxer exemplos visuais** (objeto, lugar, ação do dia a dia). Eles precisam ser fiéis à fala e cada um entra na palavra que mostra (1,5–3 s), sem repetir clipe nem repetir os dos últimos vídeos da pessoa, e **sempre na taxa de quadros do vídeo** (`python3 -I scripts/broll_taxa.py <clipes>`, antes de usar). No layout clássico, em tela cheia (`BrollWord`) ou no topo do split. Menos de 2 só quando não existir clipe fiel — dizer na entrega. Usar 2–3 frases especiais e 2–3 cenas 3D onde duração e conteúdo comportarem; em vídeo curto, menos.

**Antes de entregar (5.0):** `python3 -I scripts/conferir_piscadas.py saida/<video>.mp4 --montagem <pasta>/montagem-base.json` (quadro solto, congelado e emenda com duas trocas; olhar cada caso apontado). O vídeo termina na última frase.

Na conclusão, representar apresentação, nome, credencial, missão e CTA apenas se falados/autorizados. Pode ser mais simples; não abandonar o final nem acrescentar longa tela parada. **Três ideias de hook acompanham OBRIGATORIAMENTE toda entrega** (no chat e no PLANO-DE-CENAS), indicando qual foi usada, sem inserir versões alternativas no vídeo ([18](18-hooks.md), seção 8).
