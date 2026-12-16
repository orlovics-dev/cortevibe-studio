# 25 — Cartoon 2D (vídeo animado com dados)

Formato novo da 4.5.0. Personagens brancos e expressivos em cenários desenhados (rua à noite, quarto, escritório, prédio com janelas acesas), números animados no alto da tela e legenda amarela no meio. A pessoa **não aparece**: o vídeo é feito sobre uma narração (a voz dela ou uma voz de IA). Funciona bem para histórias do cotidiano com números, curiosidades com dados, reflexões e explicações. Vídeo modelo: "O número na cabeça" (57 s), aprovado pelo titular em 10/11/2026. No perfil dele, 31% pularam o início, a média foi de 30,6 s e 3,5% compartilharam.

O motor fica em [`modulos/cartoon-2d/`](../modulos/cartoon-2d/LEIA-ME.md) e roda à parte do Remotion e do Cartoon 3D: uma página com canvas 2D desenhada quadro a quadro por um Chromium sem janela (Playwright). As regras de edição de Reels (cartão, split, B-roll do Pexels, caixas do hook) **não se aplicam** aqui. Valem as deste arquivo, o núcleo e a 18 para os ganchos.

## 1. 2D ou 3D?

| | **2D** (esta referência) | **3D** ([24](24-cartoon-3d.md)) |
| --- | --- | --- |
| Visual | Traço desenhado com luz, textura e reflexos; personagens brancos; números animados no alto | Personagens desenhados num mundo 3D pintado, câmera de cinema, profundidade de campo |
| Velocidade | **Render muitas vezes mais rápido** (canvas 2D) | Mais demorado (WebGL pelo processador) |
| Tokens | **Gasta menos:** uma aprovação só (o plano na conversa) e cenas que partem do exemplo | Gasta mais: quadro do estilo, folha de quadros, elenco feito para cada tema |
| Música | Só se a pessoa quiser (faixa do banco) | Só se a pessoa quiser (faixa do banco) |
| Formato | Vertical 9:16 | Vertical ou horizontal 16:9 |

- Pedido de "vídeo animado" sem dizer qual: perguntar uma vez, com uma linha de diferença para cada um (o 2D é mais rápido e gasta menos tokens; o 3D é mais caprichado e mais demorado).
- Recomendar o **2D** para quem tem pouco tempo, pouco limite no plano da IA ou quer postar todo dia, e para histórias com números. Recomendar o **3D** para a pergunta antiga, mito ou filósofo quando o capricho visual conta, e para o horizontal.
- **Tempo:** não prometer quanto vai levar, nem no 2D. Dizer só que é mais rápido que o 3D.

## 2. Fluxo padrão

No modo rápido a aprovação é uma só (4.5.19): o roteiro, o plano de cenas e a prévia, juntos, na conversa; no detalhado, cada etapa ([24, seção 0](24-cartoon-3d.md#0-uma-aprovação-só-4519-e-o-modo-econômico)). Depois do "ok", seguir até o fim sem parar.

1. **Tema e roteiro.** Igual ao 3D ([24, seção 2](24-cartoon-3d.md#2-fluxo-padrão-440), passo 1): roteiro pelo [núcleo](../NUCLEO-DO-METODO.md), **3 ganchos** nos pares do núcleo (o escolhido marcado), legenda do post e **"ok"** antes de gravar.
   - Cerca de 2,5 a 3 palavras por segundo de fala. Frases curtas, uma ideia por frase: cada frase vira uma cena.
   - **Sem texto de gancho na tela:** só a legenda da fala, desde a primeira frase ([núcleo, seção 2](../NUCLEO-DO-METODO.md#2-ganchos), regra 3).
   - **Número só verdadeiro.** Todo número que vai para a tela tem fonte (ou é conta da própria história, como "2 visitas por ano × 11 anos"). Nunca inventar estatística.
2. **Voz.** Igual ao 3D ([24, seção 2](24-cartoon-3d.md#2-fluxo-padrão-440), passo 2), com o mesmo aviso sobre o plano grátis do ElevenLabs.
3. **Preparar a pasta, regular o volume da voz e marcar os tempos** (seção 3). A voz não é tratada: só o volume (encurtar pausas só se a pessoa pedir). Depois da transcrição, conferir tropeços, frases repetidas e palavras erradas, como no 3D.
4. **Plano de cenas** no `PLANO-DE-CENAS.md` (seção 4 e [24, seções 0 e 4](24-cartoon-3d.md#0-uma-aprovação-só-4519-e-o-modo-econômico)): conferido (`plano_cenas.py conferir`) e aprovado pela pessoa na conversa: no rápido, **junto com a prévia** (passo 6); no detalhado, aqui (`aprovar.py pedir plano`). Fluxo e modo econômico: [24, seção 0](24-cartoon-3d.md#0-uma-aprovação-só-4519-e-o-modo-econômico).
5. **Cenas no código** (seção 5), uma por linha do plano, na mesma ordem e nos mesmos tempos.
6. **Prévia dos primeiros 5 s e a aprovação (4.5.19).** Renderizar os quadros 0 a 149 e olhar: estilo, ritmo, selos, legenda. Tirar 5 quadros espalhados (5.0: o primeiro, 3 do meio incluindo a virada e o fecho) numa imagem. No rápido: `aprovar.py pedir plano --previa <imagem>` (o plano em texto + a imagem, numa mensagem só; PARAR); com o ok, a **folha** (`plano_cenas.py folha .`) é conferência sua e segue até o fim. No detalhado: `aprovar.py pedir previa --arquivo <imagem>` e, depois, `aprovar.py pedir folha --arquivo work/folha_planos.jpg`. Sem o plano aprovado, o `mix.py` não monta.
7. **Conferência antes do render (4.5.9, passo fixo, sem parada):** `node <skill>/modulos/conferencia/conferir.mjs --pasta motor2d --pagina video.html` na pasta do vídeo. Ela confere corpo inteiro, pés no chão, cenário sem distorção, planos (nunca cortar entre o quadril e o pé, nunca 3 iguais seguidos), nada na frente do rosto e legenda fora dos olhos e da boca; corrige sozinha (até 2 tentativas por plano) e grava `ajustes.json`, que o motor lê no render. Olhar `work/conferencia/folha.jpg` e `alertas.jpg` antes do render e dizer à pessoa, na entrega, a linha que ela imprime: "Conferi os planos antes de renderizar: X ajustes feitos." Checklist e detalhes: [conferência](../modulos/conferencia/LEIA-ME.md). No 2D a legenda em cima de olho ou boca vira alerta (sem câmera para reenquadrar): subir ou descer o personagem no plano.
8. **Render completo** (seção 6), com a conferência dos selos, da legenda sobre rosto, dos números e dos planos (nenhum acima de 3 s).
9. **Mixagem** com o `mix.py` (seção 7). É o **único** caminho de entrega (nunca FFmpeg direto, fundo de cor sólida ou a referência como fundo): ele junta a voz e os efeitos, mede o volume e roda a **conferência da entrega** (4.5.11), que reprova vídeo vazio, mudo, congelado, fora da duração da voz ou sem legenda. Reprovado, não entregar: voltar para a etapa indicada. Olhar a folha de 12 quadros antes de entregar.
10. **Entrega** (seção 8).

## 3. Preparar a pasta do vídeo, tratar a voz e marcar os tempos

```bash
node <skill>/modulos/cartoon-2d/ferramentas/preparar_2d.mjs <pasta-de-trabalho>/animado2d-<tema>
# se responder "Playwright: FALTA": pedir autorização (download de ≈ 170 MB, uma vez por pasta) e rodar de novo com --instalar
cd <pasta-de-trabalho>/animado2d-<tema>
# copiar a narração para voz_original.<ext> e o texto aprovado para roteiro.txt
python3 -I <skill>/modulos/cartoon-3d/ferramentas/limpar_voz.py voz_original.<ext> video/voz.mp3
python3 -I <skill>/modulos/cartoon-3d/ferramentas/tempos.py video/voz.mp3 roteiro.txt --saida work
node <skill>/modulos/cartoon-2d/ferramentas/preparar_2d.mjs . --palavras work/words.json
```

- A pasta fica com `motor2d/` (motor, fontes, ferramentas e 5 efeitos do banco: pop, whoosh-transition, notification-ding, whoosh-snap, riser), `video/` (voz, quadros e o MP4) e `work/` (tempos, plano e conferências).
- O `preparar_2d.mjs` nunca sobrescreve `cenas.js` nem `video.js` já editados. O `cd2d.js`, o `mg.js`, o `quadros.js` e as ferramentas são sempre atualizados a partir do módulo.
- `limpar_voz.py` e `tempos.py`: as mesmas regras do 3D ([24, seção 3](24-cartoon-3d.md#3-preparar-a-pasta-do-vídeo-tratar-a-voz-e-marcar-os-tempos)). Conferir a lista impressa: as pausas têm de cair no fim das frases.
- O `--palavras` grava `motor2d/words.js` e mostra onde a fala termina: **total de quadros = round(duração × 30)**.
- Windows: `py -3 -I` no lugar de `python3 -I`.

## 4. Plano de cenas (`PLANO-DE-CENAS.md`, antes do código das cenas; 4.5.14)

A tabela é a mesma de todos os modelos ([24, seção 4](24-cartoon-3d.md#4-plano-de-cenas-plano-de-cenasmd-antes-de-qualquer-quadro-4514)): nº, início–fim, frase, cenário, o que aparece, tipo de plano e câmera. No 2D, o "o que aparece" inclui o número no alto e o selo acima da cabeça, quando houver.

- Normalmente **uma cena por frase**; frase muito curta junta com a seguinte.
- **Ilustrar cada frase ao pé da letra:** "a sua mãe" mostra a mãe na poltrona; "o colega chato" mostra o colega no escritório.
- **Números** entram como peça do `mg.js`, no alto: a roleta para contagem, o texto empilhado para uma conta ("2 POR ANO / × 11 ANOS"), a barra para porcentagem, colunas e bolinhas para comparar. **Pouco texto na tela.**
- **Selo com número acima da cabeça** quando a história dá um número a cada pessoa.
- Variar o tamanho dos planos: plano aberto do lugar → personagem → detalhe → reação → plano aberto no fechamento.
- **Regra dos 3 s (4.5.0): a câmera nunca fica mais de 3 s no mesmo plano.** Cena com mais de 3 s volta de outro ângulo ou com outro zoom. O `cam()` do exemplo já faz isso sozinho: nas cenas com mais de 3 s, alterna a cada 2,5 s entre o plano aberto e um plano mais fechado (`punch`, padrão 1.22) no mesmo foco. Se o plano fechado jogar um rosto na faixa da legenda, mude o foco dele com `pcy` (foco abaixo dos rostos sobe os rostos; foco acima desce) ou `pcx`.

## 5. Cenas no código

**Desde a 4.5.12, o vídeo nasce pelo catálogo:** `node <skill>/modulos/catalogo/novo_projeto.mjs <pasta> --modelo 02 --personagem 08` escreve o `motor2d/video.js` (a abertura com a rua da cidade à noite e o bonequinho do card), o `motor2d/cenas.js` (os ajudantes de cena, sem cena nenhuma) e o `motor2d/words.js` (da voz). **Nunca copiar as cenas do exemplo** (o exemplo só entra com `preparar_2d.mjs --exemplo`, no teste de instalação). Prévia conferida contra o card: `quadro.mjs . --t 0` e `conferir_previa.mjs . --quadro work/previa-0.00.png`. Depois, escrever as cenas do roteiro novo:

- **`cenas.js`:** `SCENE_START` com o quadro de início de cada cena (`F(t)` = tempo da primeira palavra × 30, menos 3 quadros: o corte vem um pouquinho antes da fala), uma função por cena e a lista `ORDER`. Dentro de cada cena, nesta ordem: `cam()` (zoom lento, obrigatório), cenário, pessoas (`person` com pose e expressão; `P()` acrescenta respiração e piscadas), números do `mg.js` e, por último, os selos (`headBadge`).
- **`video.js`:** `TOTAL` (total de quadros), `CUTS` (os inícios de frase que também cortam a legenda) e a cena de abertura (`abertura`, do preset). **O total aparece também no cálculo de `LEN` em `cenas.js`** (o catálogo já escreve os dois): se mudar, trocar nos dois lugares.
- **Efeitos sonoros:** `pop(f)` quando um número ou selo aparece, `whoosh(f)` nas viradas de cena, `ding(f)` num destaque. Sem exagero: um efeito por acontecimento.
- O que existe para usar: céus (`nightSky`, `dawnSky`), cidade (`building`, `skyline`, `lamp`, `tree`, `busStop`, `ground`), paredes com textura (`wall`), cômodos (`room`, de `quadros.js`), móveis (`chair`), pessoas (`person`) e acabamento (`vignette`, `grain`, `glow`).
- Conferir quadros soltos enquanto escreve: `node motor2d/stills_video.mjs 30,200,450` grava em `work/sv/`.

## 6. Render completo e conferência

```bash
node motor2d/render_video.mjs video/frames 0-<TOTAL-1>
```

- Grava os quadros JPG em `video/frames`, os efeitos em `video/sfx.json` e a conferência em `video/layout_issues.txt`.
- **"quadros com problema (selo ou legenda sobre rosto): 0" é obrigatório.** Se der mais que 0, o arquivo diz em que quadros o selo saiu cortado, encostou em outro ou a **legenda ficou na frente de um rosto**: mudar a posição do personagem (rosto acima ou abaixo da faixa de y 900 a 1160) e renderizar de novo só aquele trecho (`0-N` aceita qualquer intervalo).
- **Planos:** `python3 -I <skill>/modulos/cartoon-3d/ferramentas/conferir_planos.py --quadros video/frames` precisa dar "PLANOS OK" (nenhum plano acima de 3 s).
- Olhar de perto os selos e as roletas no meio do giro: `node motor2d/badge_probe.mjs 120,450,900` (quadros escolhidos pelo plano) grava em `work/bp/`. Nada cortado, nada encostando em outro texto, nenhum rosto principal na faixa da legenda.
- Se o render parar em `waitForFunction: Timeout`, a página não carregou: falta um arquivo no `motor2d/` ou há um erro no código das cenas (o terminal mostra `ERR …`).

## 7. Mixagem (caminho de entrega)

```bash
python3 motor2d/mix.py video/saida.mp4 <duração em segundos>
```

- Junta os quadros, a voz (loudnorm −16) e os efeitos nivelados um a um, e mostra o volume final (alvo ≈ −15 LUFS).
- **Música só se a pessoa quiser** (resposta da pergunta 5 do perfil; sem resposta, perguntar uma vez e gravar). Se quiser, uma faixa do banco do EDITRON (`assets/musica/`) escolhida pelo clima, com `--musica <faixa.mp3>` (entra a −24 dB e sai com fade de 1,5 s). Nunca música com direitos de terceiros.
- A prévia de 5 s usa o mesmo comando, com duração 5, depois de renderizar os quadros 0 a 149.

## 8. Entrega

- O MP4, os 3 ganchos (o usado marcado) e a legenda do post pronta ([núcleo, seção 5](../NUCLEO-DO-METODO.md#5-legenda-do-post-e-legenda-no-vídeo)).
- Antes de entregar: assistir ao começo, ao meio e ao fim. Nenhum trecho congelado ou preto, duração igual à da voz, legenda no tempo da fala.
- Depois de entregue, oferecer apagar os quadros (`video/frames`), que ocupam bastante espaço.

## 9. Regras do estilo

- **Personagens:** brancos, com expressões. Os principais nunca ficam com o rosto na faixa da legenda (y de 900 a 1160).
- **Legenda:** amarela, em Poppins, no meio da tela (y≈1030). Agrupa por frase, com até 4 palavras, e quebra no corte de cena.
- **Números estilo B** (`mg.js`): sempre no alto, entre y 255 e 780, abaixo do corte do Instagram. A roleta não tem recorte: o dígito desliza, encolhe e some, sempre inteiro.
- **Selo com número:** sempre acima da cabeça (`headBadge`), centrado e inteiro. É a última coisa desenhada na cena e desvia dos outros selos.
- **Câmera:** toda cena tem zoom lento (`cam()`) e **nenhum plano passa de 3 s** (o `cam()` alterna plano aberto e fechado a cada 2,5 s nas cenas longas).
- **Cenários:** textura nas paredes (tijolo, papel de parede, painel, reboco), chão com perspectiva e reflexos, e detalhes (plantas, quadros, carro, postes). Nunca blocos de cor chapada. No chão, nada de textura de manchas.
- **Móveis:** no chão, e quem senta tem assento.
- **Áudio:** voz só com volume regulado e efeitos do banco; música do banco só se a pessoa quiser.

## 10. Problemas comuns

| Sintoma | Causa | O que fazer |
| --- | --- | --- |
| "Playwright: FALTA" ou `Cannot find package 'playwright'` | O Playwright não foi instalado na pasta do vídeo | Pedir autorização e rodar `preparar_2d.mjs <pasta> --instalar` |
| `waitForFunction: Timeout` no render | Arquivo faltando em `motor2d/` ou erro no `cenas.js`/`video.js` | Rodar o `preparar_2d.mjs` de novo na pasta (repõe o motor sem tocar nas cenas) e corrigir o erro mostrado em `ERR …` |
| "quadros com problema" maior que 0 | Selo cortado ou encostado em outro, ou legenda na frente de rosto | Abrir `video/layout_issues.txt`, mudar a posição do personagem ou do selo e renderizar só aquele trecho |
| Legenda sobre o rosto | Personagem principal na faixa de y 900 a 1160 | Subir ou descer o personagem na cena |
| Legenda fora do tempo | Frase alinhada no lugar errado pelo `tempos.py` | Corrigir `work/words.json`, rodar o `--palavras` de novo e renderizar |
| Vídeo mais curto que a voz | `TOTAL` menor que a fala | Recalcular o `TOTAL` (duração × 30) nos dois lugares e renderizar o que faltou |

## Rota do 2D (5.0)

(Movida do SKILL na 5.0.)

| Tarefa | Ler | Executar (scripts/) |
| --- | --- | --- |
| Cartoon 2D (vídeo animado com dados) | núcleo, 18, **25** e o [LEIA-ME do módulo](../modulos/cartoon-2d/LEIA-ME.md) | roteiro pelo núcleo (3 ganchos + legenda do post; vai para a pessoa junto com o plano) → voz da pessoa ou de IA → `preparar_2d.mjs` → **`limpar_voz.py`** (só volume) e `tempos.py` (do módulo 3D) → `novo_projeto.mjs --modelo 02` (catálogo) → **`PLANO-DE-CENAS.md` conferido** → `cenas.js`, uma cena por linha do plano → prévia (quadros de 5 s) → **aprovação única NA CONVERSA (plano em texto + prévia: `aprovar.py pedir plano --previa`)** → folha (`plano_cenas.py folha`, conferida por você) → `render_video.mjs` (0 problemas de selo e de legenda sobre rosto) + `badge_probe.mjs` + `conferir_planos.py --quadros video/frames` (nenhum plano acima de 3 s) → **`mix.py`** (para sem o plano aprovado; voz e efeitos; música do banco só se a pessoa quiser; conferência da entrega) → olhar a folha de 12 quadros → entrega |
