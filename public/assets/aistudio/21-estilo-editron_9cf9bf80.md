# 21 — Reels gravado: padrão masculino (geral) e feminino (5.0)

O padrão do EDITRON para **vídeo gravado com apresentador** (Reels, especialista, venda). Ele nasceu de dezenas de Reels reais aprovados e substitui o estilo EDITRON antigo (3.0–4.5), em que o apresentador nunca saía da tela e o cartão ficava o tempo todo. O que mudou está na seção 8.

**Dois temas do mesmo layout**, escolhidos no primeiro vídeo gravado e guardados no perfil (seção 4):
- **masculino / geral** (padrão): tema escuro, hook em faixa preta + faixa da cor da marca, legenda amarela com contorno preto;
- **feminino**: tema claro em rosas, hook em faixa branca + faixa rosa, legenda branca com a palavra falada em rosa, cartões laterais nos solos.

**Olhar do diretor:** o apresentador é a estrela; o motion entra só quando acrescenta. Bonito aqui = fala desde o primeiro quadro, cortes limpos sem respiro e sem palavra comida, B-roll que mostra a frase no exato momento e encaixado na tela, nada cortado, nada encostado em borda, cor da pele natural.

Implementação na biblioteca (`biblioteca/src/`):
- `cartao.tsx`: apresentador em solo, zoom, split do hook e cartão com máscara; câmera; legenda que acompanha o quadro; enquadramento por gravação (`ENQ_CARTAO_PADRAO`, `ENQ_CARTAO_PERTO`);
- `estilo.tsx`: fundo, vidro, rótulos, seção, mídia em cartão, hook em faixas e a paleta (tema escuro ou claro);
- `gravado.tsx` (5.0): `BrollTela` (B-roll em tela cheia), `HookFaixasTema`, `CartaoLateral`, `PALETA_MASCULINA`, `PALETA_FEMININA`, `paletaDoTema`, `enquadramentoDoTema`, `colarNosCortes`, `noCorte`, `cortesDaTabela`;
- `ExemploGravado.tsx`: exemplo neutro de 15 s nos dois temas (`ExemploGravado` e `ExemploGravadoFeminino` no Root).

## 1. O que é

| Peça | Como é |
| --- | --- |
| **Solo (o padrão)** | O apresentador sozinho em tela cheia, perto, com a câmera sempre andando (aproximações suaves). É o que a tela mostra quando a fala não tem um elemento para mostrar. |
| **Cartão (tela dividida)** | O vídeo do apresentador encolhe num cartão de cantos arredondados (x 34, y 790, 1012×1096) e a cena entra em cima, na faixa segura. **Só quando a cena tem um elemento**: foto, pintura, rosto, número que a pessoa fala, ícone ou gráfico. |
| **B-roll em tela cheia** (`BrollTela`) | **2 a 4 por vídeo**, os mais fortes, ocupando a tela inteira por 1,5–3 s, com a legenda por cima. Corte seco no quadro exato da emenda; dois seguidos se emendam (`emenda`). |
| **B-roll no cartão** (`MidiaNaCena`) | Os outros B-rolls, em cartão grande acima do apresentador (y≈250–700), entrando na palavra. |
| **Hook em faixas** (`HookFaixasTema`) | Imagem do gancho em cima (y 0–800), apresentador embaixo, e duas faixas coladas de ponta a ponta sobre a emenda, com a frase inteira numa linha em cada uma. |
| **Frase de destaque** (`LegendaBloco`) | No solo, a frase que resume o vídeo vira legenda grande em bloco de cor (1 ou 2 por vídeo). É o lugar da frase forte que não tem elemento. |
| **Cartão lateral** (`CartaoLateral`, feminino) | Nos solos do tema feminino, um cartão claro no alto da direita (x 670–1040, y 245–695) com um ícone ou desenho e o título em até 2 linhas; o rosto fica à esquerda. |
| **Etiqueta de seção** (`Secao`) | Pílula pequena em y 200 com o bloco de assunto, junto das cenas do cartão. |

## 2. Regras (obrigatórias)

### Fala e cortes
1. O vídeo **já começa com fala** no primeiro quadro: nunca respiração, silêncio ou quadro preto ([03](03-cortes-transcricao.md), "Começo sem respiro").
2. **Nenhuma palavra comida e nunca apertar as pontas**: o eco/rabo da palavra fica. **Pausas de 0,1–0,3 s nas emendas são aceitas**; acima disso, ouvir. Conferência de pontas **ouvida** antes de liberar: `conferir_pontas.py` ([03](03-cortes-transcricao.md)).
3. **Sem respiro, sem erro, sem engasgo** (sai no corte, no silêncio). **Sem repetição:** frase dita duas vezes fica com o melhor take (normalmente o último bom); tomada abandonada no meio sai (`reinicios.py`, `conferir_repeticoes.py`).
4. Velocidade da fala: **1,0×** (outra só se a pessoa pedir e ficar no perfil).
5. **Volume igual entre os cortes** (nenhum pulo de volume ou de chiado na emenda); saída em ~−16 LUFS.
6. **Cor e luz iguais entre os takes.** Arquivo HDR (iPhone): base sempre do proxy SDR, pele natural, nunca apresentador avermelhado.
7. **Troca de enquadramento no quadro exato do corte**, nunca 1 quadro antes ou depois (dá a "bugada"): `alinhar_rosto.py` depois do `rostos.py`, e as trocas de modo coladas no corte mais próximo (`colarNosCortes`, até 0,12 s). Corte no mesmo enquadramento: alternar um zoom leve (`comMovimentoCartao` já faz) para o corte não "pular".
8. Legenda = **o que a pessoa disse**, conferida contra o som (estalo de boca vira texto inventado no transcritor: sai).

### Tela dividida e motion
1. **Motion só quando acrescenta:** foto, pintura, rosto, número, ícone ou elemento gráfico. **Cena que seria só um texto (título, frase, pílula) não divide a tela:** fica o apresentador sozinho. Se a frase for forte, vira a `LegendaBloco` do solo.
2. Na divisão, a metade de cima **nunca fica vazia** esperando a informação entrar: o primeiro elemento entra até 0,2 s depois da cena; uma informação sozinha fica grande no meio.
3. Na divisão, o **rosto/boné/cabelo do apresentador inteiro** no cartão; faixas e recorte nunca cortam cabeça ou rosto (conferir num still).
4. **Sobre o apresentador** (solo): nunca texto branco chapado nem pílula clara; só vidro escuro (`Vidro escuro`) ou pílula de cor sólida (`PilulaSolida`), longe da cabeça. No tema feminino, o cartão lateral fica no alto da direita, fora do rosto.
5. **Nunca mais de 4 s sem movimento** do quadro (`comMovimentoCartao`: solo ↔ zoom, cartão ↔ cartão perto, no começo das frases).
6. Não há número fixo de solos: o solo é o padrão e o cartão aparece onde há elemento. Num vídeo de 1–2 min, o cartão costuma aparecer de 4 a 8 vezes.

### Hook
1. **Aprovado antes de montar:** logo depois da transcrição, mandar as 3 frases de gancho (polêmica, impactante, curiosa — [18](18-hooks.md)) e 2 a 4 opções de imagem/B-roll numa folha, e **esperar a escolha** da pessoa. Imagem de gancho já usada em outro vídeo dela não entra sem perguntar.
2. Faixas paradas de ponta a ponta (150 e 165 px, centro em y 815), **frase inteira numa linha** em cada faixa, a mesma letra nas duas (até 90 px, nunca abaixo de ≈60: encurte a frase), ≥ 100 px livres nas laterais. O texto **nunca repete a fala** (é um segundo gancho, mais forte).
3. Imagem do gancho **em tela cheia na parte de cima** (y 0–800), sem story reduzido nem desfoque; se o vertical não couber a ação (rosto e mãos), buscar a versão horizontal.
4. Conferir num still do meio do hook: o rosto da imagem de cima livre, as faixas com a frase numa linha e o boné/cabelo do apresentador inteiro logo abaixo da faixa de baixo (o vídeo dele começa em y 800, rosto em y≈1315).

### B-roll
1. **2 a 4 B-rolls em tela cheia por vídeo** (`BrollTela`), além dos do cartão; 1,5–3 s cada, entrando na palavra, com corte seco no quadro da emenda (`noCorte`).
2. **O diretor confere cada B-roll:** faz sentido com a frase naquele segundo? é o melhor possível? está encaixado (nada cortado: rosto, objeto, ação)? Fiel ao texto: falou de época antiga, imagem de época; falou de um lugar, o lugar. No cartão, o assunto fica no centro da faixa de cima depois do recorte (`origem`).
3. **B-roll do gancho** (a escolha mais importante): mostra o tema em 1 s sem som, com ação no primeiro meio segundo, visualmente encaixado. 5 termos de busca → ≥ 8 candidatos → olhar início, meio e fim → nota ≥ 8 → entregar as 2 alternativas seguintes.
4. **Proibido:** pessoa falando para a câmera ou mexendo a boca (parece dublagem), pessoa parada olhando para a câmera, plano genérico, texto, logo, marca d'água, imagem pixelada ou que perde o assunto no 9:16.
5. **Não repetir B-roll** no mesmo vídeo nem nos últimos vídeos da mesma pessoa (conferir o `MIDIAS.csv` dos projetos anteriores).
6. **B-roll na mesma taxa de quadros do vídeo:** clipe de 24/25 q/s num vídeo de 30 q/s trava. `broll_taxa.py` em todo clipe baixado, antes de pôr no vídeo.

### Som e fim
1. Música bem baixa (−22 dB sob a voz), uma faixa por bloco de assunto, **nivelada** (`nivelar_musica.py`), entrando no fim do hook ([08](08-audio-midias.md)).
2. O vídeo **termina na última frase** (último quadro da fala, `conferir_fim.py`); nada parado sobrando, sem fecho extra obrigatório. Cartão de seguir no fecho só se a pessoa quiser (seção 7).

## 3. Montagem (passo a passo)

1. **Tema:** ler no `meu-perfil.md` o `tema do Reels gravado`. Sem resposta, perguntar antes de montar (seção 4) e gravar no perfil.
2. **Cortes e base** ([03](03-cortes-transcricao.md)): `analisar.py` → descartes → `reinicios.py` → `cravar.py` → `conferir_bordas.py --aplicar` → `montar.py` → **`conferir_pontas.py`** (ouvir cada "OUVIR") → `base.py` → `medir_respiros.py` → `conferir_repeticoes.py` → `legendas.py --montagem montagem-base.json`.
3. **Hook aprovado** (seção 2, Hook) antes de qualquer cena.
4. **Rosto por trecho e corte exato:**
   ```
   python3 -I scripts/rostos.py --video public/<projeto>/base.mp4 --montagem <pasta>/montagem-base.json --saida src/<projeto>/rosto.ts
   python3 -I scripts/alinhar_rosto.py --base public/<projeto>/base.mp4 --montagem <pasta>/montagem-base.json --rosto src/<projeto>/rosto.ts
   ```
   (Vision, macOS; em outro sistema, um still por trecho medido à mão.) Rodar os dois de novo sempre que a base mudar.
5. **B-rolls:** buscar e baixar (com autorização), registrar no `MIDIAS.csv`, e `python3 -I scripts/broll_taxa.py public/<projeto>/broll/*.mp4`. Escolher os 2–4 de tela cheia.
6. **Plano** (`PLANO-DE-CENAS.md`): por frase, solo / cartão (qual elemento) / B-roll em tela cheia / frase de destaque. **Uma cena que seria só texto é solo.**
7. **Composição:**
   ```tsx
   import { ApresentadorCartao, Cena, LegendaCartao, MidiaNaCena, comMovimentoCartao, rostoPorTrechos, type Chave } from "../editron-lib/cartao";
   import { Etiqueta, Fundo, Luz, PaletaEstilo, Secao, TituloMola, Vidro } from "../editron-lib/estilo";
   import { BrollTela, CartaoLateral, HookFaixasTema, colarNosCortes, cortesDaTabela, enquadramentoDoTema, noCorte, paletaDoTema } from "../editron-lib/gravado";
   import { ROSTO } from "./rosto";
   const TEMA = "masculino"; // do perfil: "masculino" (geral) ou "feminino"
   const PALETA = paletaDoTema(TEMA, { cor: "#…" }); // cor da marca da pessoa, se houver
   const ENQ = enquadramentoDoTema(TEMA); // confira num still; quem grava perto usa ENQ_CARTAO_PERTO
   const rosto = rostoPorTrechos(ROSTO), CORTES = cortesDaTabela(ROSTO);
   const CHAVES = comMovimentoCartao(colarNosCortes([{ at: 0, to: "split" }, { at: HOOK_FIM, to: "solo" }, { at: 6.4, to: "cartao" }, { at: 9.1, to: "solo" }, …], CORTES), FIM, CAPTIONS.map((c) => c.from));
   <PaletaEstilo value={PALETA}>
     <Fundo />
     {/* topo do hook (imagem escolhida, y 0–800) */}
     <Secao de={6.4} ate={9.1} texto="O PROBLEMA" />
     <Cena de={6.4} ate={9.1} entra="camera" sai="camera">{/* Luz + Vidro + o ELEMENTO (foto, número, ícone) + Etiqueta */}</Cena>
     <MidiaNaCena src="<projeto>/broll/clipe.mp4" de={…} ate={…} rotulo="…" />
     <ApresentadorCartao src="<projeto>/base.mp4" chaves={CHAVES} rosto={rosto} enquadramento={ENQ} />
     <CartaoLateral de={…} ate={…} titulo="Duas linhas|no máximo">{/* ícone SVG 370×260 */}</CartaoLateral>   {/* só feminino, nos solos */}
     <BrollTela src="<projeto>/broll/forte.mp4" de={noCorte(12.3, CORTES)} ate={noCorte(14.9, CORTES)} />
     <HookFaixasTema fim={HOOK_FIM} cima="…" baixo="…" />
     <LegendaBloco … y={1150} />   {/* frase de destaque no solo; esconda a LegendaCartao nessa janela */}
     <LegendaCartao captions={CAPTIONS} chaves={CHAVES} rosto={rosto} enquadramento={ENQ} ocultar={[[0, HOOK_FIM], …]} />
     {/* riser + transição no fim do hook, whoosh nas trocas, música por assunto */}
   </PaletaEstilo>
   ```
   Ordem no JSX: `Fundo` → topo do hook → `Secao`/`Cena`/`MidiaNaCena` → `ApresentadorCartao` → cartão lateral e texto do solo → `BrollTela` → `HookFaixasTema` → `LegendaBloco` → `LegendaCartao` → sons e música.
8. **Revisão:** stills de cada cena (começo, meio e fim), do meio do hook, de cada solo do tema feminino (cartão lateral fora do rosto, legenda fora da boca) e do quadro depois de cada troca; `verificar-texto.mjs` com "texto OK".
9. **Entrega:** `finalizar.mjs` → `conferir_fim.py --video` → **`conferir_piscadas.py saida/<video>.mp4 --montagem <pasta>/montagem-base.json`** (quadro solto, congelado, emenda com duas trocas: olhar cada caso; gesto rápido não é defeito) → conferência da entrega.

## 4. Masculino (geral) × feminino

**A escolha:** no primeiro vídeo gravado, depois da transcrição e junto com as opções de gancho, perguntar uma vez: *"Qual visual você prefere para os seus Reels gravados: o padrão (escuro, faixa preta e a cor da sua marca, legenda amarela) ou o feminino (claro, em tons de rosa, legenda branca com a palavra falada em rosa)?"* Gravar no `meu-perfil.md` (`tema do Reels gravado`) e não perguntar de novo; trocar só se a pessoa pedir. Sem resposta, vale o masculino/geral.

| | Masculino / geral | Feminino |
| --- | --- | --- |
| Paleta | `paletaDoTema("masculino")`: fundo preto quente, a cor da marca nas faixas, pílulas e luzes | `paletaDoTema("feminino")`: fundo rosa claro, vidro claro, rosa nas faixas, pílulas e luzes (`tema: "claro"`) |
| Hook | faixa preta com letra branca + faixa da cor da marca com letra branca | faixa branca com letra escura + faixa rosa com letra branca |
| Legenda | Poppins 800 amarela, contorno preto (9 px) | Poppins 800 branca, contorno escuro (6,5 px), **a palavra falada acesa em rosa** (`destaque`) |
| Solo | olhos a ≈36% (y≈690), legenda y≈1150 (`ENQ_CARTAO_PADRAO`) | rosto à esquerda e mais baixo, **cartão lateral** no alto da direita, legenda abaixo do queixo (y≈1315, `ENQ_CARTAO_PERTO`) |

**A paleta é da pessoa:** se ela tem cor de marca, ela entra em `cor` (e `corEscura`; no feminino, também `destaque`, um tom mais vivo para a palavra falada). O tema (claro/escuro, a forma do hook e da legenda) não muda com a cor. Registrar a paleta no perfil ("daqui pra frente…"). Não misturar paletas no mesmo vídeo. A pessoa pode pedir o tema feminino com outra cor (ex.: lilás) ou o geral com cor clara: o que muda é só a paleta.

**Enquadramento:** `enquadramentoDoTema` é só o ponto de partida. Quem grava perto (rosto com 400–460 px de largura) usa `ENQ_CARTAO_PERTO` em qualquer tema; quem grava longe, o padrão. Decidir num still do solo: olhos e testa inteiros, legenda fora da boca, cartão lateral fora do rosto.

## 5. Recursos extras (3.1): título atrás da cabeça, câmera lenta e foto antiga

Para **um momento forte**, não para o vídeo inteiro: cada um no máximo uma vez por vídeo, onde a fala pedir. Opcionais; sem a ferramenta, a cena é feita do jeito de sempre.

| Recurso | Quando usar | Como |
| --- | --- | --- |
| **Título atrás da cabeça** | Num solo, quando a pessoa diz um número curto ou uma palavra-chave forte (um ano, "NÃO", o nome do método). | `scripts/recorte.py --video base.mp4 --de --ate --saida recorte.webm` (máscara quadro a quadro, **só macOS**). No JSX: `ApresentadorCartao` → `TituloAtras` → `RecortePorCima` (com o mesmo `enquadramento`) → legenda. Anton na **cor sólida da marca** (nunca branco: a parede costuma ser clara), sobe de trás da cabeça na palavra e pode rachar num verbo de ruptura (`racha`). Sem macOS: o título no vidro escuro do topo. |
| **Câmera lenta (RIFE)** | B-roll com movimento rápido ou fluido (mão, água, tinta, cabelo, gente andando) numa frase que pede pausa ou peso. | `scripts/camera_lenta.py --video --ini --dur --fator --saida`. Com o RIFE instalado, os quadros novos são criados de verdade; sem ele, o FFmpeg faz uma versão que só serve para movimento lento. |
| **Foto antiga ampliada (Real-ESRGAN)** | Foto pequena ou antiga (domínio público, de arquivo) mostrada grande. | `scripts/ampliar_foto.py --foto --recorte x:y:l:a --saida` (padrão: 70% ESRGAN + 30% ampliação comum + grão leve, para a pele não ficar "de plástico"). Em preto e branco num cartão. Texto pequeno vira borrão: não usar em print com letra. |

Instalação (com autorização, programas de licença livre) em [02](02-preparacao.md), seção "Ferramentas opcionais". Registrar no plano onde cada recurso entrou.

## 6. Repertório de animações (3.3)

Peças prontas em `biblioteca/src/repertorio/` (ideias do catálogo do HyperFrames, Apache-2.0, reescritas para o Remotion), com as cores da paleta (`useCores()`). Encaixe: `PecaCartao` (no cartão, acima do apresentador; `t0` = segundo em que o relógio da peça começa), `PecaFaixa` (peça 16:9 numa faixa), `PecaTela` (peça vertical por cima de tudo).

**Regra de escolha:** para cada trecho, a peça que mais encaixa no que a frase diz e mostra; não repetir a mesma peça no vídeo; variar entre vídeos (conferir o plano anterior); registrar no plano qual peça entrou e por quê. **5.0: a peça precisa ter um elemento** (mão, cursor, interface, desenho, número, gráfico). As peças que são só texto **não dividem a tela**.

| Peça (arquivo) | Quando a fala pede |
| --- | --- |
| `MaoAnotacao`, `SublinhadoMao`, `TracoMao`, `CaixaMao` (maoDesenho, cursoresMao) | marcar uma palavra-chave num objeto ou tela; lista que se acumula e depois é negada (sublinhar e **riscar**); apontar uma parte de uma tela |
| `CanetaAnota`, `CursorTutorial`, `ChecklistCursor`, `CursorAgente`, `CursorMagnetico` (cursores, checklist, cursoresMao) | "olhe para isto"; ajuste numa tela; passos de um processo clicados quando ditos; "a IA faz por você"; escolher entre opções |
| `LousaDesenho`, `TelaQuebrando`, `PapelRasgando`, `Portal`, `RecuoCamera` (efeitos, papel, espaco) | ideia (lâmpada desenhada); virada antes → depois; "outro nível"; hierarquia que se revela |
| `PilhaNotificacoes`, `Sobrecarga`, `VidroLiquido`, `TelaMonitor` (efeitos, espaco) | excesso e distração; resultado bom chegando; "como aparece na tela" |
| `Comentarios`, `PostRede`, `ConversaIA`, `FaixaJornal`, `NotificacoesCelular` (social, social2) | o que o público escreve; um post; pergunta a uma IA; notícia; avisos no celular (só em situação muito específica) |
| `CartaoSeguir` (social) | o "me segue" do fecho, se a pessoa quiser (`PecaTela`); **sem número de seguidores se não for real** |
| `GraficoLapis` (destaques) | comparação de números que a pessoa **fala** (barras a lápis; nenhum número inventado) |
| `LegendaBloco` (destaques) | **a frase de destaque do solo**: legenda grande palavra a palavra com as palavras-chave em bloco de cor; esconda a `LegendaCartao` nessa janela; `y` entre 1150 e 1280 (no feminino, abaixo do queixo), sem cobrir a boca; 1 ou 2 por vídeo |
| `TextoAtras` (destaques) | uma palavra gigante atrás do apresentador num solo (entre o vídeo e o `RecortePorCima`, como o `TituloAtras`: um dos dois, uma vez por vídeo) |
| Só texto: `PainelAeroporto`, `LetrasExplodem`, `PalavraFundo`, `PalavraArremessada`, `TintaRevela`, `EscritaMao` | **não entram no cartão** (regra 5.0). A frase forte vira `LegendaBloco` no solo; a palavra forte, `TextoAtras`/`TituloAtras` |
| `LegendaPilula` (textos) | legenda alternativa, só se o perfil pedir outra legenda |

**Cuidados:** peças de rede social são genéricas (nunca logo, nome ou cor de marca de app); números e nomes só os da fala ou do perfil; uma ideia por cena, nunca duas peças empilhadas; licença e origem em `biblioteca/src/repertorio/LICENCA-REPERTORIO.md`.

## 7. Zonas seguras (4.5)

No Reels, o cabeçalho cobre a faixa de cima e a legenda do post e os botões cobrem a de baixo (e a lateral direita). **Nada importante fica nas bordas:**

| Faixa da tela (1080×1920) | Regra |
| --- | --- |
| Acima de y≈200 | Nada importante. A etiqueta de seção fica em y 200 (`Secao`). |
| y≈260–700 | Cenas do cartão (`Cena`, segura por padrão: camada 20% menor começando 140 px abaixo do topo; desenhe no espaço de 1080×790). |
| y≈250–700 | B-roll no cartão (`MidiaNaCena`, 921 px de largura). |
| x 670–1040, y 245–695 | Cartão lateral dos solos do tema feminino (`CartaoLateral`). |
| y≈745 · y≈1150 (y≈1315 perto) | Legenda do cartão · legenda do solo (`ENQ_CARTAO_PADRAO` · `ENQ_CARTAO_PERTO`). |
| y≈1260–1420 | Cartão de seguir do fecho, se houver (`CartaoSeguir`, `baixo` 500, `escala` 0,94), num solo, logo abaixo da legenda. |
| Abaixo de y≈1440 e x > 960 entre y 1000 e 1700 | Nada importante (legenda do post e botões). |
| B-roll em tela cheia | O assunto do clipe no meio da tela (`origem`), longe das bordas; a legenda continua por cima. |

**Fim do vídeo:** termina no **último quadro da fala**. `const FIM` = último quadro inteiro da base (`python3 -I scripts/conferir_fim.py --base public/<projeto>/base.mp4` imprime o valor); antes de entregar, `conferir_fim.py --video saida/<video>.mp4` precisa dar "fim OK". Cartão de seguir, se houver, entra ≈1,6–2 s antes do fim e termina antes do último quadro.

## 8. O que mudou em relação ao estilo antigo (3.0–4.5)

- **Saiu:** "o apresentador nunca sai da tela" (agora 2–4 B-rolls em tela cheia); "apresentador sozinho 5 a 6 vezes" com o cartão no resto do tempo (agora o solo é o padrão e o cartão só aparece com elemento); cenas só de texto no cartão (vidro com título, pílulas, `PainelAeroporto` e afins); "pelo menos 2 B-rolls só em cartão" (agora 2–4 em tela cheia + os do cartão).
- **Entrou:** os dois temas (masculino/geral e feminino) escolhidos uma vez e guardados no perfil; legenda com a palavra falada acesa no feminino; cartões laterais nos solos do feminino; enquadramento por gravação; trocas no quadro exato do corte (`alinhar_rosto.py`, `colarNosCortes`); B-roll na taxa do vídeo (`broll_taxa.py`); pontas nunca apertadas e conferidas pelo texto (`conferir_pontas.py`); detector de piscadas e congelados antes da entrega (`conferir_piscadas.py`); fim sem fecho obrigatório.
- **Continua:** cortes cravados, hook em faixas (só a cor muda no feminino), legenda de uma linha, zonas seguras, música por assunto nivelada, recursos extras e o repertório com elemento. O layout clássico (`Presenter`, split duro, reels.tsx) segue na biblioteca para projetos antigos ou quando a pessoa pedir. O `ExemploEstilo` (estilo antigo) fica só como referência de cenas de vidro; o exemplo do padrão é o `ExemploGravado`.
