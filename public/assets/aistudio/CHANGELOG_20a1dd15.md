# Histórico do Editron

## 5.0 — 06/12/2026 (diretor de arte, leitura enxuta, 4 estilos novos, padrão gravado masculino/feminino)

Motivo: um vídeo de cliente de teste passou nas conferências e saiu visualmente pobre; a cota da IA ia embora lendo o pacote inteiro; a legenda mudava de altura em parte do vídeo. A partir desta versão, só dois números (correções 5.1, 5.2…; mudança grande 6.0).

- **O EDITRON agora é só vídeo (07/12/2026, decisão do titular):** muita gente reclamava de etapas demais e só queria fazer vídeo.
  - **Boas-vindas nova** (PRIMEIRA-CONVERSA 2.0, só do EDITRON): apresentação, o aviso do primeiro uso e uma pergunta só, "Qual vídeo você quer fazer?" (1 vídeo animado, 2 vídeo gravado, 3 anúncio, 4 outro), com um caminho curto para cada. Sem questionário, sem perfil, sem estratégia.
  - **Vídeo animado:** só a folha de estilos (a folha de personagens saiu; o personagem é o do card do estilo ou sai do roteiro) e uma pergunta só para áudio e roteiro ("já tem o áudio? tem o roteiro ou quer que eu escreva?"). O modo rápido é o padrão, sem perguntar.
  - **Vídeo gravado:** padrão oficial (masculino/geral) sem pergunta de tema; o feminino só se a pessoa pedir.
  - **Anúncio:** começa por "você tem o vídeo gravado ou só a narração?".
  - **O Estrategista saiu do pacote** e voltou a ser vendido à parte (EDITRON ESTRATEGISTA, instalado por cima do EDITRON). **Quem já tinha não perde nada:** o `instalar-skill.mjs --atualizar` guarda o `modulos/estrategista` antigo em `skills/editron-estrategista/` antes de trocar a skill, e com ele instalado o EDITRON segue a primeira conversa do Estrategista (o padrão de antes). O `meu-estrategista/` da pessoa não é tocado.
  - **Instalador:** o CLAUDE.md/AGENTS.md criado por ele sai no fluxo 5.0 (sem "Regras obrigatórias"); no `--atualizar`, o bloco escrito pelo próprio instalador é trocado, e o resto do arquivo (regras da pessoa, bloco do Estrategista) fica igual.
  - `meu-perfil.md` guarda só escolhas de vídeo (modelo do arquivo em `templates/PERFIL-DO-USUARIO.md`).
- **Diretor de arte** (`modulos/diretor/`): o `DIRETOR-MESTRE.md` com todas as regras de criação e qualidade, etiquetadas por estilo e etapa; um **gerente de arte** por estilo e formato (29), montado pelo `montar_gerentes.mjs` (a conferência do pacote reprova gerente diferente do que o mestre gera e modelo do cardápio sem gerente); `diretor.mjs --briefing <etapa>` (só as regras da etapa da vez) e `--etapa previa|folha|final` (as conferências que já existem + régua automática: cena pobre, assunto pequeno, composição repetida, piscada, legenda × roteiro, rosto perto da faixa da legenda; relatório com a direção plano por plano e a folha marcada; no máximo 2 rodadas). Olhar visual por subagente só quando a régua aponta problema ou a pessoa pede.
- **Preferências da pessoa** em `minha-biblioteca/diretor-pessoal.md` (nunca apagado na atualização): vencem a recomendação de gosto, nunca uma regra técnica. PRIMEIRA-CONVERSA 1.8.
- **Legenda numa altura só:** o `finalizar_cartoon.py` não muda mais a legenda de lugar para fugir do rosto (quem sai da faixa é o personagem); o `conferir_entrega.py` mede a altura da legenda e reprova variação acima de 6 px, e reconhece também a legenda branca do tema feminino; opção `--sem-renomear` para o diretor.
- **Ler só o que o pedido usa:** `SKILL.md` virou o tronco (55 → 12 KB) com o roteamento; as regras de cada formato foram movidas, sem reescrever, para `fichas/` (início, animado, reels, minimalista, podcast, horizontal, carrossel, anúncio). Num vídeo animado, a leitura obrigatória caiu ~41%.
- **Quatro estilos novos no cardápio (agora 20 modelos):** 17 Silhueta com o viajante, 18 Silhueta Forte, 19 Pincel 2, 20 Musical (narração ou clipe com letra, vertical ou 16:9), cada um com módulo próprio (motor, `render_*.mjs --conferir/--previa`, legenda, montagem, exemplo genérico), gerente e preset; imagem do cardápio nova.
- **Reels gravado:** padrão masculino/geral e feminino (referência 21 reescrita): solo como padrão, 2–4 B-rolls em tela cheia (`BrollTela`), cena só de texto não divide a tela, gancho aprovado antes de montar, nunca apertar as pontas (`conferir_pontas.py`), troca de enquadramento no quadro do corte (`alinhar_rosto.py`), B-roll na taxa do vídeo (`broll_taxa.py`), `conferir_piscadas.py`; tema escolhido no primeiro vídeo gravado (`tema do Reels gravado` no perfil).
- **Câmera padrão** (`modulos/camera/`: `camera.js`, `aplicar_camera.mjs`, `medir_tremor.py`, guia): ligada sozinha pelo `novo_projeto.mjs` nos modelos 01 e 05–11; os 12–20 já nascem com ela.
- **Pincel 1:** kit de desenho novo (paisagens pintadas, personagens a lápis com expressão, mãos, objetos, interiores), com os rostos medidos para a legenda; legenda de giz amarelo sem caixa.
- **Aprovação do vídeo animado:** uma folha de 5 quadros espalhados (o primeiro, 3 do meio incluindo a virada, o fecho), com a legenda, montada logo antes do render.
- **Impasto:** moldes novos na biblioteca (costurar a rede, rede de pesca, mar e barco, dois caminhando juntos no fecho); a conferência cobra o rosto inteiro (testa ao queixo ou ponta da barba) fora da faixa da legenda; o plano de cenas nasce com a linha do fecho; `tempos.py --saida` aceita arquivo ou pasta.
- **Músicas** do banco a 128 kbps (mesmas faixas, inteiras; pacote ~25 MB menor).
- **Atualização:** o `instalar-skill.mjs --atualizar` preserva a `minha-biblioteca/` e o `meu-perfil.md`.

## 4.5.20 — 06/12/2026 (biblioteca de cenas e de receitas, aviso do primeiro uso, o computador não trava)

Motivo: dois clientes reclamaram da demora ("esperava rapidez na edição"); no teste do Antigravity, a IA levou 24 min só escrevendo as cenas do zero. A 4.5.19 cortou as aprovações; esta corta o tempo de criar as cenas e protege o computador fraco.

- **Biblioteca de cenas** (`biblioteca/cenas/<motor>/`, 12 motores, os 16 modelos): moldes leves de código com a estrutura que já funcionou em vídeos aprovados (personagem, pose, movimento, composição, cenário e câmera), de 10 a 18 planos + 4 a 8 lugares + elenco por motor; `moldes.js`, `teste.js` (exemplo de estudo), `miniaturas.jpg` e `indice.json` em cada um. Escritos na API do motor do pacote, sem código, personagem ou texto de terceiros, sem nome de cliente; personagens bíblicos ou históricos viram tipos genéricos.
- **Regra no SKILL (passo 3 do vídeo animado):** para cada linha do plano, `biblioteca/buscar.mjs --motor <motor> "<frase>"` → adaptar o molde (quem, roupa, cor, lugar, câmera, lado) → só do zero se nada servir, com o motivo anotado no plano; variação obrigatória (dois vídeos nunca iguais); as conferências de sempre. O `novo_projeto.mjs` copia o `moldes.js` do motor para a pasta do vídeo. A conferência da prévia lê os planos escritos com molde e trata os `teste.js` como exemplo.
- **Receitas de edição de vídeo gravado** (`biblioteca/receitas/`, 12 receitas genéricas: talking head com cartão, menos motion com B-roll em tela cheia, série com selo, especialista de saúde, paleta clara, VSL, anúncio antes/depois, minimalista, corte e episódio de podcast, horizontal, caso de pessoa pública), em texto e parâmetros, sem mídia: `buscar.mjs --receita "<pedido>"`.
- **Índice:** `biblioteca/INDICE.json`, montado e conferido pelo `biblioteca/montar_indice.py` (ids, arquivos, curadoria e tamanho ≤ 5 MB; hoje ~3,4 MB com o índice).
- **Aviso do primeiro uso** ("O PRIMEIRO USO É O MAIS DEMORADO (E SÓ ELE)"): topo do 00-COMECE-AQUI, PRIMEIRA-CONVERSA 1.7 (seção 2.1, na mensagem de apresentação), SKILL e referência 02.
- **O computador da pessoa não trava** (`scripts/recursos.mjs`): mede núcleos, memória, placa de vídeo e disco e classifica em Leve / Médio / Forte (`--gravar meu-perfil.md`, mostrado no `diagnostico.mjs`, com uma frase honesta para a pessoa). Regra única de páginas/processos nos renders dos 16 modelos e no `finalizar.mjs` dos Reels: núcleos − 1, no máximo 60% da memória livre, teto Leve 2 / Médio 4; freio entre os blocos (abaixo de ~15% livre fecha uma página; crítica: pausa, espera e, se não melhorar, para avisando — o mesmo comando com `--pular`/`--continuar` retoma); um render por vez no computador. `--paginas`/`--processos` continuam manuais. Cada `preparar_*` copia o `recursos.mjs` para a pasta do vídeo; projeto antigo sem ele continua como antes.
- **Correção no motor da Curiosidades (04):** a posição dos objetos é atualizada antes de achar o chão (no quadro 0 o personagem podia subir num objeto fora da cena).
- **Sistema de criação mudou** (cenas, render): aceitação com dois vídeos reais (Impasto e Pincel) feitos por um agente novo só com o ZIP. **Liberado em 06/12/2026:** folhas aprovadas pelo titular.

## 4.5.19 — 04/12/2026 (vídeo animado: modo rápido × detalhado, aprovação sem código; testado no Google Antigravity)

Motivo: o titular testou a 4.5.18 no Google Antigravity (Gemini 4 Neon) e aprovou o vídeo ("ficou perfeito"), mas precisou responder 8 vezes para sair um vídeo de 16 s, com um código de 6 dígitos em cada imagem; um cliente já tinha reclamado da demora. Decisão dele: "é uma aprovação só e faz o vídeo", "tem que tirar essa etapa de código" e "uma pergunta logo no começo: modo rápido ou detalhado".

- **Primeira pergunta do primeiro vídeo animado: modo rápido ou detalhado** (junto com o cardápio; gravada no `meu-perfil.md` como `modo de aprovação:`; sem resposta = rápido).
- **Modo rápido:** UMA aprovação, numa mensagem: o roteiro e o plano de cenas em texto + uma imagem com 3 a 4 quadros do vídeo (o primeiro, um do meio e o fecho), com os downloads e a duração fora do alvo na mesma mensagem. Com o "ok", render e entrega; ajustes no fim. **Modo detalhado:** roteiro, plano, prévia e folha, cada um aprovado.
- **Sem código de aprovação** nos dois modos: a pessoa responde com as palavras dela. Continua valendo: a resposta tem de vir numa mensagem dela (o agente nunca se aprova) e a aprovação cai se a tabela do plano mudar. Aprovações antigas com código continuam valendo.
- **Saíram:** a pergunta modo normal × econômico (o econômico só se a pessoa pedir), a parada "use o modelo forte" (virou dica de uma linha), a conversa nova oferecida no meio do vídeo e a pergunta à parte da duração do Pincel 1.
- **Scripts:** `scripts/aprovar.py` reescrito (`pedir plano --previa <imagem>` imprime o plano em texto; modo detalhado lido do perfil; a duração vai junto e fica anotada); `travaDoPlano` dos renders e quadros: só o render completo exige o plano aprovado (prévia, quadros e folha podem sair antes); `finalizar_cartoon.py` e `mix.py` exigem só o plano; `ambiente.py`, `plano_cenas.py` e `novo_projeto.mjs` com as mensagens novas.
- **Textos:** SKILL, PRIMEIRA-CONVERSA 1.6, referências 24, 25 e 26, guias do catálogo, pincel, impasto, aquarela, caneta, tinta e xilogravura, `MODOS-NORMAL-E-ECONOMICO.md`, entradas (CLAUDE, AGENTS, GEMINI) e 00-COMECE (linha do Google Antigravity, com como abrir a pasta e o "sempre permitir nesta conversa").
- **Sistema de criação igual ao da 4.5.18:** motores, cenas, render, montagem, legenda e som não mudaram.

## 4.5.18 — 02/12/2026 (quatro modelos novos: Aquarela, Caneta e aguada, Tinta lavada e Xilogravura)

Motivo: o titular testou os estilos do "cardápio teste" interno em vídeos reais inteiros (aquarela, caneta e aguada, tinta lavada e xilogravura; o impasto já tinha entrado na 4.5.17), aprovou e pediu os quatro no cardápio oficial.

- **Quatro módulos novos, escritos do zero para o pacote** (nenhum código, texto, personagem ou cena dos testes ou de terceiros), na mesma forma do Impasto (motor próprio sem biblioteca, kit de gente, bichos, objetos e cenário, câmera com curva sem giro nem balanço, troca de cena feita do material, `modelo/`, `exemplo/`, ferramentas `preparar`, `render` com a trava do plano, `--conferir`, `--previa`, `--tempos`, `--pular`, `--paginas`, `legenda` de giz amarelo e `montar` com a conferência da entrega):
  - **13 · Aquarela** (`modulos/aquarela/`): a página se pinta pincelada por pincelada, borda de pigmento, granulação, molhado no molhado, branco = papel guardado, luz = papel levantado, troca de cena em lavagem. Exemplo "A pipa".
  - **14 · Caneta e aguada** (`modulos/caneta/`): caderno de viagem; caneta com tremor e contorno partido, hachura presa na forma, aguada que sai da linha, página grande em camadas. Exemplo "O pescador e a calmaria".
  - **15 · Tinta lavada** (`modulos/tinta/`): nanquim em cinco pretos sobre papel de arroz, o papel vazio é a luz, massas de pincel com cerdas e ponta seca, um vermelho só por vídeo, troca por uma mancha que varre. Exemplo "A árvore do velho".
  - **16 · Xilogravura** (`modulos/xilogravura/`): gente, bichos e lugares esculpidos em 3D e cortados pela faca (sombreador), prensa com contorno irregular e margem parada, uma cor de acento só, troca por entalhe. Exemplo "A ponte de tábuas".
- **No cardápio como 13 a 16:** cards novos em `assets/cardapio/1-cardapio-modelos.jpg` (quadros dos exemplos), `13`–`16` no `catalogo.json` e presets em `presets/<motor>/`; `novo_projeto.mjs`, `quadro.mjs` e `conferir_previa.mjs` conhecem os quatro motores (do 11 ao 16, os personagens saem do roteiro). As paradas são as mesmas (plano, prévia e folha com o `aprovar.py`).
- **Não mudou:** os outros 12 modelos, a primeira conversa, os Reels e a finalização deles.
- **Limites:** testados de verdade só no macOS com placa de vídeo (0,02 a 0,09 s por quadro); sem placa de vídeo e Windows sem teste em máquina real. Pontos fracos conhecidos: corpos mais rígidos que os rostos nos quatro; bichos simples na aquarela e na caneta.
- **Achados do teste de aceitação, já corrigidos:** o plano de cenas já traz a linha do fecho (voz + 2 s) nos modelos 12 a 16 e não deixa o primeiro plano com menos de 1 s; o `novo_projeto.mjs` diz a duração e os quadros certos (24 por segundo); os guias trazem o `aprovar.py pedir folha --arquivo work/folha_planos.jpg`; kits novos: balde, vara de carregar e chão rachado (tinta), cachecol, cobertor, vapor, fogo e forno (caneta), lanterna com força, barco de frente com mastro e vela, rede de pesca e varal, sala de noite (xilogravura); poses de frente e de costas e roupa comprida refeitas (tinta); pescoço, tronco e coque e montanhas opacas (aquarela); rosto mais limpo (xilogravura); erro de render com o plano e a linha (caneta); exemplos sem plano acima de 3 s.
- **Liberado em 02/12/2026:** folhas do teste de aceitação dos quatro modelos aprovadas pelo titular.

## 4.5.17 — 30/11/2026 (modelo novo: Impasto, pintura a óleo com espátula em movimento)

Motivo: o titular testou cinco estilos novos no "cardápio teste" interno, fez um vídeo real inteiro no Impasto (63,5 s), aprovou e pediu o modelo no cardápio oficial.

- **Módulo novo `modulos/impasto/`** (modelo 12 da tabela do SKILL), **escrito do zero** para o pacote: nenhum código, texto, personagem ou cena dos testes ou de terceiros.
  - `motor/`: `espatula.js` (marcas de tinta com relevo, carimbos gerados na abertura, luz rasante, WebGL2 sem biblioteca), `pintor.js` (da ilustração chapada para a espátula: marcas grandes no miolo e pequenas perto da borda, presas em cada forma, sorteio fixo), `formas.js` (cores, caminhos, matrizes, câmera com curva), `motor.js` (planos, lugares e peças pintados uma vez, transição de espátula, água, chuva, fogo, poeira), `gente.js` (pessoas em peças articuladas: pele, cabelo, barba, adorno, roupa, 4 vistas, 8 expressões e poses), `bichos.js` e `cenario.js`.
  - `exemplo/`: "O vaso rachado" (27 s, 11 planos), só código e texto; `modelo/cenas.js`: o ponto de partida.
  - `ferramentas/`: `preparar_impasto.mjs`, `render_impasto.mjs` (com a trava do plano; `--conferir`, `--previa`, várias páginas, `--pular`), `legenda_impasto.py` (giz amarelo, sem caixa) e `montar_impasto.py` (voz só com volume, música opcional, conferência da entrega).
- **Achados do teste de aceitação, já corrigidos:** a boca fala com a emoção da cena (antes sempre sorria); `entrePoses` não salta entre em pé e sentado ou ajoelhado; andar e correr com o pé mais baixo encostado no chão; ajoelhado com a canela no chão; `nasMaos` para ferramenta nas duas mãos; `objetos.js` (16 objetos e 6 peças de cenário); o quadro 0 entra na prévia; a conferência mede a câmera em função e aceita o fecho de até 5 s; a transição de espátula traz as pessoas antes; a legenda não termina a linha em palavra de ligação; arquivo final mais leve (~14 Mbps); guia com as poses, a mão (`mN`/`mF`) e a lista do que só se vê olhando.
- **No cardápio como modelo 12:** card novo em `assets/cardapio/1-cardapio-modelos.jpg` (quadro do exemplo), `12` no `catalogo.json` e preset `presets/impasto/`; `novo_projeto.mjs`, `quadro.mjs` e `conferir_previa.mjs` conhecem o modelo. As paradas são as mesmas (plano, prévia e folha com o `aprovar.py`).
- **Não mudou:** os outros 11 modelos, a primeira conversa, os Reels e a finalização deles.
- **Dependência:** só o Playwright (já usado pelos outros), baixado na preparação. A fonte reserva da legenda (Cabin Sketch, OFL) é a do módulo Pincel.
- **Limites:** testado de verdade só no macOS, com a placa de vídeo e pelo processador; Windows sem teste em máquina real.
- **Liberado em 01/12/2026:** teste de aceitação visual feito por um agente novo só com o ZIP; folha de quadros aprovada pelo titular.
- **Ponto conhecido, para a próxima:** em algumas poses o ombro sai do lugar (braço nascendo perto do pescoço ou do peito) e os rostos dos jovens são parecidos entre si.

## 4.5.16 — 25/11/2026 (modelo novo: Pincel 1, lápis que se desenha sozinho + pastel; ZIP numa pasta só)

Motivo: o titular testou o p5.brush (pincéis de lápis, giz e pastel em código) num vídeo real de 65 s, aprovou o resultado e pediu o modelo no pacote com o nome "Pincel 1".

- **Módulo novo `modulos/pincel/`** (modelo 11 da tabela do SKILL):
  - `motor/`: pincéis, câmera sempre em movimento, o lápis que anda pela tela, personagens a lápis (busto e corpo inteiro, com humor), kit do pastel (céu em espiral com troca de paleta, sol, chão, flores, pessoas em formas cheias);
  - `modelo/cenas.js`: o ponto de partida (uma cena de lápis e uma de pastel);
  - `exemplo/`: "O anel de Salomão" (65,5 s, 35 cenas), só código e texto;
  - `ferramentas/`: `preparar_pincel.mjs`, `render_pincel.mjs` (com a trava do plano), `legenda_pincel.py` (giz sobre marca-texto amarelo, um pouco abaixo do meio) e `montar_pincel.py` (voz só com volume, música opcional em volume constante, conferência da entrega);
  - `LEIA-ME.md`: o passo a passo e as 12 regras aprendidas nos testes.
- **Dependências:** p5.brush (MIT) e p5.js (LGPL 2.1), baixados pelo `npm` na preparação; não vão no ZIP (`LICENCAS-DE-TERCEIROS.md`).
- **Não mudou:** os outros 10 modelos, a finalização deles, a primeira conversa e os Reels.
- **Limites:** testado de verdade só no macOS (com a placa de vídeo e pelo processador); os caminhos do Windows estão no código, sem teste numa máquina Windows.

**Fechamento da 4.5.16 (25/11/2026), pedido da central:**
- **Pincel 1 no cardápio, como modelo 11:** card novo "11 · Pincel 1" em `assets/cardapio/1-cardapio-modelos.jpg` (o quadro da virada do exemplo "O anel de Salomão": o lápis pintando o céu em pastel sobre o desenho a lápis) e `11` no `catalogo.json` (motor `pincel`, sem personagem do cardápio 2: os personagens saem do roteiro). Linha curta onde os modelos são listados: "lápis que se desenha sozinho na história e vira pintura em pastel na virada; ótimo para parábolas e lendas".
- **Mesmo fluxo dos outros animados:** `catalogo/novo_projeto.mjs <pasta> --modelo 11` prepara a pasta (motor, `cenas.js` vazio com a duração da voz + 2 s, `PLANO-DE-CENAS.md` com os cortes, `work/escolha.json`); as paradas são as mesmas (plano → prévia com o primeiro quadro → folha → vídeo, com o `aprovar.py` e a trava em todos os renders), o aviso do modelo forte antes do plano e a conversa nova com o `work/ESTADO.md`. O `quadro.mjs` (e com ele a folha do `plano_cenas.py folha`) desenha o pincel; o `conferir_previa.mjs` chama a conferência própria dele.
- **Conferência do plano (`plano_cenas.py conferir`) com as regras do pincel**, sem mudar os outros modelos: coluna cenário com `lápis:` ou `pastel:`, a linha da "virada" marcada (pastel só dali em diante), o plano 1 com o desenho já avançado e o vídeo de 52 a 58 s.
- **`render_pincel.mjs --conferir`** (nova): primeiro quadro com pelo menos 15% da tela desenhada, olho e boca fora da faixa da legenda (o motor mede os rostos), pastel só a partir da virada, duração de 52 a 58 s (fora disso, a pessoa decide; `--duracao-aceita` anota a decisão) e código seguindo o plano. **`--previa`** (nova): a folha com o primeiro quadro, um de lápis, a virada e um de pastel, já com a legenda.
- **Regras 13 a 16 no LEIA-ME do módulo**, aprendidas no anel e no Confúcio: primeiro quadro com o desenho já avançado; 52 a 58 s, avisando antes se a voz passar (nunca cortar texto sozinho); a cor só na virada; legenda nunca na frente de rosto.
- **Fora do Mac:** a legenda usa sozinha a fonte reserva Cabin Sketch (OFL, vem no módulo e o preparar copia para a pasta do vídeo) e diz qual fonte usou; o `preparar_pincel.mjs` explica em português o que fazer sem npm ou sem internet (detalhe técnico em `work/instalacao.log`); o `render_pincel.mjs` troca sozinho para o processador quando a placa de vídeo não abre o desenho, e sem o Playwright dá uma mensagem clara.
- **Descrição da skill com 184 caracteres:** a ajuda do Claude.ai diz que a descrição de uma habilidade enviada pelo app tem no máximo 200 caracteres (a documentação de desenvolvedores fala em 1.024); a do `SKILL.md` do EDITRON foi encurtada de 864 para 184, para valer nos dois casos. A do módulo Estrategista (562) ficou, porque o app só lê o `SKILL.md` do primeiro nível.
- **Achados do teste de aceitação, já corrigidos:** a conferência do pincel também exige um rosto de personagem no quadro 0 (o agente abriu com só a mão e o regador, a conferência passou e a pessoa recusou); o `legenda_pincel.py` reabre sozinho sem o `-I` quando o Pillow só está nos pacotes do usuário; o guia do Pincel avisa que `pastel`/`crayon` grossos viram mancha, mostra o `brush.wash` e o braço desenhado no `cenas.js` (o `fig()` não tem braços); o SKILL manda o cardápio na primeira vez mesmo quando a pessoa já disse o modelo.
- **Render de teste da instalação sem o falso "REPROVADO":** o `EditronExemplo` só tem efeitos sonoros suaves, sem voz (média ≈ −45,6 dB), e a conferência da entrega (4.5.11) o reprovava por "áudio mudo" logo na instalação. O `finalizar.mjs` passa `--audio-minimo -60` (opção nova do `conferir_entrega.py`) só para o `EditronExemplo`; áudio mudo de verdade (−91 dB) continua reprovado, e os vídeos continuam com o mínimo de −45 dB.
- **Primeiro render sem internet explicado (achado numa instalação limpa pelo Codex, 25/11):** o render baixa uma vez por projeto o navegador do Remotion (Chrome Headless Shell, ~100 MB, em `node_modules/.remotion`). Com a rede bloqueada (o Codex bloqueia por padrão), o cliente via só um erro técnico em inglês, que parecia "arquivo faltando". Agora o `finalizar.mjs` prepara o navegador antes do render (`remotion browser ensure`, ~1 s quando já está baixado) e, se o download falhar, explica em português o que fazer (internet, permissão de rede no Codex, rede de empresa ou antivírus, `npx remotion browser ensure`). O 00-COMECE avisa que o primeiro render precisa de internet, a referência 17 ganhou a linha do caso e o `package.json` do projeto-modelo deixou de dizer "Editron 3.3.0".
- **Primeira conversa nova (PRIMEIRA-CONVERSA 1.5, pedido da central, 25/11; igual no EDITRON AVATAR 1.9.2 e no módulo Estrategista):** quem queria começar logo respondia 6 perguntas antes do primeiro vídeo, não havia a opção clara de "preencher o meu perfil" e a pergunta não vinha logo de cara. Agora: apresentação curta (2 a 3 linhas) e, na mesma mensagem, "Como você quer começar? (1) Começar direto (2) Montar o seu perfil primeiro (uns 5 minutos)". **(1):** uma pergunta só (o formato), o resto pelo padrão e perguntado só quando importa (música ao finalizar; cardápio e modo normal × econômico no primeiro vídeo animado), no perfil só o que a pessoa respondeu e, depois do primeiro vídeo, a oferta de montar o perfil, uma vez. **(2):** as perguntas numeradas numa mensagem só (nicho, público, objetivo, onde posta, como produz, ritmo e tom), os números (Windsor, prints ou agora não), a análise e o plano da semana pelo Estrategista e "Quer que eu já produza o primeiro?". O aviso de instalação vem depois da escolha, só quando for instalar programas (no caminho 2, a skill é copiada logo e os programas ficam para o primeiro vídeo). Quem já tem perfil não recebe a pergunta. **Um lugar só de verdade:** os dados do criador ficam no `meu-estrategista/PERFIL-DO-CRIADOR.md`; o `meu-perfil.md` guarda só as preferências de produção e aponta para ele. Arquivos: `PRIMEIRA-CONVERSA.md` (as duas cópias), `SKILL.md` (Primeira conversa, Apresentação e roteamento), `templates/PERFIL-DO-USUARIO.md`, o módulo Estrategista (a pasta `modulos/estrategista/` (com o SKILL dela), `modulos/estrategista/references/02-raio-x.md` e o modelo do perfil do criador), `scripts/instalar-skill.mjs` (o `CLAUDE.md`/`AGENTS.md` que ele cria), `00-COMECE-AQUI.md`, `CLAUDE.md`, `AGENTS.md`, `GEMINI.md` e `PROMPTS-DE-USO.md`.
- **ZIP numa pasta só (como o EDITRON AVATAR 1.9.1):** o ZIP abre em `editron/`, com o `SKILL.md` no primeiro nível e tudo o mais junto (00-COMECE, VERSAO, CHANGELOG, adaptadores…). Funciona no "Enviar uma habilidade" do app, no Claude Code, no Codex e no Gemini CLI. O `instalar-skill.mjs` entende os dois formatos e, se o destino for a própria pasta da skill, usa a de cima. Os caminhos e os links dos textos foram ajustados na montagem do ZIP.
- **Liberado em 25/11/2026,** com o teste de aceitação visual aprovado pelo titular.
- **Cabeçalhos das skills corrigidos (24/11):** a descrição do `SKILL.md` do EDITRON e a do módulo Estrategista agora ficam entre aspas, porque sem aspas o ": " no meio do texto quebrava o YAML e o Codex e o "Enviar uma habilidade" do app recusavam a skill. A descrição do Estrategista ficou mais curta (562 caracteres; antes estava no limite de 1.024). Nomes iguais: `editron` e `editron-estrategista` (o do EDITRON AVATAR 1.9.1 é `editron-avatar-estrategista`).

## 4.5.15 — 22/11/2026 (direção de cena conferida no plano e conversa nova para gastar menos)

Motivo: nos modelos mais leves, o vídeo animado ainda saía sem direção (um cenário só em 76 s, a mesma pose repetida, paisagem vazia), e a conferência do plano deixava passar um plano com 13 linhas iguais ("Sísifo em pé olhando") e a mesma câmera em todas. Além disso, cada vídeo animado gastava muito do limite do plano da pessoa, porque a conversa fica longa e é relida a cada passo.

- **Modelo forte no plano de cenas, nos dois modos:** logo antes do plano, o agente diz a frase do `ambiente.py --aviso plano` ("O plano de cenas é a parte que decide a qualidade do vídeo. Para esta etapa, use …") e espera a resposta, sempre, mesmo achando que já está no forte (quem vê o seletor é a pessoa). Se a pessoa não quiser ou não puder trocar, segue avisando que o plano pode precisar de mais correções.
- **Quatro conferências novas no `plano_cenas.py conferir`**, cada uma com o número do plano e o que fazer:
  - **cena repetida:** duas linhas seguidas quase iguais em "o que aparece" (80% ou mais das palavras, sem acento, sem maiúsculas e sem palavras de ligação), ou a mesma cena em mais de 2 planos;
  - **câmera repetida:** o mesmo movimento em mais de 3 planos seguidos;
  - **personagem parado:** "parado", "em pé olhando", "olhando para a câmera" e parecidos em plano geral ou médio; e close sem a expressão do rosto (aceita gesto ou ação; close de objeto é "detalhe");
  - **plano sem ação:** plano geral ou médio sem verbo de ação (os verbos dos motores e os mais comuns, em qualquer forma). Passam o plano geral que abre um cenário novo e um plano de passagem de vez em quando; reprova quando vêm dois seguidos ou mais de 1 em cada 4.
- **Continuar numa conversa nova:** com o plano aprovado, o agente grava o `work/ESTADO.md` (o que foi feito, as aprovações e o próximo passo) e diz: "Para gastar menos do seu limite, abra uma conversa nova nesta mesma pasta e escreva: continua o vídeo da pasta <nome>." Depois da frase, o agente termina a resposta. No modo econômico, vai junto com a troca para o modelo leve; no normal, é oferecido, e a pessoa escolhe abrir a conversa nova ou seguir ali. Na conversa nova, o agente lê só o `work/ESTADO.md`, o `PLANO-DE-CENAS.md` e o passo seguinte; as aprovações continuam valendo pelo `work/aprovacoes.json`.
- **`ambiente.py`:** frase nova do `--aviso plano`; `--aviso execucao` e `--aviso conversa` com `--pasta <nome>`.
- **Versão certa no `00-COMECE-AQUI.md`** (o ZIP 4.5.14 dizia "4.5.13" em 8 lugares) e a conferência disso no fechamento de versão (`MANUTENCAO-DO-MESTRE.md`).
- **Textos:** SKILL (passo 2 do vídeo animado e "Continuar"), referência 24 (seções 0, 4 e 4.1 nova), `MODOS-NORMAL-E-ECONOMICO.md`, a lista "Próximo" do `novo_projeto.mjs`, 00-COMECE ("Novo na 4.5.15").
- **Não mudou:** primeira conversa, cardápio, motores, presets, aprovações (`aprovar.py`), finalização, instalação, Reels e a ordem das paradas (roteiro, plano, prévia, folha).
- **Liberado** depois do teste de aceitação visual: folhas do vídeo de teste aprovadas pelo titular em 22/11/2026.

## 4.5.14 — 22/11/2026 (vídeo animado: modo normal × modo econômico, plano de cenas aprovado antes de tudo)

Motivo: clientes no modo mais barato (ex.: GPT-6.1 Sol médio no Codex) recebiam vídeos tecnicamente certos e sem direção: um cenário só, poucos cortes, cenas vazias. Num caso real (4.5.13, Codex), o agente também entregou o vídeo inteiro sem mostrar a prévia nem a folha, porque o `aprovar.py` aceitava a anotação feita pelo próprio agente.

- **Dois modos no vídeo animado** (todos os modelos do cardápio):
  - **Normal (recomendado e padrão):** o modelo mais inteligente faz tudo.
  - **Econômico:** o mais inteligente faz só o plano de cenas, e o leve executa o plano salvo, sem mudar nada. O agente para duas vezes para a pessoa trocar o modelo: antes do plano e depois da aprovação dele.
  - Pergunta na primeira conversa (PRIMEIRA-CONVERSA 1.4, com o normal primeiro). Sem resposta, é o modo normal. Fica gravado no `meu-perfil.md` (`plataforma:` e `modo animado:`).
  - Passo a passo na referência 24, seção 0; texto simples em `MODOS-NORMAL-E-ECONOMICO.md`, na raiz.
- **`config/modelos.json`:** o único lugar com nomes de modelos.
  - Codex: GPT-6 Astra e GPT-6.1 Sol, esforço médio.
  - Claude Code: Opus e Sonnet.
  - Onde trocar, em cada um.
- **`scripts/ambiente.py`:** diz se o EDITRON está no Claude Code ou no Codex, pelas variáveis que cada ferramenta põe nos comandos (`CLAUDECODE`, `CLAUDE_CODE_ENTRYPOINT`, `CODEX_THREAD_ID`, `CODEX_TOOL_CALL_ID`, `CODEX_SANDBOX`…).
  - Uma ferramenta aberta dentro da outra é decidida pela árvore de processos. Sem certeza, devolve "desconhecido", e o agente pergunta.
  - `--aviso normal | plano | execucao` dá a frase pronta da troca de modelo.
- **Um arquivo de plano só, `PLANO-DE-CENAS.md`** (o `work/plano_cenas.json` da 4.5.13 saiu).
  - **Colunas:** nº, início–fim, frase, cenário, o que aparece, tipo de plano e câmera.
  - **`scripts/plano_cenas.py`:**
    - `montar` cria a tabela com os cortes da voz: 2–3 s por plano, ~0,1 s antes da frase;
    - `conferir` reprova plano acima de 3 s (o mesmo limite da conferência do vídeo), menos de 15 planos por minuto, um cenário só em vídeo de mais de 30 s, nenhum close em vídeo de mais de 20 s, 4 planos seguidos do mesmo tipo, câmera parada, cena vazia e gancho parado, e escreve no alto do arquivo quantos planos e cenários há;
    - `folha` gera um quadro de cada plano com a linha do plano embaixo, para conferir contra o plano;
    - `imagem` gera a tabela em imagem.
  - **Regras de direção** na referência 24, seção 4.
- **Aprovação em dois passos, com código** (`aprovar.py`), corrigindo o caso das aprovações puladas:
  - `aprovar.py pedir <etapa>` gera a imagem com um código de 6 dígitos, que fica só na imagem e guardado cifrado. O agente manda a imagem e termina a resposta.
  - A anotação só passa com a resposta da pessoa trazendo o código, a imagem sem mudança e pelo menos 20 s depois do pedido.
  - Etapa nova `plano`, sempre na ordem plano → prévia → folha.
  - **Se a tabela do plano mudar depois de aprovada, a aprovação cai**, e com ela a da prévia e a da folha.
- **Trava nos renders** (`quadro.mjs`, `render_v2.mjs`, `render.mjs` do 03/04 e do Forte, `quadros.mjs`, `folha.mjs`, `render_video.mjs` e `stills_video.mjs` do 2D):
  - projeto do cardápio não desenha nenhum quadro sem o plano aprovado;
  - o render completo também exige a prévia e a folha aprovadas.

  O `render_v2.mjs --conferir` renderizava o vídeo inteiro logo depois da conferência; agora para ali até a folha estar aprovada. O `finalizar_cartoon.py` e o `mix.py` também exigem o plano aprovado (o 2D passou a exigir a folha).
- **O código segue o plano:** a `conferir_previa.mjs` lê o `PLANO-DE-CENAS.md` e reprova o código com outro número de planos ou com cortes fora dos tempos do plano.
- **Nomes próprios na legenda** (`scripts/nomes_proprios.py`, no `tempos.py` e no `finalizar_cartoon.py`): grafia do roteiro e uma lista de nomes conhecidos, pela chave de som. Exemplos: "cisifu" → Sísifo, "Camu" → Camus, "Teseo" → Teseu. "perdeu" não vira "Perseu".
- **Folha da prévia pronta:** `cartoon-3d/ferramentas/folha.py work/previa work/previa_folha.jpg 6`, para o `aprovar.py pedir estilo`.
- **Textos:**
  - SKILL (cardápio e regra 10), referências 24 (seções 0, 2 e 4), 25 e 26, LEIA-ME do catálogo, PRIMEIRA-CONVERSA 1.4 (as duas cópias deste pacote), modelo de perfil;
  - 00-COMECE-AQUI, CLAUDE.md, AGENTS.md e GEMINI.md;
  - VERSAO e INTEGRIDADE (441).
- **Liberado depois do teste de aceitação visual:** agentes novos, só com o pacote, fizeram o vídeo completo no modo normal e no modo econômico (modelo 03), e o titular aprovou as folhas (regra de liberação).

## 4.5.13 — 22/11/2026 (correção: qualidade das cenas do vídeo animado)

Motivo: um cliente (Codex, 4.5.12, modelo 03 + personagem 09, narração sobre Sísifo) recebeu uma prévia de 10 s com o personagem parado e cortado no peito, o fundo todo desfocado, nenhuma ação e a pedra só no último segundo. A causa: na 4.5.12 o projeto nascia do plano inicial do preset (o cenário do card e o personagem em pé), e nada obrigava a reescrever as cenas a partir do roteiro.

- **O preset dá só o ESTILO.** O plano nasce vazio, e nenhum modelo renderiza até os planos serem escritos a partir do roteiro.
  - O cenário do card (porto, vila, rua, campo) só entra nas imagens do cardápio (`novo_projeto.mjs --card`).
  - É proibido usar um lugar que o roteiro não pede.
- **Plano de cenas obrigatório antes da prévia** (`work/plano_cenas.json`, criado com as frases da voz). Uma linha por frase com lugar, ação, objeto, tamanho e câmera; uma frase pode ter `subplanos`. Ele é mostrado à pessoa junto com a prévia.
- **Receitas dos vídeos virais** (`cartoon-3d/motor-historias/receitas.js`):
  - a montanha com a pedra (Sísifo): o morro verde à beira-mar, com ciprestes e cume;
  - o porto com o barco (Teseu);
  - a figueira (Epicteto, com as estações);
  - o campo e o palácio.

  No Forte e na silhueta entram os lugares `LUGAR.vila` e `LUGAR.montanha`.
- **Poses de ação** (`ACAO.empurrar`, `carregar`, `correr`, `andar`, `cair`, `apontar`…) e **`empurraPedra`**: a pedra fica no chão e nas mãos, com o personagem na frente dela.
- **No 03:**
  - a câmera `camLado` segue o personagem no chão do lugar;
  - `mv(..., roll)` inclina o horizonte;
  - `S(..., { tam })`, com desfoque de fundo só no close.
- **Conferência de qualidade** (`conferir_previa.mjs --previa`, e de novo no vídeo final pelo `finalizar_cartoon.py`). Ela reprova:
  - o plano de cenas faltando ou incompleto;
  - um lugar que o roteiro não pede, ou o mesmo lugar no vídeo inteiro quando o roteiro muda;
  - o personagem parado no primeiro plano;
  - o objeto do gancho fora dos 3 primeiros segundos;
  - um enquadramento parado por mais de 3 s;
  - o fundo desfocado fora do close;
  - o personagem cortado no peito.
- **`quadro.mjs`:** `--ate` e `--passo`, os rostos de cada quadro, e o FPS de cada motor.
- **Correções achadas nos testes:**
  - a prévia em escala 0,5 saía recortada no Forte e no 03;
  - `folha.py` lê os PNG do `quadro.mjs`;
  - `folha.py` e `conferir_planos.py` reabrem sem o `-I` quando o Pillow só está nos pacotes do usuário;
  - `conferir_planos.py` lê o plano do 03, ganhou `--video` e lida com o `24/1,` do ffprobe;
  - a conferência do 03 usa a régua de olhos e boca e não tem mais o alerta falso do gancho;
  - os `preparar_*` não dão mais o aviso enganoso quando chamados pelo catálogo.
- **Textos:** SKILL (seção Cardápio), referências 24 e 26, e o LEIA-ME do catálogo.
- `VERSAO.json` (4.5.13) e `INTEGRIDADE.sha256` refeitos. **Liberado depois do teste de aceitação visual:** um agente novo, só com o pacote, fez o vídeo completo nos modelos 03, 01 e 09, e o titular aprovou as folhas (regra de liberação).

## 4.5.12 — 21/11/2026 (correção)

Motivo: um cliente (Windows, Codex, EDITRON 4.5.8) escolheu no cardápio o Modelo 03 (Cartoon 3D Histórias) com o personagem 09 (Teseu, túnica clara e faixa azul), para a narração dele sobre Sísifo. Veio:
- a 1ª prévia com um soldado romano;
- uma folha de estilo que o motor não conseguia animar;
- prévias seguintes com o cenário do exemplo (a ponte, o enquadramento da pedra).

A conferência da 4.5.11 segurou a entrega errada. A causa:
- o card do modelo 03 e o Teseu foram feitos com outro motor, que não estava no pacote;
- o motor 3D do pacote só tinha o soldado, e o mundo do exemplo (a ponte) estava escrito dentro do próprio `main.js`;
- todo projeto novo, de todos os modelos, começava pela cópia de um exemplo.

- **Catálogo = receita (novo `modulos/catalogo/`).**
  - Cada modelo e cada personagem do cardápio tem um preset carregável (cenário, personagem, câmera, luz e paleta) no `catalogo.json` e em `presets/`.
  - `novo_projeto.mjs --modelo NN --personagem NN` prepara o motor sem exemplo nenhum e escreve o plano inicial com os presets e a duração da voz. Recusa combinação sem receita e lista o que funciona.
  - `quadro.mjs` desenha a prévia em PNG em qualquer modelo.
  - `conferir_previa.mjs` confere a prévia contra o card:
    - reprova personagem trocado (bloco PRESET mudado, personagem fora do plano, cores da roupa ausentes na imagem) e qualquer elemento de exemplo;
    - reprovada, refaz do preset sem perguntar;
    - conta as reprovações (da conferência e da pessoa) e, na segunda, **para** e oferece outro personagem ou modelo com preset.
- **Modelo 03 com o motor das histórias** (`cartoon-3d/motor-historias/` + `ferramentas/render_v2.mjs`): o motor que fez o card (barco de Teseu, traço editorial, cenários de cada vídeo no `cenario.js` com o kit limpo, render rápido e `--conferir`).
  - Presets: o porto do card (cais, barco de madeira com mastro e cordas, mar, morro com templo), o campo e o palácio; Teseu (09) e José e o faraó (11).
  - O `motor/main.js` antigo (com a ponte dentro), o `motor/index.html` e o `exemplo/soldado/` saíram. A Curiosidades (04) continua no motor dela, com o preset do campo pintado e do soldado e o emu.
- **Projeto novo nasce limpo, em todos os modelos.**
  - `preparar_cartoon.mjs`, `preparar_forte.mjs` (original, peles, silhueta e palito) e `preparar_2d.mjs` só copiam o exemplo com `--exemplo`, que fica para o teste de instalação.
  - Sem ele, avisam para criar pelo catálogo.
- **Cardápio refeito a partir dos presets:**
  - os cards são quadros dos próprios presets;
  - 15 personagens, com os números antigos mantidos;
  - Jó, Davi, Golias e Davi, Marco Aurélio e Thor saíram até terem preset.
- **Regras novas no SKILL (seção Cardápio):**
  - catálogo = receita e projeto pelo `novo_projeto.mjs`;
  - prévia conferida contra o card;
  - folha de estilo nova só se o motor animar;
  - duas prévias reprovadas = parar e oferecer um caminho que funciona.
- **Textos atualizados:** referências 17, 24, 25 e 26; os LEIA-ME do cartoon-3d, do modelo-forte e da Curiosidades; LICENCAS-DE-TERCEIROS.
- **Também entraram (19/11):**
  - `scripts/base.py`: a trava de HDR reconhece o `arib-std-b67,` que o iPhone com Dolby Vision devolve.
  - `modelo-forte/motor/desenhistas/papel.js`: a pele de papel sem os colchetes nas juntas (referência 26).
- `VERSAO.json` (4.5.12, `catalogo`) e `INTEGRIDADE.sha256` refeitos.

## 4.5.11 — 19/11/2026 (correção)

Motivo: um cliente (Windows, Codex) mandou um Reel animado como referência e um áudio e pediu para "ilustrar o áudio usando o vídeo de referência". Em menos de 10 minutos, recebeu um MP4 escuro, sem imagem e sem legenda, só com a voz. A referência tirou o agente do fluxo do vídeo animado, ele pulou as aprovações e montou o MP4 por fora, e a conferência antiga deixava passar vídeo preto.

- **Referência só como inspiração de estilo (todos os vídeos):** seção nova no SKILL, referência 24 (seção 1b), referência 05 e PRIMEIRA-CONVERSA 1.3.
  - Nunca reaproveitar, copiar ou recortar os quadros da referência, nem usá-la como fundo.
  - Extrair alguns quadros, descrever em 3 a 5 linhas o que aproveita (personagem, cenário, paleta, luz, câmera, ritmo) e seguir o fluxo do formato desde o começo, avisando: "Vou usar o seu vídeo como inspiração de estilo e criar as cenas do zero para o seu áudio."
  - Pedido ambíguo (áudio e referência, sem formato): perguntar o formato antes, com o vídeo animado primeiro quando a referência for animada.
  - Roteamento: a linha "criativo a partir de referência" (referência 05) não serve para ilustrar uma narração com personagens.
- **Vídeo animado sem atalho (regra 10 do SKILL; referências 24, 25 e 26):**
  - nenhum render final antes do print do personagem e do estilo e da folha de quadros aprovados (no 2D, a prévia);
  - cada aprovação é anotada depois da resposta da pessoa, com o novo `scripts/aprovar.py`, que recusa imagem preta ou de uma cor só;
  - o `finalizar_cartoon.py` (3D, Modelo Forte e estilos) e o `mix.py` (2D) param sem as aprovações;
  - proibido montar o MP4 por outro caminho (FFmpeg direto, fundo de cor sólida com o áudio, a referência como fundo, "plano B");
  - etapa que falha: explicar em português simples, tentar corrigir e, sem solução, parar e indicar o contato@editronpro.com. Nunca entregar vídeo incompleto como pronto.
- **Conferência da entrega automática (`scripts/conferir_entrega.py`, novo).** É rodada obrigatoriamente pelo `finalizar_cartoon.py` e pelo `mix.py`, e serve para qualquer MP4. REPROVA quando:
  - não há faixa de áudio, ou o áudio está mudo;
  - a duração difere da voz em mais de 0,5 s;
  - mais de 10% dos quadros amostrados (1 por segundo) estão quase pretos ou quase de uma cor só;
  - a imagem fica congelada por mais de 3 s;
  - a legenda está ligada e não aparece em nenhum quadro.

  Reprovado, o MP4 vira `<nome>_REPROVADO.mp4` e a mensagem diz para qual etapa voltar. Sempre grava a folha de 12 quadros do vídeo inteiro, para o agente olhar antes de entregar. O `finalizar_cartoon.py` também para antes de montar se os quadros não baterem com a duração da voz.
- **`finalizar.mjs` (Remotion)** roda a mesma conferência no fim, só para vídeo vazio e áudio mudo. A legenda e a imagem parada seguem as regras de cada formato.
- `preparar_2d.mjs` copia a conferência para a pasta do vídeo 2D.
- Referência 17: linhas para "conferência reprovada", "render todo preto" e "falta a aprovação".
- **Também entrou:** `scripts/rostos.py --fps` (18/11). Cada limite da tabela vai para o quadro real do corte, porque na base a 1,2× um corte mostrava 1 quadro da cena nova com o enquadramento anterior.
- `MANUTENCAO-DO-MESTRE.md`: a pasta do ZIP guarda a versão nova e só a anterior, em `versoes-antigas/` (decisão do titular, 19/11).
- PRIMEIRA-CONVERSA 1.3 (as 5 cópias idênticas e a seção do arquivo único do Avatar), `VERSAO.json` (4.5.11) e `INTEGRIDADE.sha256` refeitos.

## 4.5.10 — 18/11/2026

- **Modelo 10 do cardápio, bonecos de palito** (a pedido do titular, com vídeo de referência; implementação nossa, sem código de terceiros):
  - Kit novo `modulos/modelo-forte/motor-palito/palito.js`, sobre o cenário da silhueta, com:
    - boneco de palito preto por cinemática direta (cabeça cheia, linhas grossas de ponta redonda, mãos e pés em pontinha, sem rosto) e poses prontas;
    - `linhaDoTempo` com âncora nos pés (pés sempre no apoio) ou nas mãos (presas no cabo), e `subida()` para escalar degrau por degrau;
    - multidão com variação de altura, pose e ritmo, e arremessador que arma e solta;
    - lança com voo balístico que crava na pedra e vibra até parar, com lascas, poeira e tela tremendo;
    - penhasco de pedra com rachaduras e saliência, montanhas pontudas em camadas, paleta roxo e laranja;
    - texto branco ao longo da lança.
  - Exemplo `cenas.js`: o penhasco das críticas (30 s, 12 planos), em que o boneco sobe pelas lanças "NÃO VAI DAR", "QUEM ELE PENSA QUE É", "DESISTE" e "VAI PASSAR VERGONHA".
  - `preparar_forte.mjs --estilo palito` copia o kit, a fonte Anton e a conferência própria `conferir_palito.mjs`. O kit anota em cada quadro o que desenha, e ela confere todos os quadros: pés no apoio, nada entrando na pedra, lança que não atravessa o personagem nem outra lança, soldados no chão, letras de 24 px ou mais, livres e dentro da tela.
  - Referência 26, seção 5d; LEIA-ME do módulo e da conferência; SKILL (tabela do cardápio).
- **Cardápio:** 10 modelos e 20 personagens. Entraram o modelo 10, "O escalador de palito" e "O exército de palito".
- **Conferência (`conferencia/conferir.mjs`):** a reverência (tronco e cabeça inclinados para a frente juntos) não conta mais como "corpo torto". Correção de 17/11 que ainda não estava no ZIP.
- `VERSAO.json` (4.5.10, `estilo_palito`) e `INTEGRIDADE.sha256` refeitos.

## 4.5.9 — 17/11/2026

- **Conferência antes do render em todos os modelos animados do cardápio** (Modelo Forte e as 4 peles, silhueta, Cartoon 2D com dados, Cartoon 3D Histórias e Curiosidades). Motivo: um cliente gerou um Cartoon 3D com o personagem afundado no chão e a legenda em cima da boca.
  - Ferramenta única `modulos/conferencia/conferir.mjs` e a peça `sonda.js`, que cada motor chama enquanto desenha (cabeça, olhos, boca, mãos, pés, quadril, chão, assentos, câmera). Os `preparar_*` copiam a sonda para a pasta do vídeo; os motores do pacote já vêm ligados (`ligar_forte.py`, `ligar_silhueta.py`, `ligar_2d.py`, `ligar_3d.py`, que também ligam projetos antigos).
  - Confere 3 quadros por plano sem renderizar o vídeo: mãos visíveis, juntas, corpo torto, pés no chão (nem flutuando, nem afundados, assento embaixo de quem senta), escala, imagem esticada, horizonte torto, borda do cenário no começo e no fim do movimento, corte entre o quadril e o pé, 3 enquadramentos iguais seguidos, plano acima de 3 s, principal na borda, algo na frente do rosto ou do corpo, legenda em cima de olho ou boca e texto do gancho sobre área limpa.
  - Corrige sozinha (posição, escala, pose, zoom, câmera) em `ajustes.json`, que o motor lê no render; no máximo 2 tentativas por plano, depois câmera calma; se nem assim resolver, desfaz e deixa alerta. Prévia de 3 quadros por plano em meia resolução (`work/conferencia/folha.jpg`), folha de alertas (`alertas.jpg`) e relatório. Termina com a linha para o cliente: "Conferi os planos antes de renderizar: X ajustes feitos."
  - Passo fixo no fluxo das referências 24, 25 e 26, nos LEIA-MEs dos módulos e no SKILL. Guia e checklist em `modulos/conferencia/LEIA-ME.md`.
- **Cartoon 3D: pés no chão de verdade, na raiz.** A cada quadro, um raio para baixo no x,z de cada personagem acha o piso visível (convés, plataforma, degrau, chão) e apoia os pés ali, em qualquer cenário; sombra de contato sempre embaixo. Planos que já estavam certos não mudam.
- **Legenda: pode passar pelo rosto, só não pelos olhos e pela boca** (decisão do titular, 17/11). `finalizar_cartoon.py` e `conferir_rostos.py` contam só olhos e boca; o `work/rostos.json` do Modelo Forte e da silhueta passa a trazer os pontos dos olhos e da boca (`[x, y, raio, [pontos]]`; entrada antiga continua valendo).
- `VERSAO.json` (4.5.9, `conferencia_antes_do_render`) e `INTEGRIDADE.sha256` refeitos.

## 4.5.8 — 17/11/2026

- **Modelo 09 (silhueta) revisado, a pedido do titular:**
  - **Câmera:** o zoom passa a ser em volta da linha do horizonte, o que permite afastar bem (~0,88) e aproximar muito (~1,45) sem mostrar borda; a referência 26 manda alternar os dois.
  - **Fundo mais rico:** `vila()` põe nuvens, morro distante com casas de janela acesa, árvores, palmeiras e pássaros.
  - **Camadas:** a luz e a sombra do chão estavam presas à tela e, quando a câmera andava, apareciam como blocos que deslizavam e mudavam de cor. Agora ficam presas ao mundo (`chaoLuz()`), com capim desfocado na frente (`frente()`). Planos com `chao:` e `interior:`.
- **Peças prontas (`motor-silhueta/pecas.js`):** cavalo com galope, passo, parado e empinado, e com cavaleiro; chapéu cônico; barba, coque e cajado do velho; lança, muleta, caixa e mala; torre, muralha e casa chinesas; fogo, avião, pergaminho de bambu com ideogramas escritos a pincel e poeira. Ajudantes de cena: `fundo`, `chaoP`, `cidade`, `mesa`, `chuva`, `monta` e as poses `LAMENTA`, `SENTA` e `MONTA`. Vieram do reel do cavalo.
- `preparar_forte.mjs --estilo silhueta` copia também o `pecas.js`. Exemplo (`cenas.js`) com os 10 primeiros segundos do José revisado.
- **Cardápio:** fotos do modelo 09 e dos personagens 17 e 18 refeitas com o José revisado, e a descrição do 09 atualizada.
- **Nome do ZIP com a versão de novo:** `EDITRON-v4.5.8.zip` (decisão do titular, para o cliente saber se precisa baixar). 00-COMECE (seção 2), `MANUTENCAO-DO-MESTRE.md` e `VERSAO.json` (`arquivo_entrega`).
- `VERSAO.json` (4.5.8) e `INTEGRIDADE.sha256` refeitos.

## 4.5.7 — 17/11/2026

- **Modelo 09, silhueta no pôr do sol:** kit novo `modulos/modelo-forte/motor-silhueta/` (`silhueta.js`, `cenas.js` de exemplo com os 10 primeiros segundos do José, `index.html`). Silhuetas escuras com fio de luz quente na borda contra um sol enorme, morros em camadas, paletas de pôr do sol, noite e amanhecer, câmera lenta e suave. `preparar_forte.mjs --estilo silhueta`. Referência 26, seção 5c, e LEIA-ME do módulo.
- **Cardápio:** 9 modelos e 18 personagens (entraram o modelo 09 e "José em silhueta" e "A moça no poço"). SKILL, tabela do cardápio.
- `VERSAO.json` (4.5.7) e `INTEGRIDADE.sha256` refeitos.

## 4.5.6 — 17/11/2026

- **Cardápio do vídeo animado:** duas folhas de imagem em `assets/cardapio/`: `1-cardapio-modelos.jpg` (8 modelos numerados, com o melhor quadro de um vídeo de cada) e `2-cardapio-personagens.jpg` (16 traços de personagem numerados, cada um com o modelo dele). Só animação: ninguém real aparece. O 3D (modelos 03 e 04) vem marcado como "demora mais".
  - SKILL, seção nova "Cardápio do vídeo animado": na primeira vez que a pessoa pede um vídeo animado (ou sem `visual animado:` no `meu-perfil.md`), o EDITRON manda as duas folhas, pergunta o modelo e o personagem, avisa que o 3D demora mais e grava a escolha no perfil. Tabela do número do modelo para a referência que faz.
  - Modelo do perfil (`templates/PERFIL-DO-USUARIO.md`) com a linha `visual animado:`.
- **Estilos do visual no Modelo Forte (pele):** `motor/pele.js` embrulha o canvas do motor e passa cada desenho por um desenhista (`motor/desenhistas/papel.js`, `hose.js`, `massinha.js`, `riso.js`): recorte de papel, desenho anos 1930 (rubber hose), massinha e risografia. Todos os personagens, objetos e cenários entram no estilo. `preparar_forte.mjs <pasta> --estilo <nome>` escolhe; o padrão é o traço original, que saiu idêntico ao da 4.5.5 (comparação quadro a quadro). Referência 26, seção 5b, e LEIA-ME do módulo.
- `VERSAO.json` (4.5.6, `cardapio`, `estilos_modelo_forte`) e `INTEGRIDADE.sha256` refeitos.

## 4.5.5 — 16/11/2026

- **Legenda: nome próprio no começo da frase.** No vídeo do Marco Aurélio, "Marco Aurélio era imperador de Roma" saía "marco Aurélio" na legenda, porque o `finalizar_cartoon.py` só reconhecia como nome a palavra com maiúscula no meio da frase. Agora:
  - a palavra com maiúscula que abre a frase e vem seguida de um nome (como "Marco Aurélio", "Pedro Álvares") também conta como nome, a não ser que seja uma palavra comum de começo de frase ("Hoje", "Então", "Ele", "Mas"...), que continua minúscula;
  - a opção nova `--nomes "Marco,Aurélio"` acrescenta nomes à mão, para o nome que só aparece sozinho no começo da frase.
  Sem mudança para o resto: no vídeo do Jó, a lista de nomes saiu igual à da 4.5.4. Referência 26 atualizada.
- `VERSAO.json` (4.5.5) e `INTEGRIDADE.sha256` refeitos.

## 4.5.4 — 16/11/2026

- **Instalação com uma frase (decisão do titular, 16/11):** "Instala o EDITRON pra mim." com o ZIP anexado ou com a pasta aberta basta; o agente faz a preparação completa sem pedir mais instruções (só as autorizações de instalação continuam, uma a uma).
  - `CLAUDE.md`, `AGENTS.md` e `GEMINI.md` da raiz começam com essa regra; ZIP anexado → extrair numa pasta `EDITRON` em Documentos e seguir.
  - `00-COMECE-AQUI.md`, seção 2 reescrita na ordem do guia em PDF: **Caminho A** (Claude Code na aba Code ou Codex numa pasta `EDITRON`, anexar o `EDITRON.zip`, escrever a frase), **Caminho B** (se o arquivo não subir: extrair, abrir a pasta extraída e a mesma frase; ou o caminho do ZIP), o que acontece depois e a mensagem longa só como reserva. Na parte "Para a IA", o "Pedido de instalação" com a pasta de trabalho, os comandos de extração e a preparação completa.
  - `adaptadores/CLAUDE.md` e `CODEX.md` apontam para o "Pedido de instalação".
- **Nome fixo do arquivo:** a entrega se chama sempre `EDITRON.zip`; a versão fica só por dentro (`VERSAO.json`, `CHANGELOG.md`). Exemplos do 00-COMECE trocados.
- **ZIP sem pasta por fora:** os arquivos do pacote ficam na raiz do ZIP. Extraindo pelo sistema (dois cliques no Mac, "Extrair tudo" no Windows), sai uma pasta `EDITRON` com o pacote direto dentro, e o `CLAUDE.md`/`AGENTS.md` ficam na pasta que a pessoa abre (antes, no Windows, saía `EDITRON\EDITRON` e a entrada ficava uma pasta abaixo).
- `MANUTENCAO-DO-MESTRE.md`: regra fixa do arquivo de entrega e da pasta "EDITRON ZIP" (só o `EDITRON.zip` na raiz; até 3 versões anteriores em `backup-versoes/`, com o número no nome).
- `VERSAO.json` (4.5.4, `arquivo_entrega`, `instalacao_uma_frase`) e `INTEGRIDADE.sha256` refeitos.
- **Teste do zero (macOS):** (a) pasta `Documentos/EDITRON` vazia, ZIP anexado de Downloads, só a frase → extraído direto na pasta, integridade 389/389, diagnóstico, projeto, `npm install`, render de teste e skill instalada; (b) ZIP extraído com dois cliques (Utilitário de Arquivo do Mac → `Downloads/EDITRON/` com o pacote direto dentro), pasta aberta, só a frase → mesma preparação até o fim. Nos dois, sem a mensagem longa. Não testado: Windows e Codex.

## 4.5.3 — 16/11/2026

- **Pacote menor (decisão do titular, 16/11):** dois clientes não conseguiram instalar porque o ZIP de ~131 MB não cabia no envio pelo chat. As mídias do exemplo do Conteúdo Minimalista (`assets/exemplos/`, ~44 MB: vídeo do apresentador, fotos e B-rolls) **saíram do pacote**; o vídeo de exemplo fica no site. As músicas e os efeitos sonoros continuam. O ZIP fica com ~87 MB.
  - `preparar-projeto.mjs`: não copia mais nada para `public/exemplos/` e tirou `public/exemplos/minimalista/base.mp4` da conferência de caminhos.
  - `ExemploMinimalista`: continua na biblioteca como **código de referência** (o estilo se aprende pelo `.tsx` e pelo `textos.ts`), mas não é mais registrado no `projeto-modelo/src/Root.tsx`, para nada tentar renderizá-lo sem as mídias.
  - Textos: `assets/LEIA-ME.md`, `biblioteca/LEIA-ME.md`, `references/22-conteudo-minimalista.md` (seção 5), `MANUTENCAO-DO-MESTRE.md`, `00-COMECE-AQUI.md` e `PROMPTS-DE-USO.md` não citam mais as mídias como parte do pacote.
- **Instalação pelo caminho do ZIP (plano B para qualquer tamanho):** "Instala o EDITRON que está em [caminho do ZIP]" no Claude Code ou no Codex, sem arrastar o arquivo. `00-COMECE-AQUI.md` (seção 2, "Plano B", com como copiar o caminho no Mac e no Windows; e o passo a passo para a IA: conferir o arquivo, extrair sem mover o ZIP, seguir a instalação), `adaptadores/CLAUDE.md`, `adaptadores/CODEX.md` e `PROMPTS-DE-USO.md`.
- **Skill instalada na pasta de trabalho (novo `scripts/instalar-skill.mjs`):** no fim da instalação, a skill vai para `.claude/skills/editron/` e `.agents/skills/editron/` da pasta de trabalho, com um `CLAUDE.md` e um `AGENTS.md` curtos apontando para ela (só se a pasta não tiver esses arquivos). Antes, a skill ficava dentro de `EDITRON/`, uma pasta abaixo da que a pessoa abre, e numa conversa nova o agente não achava o método. ZIP anexado ou arrastado no chat segue o mesmo fluxo da instalação pelo caminho. `00-COMECE-AQUI.md` (passos 5 e 6, mensagem para colar, "Para a IA"), `references/02-preparacao.md` (passo 6 novo da rota) e adaptadores.
- **Dica do nível de esforço (decisão do titular, 16/11):** na apresentação logo depois da instalação, o EDITRON avisa em 2 linhas para deixar o esforço da IA no médio (o máximo gasta muito crédito, principalmente no Codex). SKILL (seção Apresentação) e `00-COMECE-AQUI.md` ("Tempo e uso").
- `VERSAO.json` (4.5.3, `exemplos_sem_midia`, `instalacao_pelo_caminho`, `instalar_skill`, `dica_esforco`) e `INTEGRIDADE.sha256` refeitos. Nada mais mudou: método, motores e Modelo Forte iguais aos da 4.5.2.

## 4.5.2 — 16/11/2026

- **Modelo Forte, modelo novo de vídeo animado** (aprovado pelo titular em 16/11, vídeo "A paciência de Jó"). 2D com **cenário elaborado em camadas** em todo plano (céu, morros, casas, palmeiras, tendas, rio; interiores com colunas, janelas e estandartes; prédios e móveis nos planos de hoje), os personagens editoriais sempre no meio da tela, câmera com quadros-chave e respiração, luz com origem e até 2 cenas em 3D encaixadas quadro a quadro. Os outros modelos (2D com dados, 3D Histórias e Curiosidades) não mudaram.
  - Módulo `modulos/modelo-forte/`: `motor.js` (motor e kit de cenário), `cenas.js` (exemplo de 5 planos), personagens, fonte e as ferramentas `preparar_forte.mjs`, `render.mjs`, `folha.mjs`, `quadros.mjs`, `conferir_rostos.py` e `encaixar_3d.py`. Os servidores locais escutam só em 127.0.0.1 e recusam caminho fora da pasta `web`.
  - Referência nova `26-modelo-forte.md`, com o fluxo, as regras do cenário elaborado, personagens no meio, enquadramento, as cenas 3D, a conferência antes do render e as correções por quadros antes de renderizar de novo.
  - SKILL: uma frase na apresentação (item 2) e uma linha no roteamento.
- **Legenda dos vídeos animados:** os nomes próprios saem com maiúscula (o `finalizar_cartoon.py` usa as palavras que o roteiro escreve com maiúscula no meio da frase, além de Deus, Senhor, Jesus e Cristo); o resto continua em minúscula. `--video` novo e opcional: aceita o vídeo mudo do render no lugar da pasta de quadros. Sem ele, o resto funciona como antes.
- `VERSAO.json` (4.5.2, `modelo_forte`) e `INTEGRIDADE.sha256` refeitos.

## 4.5.1 — 15/11/2026

- **Cartoon Curiosidades, opção nova do vídeo animado em 3D.** Só liga quando a pessoa pede ("faz no estilo Curiosidades"); o padrão de todo vídeo animado em 3D continua o Cartoon Histórias, que não mudou (quadros idênticos aos da 4.5.0, conferido pixel a pixel).
  - **O visual:** brilho e granulação (brilho seletivo 0,9, grão 0,03, fundo desfocado 6,5), elenco no traço do kit (cabeça grande sem pescoço, sem nariz, contorno grosso e cores vivas) e mundo pintado (plantação em cartões, chão com sulcos, estrada de terra, casas, cerca, placas com texto dentro da cena e bichos em cartões desenhados).
  - **O roteiro:** fato real absurdo em 5 batidas (gancho, situação, escalada com quem duvida, virada "É que…" e desfecho físico irônico), sem lição nem pedido para seguir dentro do vídeo.
  - **Como ligar:** `preparar_cartoon.mjs <pasta> --modelo curiosidades`. A pasta recebe o motor da opção (`motor/curiosidades/main.js`), as peças do mundo (`mundo_pintado.js`), o elenco (`elenco_curiosidades.js`), a folha do elenco e o exemplo "Os emus contra o exército" (`exemplo/curiosidades/`, 14,5 s), além de `work/modelo.json`, que guarda a escolha.
  - **Ferramentas:**
    - `limpar_voz.py --velocidade 1.2`: acelera a voz mantendo o tom.
    - `efeitos.py` (novo): efeitos e ambiente do banco somados à voz, sem música.
    - `render.mjs`: `AUDIT=1` confere os rostos de todos os quadros contra a faixa fixa da legenda antes do render, sem desenhar imagem; `ANGLE=metal` usa a placa de vídeo do Mac; `SCALE` faz prévias menores.
    - `finalizar_cartoon.py`: `--legenda-fixa` (a legenda nunca sai do meio; rosto na faixa vira erro) e `--taxa-maxima 15` (o vídeo fica em ~15 Mbps; só com o grão, passaria de 40).
    - `prevoo.py`: confere também os cenários do `world.js`.
  - Os parâmetros novos dessas ferramentas são opcionais: sem eles, tudo funciona como na 4.5.0.
  - **Textos:** guia `modulos/cartoon-3d/CARTOON-CURIOSIDADES.md`, SKILL (apresentação e roteamento: Histórias como padrão, Curiosidades só a pedido), referência 24 e LEIA-ME do módulo.
- `VERSAO.json` (4.5.1, `cartoon_curiosidades`) e `INTEGRIDADE.sha256` refeitos.

## 4.5.0 — 11/11/2026

- **Vídeos animados (2D e 3D), pedido do titular em 12/11:**
  - **Legenda nunca na frente de rosto de personagem, conferida sozinha.** 3D: a biblioteca de personagens registra onde cada rosto é desenhado, o `main.js` projeta os rostos na tela a cada quadro, o `render.mjs` grava `work/rostos.json` e o `finalizar_cartoon.py`, antes de montar, troca a posição da legenda que cruzaria um rosto (meio → alto → baixo, com reservas topo ≈ 22% e rodapé ≈ 72% no vertical); sem posição livre, termina com erro (`--permitir-legenda-no-rosto` só se a pessoa pedir). 2D: o `video.html` confere a caixa da legenda contra os rostos de cada quadro e o `render_video.mjs` conta "quadros com problema (selo ou legenda sobre rosto)", que tem de dar 0. Testado: rostos do exemplo do soldado conferidos em quadros (círculos em cima das cabeças) e finalização com legenda movida; no exemplo do 2D a conferência achou 133 quadros com a legenda sobre o rosto de um figurante (cena do parque) — figurante reposicionado, 0 problemas.
  - **Câmera nunca mais de 3 s no mesmo plano** (2D e 3D): `cam()` do 2D e `main.js` do 3D cortam sozinhos para um plano mais fechado a cada 2,5 s nas cenas longas; `conferir_planos.py` novo (pelos quadros, depois do render; no 3D também avisa pelo `story.js` antes). Exemplo do 2D ajustado (foco do plano fechado em duas cenas): 0 problemas de legenda e plano mais longo de 2,8 s.
  - **Voz sem tratamento por padrão:** o `limpar_voz.py` só regula o volume (−16 LUFS); encurtar pausas e tirar o ronco viram `--completo`, só quando a pessoa pedir.
  - **Música só se a pessoa quiser:** vale a resposta da pergunta 5 do perfil (sem resposta, perguntar uma vez e gravar); se quiser, uma faixa do banco. Antes o 3D punha música por padrão e o 2D não.
  - Textos: SKILL (regra 3, apresentação, rotas), referências 24, 25, 08 e 17, primeira conversa (5 cópias + arquivo único do Avatar), Estrategista 03 e 06 (3 cópias + arquivo único), 00-COMECE-AQUI, PROMPTS-DE-USO e os LEIA-ME dos módulos.
- **Vídeo animado em 2D (Cartoon 2D, novo formato, 12/11):** módulo `modulos/cartoon-2d/` (motor em canvas 2D do vídeo "O número na cabeça", aprovado pelo titular em 10/11: personagens brancos, números animados no alto, selos acima da cabeça, legenda amarela no meio) e [referência 25](references/25-cartoon-2d.md). Ferramentas: `preparar_2d.mjs` (pasta do vídeo, 5 efeitos do banco, Playwright e conversão do `words.json` do `tempos.py`), `render_video.mjs` (quadros + conferência dos selos), `stills_video.mjs`, `badge_probe.mjs` (os três servindo só em 127.0.0.1 e recusando caminho fora de `motor2d/`) e `mix.py` (voz, efeitos nivelados, sem música por padrão, volume medido). É mais rápido de produzir e gasta menos tokens que o 3D: uma aprovação só (a prévia de 5 s). Pedido de vídeo animado sem dizer qual → o EDITRON pergunta "2D ou 3D?". SKILL (descrição, apresentação, música, roteamento e rota econômica), primeira conversa (pergunta 1, frase do produto e "2D ou 3D?"), núcleo (exceção do texto de gancho vale para 2D e 3D), Estrategista (formato "★ 2D", seção "Animado: 2D ou 3D", pedido pronto, semana; "O número na cabeça" corrigido para 2D nos casos), 00-COMECE-AQUI, PROMPTS-DE-USO, 08, 17, modelo de perfil e LICENCAS-DE-TERCEIROS (Anton e Poppins, OFL).
- **Padrão da pessoa salvo na hora** (primeira conversa 1.2, seção 5): quando a pessoa diz "sempre", "a partir de agora" ou "esse é o meu padrão", o agente grava no perfil dela na hora e confirma; no começo de toda conversa nova, lê o perfil e o estado antes de tudo; nos apps, entrega o perfil atualizado num bloco para a pessoa guardar.
- **Corte de podcast mais confiável** (pedido do titular depois dos cortes de 11/11): `podcast.py dados` tira o tempo das palavras transcrevendo **cada pedaço sozinho** (antes, o corte inteiro de uma vez: legenda adiantada ou atrasada; volta ao corte inteiro se falhar), mantém cada legenda até 0,6 s depois da última palavra dela (antes, 3 s fixos deixavam fala sem texto) e grava o **`conferencia-legenda.txt`** (palavra falada sem legenda, tempo estimado, palavra sem texto na tela, legenda acima de 28 letras, linha de destaque acima de ~18). `references/23-corte-podcast.md`: 0,1 s de garantia na ponta quando houver dúvida, **fim do corte seco** (frase completa, última palavra inteira + 0,1 s, corte antes da respiração), legenda em toda fala, margem de ~8% da borda, linha de destaque até ~18 letras, conferência do arquivo novo e stills nas palavras com tempo estimado e no maior texto, antes do render; 5 linhas novas na tabela de erros.
- **Conferir antes, renderizar uma vez:** regra nova no SKILL para todos os formatos (verificador de texto e quadros soltos na composição antes do render, prévia curta do gancho quando ele for o ponto delicado, um render só e, depois, só a conferência técnica). No corte de podcast (`references/23-corte-podcast.md`), o passo 8 virou "conferir antes de renderizar" (verificador, quadros no 1º quadro de cada emenda e troca de câmera, hook e destaques), o 9 é o render único e o 10 a conferência técnica e a entrega; antes o passo a passo mandava renderizar primeiro e conferir depois, o que fazia renderizar de novo a cada defeito.
- **Segurança do vídeo animado (`modulos/cartoon-3d/ferramentas/render.mjs`):** o servidor do render escuta só no próprio computador (127.0.0.1) e recusa caminho fora da pasta `web`. Antes, escutava em todas as interfaces da rede e aceitava `..`. Veio do retorno de um teste externo da 4.4.0.
- **Núcleo do método 1.1** (idêntico no EDITRON, no EDITRON AVATAR e no módulo Estrategista): molde da pergunta antiga sem resposta certa, filtro de temas, teste de compartilhamento e duração; vídeo animado sem texto de gancho na tela; legenda com a 1ª linha sempre positiva, linha de seguir e emoji só no fim; repostagem só de vídeo com boas taxas e pouca entrega, de preferência no modo teste; regras 9 e 10; casos dos vídeos animados de novembro. `references/24-cartoon-3d.md`: sem texto de gancho na tela.
- **Primeira conversa 1.2:** o Estrategista pergunta para quem é a estratégia (o próprio perfil, o de um cliente ou ainda sem perfil); a pergunta do nicho pede os nichos dos clientes de quem produz para outros.
- **Módulo Estrategista com os parâmetros de novembro:** formato "★ Animado 3D com pergunta antiga" com o pedido pronto para o EDITRON, padrões novos do raio-x, cadência de postagem, casos de 11/11 e o modo cliente (pasta por cliente em `meu-estrategista/clientes/<nome>/`, conexão autorizada pelo cliente ou prints, plano sem raio-x para quem ainda não tem perfil).
**O Estrategista vem dentro, e o novo padrão dos Reels.** Decisão de produto: o EDITRON ESTRATEGISTA deixa de ser vendido separado e vira o motor de estratégia do EDITRON e do EDITRON AVATAR, numa instalação só.

- **Módulo novo `modulos/estrategista/`** (o EDITRON ESTRATEGISTA 0.3.0 inteiro: conexão pelo Windsor ou prints, raio-x, formatos validados, plano da semana, roteiros e legendas, radar de pontes, revisão semanal, limites). É a mesma cópia do EDITRON AVATAR 1.9.0 (fonte única).
  - O módulo sabe em que pacote está e não pergunta se a pessoa tem o EDITRON; pergunta só pelo EDITRON AVATAR.
  - Link do radar para o `00-COMECE-AQUI.md` ajustado ao novo caminho.
- **Primeira conversa 1.1 (idêntica nos dois pacotes e no módulo):** antes do questionário, o EDITRON pergunta por onde a pessoa quer começar, pelo vídeo ou pela estratégia do Instagram; depois do primeiro vídeo pronto, oferece o raio-x uma vez. Sai a menção ao guia em PDF do Estrategista.
- **SKILL:** descrição com os pedidos de estratégia; item 9 na apresentação ("Estratégia do seu Instagram"); linha de roteamento aponta para o módulo (antes: "produto à parte").
- **Entradas (`CLAUDE.md`, `AGENTS.md`, `GEMINI.md`):** uma frase apontando para o módulo.
- **`00-COMECE-AQUI.md`:** parágrafo "Novo na 4.5.0: o Estrategista vem dentro". **`PROMPTS-DE-USO.md`:** 4 mensagens prontas de estratégia.
- **Novo padrão dos Reels (aprovado pelo titular em 09/11 como padrão do Editron; escrito na fonte em 09/11 e publicado agora):**
  - **Hook em faixas** (novo padrão do estilo EDITRON): `HookFaixas` + `HOOK_FAIXAS` em `estilo.tsx` (faixas de ponta a ponta, 150/165 px, centro em y 815, frase inteira numa linha, ≥ 100 px nas laterais, paradas); `SPLIT_HOOK` em `cartao.tsx` (apresentador começa em y 800, rosto em y≈1315); o `HookVivo` virou alternativa.
  - **Zonas seguras:** `Secao` com topo 200; `Cena` segura por padrão (y≈260–700; `segura={false}` volta à antiga); `MidiaNaCena` novo, para B-roll em y≈250–700; `CartaoSeguir` com `baixo` 500 e escala 0,94, e o fecho em solo.
  - **Volumes:** `Som` nivela cada efeito sozinho (tabela `M_SOM_VOZ` com os 53 arquivos `voz/`, alvo −36 LUFS; impactos graves −33, teclas −40; `nivelar={false}` volta ao −22 fixo); `Whoosh` −12,8 e `Riser` −15,6; `MUSICA_MIX_DB` −22; `scripts/nivelar_musica.py` novo.
  - **Fim sem trava:** `scripts/conferir_fim.py` novo (`--base` dá o FIM; `--video` falha com mais de 0,25 s de imagem parada).
  - **Começo sem respiro:** seção nova na 03.
  - **Textos:** SKILL (regras 1, 3, 4, 5, 7, 8 e 9 e a rota econômica do Reels); referências 01, 03, 04, 08, 18, 19 e 21 (seção 7 nova, "Zonas seguras"); modelos PLANO-DE-CENAS, REVISAO e PERFIL-DO-USUARIO; `biblioteca/LEIA-ME.md`.
  - **Exemplos:** `ExemploEstilo` com `HookFaixas`; `ExemploRepertorio` com a palavra arremessada de 43,5 a 46,5 s e o fecho em solo com o cartão de seguir (FIM de 47 para 50,7 s).
  - Conferido na fonte em 09/11: `tsc` da biblioteca, stills do `ExemploEstilo` e do fecho do `ExemploRepertorio`, `conferir_fim.py` no vídeo aprovado, `nivelar_musica.py` num projeto e busca de privacidade nos arquivos alterados. **Pendente antes de subir:** render completo dos exemplos (ver VALIDACAO).
- **Também na 4.5.0 (pendências aprovadas dos vídeos de novembro, 11/11 à noite):**
  - **`scripts/conferir_bordas.py` (novo):** depois do `cravar.py`, mede o som que sobra do lado de fora de cada borda (limiar pela própria voz, 30 dB no fim e 29 no começo) e abre sozinha a borda que comeu fala (até 0,15 s); o que for mais longo só aponta para ouvir. Usado em todos os Reels reais desde o começo de novembro, sem fala cortada. Entrou na regra 4 e nas rotas do SKILL e na 03.
  - **Peças novas, `biblioteca/src/repertorio/destaques.tsx`:** `LegendaBloco` (no estilo EDITRON substitui a `SpecialPhrase` nas frases de destaque do solo), `GraficoLapis` e `TextoAtras`. Aprovadas na vitrine de 04/11 e usadas em Reels reais. Referência 21 (ordem no JSX e tabela do repertório), `biblioteca/LEIA-ME.md`, `COMPONENTES-BIBLIOTECA.csv` e `LICENCA-REPERTORIO.md`.
  - **`LegendaCartao`:** na passagem de câmera solo ↔ cartão, a legenda some suave no meio e volta no fim (antes cruzava o rosto por ~0,3 s).
  - **`rostos.py`:** trecho com menos de 0,4 s (um "s" final que o `cravar.py` separou) usa um quadro só, do meio; antes o ffmpeg não gerava quadro e o script parava com erro.
  - **`verificar-texto.mjs`:** `PORTA` opcional (como no `revisar.mjs`), para não cair num Remotion Studio aberto na mesma porta.
- `VERSAO.json` na 4.5.0 (com `hook_padrao`, `regra_volume_sons`, `musica_reels`, `enquadramento_reels`, os dois scripts novos e o módulo Estrategista); `INTEGRIDADE.sha256` refeito.

## 4.4.0 — 09/11/2026

**Primeira conversa, música pelo tipo de vídeo e Cartoon 3D sempre completo.** Vem dos primeiros reembolsos (expectativa errada: "achei que fosse um milagre", "é só um agente que escreve roteiro"), de um vídeo só com fotos e vídeos que ficou trocando de música e dos vídeos Cartoon que saíam sem áudio.

- **Primeira conversa (`PRIMEIRA-CONVERSA.md`, novo, idêntico nos três pacotes):**
  - o agente se apresenta como um editor do lado da pessoa, e não uma IA milagrosa;
  - avisa que vai instalar ferramentas gratuitas pedindo autorização antes de cada uma, e que pode demorar (sem prometer tempo);
  - faz um questionário de até 6 perguntas, gravado em `meu-perfil.md`;
  - leva a pessoa até o primeiro vídeo pronto;
  - durante todo o uso: uma etapa por vez, erro explicado em português simples, próximo passo sempre, a aula e o contato do suporte.
- **Música por tipo de vídeo (08, seção nova; SKILL, regra 3):**
  - falado com 2 ou mais assuntos e mais de ~40 s: troca por bloco;
  - **sem fala: uma faixa só**;
  - Cartoon: **com música por padrão**;
  - a preferência do perfil vem antes.
  - O modelo de perfil deixou de dizer "música: nenhuma".
- **Cartoon 3D (24 reescrita nas seções 1, 2, 3, 4, 6, 7, 8 e 9; ferramentas):**
  - `finalizar_cartoon.py` é o **único caminho de entrega**;
  - `--musica` passou a ser obrigatório;
  - o script procura um FFmpeg com libass (incluindo o `ffmpeg-full` do Homebrew) e, sem libass, desenha a legenda pelo Pillow; **a voz e a música entram sempre**;
  - a conferência **termina com erro** se faltar áudio, se o áudio estiver mudo ou se o vídeo for mais curto que a voz;
  - `--posicoes` move a legenda para fora do personagem principal (obrigatório conferir no gancho);
  - `--formato horizontal` (1920x1080, legenda no terço de baixo);
  - `--plano-musica` troca de faixa só nas viradas de ato, no vídeo longo.
  - **`limpar_voz.py` (novo):** encurta pausas longas e normaliza a voz antes do `tempos.py`.
  - **Quadro do estilo:** um still do personagem principal aprovado pela pessoa antes da folha de quadros.
  - `preparar_cartoon.mjs --formato horizontal`; `render.mjs` grava quadros com 5 dígitos (vídeos longos) e lê o formato; `folha.py` mantém a proporção.
  - O agente não promete tempo de render; só avisa que pode demorar.
- **17:** problemas novos (vídeo sem som, FFmpeg sem libass, voz cortada demais).
- **PROMPTS-DE-USO:** o pedido do vídeo animado agora inclui o quadro do estilo e o vídeo completo; pedido novo para o YouTube na horizontal.
- `VERSAO.json` na 4.4.0 e `INTEGRIDADE.sha256` refeito.

## 4.3.0 — 06/11/2026

**Formato novo: Cartoon 3D, o vídeo animado sobre narração.** Personagens 2D desenhados num mundo 3D pintado, com câmera em movimento, profundidade de campo, legenda amarela no meio da tela e música do banco. A pessoa não aparece e pode usar qualquer tema. É o formato dos vídeos animados que passaram de 1 milhão de visualizações no perfil do titular.

- **Referência nova `references/24-cartoon-3d.md`:**
  - fluxo do tema à entrega, com **uma única parada** para aprovar os quadros principais;
  - roteiro pelo núcleo (3 ganchos e legenda do post);
  - narração da pessoa ou voz de IA, com o aviso de que o ElevenLabs grátis não permite uso comercial;
  - plano de cenas, mundo, elenco, movimento e armadilhas do motor;
  - folha de quadros, render, finalização e entrega.
- **Módulo novo `modulos/cartoon-3d/`:**
  - `motor/`: three.js r160, materiais toon, tinta, lente, texturas pintadas, elenco e a biblioteca Pen já sem os tipos do TypeScript. Funciona com o Node do EDITRON.
  - `exemplo/soldado/`: a história de exemplo.
  - `fontes/`: Poppins Bold (OFL).
  - `ferramentas/`, todas novas em português e sem bash, para rodar igual no Windows e no Mac:
    - `preparar_cartoon.mjs`: cria a pasta do vídeo, confere ou instala o Playwright e o Chromium com autorização, e refaz o `toon.js`;
    - `tempos.py`: tempo das palavras pelo whisper.cpp do EDITRON, com a grafia do roteiro; sem whisper, alinha pelos silêncios;
    - `finalizar_cartoon.py`: legenda amarela de até 4 palavras numa linha, com margem e sem palavra curta solta no fim; música do banco tocando inteira, sem cortes, 18 dB abaixo da voz, ou nenhuma; −14 LUFS; conferência de quadro preto e imagem congelada; folha.
- **Créditos (`LICENCAS-DE-TERCEIROS.md`, novo):** o motor vem do kit gratuito `cartoon-short-kit` / skill `cartoon-audio-short`, liberado pelo autor para uso e venda; a biblioteca Pen de mromidev/claude-animated-shorts e o three.js são MIT; a Poppins é OFL.
- **SKILL:** o Cartoon 3D entra na apresentação (item 2), no roteamento, na rota econômica e na regra das 3 ideias de gancho. Também entrou no 00-COMECE-AQUI (formato e requisito do Playwright), no PROMPTS-DE-USO (3 pedidos prontos) e na 17 (7 problemas comuns do formato).
- `VERSAO.json` na 4.3.0 (modo `cartoon-3d` e requisito do Playwright) e `INTEGRIDADE.sha256` refeito.

## 4.2.0 — 06/11/2026

**Regra firme para o B-roll do gancho.** Num vídeo sobre terapia com IA, o gancho saiu com um homem parado, sem ação e sem relação com o tema. O gancho é o que decide se a pessoa fica, então o B-roll dele passa a ter teste, proibições e conferência obrigatória.

- **Regra nova (SKILL, regra 2; referência 08, seção nova "B-roll do gancho"):** o B-roll do gancho mostra o tema em 1 segundo, sem som, e tem ação já no primeiro meio segundo. Proibido: pessoa parada ou só olhando para a câmera, plano genérico que serve para qualquer tema, clipe sem relação direta com a frase, clipe com texto, logo ou marca d'água, e clipe que perde o assunto no 9:16.
- **Conferência obrigatória:** 5 termos de busca (literal, simbólico, emocional, ação e contraste) → pelo menos 8 candidatos → os finalistas assistidos de verdade (quadros de início, meio e fim) → nota de 0 a 10 em encaixe com o tema, força simbólica, movimento e qualidade no vertical → só entra com média 8 ou mais. Sem nenhum com 8: nova busca ou outra solução visual, nunca um clipe fraco.
- **Registro e entrega:** termos, candidatos, notas e motivo vão para a seção nova "B-roll do gancho" do `PLANO-DE-CENAS.md`; a entrega (regra 9) traz o B-roll do gancho com a nota e o motivo, e as 2 alternativas que ficaram em segundo e terceiro.
- **Revisão:** item novo no checklist do hook (18, seção 10), na revisão (10) e no modelo `REVISAO.md`. Se o B-roll do gancho não passar, o vídeo não é entregue. A seção 6 da 18 (imagem de abertura) aponta para a regra.
- **`scripts/pexels-candidatos.js`:** exemplo com os 5 ângulos de busca e a lista `todos`, que junta os candidatos de todos os termos sem repetir id e mostra o termo de cada capa.
- `VERSAO.json` na 4.2.0 e `INTEGRIDADE.sha256` refeito.

## 4.1.0 — 06/11/2026

**O núcleo do método entra no Editron.** O mesmo arquivo do EDITRON AVATAR 1.7.1 e do EDITRON ESTRATEGISTA 0.2.1 passa a guiar o que contar e como contar; o Editron continua mandando em como editar.

- **Núcleo do método (`NUCLEO-DO-METODO.md`, versão 1.0.1):** cópia sem alteração da central, com o mesmo sha256 dos outros dois pacotes (`382de41e…2fd648`). O núcleo traz o roteiro central (situação → virada → ponte → lição → fechamento), os ganchos, a legenda do post e as regras de crescimento.
  - No SKILL, logo no começo das Regras obrigatórias: antes de escrever ou ajustar qualquer roteiro, ler o núcleo. Em conflito sobre o que contar e como contar, o núcleo prevalece; sobre como editar, prevalecem as regras da skill.
  - Linha nova no Roteamento: escrever ou ajustar roteiro, escolher tema ou gancho, legenda do post → núcleo.
  - As entradas `CLAUDE.md`, `AGENTS.md` e `GEMINI.md` e os guias de `adaptadores/` também mandam ler o núcleo antes de escrever roteiro.
  - Resultado novo vira sugestão em `minha-biblioteca/sugestoes-para-o-nucleo.md`, na pasta da pessoa, com os números que comprovam. O núcleo não é alterado.
- **Texto do gancho:** até 6 palavras por bloco de texto; no hook de duas caixas, cada caixa tem até 6 (núcleo, seção 2). A regra das caixas do EDITRON continua a mesma. A lista de ganchos genéricos proibidos agora vem do núcleo, e a 18 aponta para ela.
- **Ganchos nos pares do núcleo (SKILL, regra 1 e "Execução por pedido"; referência 18):** as 3 opções passam a ser **polêmico / dor, impactante / causa real e curioso / curiosidade**. Elas substituem a polêmica / impactante / curiosa da 4.0.1.
  - Continuam as regras técnicas da 18: a caixa nunca repete a fala, texto, fala e imagem alinhados, confirmação da promessa logo depois, tempo de leitura e posição.
  - O que o núcleo já define (o que cada tipo faz e as regras de todo gancho) virou link para a seção 2 do núcleo.
  - A mesma troca foi feita nas referências 01 e 04, no 00-COMECE-AQUI e nos modelos PLANO-DE-CENAS e REVISAO.
- **Entrega com a legenda do post (SKILL, regra 9 e "Execução por pedido"; modelos PLANO-DE-CENAS e REVISAO):** toda entrega de vídeo traz a legenda do post pronta (núcleo, seção 5): 1ª linha com pedido de envio para uma pessoa específica, depois uma frase que não está no vídeo, uma pergunta para comentar e o produto só no fim. Quando o vídeo tiver cenas realistas geradas por IA, entra o lembrete "marque Informações de IA ao publicar".
- **Roteiro escrito pelo Editron (SKILL, "Execução por pedido"; referências 05, 14 e 16):** no criativo só voz, no reel cinético e no carrossel, ou quando a pessoa pedir o texto, o roteiro segue o roteiro central do núcleo e vem com os 3 ganchos (o escolhido marcado) e a legenda do post.
- `VERSAO.json` na 4.1.0, com o campo `nucleo_do_metodo` (arquivo, versão e sha256); `INTEGRIDADE.sha256` refeito.

## 4.0.1 — 05/11/2026

- **Roteamento para o EDITRON ESTRATEGISTA (SKILL, tabela de Roteamento):** pedidos de estratégia de conteúdo, análise do Instagram ou plano de conteúdo seguem `editron-estrategista/SKILL.md`, quando ele estiver instalado ao lado do Editron. Se não estiver, o Editron explica que é o **EDITRON ESTRATEGISTA**, vendido à parte, e não monta a estratégia por conta própria.
- **Hooks: a caixa é um segundo gancho (18, seção 4.1):** as 3 opções de hook são sempre de tipos diferentes, **uma polêmica, uma impactante e uma curiosa**, e o texto da caixa **nunca repete a fala**, nem com outras palavras: a fala já é o primeiro gancho. Entra o teste da troca (cobrir a caixa e ouvir a fala; depois ler só a caixa), o capricho (5 candidatas de cada tipo, mostrar a melhor) e os limites da polêmica. A mesma regra foi levada para o SKILL (regra 1 e "Vídeo novo"), o 00-COMECE-AQUI, as referências 01 e 04 e os modelos PLANO-DE-CENAS e REVISAO.
- **Login abrindo no navegador errado (17, Instalação e ambiente):** se o login do Claude Code, do Codex ou do Gemini CLI abrir no Internet Explorer ou não carregar, primeiro o link completo para colar no Chrome, no Edge ou no Firefox; se não resolver, o caminho para trocar o navegador padrão no Windows 11, no Windows 10 e no Mac.
- `VERSAO.json` na 4.0.1 e `INTEGRIDADE.sha256` refeito.

## 4.0.0 — 02/11/2026

**Dois formatos novos, a apresentação do Editron e as conferências que aprendemos nos últimos vídeos.** Tudo aprovado pelo titular em vídeos reais antes de entrar: o Conteúdo Minimalista num vídeo inteiro ("caraca ta muito bom") e o Corte de Podcast em dois cortes de um episódio ("ta perfeito", "validamos a estrutura").

- **Apresentação (SKILL, seção nova):** depois da instalação, num chat novo ou quando a pessoa só chama o Editron, ele se apresenta como editor e pergunta **"o que vamos editar hoje?"**, com a lista dos formatos. O pedido de preparação do `00-COMECE-AQUI` termina nessa pergunta.
- **Conteúdo Minimalista (estilo alternativo, referência 22):**
  - tipografia de duas fontes (palavra forte grande em Inter 900 ou Playfair itálico, ligação pequena), papel, carvão e um azul, fundos gerados por código, sombra forte sobre o apresentador e o zoom do EDITRON;
  - **as cenas mudam a cada vídeo**, escolhidas pela frase; a linguagem é que fica fixa;
  - `biblioteca/src/conteudo-minimalista/`: 18 cenas com texto, imagens e marcas de tempo por props, `Pilha`/`Legenda`, `criarFala`/`criarLn`, os fundos e o `ApresentadorMin`;
  - exemplo `ExemploMinimalista` (135 s), autorizado pelo apresentador, com as mídias em `assets/exemplos/minimalista/` (créditos e licenças em `CREDITOS.md`). Conferido quadro a quadro contra o vídeo aprovado (semelhança média 0,997);
  - modelo da página de planejamento com 3 opções de cena por trecho: `modelos/plano-minimalista/plano-de-cenas.html`.
  - O estilo EDITRON continua sendo o padrão: o minimalista só entra quando pedido pelo nome ou escolhido na apresentação.
- **Corte de Podcast (formato novo, referência 23):**
  - episódio horizontal → cortes verticais de 1 a 1,5 min: hook forte, clarão de luz, fala cravada sem vícios, rosto de quem fala sempre no centro, legenda Poppins amarela e destaques em duas fontes;
  - **lista de cortes antes de editar**, com 3 hooks por corte; o usuário escolhe;
  - **câmera virtual** quadro a quadro, que desliza nas emendas da mesma câmera e só salta quando a câmera do episódio troca; **zoom contínuo**; quadros de plano curtíssimo trocados pelo vizinho. Nada pisca;
  - regra das câmeras do episódio: quem escuta na tela enquanto o outro fala pode ficar até 3 s;
  - `biblioteca/src/corte-podcast/CortePodcast.tsx` e `scripts/podcast.py` (`preparar`, `cameras`, `curva`, `espectro`, `testar`, `montar`, `rostos`, `dados`, `piscadas`), com o `templates/corte-podcast.json`. O fluxo foi refeito do zero num projeto limpo e reproduziu o corte aprovado (mesma montagem, mesmas legendas e destaques).
- **Conferência de cortes (SKILL, regra 4, e referências 03 e 23):** o whisper completa palavra cortada e, em janela curta, inventa palavra no começo. A ponta se decide pela **curva de som** e pelo **chiado das consoantes**, e **cada emenda é ouvida inteira**: foi assim que apareceram um "-dade" cortado e um "ele não" grudado que invertia o sentido da frase.
- **Ferramentas novas:**
  - `scripts/rostos.py` + `rostos-mac.swift`: rosto por trecho de corte pelo Vision (macOS), para o estilo EDITRON e o minimalista;
  - `scripts/palavras_base.py`: o tempo de cada palavra da base, com a grafia da montagem;
  - `podcast.py piscadas`: acusa quadro com enquadramento errado (duas trocas de imagem seguidas), calibrado num vídeo com o defeito e na versão corrigida.
- **Músicas:** 11 faixas novas (21 no total), normalizadas e no catálogo (`musica-catalogo.ts`), com nomes que dizem o momento (virada épica, tensão, explicação, reflexão, piano, clássica…).
- **`preparar-projeto.mjs`:** copia também as mídias dos exemplos para `public/exemplos/`.

## 3.3.0 — 31/10/2026

**Repertório de animações do estilo EDITRON.** O titular gostou do catálogo do HyperFrames e pediu as peças no Remotion, sem instalar outro motor. Elas foram reescritas para a biblioteca e testadas assim:
- num Reel real, aprovado ("esse vídeo ta aprovado");
- em duas vitrines sobre um vídeo real, em que ele escolheu o que entra.

- **`biblioteca/src/repertorio/` (novo).** Todas as cores vêm da paleta do estilo (`useCores()`):
  - **marcações à mão:** `MaoAnotacao`, `EscritaMao` (letra por letra, com acentos), `SublinhadoMao`/`TracoMao`, `CaixaMao`;
  - **cursores:** `CanetaAnota`, `CursorTutorial`, `ChecklistCursor` (passos de um processo com cursor, rastro e selo), `CursorAgente`, `CursorMagnetico`;
  - **textos:** `PainelAeroporto`, `LegendaPilula`, `LetrasExplodem` (montagem rápida, ≤ 0,4 s), `PalavraFundo`;
  - **efeitos:** `LousaDesenho`, `TelaQuebrando` (CSS 3D, sem WebGL), `PalavraArremessada` (desfoque de movimento por amostras), `PilhaNotificacoes`, `Sobrecarga`, `RecuoCamera`, `TintaRevela`, `PapelRasgando`;
  - **superfícies:** `VidroLiquido`, `Portal`, `TelaMonitor`;
  - **rede social, todas genéricas:** `CartaoSeguir`, `ConversaIA`, `PostRede`, `Comentarios`, `FaixaJornal`, `NotificacoesCelular` (só em situação muito específica);
  - **encaixe no estilo:** `PecaCartao` (cartão acima do apresentador, no lugar de um B-roll), `PecaFaixa` e `PecaTela`.
- **Regra nova (referência 21, seção 6, e SKILL, regra 7):** para cada texto, a peça que mais encaixa no que a frase diz. Variar entre vídeos e não repetir a mesma peça no vídeo, mantendo a estrutura do estilo. A seção traz a tabela "quando a fala pede".
- **Letras embaralhadas continuam proibidas:** juntar as letras certas em até 0,4 s (`LetrasExplodem`) é permitido.
- **`ExemploRepertorio`:** exemplo neutro de 47 s com as principais peças, registrado no projeto-modelo.
- **Licença:** `repertorio/LICENCA-REPERTORIO.md` traz o aviso da Apache 2.0 do HyperFrames. A tabela de traços da Caveat (`glifos-caveat.ts`) foi copiada do HyperFrames; o resto é reimplementação própria.

## 3.2.0 — 31/10/2026

**Revisão de fala: frase dita duas vezes não passa mais.** Num Reel real (não incluído), a pessoa errou e recomeçou dentro do mesmo trecho ("a primeira coisa… a primeira coisa que você faz"). O whisper do trecho inteiro limpou a repetição, o `reinicios.py` não acusou nada e a tomada repetida chegou ao vídeo entregue. Três sinais apontavam o erro: o `cravar.py` tinha dividido o trecho ("conferir texto"), a mesma frase aparecia em dois tempos e a retranscrição da base trazia palavras a mais.

- **`conferir_repeticoes.py` (novo), depois do `medir_respiros.py` e antes de animar:**
  - retranscreve cada trecho **da base**, exatamente nos tempos dele e sem margem, e compara com o texto;
  - aponta para ouvir:
    - o fim de um trecho que volta no começo do seguinte;
    - a mesma sequência de palavras duas vezes dentro do trecho;
    - dois trechos seguidos que começam igual (falso começo, ou anáfora de propósito);
    - trecho dividido pelo `cravar.py` cuja 2ª parte repete a 1ª;
  - grava `repeticoes.txt`, com texto e áudio ouvido de cada trecho, que serve também para a conferência de palavras cortadas.
- **Regras (referência 03, passo 5b, e SKILL, regra 4):**
  - palavra a mais na retranscrição da base é áudio de verdade, nunca margem;
  - todo trecho dividido pelo `cravar.py` tem as duas partes ouvidas;
  - cada "OUVIR" é resolvido (`ini`/`fim` em `ajustes.json`) ou anotado como repetição de propósito.
- **Revisão (10) e problemas comuns (17):** ganharam o passo novo.

## 3.1.0 — 30/10/2026

**Hook mais limpo e três recursos novos para um momento forte** (pedidos do titular, aprovados num Reel real: "absurdamente bom, acho que foi o nosso melhor vídeo").

- **Caixas do hook (regra nova):**
  - ficaram 12% menores, e o bloco das duas agora fica centrado na divisão do split (y 960). Antes, a caixa de cima começava em y 598 e cortava o rosto da imagem de cima;
  - a conferência é obrigatória em todo vídeo, num still do meio do hook: o rosto da imagem de cima aparece inteiro, a caixa de baixo não cobre a cabeça do apresentador e o bloco fica simétrico. Está no SKILL (regra 1) e nas referências 04, 10, 18 e 21;
  - mudou nos componentes `HookVivo` (com o novo `centro`, padrão 960) e `HookDuasCaixas`. O `caixasDoHook()` calcula a geometria.
- **Título atrás da cabeça:**
  - `scripts/recorte.py` gera a máscara da pessoa quadro a quadro, com o Vision da Apple pelo `recorte-mac.swift`. Junta a máscara com a imagem num WebM VP9 com transparência e imprime o `quadro0`;
  - na biblioteca (`cartao.tsx`), `TituloAtras` mostra o título na cor sólida da marca, que sobe de trás da cabeça e pode rachar. `RecortePorCima` desenha o apresentador recortado por cima, com a mesma câmera;
  - só funciona no macOS por enquanto. Sem ele, a cena usa o vidro escuro do topo.
- **Câmera lenta de verdade:** `scripts/camera_lenta.py` cria os quadros intermediários com o RIFE (opcional, MIT) e já entrega no tamanho do `MidiaCartao`. Sem o RIFE, usa o FFmpeg e avisa.
- **Foto antiga ampliada:** `scripts/ampliar_foto.py` amplia 4× com o Real-ESRGAN (opcional, BSD-3).
  - O modelo puro deixa a pele "de plástico" em foto com grão, por isso o padrão mistura 70% da versão ampliada com 30% da ampliação comum e um grão leve.
  - Também recorta um rosto de uma foto de grupo.
  - A referência 08 ganhou "Fotos históricas e de arquivo", com domínio público no Wikimedia Commons.
- **Uso:** cada recurso no máximo uma vez por vídeo, onde a fala pedir (referência 21, seção 5). A instalação opcional, com autorização, está na referência 02 ("Ferramentas opcionais"); os problemas comuns estão na 17.
- **`cravar.py` (correção):**
  - em fonte que já vem com cortes (quase sem silêncio), o piso de ruído p10 caía dentro da fala, os limiares subiam uns 6 dB e o script comia palavra fraca ("tá"), o estouro de consoante ("t") e "s" final;
  - agora o piso é o p3, a voz é medida em janelas de 10 ms e a borda de um bloco só fica se tiver energia própria;
  - num Reel já aprovado, 4 de 58 trechos mudam 1 ou 2 quadros (cauda de vogal).

## 3.0.2 — 29/10/2026

**Cortes cravados: a fala emenda sem respiro e sem cortar palavra** (pedido do titular, aprovado depois de um teste completo num Reel real). Antes, o corte seguia o tempo da transcrição com margem fixa: sobravam cerca de 0,12 s de silêncio por junção, algumas emendas de 0,3 a 0,4 s e a primeira palavra só vinha aos 0,4 s.

- **Meta nova (referência 03):**
  - até 0,08 s de silêncio por junção, medido na base já na velocidade final;
  - nenhuma junção acima de 0,10 s, a não ser quando o que sobra é fala (consoante suave ou fim de palavra);
  - fala desde os primeiros 0,10 s do vídeo;
  - nenhuma pausa interna de 0,25 s ou mais;
  - respiração e estalo de boca contam como silêncio e saem. Substitui o antigo "cerca de 0,1 s de respiro".
- **`cravar.py` (novo), entre o `reinicios.py` e o `montar.py`:**
  - prende cada trecho na voz pelo envelope de energia do áudio. O começo vai para o ataque da 1ª sílaba, com a consoante suave antes dela e sem a respiração. O fim vai para a cauda da última sílaba, sem o eco da sala;
  - corta pausas internas de 0,22 s ou mais;
  - coloca o início no quadro de antes e o fim no quadro de depois;
  - aceita `ajustes.json` com `ini`, `fim` e `fim_max` (teto para o sopro de ar depois da última palavra);
  - quando divide um trecho, reparte o texto entre as partes;
  - avisa quando a borda cai em som ou quando o trecho parece não ser fala (música, ruído).
- **`base.py` (novo):** gera o `base.mp4` a partir da montagem:
  - usa um intermediário de fps exato, então a imagem não atrasa em relação à voz depois de muitos cortes;
  - corta vídeo e áudio no mesmo quadro e aplica a velocidade uma única vez;
  - recusa fonte HDR (use o proxy da análise);
  - grava o `montagem-base.json` com os tempos da base.

  Até aqui o pacote não tinha um script para a base do estilo EDITRON.
- **`medir_respiros.py` (novo):** mede o silêncio de cada junção, o começo do vídeo e as pausas internas na base, e aponta o que precisa ser ouvido. Rodar antes de animar.
- **`montar.py`:** reconhece trechos cravados, usa margem 0 neles e recusa `--descartar`/`--ajustes`, para não aplicar ids antigos em trechos novos. Sem cravar, a margem continua 0,06 s antes e 0,08 s depois.
- **`legendas.py`:** em trechos cravados, a legenda entra e sai junto com a fala (antes entrava 0,06 s depois e saía 0,08 s antes).
- **Documentação:**
  - 03 reescrita: seção "Cortes cravados", com o passo a passo;
  - SKILL: regra obrigatória 4 e rota econômica;
  - também atualizados: 01, 02, 10, 11, 17 (quatro problemas novos) e 21;
  - LEIA-ME da biblioteca, modelos de plano e revisão, prompts de uso e versões.

**Migração:** projetos antigos não mudam. Num vídeo novo, siga a referência 03: `cravar.py` → `montar.py` → `base.py` → `medir_respiros.py`. Para atualizar a skill, copie a pasta `scripts/` e as referências novas; a biblioteca e o projeto-modelo não mudaram.

## 3.0.1 — 28/10/2026

**Compatibilidade com as ferramentas novas.** O FFmpeg 9.0.2 e o whisper.cpp 1.9.5 foram lançados, e quem instala o Editron hoje recebe essas versões. Os scripts e a biblioteca não mudaram.

- **FFmpeg:** os 8 scripts que chamam o FFmpeg foram testados na 9.0.2 e também na 9.1, ainda em pré-lançamento. Todos os comandos rodaram sem mudança e os cortes e pausas saíram idênticos nas duas versões. Quando a 9.1 sair, o áudio final passa a usar automaticamente o encoder AAC novo dela, sem mudança nos scripts.
- **whisper.cpp no Windows:** desde a 1.9, a versão marcada como "Latest" na página de releases sai sem arquivos para baixar. O pacote `whisper-bin-x64.zip` agora fica numa pré-release com número de build (ex.: `b5454`). As instruções foram atualizadas em 02 (preparação), 17 (problemas comuns) e no aviso do `diagnostico.mjs`.
- 02 ganhou a linha "versões testadas das ferramentas".

**Migração:** nada a fazer. Quem já tem o Editron funcionando não precisa reinstalar nem atualizar projetos.

## 3.0.0 — 28/10/2026

**Estilo EDITRON: novo padrão visual dos Reels com apresentador** (aprovado pelo titular depois de um teste completo num Reel real). Versão principal porque muda o layout padrão; nada do que existia foi removido.

- **Apresentador em cartão com máscara** no lugar da tela dividida dura: cartão de cantos arredondados (x 34, y 790, 1012×1096) sobre um fundo sólido que ocupa a tela inteira, com borda de luz e sombra.
- **Movimento de câmera:** recuo solo → cartão, avanço cartão → solo, pan lateral com desfoque de movimento entre cenas e "respiração" leve no cartão.
- **Linguagem dos elementos:** vidro trabalhado com luz da marca atrás, rótulos com linha de chamada, etiqueta de seção no topo, B-roll como cartão de vídeo grande (1012×650), celular de vidro, toque com onda e títulos que entram palavra a palavra.
- **Regras de tela novas:**
  - o apresentador nunca sai da tela e aparece sozinho 5 a 6 vezes por Reel;
  - no cartão, olhos em y≈1060 sem cortar o cabelo e legenda na faixa logo acima dele (y≈745);
  - sobre o apresentador, nunca texto branco chapado nem pílula clara, só vidro escuro ou pílula de cor sólida;
  - destaque na cor da marca sobre vidro da mesma cor vira branco com brilho.
- **Hook vivo (`HookVivo`) é o padrão:** as duas caixas entram em 0,3 s junto com o vídeo e flutuam de leve até o fim do hook. O motion contextual e as caixas paradas viram alternativas.
- **B-roll:** pelo menos 2 do Pexels fora do hook, e mais quando a fala trouxer exemplos visuais (antes: 2 a 4).
- **Variações por perfil:** a paleta é trocada com `PaletaEstilo`, sem reescrever as cenas (exemplo de paleta rosa na referência 21).
- **Biblioteca:**
  - novos `estilo.tsx` e `cartao.tsx`, com o exemplo neutro `ExemploEstilo` (15 s) registrado no projeto-modelo;
  - `caixas.tsx` ganhou `registrarFonte` e `useFonteCarregada`, que corrigem o texto das caixas do hook mudando de tamanho nos primeiros quadros (a medida saía com a fonte de reserva).
- **Documentação:**
  - referência nova: 21 — Estilo EDITRON;
  - atualizados: SKILL (Regras obrigatórias, roteamento, rota econômica), 01, 04, 08, 10, 13 e 18;
  - também: LEIA-ME e CSV da biblioteca, modelos de plano e revisão, e prompts de uso (paleta própria e layout clássico).
- O CSV de componentes foi corrigido: algumas linhas antigas tinham vírgulas sem aspas e quebravam as colunas.

**Migração:**
- Projetos antigos não mudam. O `Presenter` (layout clássico), o `HookDuasCaixas` e todas as cenas continuam na biblioteca.
- `preparar-projeto.mjs --atualizar` copia os arquivos novos; a única mudança de comportamento nas composições existentes é a espera pela fonte antes de medir o texto.
- Para usar o estilo EDITRON num projeto, siga a seção 3 da referência 21.

## 2.9.3 — 26/10/2026

- **Encaminhamento para o Editron Avatar:** o roteamento do SKILL ganhou a linha "vídeo com avatar → módulo Editron Avatar". Com o módulo instalado ao lado, o pedido segue só por ele (sem legenda, música por assunto, B-roll ou cortes de Reels); sem o módulo, o Editron explica que é um produto à parte.
- Manutenção: depois de publicar uma versão nova e conferida, as anteriores vão para a Lixeira (fica só a mais nova e a cópia oficial).

## 2.9.2 — 24/10/2026

- **NUNCA FALAR INGLÊS — apenas português** (titular): virou o item 0 das Regras obrigatórias do SKILL e foi reforçado nas entradas CLAUDE, AGENTS e GEMINI. Vale para tudo o que a pessoa vê, inclusive frases curtas entre etapas e descrições de comandos.

## 2.9.1 — 24/10/2026

- **"Regras obrigatórias — ler ANTES DE CADA VÍDEO"** no topo do SKILL (documento principal): a lista curta de tudo que toda edição precisa ter (hook com 3 ideias, B-roll, música, fala, enquadramento e movimento, texto verificado, motion, som, entrega). As entradas CLAUDE, AGENTS e GEMINI mandam reler a seção antes de cada vídeo; o modelo de PLANO-DE-CENAS traz a lista para marcar e o de REVISAO confere.
- **B-roll obrigatório: 2 a 4 B-rolls de vídeo do Pexels por vídeo, fora o hook** (titular), fiéis à fala, entrando na palavra, em tela cheia ou no topo do split; fluxo de busca, autorização de download e registro em MIDIAS.csv (referências 04, 08, 10, 13). Substitui o antigo "pelo menos dois, sem forçar; máximo dois em tela cheia".

## 2.9.0 — 24/10/2026

Enquadramento e movimento do apresentador nos Reels (regras do titular):
- **Solo mais perto e cabeça mais alta:** escala 1,25 (era 1,08) e olhos um pouco abaixo da linha do terço superior (y≈690, ≈36% da altura; antes 760, quase no meio). Zoom 1,45 (era 1,22), olhos em 650. Novo `ENQUADRAMENTO` em reels.tsx.
- **Legenda mais alta no solo:** y≈1150 (era 1250), `LEGENDA_Y`; zona protegida `SAFE.soloCaption` agora 1070–1230; frase especial no solo também em 1150.
- **Nunca mais de 4 s sem movimento:** `comMovimento(cortes, fim, { palavras })` insere zoom in/zoom out (solo ↔ zoom; split ↔ `splitPerto`, 7% mais perto) a cada ~3 s nos trechos longos, no começo das frases; `maiorTrechoParado` confere. Whoosh só nas mudanças reais de layout.
- Referências 01, 04 e 13, SKILL, biblioteca e modelo de revisão atualizados.

## 2.8.2 — 24/10/2026

- **PROIBIDO palavra quebrada entre linhas** (titular: "o E tá pra fora e ocupa sozinho uma outra linha… erro muito grave"). Causa: a frase especial anima letra a letra e o navegador podia quebrar a linha entre duas letras quando a palavra-chave era longa. `SpecialPhrase` agora mede o texto com a fonte real, reduz até caber com 60 px de margem e trava cada linha (`nowrap`). Palavra-chave longa entra mais rápido (letras chegam em ≤ 14 frames), para a frase estar completa enquanto está na tela.
- **Verificação automática:** `<VerificaTexto />` (caixas.tsx), por último em toda composição, acusa no navegador palavra com letras em linhas diferentes, palavra de texto comum partida e linha sem quebra maior que a caixa. `scripts/verificar-texto.mjs` varre o vídeo (quadro a cada 0,25 s, ou um trecho) e lista cada problema com o tempo; obrigatório antes de toda entrega, que só sai com "texto OK".
- `comVerificacao(Componente)` liga a verificação numa composição inteira (o projeto-modelo já registra todas assim) e o `Presenter` inclui o verificador; `verificar-texto.mjs` recusa composição sem ele ("SEM VERIFICAÇÃO").
- `semQuebra(texto)` protege palavra com hífen ("momentos-chave"), que o navegador partia depois do hífen — defeito achado pela verificação no `ExemploAurora` e corrigido.
- Regra no SKILL, nas referências 10 e 13 e no modelo de revisão; stills de texto animado sempre com a animação completa.

## 2.8.1 — 24/10/2026

Ajustes pedidos pelo titular depois de um Reel real:
- **3 ideias de hook OBRIGATÓRIAS em toda entrega de vídeo** (todos os formatos, mesmo com hook delegado ou já aplicado): no chat da entrega e no PLANO-DE-CENAS, com a usada marcada. Agora no SKILL (arquivo central), nas referências 04 e 18, no modelo de plano e na revisão.
- **Formatação de texto, revisada caixa por caixa:** margem dos dois lados (caixas do hook ≥ 9% / 60 px; cartões ≥ 40 px), uma linha sem quebra acidental, nada cortado ou encostado na borda, sem conectivo solto no fim, pares juntos, contraste (destaque vermelho sobre vidro vermelho vira branco com brilho). Checklist novo na referência 13 e no modelo de revisão.
- **`caixas.tsx`** (novo): `HookDuasCaixas` e `CaixaTexto` medem o texto com a fonte real e reduzem a letra até caber com margem, numa linha.
- **`legendas.py`**: corte por frase com cortes equilibrados; nunca termina bloco em conectivo ("… liberdade e", "ou") nem separa pares ("Estados Unidos", "Nova Iorque", "profissional liberal", "10 anos", "anos 20"; lista `PARES` ampliável com nomes do projeto).
- **Erro de gravação** (palavra trocada ou frase repetida dentro de um trecho) sai no corte: conferência nova na revisão (10).

## 2.8.0 — 24/10/2026

- **Música de fundo nos Reels, por assunto** (regra do titular para todo Reel, do titular e dos clientes): o hook continua igual (riser + transição); quando ele acaba, entra a 1ª música; cada bloco de assunto tem a sua (≈3–4 por vídeo), escolhida pelo nome do arquivo, que descreve o momento; tudo bem baixo sob a voz. Outros formatos seguem sem música por enquanto.
- **Pasta de músicas** `assets/musica/` com as 10 faixas do titular (livres para uso, sem direito autoral), normalizadas a −16 LUFS e com catálogo `musicas.json`.
- **`musica.tsx`** — `MusicaPorAssunto` (cruzamento de 0,8 s, entrada 0,6 s, saída 1,5 s, `MUSICA_MIX_DB` = −24 dB ≈ 22 dB abaixo da voz) e `musica-catalogo.ts` (nomes válidos, duração e correção fina de volume).
- **`scripts/musicas.py`** — prepara músicas novas da pasta do titular: corta o silêncio inicial, normaliza, gera nomes curtos e atualiza os catálogos (só converte as novas).
- `preparar-projeto.mjs` copia e confere `public/editron/musica/`; SKILL, referências 04, 08, 10, 12, modelo de revisão, assets e biblioteca atualizados.

## 2.7.0 — 23/10/2026

Ajustes pedidos pelo titular depois de um reel real:
- **Letras embaralhadas removidas** ("fica muito ruim"): saíram o componente `Embaralha` e a técnica `"embaralha"` da `CenaImpacto` (agora `"mola"` ou `"mascara"`), o exemplo `ExemploCinetico` e o modelo HTML `impacto.html` passaram a usar letra a letra com mola. A referência 19 registra a proibição, valendo também para ideias do acervo de 703.
- **Regra nova: sem tela vazia em motion.** No máximo 0,5 s sem nada; o primeiro elemento entra até 0,2 s depois do início da cena, com um elemento de espera ligado ao assunto quando a palavra-chave só vem depois na fala. Fundo sozinho não conta. Está no SKILL, na referência 19 e no checklist da 13 (still em início + 0,5 s de cada cena).
- **Som do texto animado:** palavra comum com clique leve (teclas), destaque com pop, sem impacto/boom em texto. Vale para `CenaPalavrasBatida` e `CenaImpacto` (mola com clique, máscara com pop).

## 2.6.0 — 23/10/2026

- **Banco de efeitos novo** (`assets/efeitos-sonoros/sons/`, `sons.tsx`): os 50 efeitos do pacote gratuito sfxreels, normalizados pelo Editron (pico −6 dBFS, teto −20 LUFS, silêncio inicial cortado), mais três teclas suaves; cada um com versão `voz/` (faixa da fala recortada). Catálogo `sons/sons.json`, componente `<Som>` com apelidos em português (`whoosh`, `boom`, `tapa`, `ding`, `magia`, `relogio`…). Licença original incluída.
- **Banco sintético aposentado** (titular: "os efeitos atuais estão muito ruins"): `sintese/` e `sfx_sintese.py` saíram; os nomes do `SwingSound` (`pop`, `check`, `impacto`, `concluido`…) agora tocam os efeitos novos — todas as cenas (cinéticas, aurora, holograma, palavras, swing) passam a usá-los sem mudar código.
- **Regra de volume:** reel com voz abaixa BEM (versão `voz/` e −22 dB fixos; medido ~35 dB abaixo da voz); peça só de motion fica no volume normal (`voz={false}`). O banco autoral do titular (whoosh, riser, dings, clique, tique-taque) continua sendo a base dos reels com voz, com os ganhos aprovados.
- `preparar-projeto.mjs` copia e confere `public/editron/sons/`; documentação de áudio (08), assets, licença, preparação, problemas comuns e créditos (12) atualizados.

## 2.5.0 — 23/10/2026

- **Nova cena de texto `CenaPalavrasBatida`** (`palavras.tsx`), aprovada pelo titular: palavras que batem na tela uma de cada vez, no instante da fala — entram grandes e desfocadas, assentam com mola e são empurradas pela próxima; destaques na cor da marca com desregistro e punch-in; pulso de luz e um som por batida. Tamanho padrão menor, como pedido: máximo de 190 px e 72% da largura (`tamanho` e `largura` ajustam). `palavrasDaFala` monta as palavras direto da transcrição.
- **`ExemploPalavras`** (6 s) no projeto-modelo; referência 19, biblioteca, créditos (12) e escolha pela frase atualizados.

## 2.4.0 — 23/10/2026

- **Estilo holograma para cubos e elementos parecidos** (`holograma.tsx`), aprovado pelo titular e agora regra do padrão de motion ([13](references/13-padrao-motion.md)): `CaixaHolograma` (caixa de arame translúcida que brilha, em qualquer largura × altura × profundidade, com rótulo por face sem espelhar, montagem com mola e elemento central sempre de frente), `FundoHolograma` (feixes, halo, partículas subindo e piso em grade com perspectiva) e a cena pronta `CenaCuboHolograma`.
- **`ExemploHolograma`** (8 s) no projeto-modelo. O `Cube3D` sólido antigo fica só para projetos antigos.
- `referencias-motion.mjs frase` sugere o holograma para frases de cena 3D; referência 19, biblioteca e créditos (12) atualizados.

## 2.3.0 — 23/10/2026

- **Nova cena pronta `CenaPromptAurora`** (`aurora.tsx`), aprovada pelo titular: card de vidro sobre uma aurora de luz; o pedido é digitado, sobe como balão da conversa, o agente responde com etapas que se completam (progresso e ✓) e o card vira a pílula final ("MP4 pronto") com a marca. Configurável por dados (título, pedido, etapas, pílula, marca, cores, sons) e tela cheia em qualquer proporção.
- **`ExemploAurora`** (≈9 s) registrado no projeto-modelo, sem marca.
- `referencias-motion.mjs frase` passa a sugerir a `CenaPromptAurora` para frases de interface e produto; referência 19, biblioteca e créditos (12) atualizados.

## 2.2.1 — 22/10/2026

Ajustes do primeiro vídeo real feito com as skills novas (anúncio do EDITRON reeditado):
- `referencias-motion.mjs frase`: entende números por extenso ("três opções"), instalação e passos ("baixa", "instala", "configura"), busca ("procura"), escolha ("opções", "gancho"), edição de vídeo ("voz", "monta", "legenda") e chamada para ação ("clica no botão abaixo") — antes várias dessas frases caíam em "impacto".
- `CenaBusca` ganha `escolhida={{at, indice}}`: a resposta escolhida acende com ✓ e as outras apagam ("você escolhe uma").
- Armadilha documentada: logo PNG com fundo preto e mesclagem "screen" vira caixa preta quando um pai tem `filter`/`transform`/`clipPath` sem o fundo dentro do grupo.
- `ChecklistScene` só existe dentro de `from`–`to` (antes cobria as outras cenas fora do trecho). Armadilhas novas no LEIA-ME da biblioteca: `ChatScene`/`CardsScene` sem fim e ordem das cenas em relação ao apresentador.

## 2.2.0 — 22/10/2026

- **Acervo de 703 referências de motion para escolher a animação pela frase** (pedido do titular). Nova referência [20](references/20-referencias-motion.md).
- **`referencias-motion/CATALOGO.csv`**: as 703 animações da coleção pública "awesome-opus5-5-videos" descritas pelo Editron em português — o que fazem, em que tipo de frase encaixam (número, processo, pergunta, comparação, interface…), se servem direto em vídeo, autor e links; as três já aprovadas marcadas com ★.
- **`scripts/referencias-motion.mjs`**: `frase "..."` analisa a fala e sugere a cena pronta e as referências que encaixam; `buscar`, `ver <id>` (prompt completo) e `instalar` (baixa a coleção original da fonte para `~/.cache/editron/referencias/`, só texto, com autorização). Os prompts são dos criadores e não vêm no pacote.
- Plano de cenas ganha a coluna "Referência de motion"; skill, 19, 12, COMECE-AQUI e licença atualizados.

## 2.1.0 — 22/10/2026

- **Nova linguagem de motion cinético, referência principal das partes de motion** (aprovada pelo titular: "tá muito melhor"). A estrutura dos formatos não muda; só o motion. Nova referência [19](references/19-motion-cinetico.md).
- **`cinetico.tsx`**: cenas prontas por dados — `CenaImpacto` (golpes tipográficos com mola letra a letra, embaralhar e travar, revelação por máscara, desregistro e assinatura da marca), `CenaReceita` (itens caem num celular que enche até o resultado) e `CenaBusca` (ponto quica, vira barra de busca, digita, respostas em cascata) — mais as técnicas soltas (`LetrasMola`, `Embaralha`, `RevelaMascara`, `molaS`, `punchIn`). No topo do split ficam inteiras acima de y≈820; `cheia` ocupa a tela.
- **`desfoque.tsx`**: `DesfoqueMovimento` (desfoque de movimento real) com os sons das cenas preservados. Projeto-modelo ganha `@remotion/motion-blur` 4.0.537; `preparar-projeto.mjs --atualizar` avisa e dá o comando quando falta um pacote novo.
- **`ExemploCinetico`** (≈29 s) registrado no projeto-modelo.
- **`modelos/motion-html/`** (impacto, receita, busca) + **`scripts/gravar-html.mjs`**: as três peças originais em HTML, gravadas quadro a quadro com desfoque de movimento, para peças avulsas.
- Ligada a skill, 13 (padrão de motion), 04 (reels), 05 (criativos), 14 (reel cinético), biblioteca e 12 (créditos: técnicas estudadas em prompts públicos; nenhum prompt incluído).

## 2.0.1 — 22/10/2026

- **Nova referência 18 — Hooks**: lógica para criar e escolher o gancho em todos os formatos — assunto + motivo para ficar, quatro critérios (assunto, motivo, compressão, clareza), hook triplo (texto na tela, fala de abertura e imagem alinhados), regras do título de abertura (até 2 linhas, ≥ ~3 s, quebra por sentido, especificidade só com dados reais), formatos de fala para roteiro, recursos de imagem do EDITRON, os 5–10 s seguintes (confirmar a promessa + âncora de confiança real) e o formato de apresentação das três opções.
- Ligada ao fluxo: skill (rotas e rota econômica), método, reels, criativos, reel cinético, horizontal, carrossel, modelo de plano de cenas (tabela das três opções) e COMECE-AQUI.
- Conceitos estudados de material público sobre ganchos (crédito em 12 — Fontes), reescritos com exemplos próprios; nada traduzido literalmente.

## 2.0.0 — 22/10/2026 · versão de lançamento

- **Instalação sem improviso**: `projeto-modelo/` com as versões testadas (Remotion 4.0.537, React 19.2.3, Three 0.186.1) e `scripts/preparar-projeto.mjs`, que monta o projeto inteiro — biblioteca em `src/editron-lib/`, sons e transição em `public/editron/` (com `sintese/` e `sintese/voz/`), fontes em `public/fonts/` — e confere os caminhos. `--atualizar` troca só biblioteca, sons e fontes de um projeto existente.
- **`scripts/diagnostico.mjs`**: confere Node, npm, FFmpeg/ffprobe, suporte a HDR, Python, whisper.cpp, modelo de transcrição, projeto e espaço livre, sem alterar nada, e diz o que fazer em cada falta.
- **Windows**: `revisar.mjs` e `finalizar.mjs` (Node) substituem `revisar.sh` e `finalizar.sh`; `finalizar.mjs` aceita opções extras do Remotion (`-- --muted`) e trata composições sem áudio. Python documentado como `py -3 -I` no Windows.
- **Correção**: o proxy SDR de vídeo HDR com `zscale` reduzia vídeo horizontal para 1080 px de largura; agora o lado maior fica em até 1920 (vertical e horizontal).
- Transcrição: modelo procurado também em `~/.cache/editron/` e `modelos/`, executável `whisper-cli` ou `whisper-cpp`, mensagens que dizem o que falta.
- **00-COMECE-AQUI reescrito para o comprador**: onde o EDITRON edita de verdade (Claude Code, Codex, Gemini CLI × chats no navegador), instalação em 5 passos, requisitos com tamanhos, como é editar, tempo e uso, licenças (inclui o aviso da licença do Remotion para empresas).
- **02 — Preparação** com rota recomendada e comandos para macOS e Windows; **novo 17 — Problemas comuns** (instalação, render, imagem/som, B-roll).
- Skill com descrição que cita os formatos (reels, horizontal, anúncio, reel cinético, carrossel), rotas para preparar o computador e carrossel; adaptadores deixam claro que "usar no GPT" é usar o Codex.

## 1.8.1 — 21/10/2026

- **Português sempre**: a skill e as entradas (CLAUDE.md, AGENTS.md, GEMINI.md) mandam o agente conversar e escrever sempre em português do Brasil — respostas, perguntas, resumos, relatórios e textos dos vídeos —, salvo pedido explícito de outro idioma (regra do titular).

## 1.8.0 — 21/10/2026

- **Novo formato: carrossel animado de Instagram (4:5)**, aprovado pelo titular ([16](references/16-carrossel.md), `carrossel.tsx`): cada slide é um MP4 1080×1350 de ~8 s sem áudio, com feixes de luz no canto, título sans + itálico serifado na cor da marca, subtítulo, cartão de interface que mostra a função acontecendo (chat, cortes, prévia com legenda, busca, botão clicado), pílulas numeradas, chips ✓ e cursor. Exemplo neutro de 2 slides em `ExemploCarrossel.tsx`.
- Roteiro: escrever o texto primeiro (gancho, uma ideia por slide, CTA com o @); referências de terceiros só para estudar movimento.
- PROMPTS-DE-USO: pedidos prontos para horizontal 16:9 e carrossel animado.

## 1.7.0 — 21/10/2026

- **Novo formato: vídeo horizontal 16:9 com apresentador**, aprovado pelo titular num vídeo de demonstração ([15](references/15-horizontal.md), `horizontal.tsx`): sem tela dividida; quatro quadros animados — aberto, zoom, lado (apresentador à esquerda, motion à direita) e mini (apresentador encolhe num cartão 9:16 e o resto vira palco). Legenda embaixo, centrada no apresentador quando ele está de lado.
- Roteiro de demonstração "cada fala mostra a função" documentado (corte seco, efeito, zoom, lista ✓, gráfico, palavra riscada, texto 3D, busca de B-roll, tela cheia, sons visíveis, sem aparecer, chat, card final com botão 3D).
- Painéis somem no frame da troca de quadro, exceto quando o apresentador cresce por cima (regra de não sobreposição aplicada às trocas).
- `pexels-candidatos.js`: `ORIENTACAO` (portrait/landscape) e capas lidas da própria página.

## 1.6.4 — 21/10/2026

- **Legenda comum em uma linha, até 5 palavras** (~26 letras): `legendas.py` gera blocos assim, sem terminar em palavra de ligação; `ReelsCaption` nunca quebra linha (encolhe a fonte se passar). Duas linhas eram leitura demais.
- **Cabeça do apresentador protegida**: nada cobre a testa; no máximo um pouco do cabelo. Helpers `foreheadScreenY` e `estimateForehead` em `reels.tsx`; regra na tabela de zonas do [13](references/13-padrao-motion.md).
- **Sons de síntese em vídeo com voz**: versão `sintese/voz/` com a faixa da fala recortada (a voz deixava de "mudar" quando o pêndulo tocava — era mascaramento, não limitador) e −20 dB fixos (antes −15). `sfx_sintese.py` gera as duas versões; o reel cinético sem voz usa o banco cheio (`voz={false}`) e soa igual.

## 1.6.3 — 21/10/2026

- **Mixagem revista pelo titular** num reel com voz: os sons de síntese (pêndulo, holofote, impacto, check, teclas) estavam altos demais. `SwingSound` passa a aplicar `SWING_MIX_DB = −15` fixo; o reel cinético sem voz compensa no próprio ganho e soa igual ao aprovado.
- Banco autoral 2 dB mais baixo: whoosh −14, ding −20, riser −20, clique da transição −16, tique-taque −26 (padrões de `Sfx.tsx`, catálogo e LEIA-ME).

## 1.6.2 — 21/10/2026

- **Regra obrigatória de não sobreposição**: legenda, motion, efeito, chip e lower third nunca ficam um em cima do outro. Zonas medidas da legenda padrão (split: motions até y 820; solo/zoom: livre a faixa 1170–1330) em [13](references/13-padrao-motion.md) e na constante `SAFE` de `reels.tsx`.
- **Transição limpa**: tudo o que pertence à cena anterior (hook, caixas, títulos) some no pico da transição; depois do efeito, só a cena nova.
- **Novo `scripts/reinicios.py`**: acha falso começo dentro do mesmo trecho ("E eu que… E eu que sou…"), que a transcrição esconde ao juntar as tentativas. Gera `ajustes.json`; `montar.py` ganhou `--ajustes`. Rota do reels atualizada para rodá-lo sempre.
- Revisão (10) com atenção redobrada ao começo de cada trecho e ao primeiro frame depois de cada transição.

## 1.6.1 — 21/10/2026

- **Correção: `BrollWord` agora começa o clipe na palavra.** Antes, um B-roll colocado depois da duração do próprio clipe (ex.: clipe de 10 s aos 60 s do vídeo) aparecia congelado. Regra geral registrada nas armadilhas da biblioteca.
- **`FitArea` ganha `scale`**: peças altas (trilho de passos) ficam legíveis na área do split sem encostar na legenda.
- Encontrados ao editar um reel real com as peças swing; nenhuma cena de cliente incluída.

## 1.6.0 — 20/10/2026

- **Novo formato: reel cinético sem apresentador** para anúncios e reels só de texto/gráfico ([14](references/14-reel-cinetico.md), `SwingReel.tsx`): bola em pêndulo revelando linhas, painel escuro e holofote, trilho de passos com digitação, card de palavra-chave.
- **Vocabulário swing em todos os tipos de vídeo** (`swing.tsx`): peças soltas para hook, comparação, frase especial, processo e CTA, inclusive na área do split dos reels com apresentador (tema escuro e `FitArea`).
- **Banco de síntese Editron**: 11 efeitos por gesto gerados pelo próprio pacote (`scripts/sfx_sintese.py`), catalogados com hash.
- Implementação própria inspirada numa skill pública sem licença: nenhum código, fonte, som ou template copiado.
- `revisar.sh` aceita um único quadro.

## 1.5.0 — 20/10/2026

- **Economia de tokens sem mudar o resultado**: rota de leitura mínima por tarefa na skill e regras medidas em edições reais (scripts antes de código, cenas-modelo, não ler `src/`, saídas curtas, uma imagem de revisão por passada, um render completo por versão, busca de B-roll pela página).
- **Scripts do pipeline** em `scripts/`: `analisar.py` (diagnóstico, proxy SDR de HDR, pausas, transcrição por trecho), `montar.py` (cortes, CORTES.csv, segments.ts, áudio de conferência), `legendas.py` (legenda padrão a partir da montagem ou SRT, com correções), `revisar.sh`, `finalizar.sh` (render + limitador de pico + verificação), `pexels-candidatos.js`.
- **Cenas-modelo** em `biblioteca/src/cenas.tsx`: conversa 3D, lista que marca itens, cartões 3D, B-roll em tela cheia na palavra — configuradas por dados.
- Biblioteca: tabela de assinaturas no LEIA-ME (dispensa abrir o código) e lista de armadilhas ampliada.
- Padrão de motion 1.4, legenda padrão e regras editoriais inalterados.

## 1.4.0 — 20/10/2026

- **Padrão de motion aprovado pelo titular** ([13 — Padrão de motion](references/13-padrao-motion.md)): 3D real ou interface em perspectiva em cada cena, palavras em profundidade com desfoque de foco, caixa de seleção, letras com entrada 3D, moldura HUD, feixe de luz, continuidade entre objetos e sequência "sem aparecer" em tela cheia.
- **Legenda comum mantida no padrão antigo**; texto animado 3D passa a ser usado só nos momentos-chave (hook, frases especiais, números, listas, CTA).
- **Junção do split fina**: 18 px no lugar de 72 px.
- Biblioteca: `reels.tsx` (enquadramento pelo rosto, apresentador com cortes, legenda padrão), `fx3d.tsx`, `ui3d.tsx`, `objects3d.tsx` e o exemplo `EditronMotion3D`.

## 1.3.0 — 19/10/2026

- **Biblioteca de motion testada** em `biblioteca/`: componentes Remotion próprios (texto palavra a palavra, fundos, faixa curva, íris, pulsos, faíscas, cursor e botão, contador, kit 3D com fonte real, placas chanfradas, materiais, palco com sombra, posicionamento do banco autoral) e composição de exemplo neutra de 8 s.
- Oito receitas novas no banco de motion (M15–M22) e regras de tempo por leituras: uma leitura por vez, ação rápida e significado com repouso, atraso de grupo limitado (~0,5 s).
- Modo "só motion a partir de referência" no guia de criativos: extrair gramática da referência, cores da marca, sincronia por pausas medidas, foto da pessoa no momento do nome.
- Implementação: armadilhas reais de render documentadas (fonte 3D fora do canvas, porta ocupada, `--gl=angle`, caminhos de saída).
- Curadoria de repositórios com licenças conferidas; nenhum código externo copiado.
- Fontes Anton e Cormorant Garamond incluídas sob OFL 1.1 com o texto da licença.
- Banco autoral 1.1.0 e regras editoriais de reels (cortes, legendas, velocidade, cor, música) inalterados.

## 1.2.0 — 19/10/2026

- Rotas separadas para vídeo novo, continuação, ajuste pontual e exportação; leitura de referências conforme etapa, sem reiniciar preparação desnecessariamente.
- Reuso de transcrição, montagem, tracking e cenas com controle de entradas/versões; matriz de invalidação para não reutilizar tempos incorretos após cortes.
- Estado de retomada compacto, registro de dependências e catálogo vazio para componentes próprios construídos e testados pelo usuário.
- Revisões incrementais de trechos e fronteiras, preservando revisão audiovisual final e qualidade dos motions. Nenhuma troca automática de modelo ou alteração de plano/conta.
- Banco autoral 1.1.0 preservado integralmente, com os mesmos sete arquivos. Regras editoriais e receitas de motion inalteradas.
- A atualização não inclui uma biblioteca executável nova de motions nem promessa de percentual de economia. O benefício precisa ser medido no uso real.

## 1.1.0 — 19/10/2026

- Inclusão autorizada de seis MP3 autorais: riser, clique de câmera, whoosh, dois dings e tique-taque.
- Inclusão da transição MP4 autoral com instrução de uso em Screen, sobreposta aos blocos e sem acrescentar tempo.
- Prioridade do banco incluído sobre efeitos sintéticos gerados pelo agente.
- Catálogo com hashes, características técnicas e referências medidas de sincronização; ganhos iniciais conservadores sujeitos à revisão com a voz.
- Riser baixo encerrando com o hook, clique separado sincronizado à transição e áudio embutido do MP4 silenciado para evitar duplicação.
- Instalação da skill passa a incluir `assets/`; preservação de projetos/perfis e da versão anterior.
- Registro do teste positivo de uso da versão 1.0.0 no Gemini relatado pelo usuário, com ressalva sobre efeitos sonoros. Isso não é certificação de todas as configurações nem teste da nova versão no Gemini.
- Nenhuma mudança em cortes, velocidade, legendas, identidade, enquadramento ou repertório de motion.

## 1.0.0 — 19/10/2026

- Primeira consolidação instrucional independente, sem dados ou materiais privados de clientes.
- Núcleo compartilhado e guias específicos para Codex, Claude e Gemini.
- Diagnóstico de computador novo antes de instalar qualquer dependência.
- Reels como base; criativos por voz e YouTube vertical sem split como modos próprios.
- Velocidade 1,0×, sem música, cor original e hook em motion por padrão.
- Hook alternativo em caixas fixas e escolha entre três frases sustentadas pela transcrição.
- Seleção cuidadosa de retomadas, junções próximas de 0,1 s total e preservação de palavras.
- Banco de 14 receitas de movimento, acabamento 3D e tipografia especial.
- Revisão de oclusão, continuidade, enquadramento, voz e exportação.
- Templates de preferências, continuidade, planejamento, mídias, cortes e revisão.
- Licença permitindo edição própria/de clientes, sem revenda ou redistribuição do pacote.

Escopo desta publicação: documentação e estrutura verificadas; não é instalador nem certificação de execução em todos os ambientes. Ver [VALIDACAO.md](VALIDACAO.md).
