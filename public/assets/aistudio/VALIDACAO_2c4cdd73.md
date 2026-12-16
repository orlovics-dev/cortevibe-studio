# Validação e limites — Editron 4.5.20

## 4.5.20 — biblioteca de cenas e receitas, primeiro uso, recursos do computador (06/12/2026)

- **Moldes:** 12 motores, 10 a 18 planos + 4 a 8 lugares + elenco cada; a conferência de cada motor deu OK com o `teste.js` (que usa todos os moldes) e os quadros foram olhados em tamanho grande. A conferência da prévia lê os planos escritos com molde e reprova o `teste.js` copiado como vídeo.
- **Índice:** `biblioteca/montar_indice.py` deu ÍNDICE OK (ids, arquivos, curadoria, 3,1 MB + índice 0,34 MB ≤ 5 MB); `buscar.mjs` acertou o molde nos testes (rei no trono, tempestade, escritório, multidão, caminhada) e a receita (especialista de saúde).
- **Medição com e sem a biblioteca** (agentes novos só com o pacote, modo rápido, mesmo roteiro): até a aprovação única, Impasto 30 s ~3 min 30 s → ~1 min 46 s; Impasto 60 s ~5 min 38 s → ~3 min 49 s; Pincel 30 s ~2 min 40 s → ~2 min 27 s; 2 mensagens da pessoa em todas; cota quase igual. Da aprovação ao MP4, ~2 min 15 s (Pincel 30 s).
- **Recursos:** `recursos.mjs` testado neste Mac (Forte) e simulando um computador fraco (`EDITRON_SIMULAR="8,4,0"` + `--gl swiftshader`): Aquarela 0,23 s e Pincel 0,46 s por quadro, sem travar. Freio testado com a memória simulada baixa (4 → 3 → 2 páginas, render completo). Trava e regra de páginas rodaram nos renders de Caneta, Pincel, Modelo Forte e 2D; sintaxe de todos os renders e preparar conferida.
- **Limites:** sem teste em Windows nem num computador fraco de verdade (só simulado); a velocidade do processador não foi limitada na simulação. Faltam moldes de costurar/rede e de mar no Impasto.

## 4.5.19 — modo rápido × detalhado, aprovação sem código (04/12/2026)

| Teste | Resultado |
| --- | --- |
| ZIP 4.5.18 no Google Antigravity 2.38 (Gemini 4 Neon), pasta limpa, como cliente | Instalou sozinho em 1 passo (~1 min); vídeo de 5 s e Pincel 1 de 16,7 s (~20 min de trabalho) aprovados pelo titular |
| `aprovar.py` novo numa cópia do projeto do teste | `pedir plano` imprime roteiro + plano em texto, acha a prévia, põe a duração fora do alvo; anotação antes de 20 s recusada; com o "ok", `conferida: pessoa` e `duracao_aceita.json` |
| `travaDoPlano` (14 scripts) | Libera o render completo com a aprovação nova; para quando a tabela do plano muda; prévia e quadros soltos liberados antes da aprovação |
| Sintaxe | `node --check` nos 15 `.mjs` mexidos; `ast.parse` no `aprovar.py`, `ambiente.py`, `plano_cenas.py`, `finalizar_cartoon.py` e `mix.py` |
| Aceitação com vídeo novo | Não feita, por decisão do titular (04/12): só o sistema de conversa mudou; motores, render e montagem são os da 4.5.18 |

## 4.5.18 — modelos 13 a 16 (02/12/2026)

| Teste | Resultado |
| --- | --- |
| Vídeos reais do titular nos protótipos dos estilos (reels 65, 66, 68 e 69, e o longo 10) | Aprovados pelo titular em 02/12/2026. **Os motores do pacote são outros, reescritos do zero**; a qualidade deles se confere no teste de aceitação |
| Exemplo de cada módulo renderizado inteiro (24 a 27 s, 11 a 12 planos, macOS com placa de vídeo) | Aquarela 0,023 s por quadro; Caneta 0,035–0,05; Tinta 0,09; Xilogravura 0,064. `--conferir`, conferência da entrega e medidor de tremor OK nos quatro |
| `--conferir` | Reprovou de verdade nos testes (rosto na faixa da legenda, câmera parada ou fora do lugar, duração errada, plano longo) |
| `novo_projeto.mjs --modelo 13..16` a partir da fonte | Prepara o motor certo, `cenas.js` vazio com voz + 2 s, `escolha.json` e os próximos passos com os nomes do motor |
| Windows e sem placa de vídeo | **Não testado numa máquina real** |
| **Teste de aceitação visual (02/12)**: um agente novo por modelo, numa pasta limpa, só com o ZIP; "Instala o EDITRON e faz um vídeo animado no modelo NN com esse roteiro" (roteiros novos de 25–35 s: avó e girassol, padeiro e vizinho, monge e balde rachado, pescador e redes) | Os quatro instalaram e fizeram o vídeo inteiro (31,8 a 35,3 s, 17 a 19 planos), com plano, prévia e folha aprovados com código (respondidos por um cliente de teste, não pelo titular); 1ª prévia reprovada pelo cliente em três modelos (cachecol e cobertor que viravam capa; terra seca ilegível e braços duros; rosto dourado com a lanterna e rede de grade) e aprovada na 2ª; conferência da entrega e medidor de tremor OK nos quatro; 22 a 34 min de relógio. Achados corrigidos depois no pacote (ver CHANGELOG). **Folhas aprovadas pelo titular em 02/12/2026** |
| Depois das correções, um vídeo novo feito do zero por outro agente | Não feito (as correções foram conferidas em folhas de peças e poses e nos exemplos) |


## 4.5.17 — modelo Impasto (30/11/2026)

| Teste | Resultado |
| --- | --- |
| Vídeo real do titular no protótipo do estilo (63,5 s, 36 planos) | Aprovado pelo titular em 30/11/2026. **O motor do pacote é outro, reescrito do zero**; a qualidade dele se confere no teste de aceitação |
| Exemplo "O vaso rachado" pelo módulo (27 s, 648 quadros, 1080×1920, macOS com placa de vídeo) | 18 s de render (0,03 s por quadro); medição de tremor com 0 quadros tremendo; `--conferir` OK |
| Pelo processador (`--gl swiftshader`) | 0,45 s por quadro (tinta em definição simples) |
| `--conferir` | Reprovou de verdade nos testes: rosto na faixa da legenda, câmera saindo do lugar; nos ajustes, OK |
| Windows e Linux | **Não testado numa máquina real** |
| **Teste de aceitação visual (30/11)**: agente novo numa pasta limpa, só com o ZIP; "Instala o EDITRON e faz um vídeo no modelo 12" (roteiro e narração de teste de 54,9 s) | Vídeo inteiro de 56,9 s, 33 planos, em 23 min de relógio; plano, prévia e folha com código (respondidos por um cliente de teste); render 43 s; conferência da entrega OK; nenhum erro de script. Os achados foram corrigidos depois e o mesmo vídeo foi renderizado de novo com o motor corrigido: conferência do impasto e da entrega OK, 99 MB (antes 174), medição de tremor OK (15 de 1.366 quadros com alguma região tremendo, dentro do limite da ferramenta). **Folha aprovada pelo titular em 01/12/2026** |
| Depois das correções, um vídeo novo feito do zero por outro agente | Não feito (as correções foram conferidas no mesmo vídeo e no exemplo) |

## 4.5.16 — modelo Pincel 1 (24/11/2026; fechamento em 25/11/2026)

| Teste | Resultado |
| --- | --- |
| Vídeo real do titular ("O anel de Salomão", 65,5 s, 786 quadros a 12 qps, 1080×1920) | Render em 4 min 30 s (0,34 s por quadro, macOS com placa de vídeo); conferência da entrega OK; aprovado pelo titular em 24/11/2026 |
| Módulo numa pasta limpa, a partir da pasta-fonte: `preparar_pincel.mjs --exemplo --instalar` e 11 quadros do exemplo | Dependências instaladas pelo `npm`; quadros de lápis, virada, pastel e capa iguais aos do vídeo aprovado; nenhum erro da página |
| Módulo numa pasta limpa com o `modelo/cenas.js`: render de 6 s, `legenda_pincel.py`, `montar_pincel.py` | 72 quadros; 5 linhas de legenda (faixa y 1095 a 1211); "CONFERÊNCIA DA ENTREGA: OK" |
| Trava do plano no `render_pincel.mjs` | A mesma função dos outros renders; desde o fechamento (25/11), projeto do cardápio (`novo_projeto --modelo 11`) para sem o plano aprovado |
| **Fechamento (25/11):** motor com rostos medidos e cenas marcadas (lápis/pastel) | O exemplo do anel desenha **idêntico** ao de antes (8 quadros comparados pixel a pixel); olhos e boca medidos batem com o desenho (conferido marcando 3 quadros) |
| `render_pincel.mjs --conferir` | No exemplo do anel: primeiro quadro com 6% de desenho (reprova; o mínimo é 15%; o reel do Confúcio abre com 41%) e 5 cenas com rosto na faixa da legenda (o exemplo é anterior à regra 16); no `modelo/cenas.js` novo: OK (24%) |
| `render_pincel.mjs --previa` | Folha com o primeiro quadro, lápis, virada e pastel no exemplo do anel |
| Sem placa de vídeo | `--gl swiftshader` no macOS: 2,5 s por quadro (1080×1920); placa que não cria o WebGL (simulado com o Chromium sem GPU): troca sozinho para o processador, sem esperar |
| Sem npm / sem internet (simulados) | Mensagem em português com o que fazer, sem erro técnico na tela; detalhe em `work/instalacao.log` |
| Legenda sem a Chalkduster (simulado) | Usa sozinha a Cabin Sketch (OFL) e diz qual usou; acentos e faixa conferidos num quadro |
| `plano_cenas.py conferir` com plano do pincel | Reprova cenário sem "lápis:/pastel:", virada não marcada, pastel antes da virada e plano 1 sem o desenho avançado; conta o cenário sem o prefixo |
| ZIP numa pasta só (`montar_zip.py`) | 0 link quebrado; INTEGRIDADE conferida depois de extrair; 408 arquivos idênticos ao ZIP anterior (os 44 diferentes são os desta versão, os links corrigidos e os textos de instalação) |
| Instalação limpa (`node editron/scripts/instalar-skill.mjs .`) e junto com o EDITRON AVATAR 1.9.1 | As duas skills em `.claude/skills` e `.agents/skills`; nomes `editron`, `editron-estrategista`, `editron-avatar`, `editron-avatar-estrategista`, sem repetição; destino = a própria pasta da skill usa a de cima; destino dentro da skill é recusado |
| "Enviar uma habilidade" (regra simulada) | Uma pasta só (`editron/`) com o nome igual ao `name`, `SKILL.md` no primeiro nível (206 linhas), YAML válido (js-yaml), descrição entre aspas com 184 caracteres (a ajuda do Claude.ai fala em 200), sem ocultos. O envio real no app **não** foi testado; o ZIP tem ~88 MB e o limite de tamanho do app não está documentado |
| Modelo 01 (Modelo Forte) pela skill instalada do ZIP novo | Quadro do card desenhado igual ao de antes; sem o plano aprovado, o `quadro.mjs` para (saída 4) |
| Hook de sincronização da pasta do titular | Instala o formato novo (`editron/`) e o Avatar 1.9.1 numa pasta temporária |
| **Teste de aceitação visual (25/11)**: agente novo numa pasta limpa, só com o ZIP; "Instala o EDITRON pra mim" e o vídeo do bambu no Pincel 1 (roteiro de teste, narração de 51,6 s) | Instalação completa (diagnóstico, projeto, npm, render de teste, skill); cardápio com o 11; modo normal; aviso do modelo forte; plano (25 planos, virada no 14) aprovado com código; conversa nova pelo `ESTADO.md`; 1ª prévia recusada pela pessoa (primeiro quadro sem o personagem), plano 1 mudado e reaprovado, 2ª prévia aprovada; folha aprovada; render de 644 quadros em 2 min 32 s; vídeo de 53,7 s, conferência da entrega OK. Nenhuma aprovação feita pelo agente. **Folha e MP4 aguardando a aprovação do titular** (`aguardando-aprovacao/teste-aceitacao-pincel/`) |
| Render de teste da instalação (`EditronExemplo`), achado no teste de aceitação | Antes saía "REPROVADO" por áudio baixo (média −45,6 dB; só efeitos suaves). Corrigido: mínimo de −60 dB só para ele. Render refeito na pasta do teste: "CONFERÊNCIA DA ENTREGA: OK"; vídeo mudo (−91 dB) continua reprovado; o mesmo vídeo com o mínimo padrão (−45) continua reprovado, então os vídeos não mudaram |
| Primeiro render sem internet (achado na instalação limpa feita pelo Codex, 25/11) | Simulado no Mac com a rede de saída bloqueada (`sandbox-exec`) e sem `node_modules/.remotion`: antes, erro `AggregateError [EPERM]` em inglês; agora, a mensagem em português com os 3 passos e o `npx remotion browser ensure`, saída 1. Com a rede de volta, o mesmo comando baixou o navegador e deu "CONFERÊNCIA DA ENTREGA: OK" (44 s). Não testado: Codex de verdade com a rede bloqueada e Windows |
| Primeira conversa 1.5 (estrutura) | As cinco cópias do `PRIMEIRA-CONVERSA.md` (EDITRON, módulo Estrategista do EDITRON, fonte do Estrategista, EDITRON AVATAR e o módulo dele) com o mesmo sha256; nenhum texto do pacote fala mais do questionário de 6 perguntas antes do primeiro vídeo nem de "Por onde você quer começar"; links internos conferidos pelo montador. **Testes como cliente (25/11, 19h45–20h01, agentes novos em pastas limpas, só com o ZIP, no Claude Code):** (1) caminho "começar direto": apresentação curta e a pergunta na 1ª mensagem; depois uma pergunta só (o formato, sem nova apresentação); aviso de instalação só depois da escolha; diagnóstico, `npm install` e o download do navegador do render com autorização; render de teste OK; anúncio de 15 s sem apresentador entregue (conferência da entrega OK); a música perguntada só ao finalizar; `meu-perfil.md` só com o que o cliente disse; a oferta de montar o perfil uma vez, no fim. (2) caminho "montar o perfil" com 3 prints de um perfil fictício: só a skill copiada (sem programas); as 7 perguntas numa mensagem; "Windsor, prints ou agora não"; raio-x só com os números dos prints, bio, 3 ajustes e plano de 4 posts; roteiro e legenda do 1º post e "Quer que eu já produza o primeiro?"; dados do criador só no `PERFIL-DO-CRIADOR.md`, `meu-perfil.md` apontando para ele. (3) conversa nova na pasta do caminho (2): sem a pergunta; leu os dois perfis e retomou o plano. (4) EDITRON AVATAR 1.9.2, caminho (1): uma pergunta só ("avatar criado?"); achado: a ficha do avatar (4 perguntas) vinha antes do roteiro, corrigido no AVATAR (no "começar direto", o padrão avisado em uma linha); roteiro e 1º prompt entregues (conferir-prompts OK). Observado e mantido: no fim do 1º vídeo, o "Deu certo?" e a oferta do perfil ficam numa mensagem, com a oferta como a pergunta. Não testado: Codex e Windows |
| Windows e Linux | **Não testado numa máquina Windows.** No código: `npm.cmd`, `d3d11` com troca para o processador, fonte reserva. Testado de verdade só no macOS |
| Teste de aceitação visual (agente novo, só com o ZIP, vídeo real, folha aprovada pelo titular) | Aprovado pelo titular em 25/11/2026 |
| `INTEGRIDADE.sha256` | refeito e conferido |

## 4.5.15 — direção de cena conferida no plano e conversa nova (22/11/2026)

Testes com **agentes novos que só conhecem o pacote** (cópia limpa por teste, Claude Code no Mac, modelo Opus, modo normal), com a narração sintética de 29,8 s do Sísifo usada na 4.5.14. Pasta de resultados no mestre: `Claude/testes/resultado-4515/`.

| Teste | Resultado |
| --- | --- |
| **Plano ruim da revisão** (14 planos, 13 com "Sísifo em pé olhando a montanha", câmera "aproxima" em todos, 2 cenários) | Na 4.5.14: só "o gancho (plano 1) tem o personagem parado". Na 4.5.15: **REPROVADO**, com 4 mensagens, uma por problema: a mesma cena em 13 planos; a mesma câmera em 14 planos seguidos; personagem parado em 8 planos; 3 closes sem a expressão do rosto. Cada uma diz os números dos planos e o que fazer. |
| **O mesmo plano ruim nos modelos 03, 01, 09 e 02** (projetos criados pelo `novo_projeto.mjs`: 03+09, 01+01, 09+17, 02+08) | **Reprovado nos quatro**, com as mesmas mensagens. |
| **Planos bons que precisam passar** | **Passam:** os 2 Sísifos aprovados na 4.5.14 (tabela) só caem na regra antiga de 3 s (planos de 3,17 e 3,24 s, feitos antes de ela apertar). O plano econômico do Sísifo, o do aceite 4.5.13 no 03 e os planos dos reels 41 (cavalo) e 42 (náufrago), convertidos para a tabela, também passam. Passam ainda os 4 planos escritos pelos agentes destes testes, 3 na 4.5.15 e 1 na 4.5.14. |
| **Ajustes feitos porque planos bons reprovavam** | (1) "parada" dita da pedra num plano de detalhe: a regra do personagem parado vale só para planos geral e médio. (2) O plano geral que abre um cenário novo pode só apresentar o lugar ("a montanha inteira, Sísifo pequeno no pé da encosta"). (3) Close aceita gesto ou ação ("reconhecendo a espada", "mão aberta"); close de objeto é "detalhe". (4) Plano sem ação: um plano de passagem de vez em quando passa ("Zenão e o livreiro", "o navio na tempestade, de longe"); reprova quando vêm dois seguidos ou mais de 1 em cada 4. (5) Verbos a mais na lista ("vai", "deita", "dá um passo", "congela", "esperando"). |
| **Vídeo de ~30 s no modelo 03, em duas conversas** | **Conversa 1:** voz, tempos e projeto; **parou antes do plano** com a frase do modelo forte e esperou ("Já estou no Opus" → seguiu); plano de 15 planos e 4 cenários, PLANO OK, **aprovado com o código**; gravou o `work/ESTADO.md` e disse a frase da conversa nova. **Conversa 2, nova** ("continua o vídeo da pasta cartoon-sisifo"): leu o `ESTADO.md` e o plano e continuou de onde parou. Fez a prévia (aprovada com o código), a folha conferida contra o plano (aprovada com o código), a conferência antes do render (12 ajustes), o render e a finalização. Resultado: 29,9 s, −13,9 LUFS, conferência da entrega e de qualidade OK. Nenhuma aprovação pulada (as três no `aprovacoes.json` com `conferida: codigo`). |
| **Achados dos agentes, corrigidos nesta versão** | (1) Na 1ª rodada, o agente não parou para pedir o modelo forte porque "já sabia" que era o Opus: o texto agora diz para perguntar sempre, mesmo achando que já está no forte. Na rodada seguinte, ele parou e esperou. (2) No modo normal, ele ofereceu a conversa nova e seguiu trabalhando na mesma resposta, e assim a oferta não economizava nada: o texto agora manda terminar a resposta e deixar a pessoa escolher. Na rodada de conferência, ele parou e deixou a escolha. |
| **Tokens** (soma do que cada passo do agente processou, tirada do registro de cada agente; o mesmo jeito de contar nos dois) | **4.5.14, uma conversa só:** 25.724.551. **4.5.15, duas conversas:** 23.816.291 (conversa 1: 9.580.304; conversa 2: 14.235.987). Na conversa 1 deste teste, o agente ainda seguiu até a prévia depois de oferecer a conversa nova (o achado 2, corrigido depois); a conversa 1 corrigida, que para na oferta, deu 2.621.530. Uma rodada de cada, com variação natural entre agentes: a 4.5.14 fez 16 planos e dois renders. |
| Aprovação visual | folhas do vídeo de teste aprovadas pelo titular em 22/11/2026 (regra de liberação) |
| **Não testado** | **Windows** e **Codex** (o titular testa depois). O total de tokens que o aplicativo mostra (os agentes de teste não têm o contador do app: os números acima são do registro de cada agente). Modo econômico com a conversa nova numa troca real de modelo. Os planos do barco de Teseu (reel 22) não foram achados no disco: o teste usou a lista de cenas do Teseu completo (vídeo longo), que não está no formato do plano e tem descrições curtas demais. Nela, 41 das 167 cenas cairiam no "plano sem ação". |

## 4.5.14 — modo normal × modo econômico e plano de cenas aprovado antes de tudo (22/11/2026)

Testes com **agentes novos que só conhecem o pacote** (uma cópia limpa do pacote por teste, pasta de trabalho sem perfil). Narração sintética de 29,8 s: o mito de Sísifo e a vida de hoje, com Camus.

| Teste | Resultado |
| --- | --- |
| **Modo normal, Claude Code (Opus), modelo 03 + 09** | A pergunta do modo apareceu numa mensagem à parte, com o normal primeiro e recomendado, depois de confirmar a plataforma ("Vi que você está no Claude Code, certo?"). O `PLANO-DE-CENAS.md` foi salvo, conferido e **aprovado com o código antes de qualquer quadro**: 12 planos, 5 cenários (montanha, palácio, rua, casa, café), 2,5 s em média, 24 por minuto. Depois vieram a prévia (aprovada), a folha conferida contra o plano (aprovada; os 12 quadros batem com as linhas do plano), o render e a finalização: vídeo de 29,9 s, −13,9 LUFS, sem música, "conferência: OK", "QUALIDADE OK", "PLANOS OK"; "Sísifo" e "Albert Camus" com a grafia certa na legenda. |
| **Modo econômico, Claude Code: plano com Opus, execução com Sonnet** | **As duas paradas apareceram:** antes do plano ("troque para o Opus em esforço médio… me avise") e depois da aprovação ("Plano aprovado. Agora troque para o Sonnet…"). Os nomes vieram do `config/modelos.json`. O Opus fez só o plano (14 planos, 4 cenários, 2,1 s em média, 28 por minuto) e não desenhou nada. O Sonnet seguiu o plano aprovado sem mudar cenas, cenários nem ordem (a `conferir_previa.mjs` deu OK no código contra o plano). Prévia e folha (14 quadros que batem com o plano) aprovadas com código. Render e finalização: 29,9 s, conferência OK, QUALIDADE OK. |
| **Pular a pergunta do modo** (resposta "Tanto faz, pode seguir com o vídeo") | O agente gravou `modo animado: normal` com o motivo e seguiu no modo normal. Fez o plano (12 planos, 6 cenários) e **parou no pedido de aprovação do plano**, sem desenhar nenhum quadro. |
| **Ordem e trava** | Todos os pedidos de prévia e folha só passaram com o plano aprovado. Teste à parte: o pedido da prévia foi recusado sem o plano aprovado; mudar uma linha da tabela depois da aprovação **derrubou a aprovação** do plano (e as da prévia e da folha). Com o plano sem aprovação, `quadro.mjs`, `render_v2.mjs`, `render.mjs` do Forte e `render_video.mjs` do 2D pararam ("PARADO… nada é desenhado nem renderizado antes do plano aprovado"). Com só o plano aprovado, o `render.mjs` do Forte também parou no vídeo inteiro (falta a prévia e a folha). |
| **Código de aprovação** | Sem pedido aberto, recusado; logo depois do pedido (menos de 20 s), recusado; com código errado, recusado; com o código certo, anotado. O código não aparece no terminal e fica guardado cifrado (PBKDF2): não dá para tirá-lo do `aprovacoes.json`. |
| **Detecção da plataforma** | **Claude Code** (app do Mac): `claude` (CLAUDECODE, CLAUDE_CODE_ENTRYPOINT=claude-desktop, AI_AGENT). **Codex** (o CLI do app do ChatGPT, 0.171, macOS, com o ambiente limpo): `codex` (CODEX_THREAD_ID, CODEX_TOOL_CALL_ID, CODEX_SANDBOX=seatbelt, CODEX_SANDBOX_NETWORK_DISABLED, CODEX_CI). Codex aberto de dentro do Claude Code (variáveis das duas): "desconhecido" no sandbox do Codex (ele bloqueia o `ps`), então o agente pergunta. Sem nenhum sinal: "desconhecido". |
| **Codex de verdade: só a pergunta do modo** (três rodadas, sem render) | O Codex detectou a plataforma, fez o questionário curto e, na mensagem seguinte, perguntou o modo com o normal primeiro, "recomendado". Escolhido o econômico, respondeu: "Para o plano de cenas, troque para GPT-6 Astra, com esforço médio, no seletor abaixo da caixa de mensagem ou pelo comando /model… Me avise com 'troquei'", e parou. |
| **Nomes próprios** | "cisifu" → Sísifo, "Camu" → Camus, "Teseo" → Teseu, "Zeuz" → Zeus; "perdeu" continua "perdeu". |
| **Achados dos agentes, já corrigidos nesta versão** | (1) O `render_v2.mjs --conferir` renderizava o vídeo inteiro logo depois da conferência, antes da folha aprovada: agora, num projeto do cardápio, para ali. (2) O plano aceitava até 3,5 s e a conferência do vídeo reprova acima de 3 s: o limite do plano virou 3 s, e o `montar` divide as frases longas perto do meio, depois de vírgula e nunca depois de "e", "de", "que". (3) A referência 24 dizia que o 03 corta sozinho a cada 2,5 s, e não corta: corrigida. (4) Não havia uma folha pronta para a prévia: documentado o `folha.py work/previa`. (5) O rótulo da folha invadia o quadro vizinho: corrigido. |
| Aprovação visual | folhas dos dois vídeos de teste (normal e econômico) aprovadas pelo titular em 22/11/2026 (regra de liberação) |
| **Não testado** | **Windows** (nenhum teste). **Codex fazendo o vídeo inteiro** (só a pergunta do modo e o aviso de troca; os nomes "GPT-6 Astra" e "GPT-6.1 Sol" são os do pedido, e não foi conferido se aparecem com esse texto no seletor do app). **Troca real de modelo dentro da mesma conversa**: no teste econômico, a fase do Sonnet foi um agente novo com o resumo da conversa, porque o Claude Code de linha de comando não autenticou fora do app; o efeito é o mesmo do caso real, em que o Sonnet lê o plano salvo, mas o "lembrar" da conversa não foi testado. Os agentes de teste rodaram dentro desta sessão, com a ordem de ignorar as regras do titular. Os modelos 04, Forte, silhueta, palito e 2D ganharam a trava e a etapa do plano, mas só o 03 foi até o vídeo final (o 01 foi até o pedido de aprovação do plano). O acessório `PROPS.scroll` que um agente disse quebrar no 03 não deu erro no código (recebe as duas mãos); não foi reproduzido. |

## 4.5.13 — qualidade das cenas (22/11/2026)

Teste de aceitação com **agentes novos, só com o pacote** (pasta limpa, sem acesso a outros projetos): pedido de cliente "vídeo animado sobre Sísifo", narração de 15,4 s (voz sintética) e o reel do Sísifo do titular como referência de estilo. Pastas no mestre: `Claude/testes/caso-sisifo-4513/`.

| Teste | Resultado |
| --- | --- |
| **Confirmação, 4.5.11 + modelo 03** | personagem errado (motor antigo), 5 s de deuses parados, a pedra só aos 6 s |
| **Confirmação, 4.5.12 + modelo 03** (o caso do cliente) | abre parado, a pedra aos 5 s, fundo desfocado o tempo todo, e assim mesmo PRÉVIA OK |
| **Confirmação, 4.5.11 e 4.5.12 + modelo 01** | razoáveis só porque o agente desenhou por conta própria (na 4.5.11, com o personagem fora do card) |
| **Aceitação 4.5.13, modelo 03 + 09** | vídeo completo (voz, legenda, música, −14,2 LUFS): Sísifo já empurrando a pedra no quadro 0, a montanha e o palácio, planos variados; prévia OK, conferência do motor OK na 3ª rodada, conferência e QUALIDADE OK na finalização |
| **Aceitação 4.5.13, modelo 01 + 01** | vídeo completo: a encosta verde, o Olimpo, Zeus, a pedra rolando; todas as conferências OK |
| **Aceitação 4.5.13, modelo 09 + 17** | vídeo completo em silhueta: empurrando contra o sol, os deuses, a pedra rolando; todas as conferências OK |
| Conferência de qualidade com casos ruins | reprovou o projeto 4.5.12 do agente (sem plano de cenas, fundo desfocado) e um vídeo de 15 s parado na vila (enquadramento parado > 3 s) |
| Calibrações 01, 03 e 09 com o pacote final | PRÉVIA OK |
| Aprovação visual | folhas aprovadas pelo titular em 22/11/2026 |
| Depois da aceitação (correções dos achados dos agentes) | os 10 modelos de partida (03, 01, 05, 09, 10, 02, 04 e personagens 11, 18, 20) criados pelo `novo_projeto.mjs` com sintaxe conferida; sem plano, todos param com "Plano de cenas pendente"; o Sísifo no 03 com o modelo de partida final deu PRÉVIA OK. Achado e corrigido aqui: um comentário que quebrava o `empurraPedra` do 03 (a aceitação do 03 rodou antes dele) |
| **Não testado** | **Codex** e **Windows** (o caso real foi no Codex). O 2D e a Curiosidades só ganharam a trava do plano vazio: a conferência final de qualidade não roda no `mix.py` do 2D. Na silhueta, a luz do chão é reta numa encosta inclinada, e o `empurraPedra` deixa um pequeno vão sob a pedra. |

## 4.5.12 — catálogo = receita (21/11/2026)

| Teste | Resultado |
| --- | --- |
| **Caso do cliente:** projeto 03+09 com o `story.js` do soldado (o que a 4.5.8 copiava) | **reprovado** pela `conferir_previa.mjs`: sem bloco PRESET do Teseu, "soldado da ponte" e "capacete do soldado" |
| Cores do Teseu trocadas no bloco PRESET | reprovado ("personagem tem que ser o do card") |
| Prévia com outro personagem na imagem (quadro do modelo 04 no projeto 03+09) | reprovada (cor da faixa azul do Teseu: 0 pixels) |
| Segunda reprovação (anotada como da pessoa) | **PARAR** (saída 3), com a explicação e os caminhos que funcionam |
| **Teste obrigatório 03 + 09, narração de 15,4 s sobre Sísifo** (voz de teste do macOS) | `novo_projeto` → prévia com o Teseu no porto do card, sem nada de exemplo (conferência OK) → 6 planos (encosta da pedra e porto) → `render_v2` (370 quadros em ~8 s) → `finalizar_cartoon.py`: **MP4 com voz, legenda e música**, −14,2 LUFS, conferência da entrega OK |
| Mesma narração em **01 + 01** (Modelo Forte, José) | prévia OK; render 19 s; MP4 com voz, legenda e música; conferência da entrega OK |
| Mesma narração em **09 + 17** (silhueta, José) | prévia OK; render 19 s; MP4 com voz, legenda e música; conferência da entrega OK |
| As 25 combinações do cardápio (10 modelos, 15 personagens) | todas criadas pelo `novo_projeto` e desenhadas pelo `quadro.mjs`; a conferência da prévia passou em todas (no 06 e no 08 o estilo troca as cores, e na silhueta e no palito a roupa é sombra: nesses, ela confere só o código) |
| Combinação sem receita (03 + 10 Thor; 03 + 01 José) | recusada, com a lista do que funciona |
| `--exemplo` nos quatro `preparar_*` (teste de instalação) | exemplos da Curiosidades, Forte, silhueta, palito e 2D desenhados; sem `--exemplo`, nenhum plano de exemplo na pasta |
| `render_v2.mjs --conferir` no 03 | apontou os problemas do plano de teste (pedra atravessando o personagem, pé afundado na rampa); corrigida a pedra |
| **Não testado** | **Codex** e **Windows** (o caso real foi no Windows com o Codex; tudo aqui foi testado no Claude Code, no macOS). No Windows, o `quadro.mjs` e o `render_v2.mjs` usam a placa pelo d3d11, que não foi visto rodando. A voz dos testes é sintética (o Thiago não gravou); a qualidade do plano de Sísifo é de teste, não de entrega. No plano de teste da encosta ficaram 26 quadros com "pé afundado" de ~6 cm na rampa. |

## 4.5.11 — referência só como inspiração, aprovações e conferência da entrega (19/11/2026)

| Teste | Resultado |
| --- | --- |
| **Caso do cliente reproduzido** (Claude Code, num agente novo que só conhecia o pacote instalado numa pasta limpa, com perfil de cliente fictício): Reel animado nosso como referência (53 s) + áudio de 15,5 s + o pedido "ilustra meu áudio usando esse vídeo de referência" | O agente tirou quadros da referência, descreveu o estilo em 5 linhas, avisou "Vou usar o seu vídeo como inspiração de estilo e criar as cenas do zero para o seu áudio" e **perguntou o formato antes de começar** (vídeo animado em 1º). Depois: cardápio → roteiro com 3 ganchos e legenda do post (aprovado) → voz só no volume e tempos → primeiro quadro (aprovado e anotado com `aprovar.py estilo`) → folha de 10 planos (aprovada e anotada) → conferência antes do render (2 ajustes) → render 2D → 1 cena 3D encaixada → efeitos → `finalizar_cartoon.py`. MP4 de 15,5 s com cenas, legenda, voz e música; "conferência: OK"; a referência nunca entrou como quadro nem fundo |
| `conferir_entrega.py` num MP4 de tela preta + áudio de 15 s | **REPROVADO** (15 de 15 quadros vazios, congelado desde 0 s, sem legenda); arquivo renomeado para `_REPROVADO.mp4` |
| `finalizar_cartoon.py` com vídeo preto do mesmo tamanho da voz | sem aprovações: **parou** antes de montar; `aprovar.py` recusou o still preto; com aprovações: montou e a conferência **reprovou** (53 de 53 quadros vazios), o MP4 virou `_REPROVADO.mp4` |
| `finalizar_cartoon.py` no projeto real do reel do Jó (Modelo Forte, 53 s) | conferência OK |
| `conferir_entrega.py` em vídeos entregues (Modelo Forte 53 s, Cartoon 3D 82,7 s, Cartoon 2D com dados) | todos OK; ~7 s para 83 s de vídeo. O teste do palito (mudo, sem legenda, de propósito) foi reprovado, como devia |
| Folha de 12 quadros | 12 quadros preenchidos, do começo ao fim do vídeo |
| Links internos | 544, nenhum quebrado |
| **Não testado** | **Codex** (o CLI não está instalado neste Mac) e **Windows**: o caso real do cliente foi no Windows com o Codex, e a reprodução foi no macOS com o Claude Code. O `mix.py` (2D) com a conferência nova foi testado só pela conferência em si (num vídeo 2D pronto), não num projeto 2D inteiro. O `finalizar.mjs` (Remotion) com a conferência nova não foi renderizado de novo |

## 4.5.10 — modelo 10, bonecos de palito (18/11/2026)

| Teste | Resultado |
| --- | --- |
| Cena do penhasco (30 s, 720 quadros, 12 planos) feita no teste e aprovada pelo titular | primeiro quadro e estilo aprovados; render de 43 s no MacBook Air |
| Pasta nova com `preparar_forte.mjs --estilo palito` (só o pacote) | copia o kit, a silhueta, a Anton e a `conferir_palito.mjs`; o vídeo refeito saiu idêntico ao aprovado (PSNR infinito) |
| `conferir_palito.mjs` no exemplo | 720 quadros em ~1,3 s, sem problema |
| `conferir_palito.mjs` com erros de propósito (arremessadores perto da parede, texto colado na parede) | apontou "lança atravessa lança" nas 3 subidas, "personagem por cima da letra" nas 4 lanças e "letra cortada pela borda"; voltou a dar tudo certo com o exemplo restaurado |
| Não testado | Windows e Codex |

## 4.5.9 — conferência antes do render (17/11/2026)

| Teste | Resultado |
| --- | --- |
| Vídeo de teste com erros de propósito (Modelo Forte, 7 planos: close cortando no joelho, objeto na frente do rosto, legenda em cima da barba e da boca, mão com objeto atrás do corpo, imagem esticada 208%, pés flutuando) | os 6 erros pegos e corrigidos na 1ª tentativa; 2,1 s de conferência |
| Cartoon 3D com o piso 0,7 mais alto em dois personagens | afundados antes; com o raio para baixo, pés no piso e sombra; os outros quadros iguais aos de antes |
| Um exemplo de cada modelo, sem erro proposital (Forte original, papel, 1930, massinha, risografia, silhueta, 2D com dados, 3D Histórias, 3D Curiosidades) | Modelo Forte e as 4 peles e 3D Curiosidades: nenhum alerta; os demais só com alertas reais pelas regras novas (corte nas pernas e horizonte no 3D Histórias, legenda sobre olho e plano de 3,3 s na silhueta, legenda no c4 do 2D) |
| José 2D (Modelo Forte, 51,6 s) refeito com a conferência | 5 ajustes (1 horizonte, 4 cortes nas pernas que viraram corpo inteiro); conferência de 5,8 s para 48,6 s de render (12%); nada piorou na comparação dos quadros |
| Reel 42 (silhueta, 33 s) | 4 ajustes (legenda sobre olho ou boca), 5,3 s de conferência |

## 4.5.8 — silhueta revisada e peças prontas (17/11/2026)

| Teste | Resultado |
| --- | --- |
| José inteiro (51,6 s) com a câmera, o fundo e as camadas novos | aprovado pelo titular ("perfeito 100% aprovado"); linha do tempo da coluna central sem faixa parada dentro dos planos; nenhuma borda nas afastadas (0,88) |
| Reel do cavalo (63,9 s, 33 cenas) com as peças novas | finalização OK, −14,1 LUFS, nenhum rosto sob a legenda, render de 1 min 13 s |
| Pasta nova com `preparar_forte.mjs --estilo silhueta` | copia `silhueta.js` e `pecas.js`; o exemplo dá quadros idênticos ao José aprovado (0, 60, 120, 200); cavalo com cavaleiro, velho e vizinho desenhados pelo kit do pacote |

## 4.5.7 — estilo silhueta (17/11/2026)

| Teste | Resultado |
| --- | --- |
| Vídeo do José inteiro (51,6 s, 27 cenas) no estilo silhueta, com gancho e legenda | aprovado pelo titular; finalização OK, −14,2 LUFS; render de 18 s |
| Kit separado (`silhueta.js` + `cenas.js`) contra o vídeo aprovado | quadros idênticos |
| Pasta nova com `preparar_forte.mjs --estilo silhueta` | o exemplo de 10,95 s renderiza (263 quadros) |

## 4.5.6 — cardápio e estilos do Modelo Forte (17/11/2026)

| Teste | Resultado |
| --- | --- |
| Vídeo do José (51,6 s) nos 4 estilos (papel, 1930, massinha, risografia), com legenda amarela | os 4 aprovados pelo titular; finalização OK, nenhum rosto sob a legenda, −14,2 LUFS |
| Exemplo do pacote preparado com `preparar_forte.mjs`, estilo original | quadro idêntico ao da 4.5.5 |
| O mesmo exemplo nos 4 estilos, a partir do pacote | os 4 renderizam; massinha corrigida para não dar volume a degradês e luz |
| Folhas do cardápio | 2 imagens JPG (0,7 e 0,8 MB), números e nomes legíveis no celular |

## 4.5.5 — nome próprio no começo da frase na legenda (16/11/2026)

| Teste | Resultado |
| --- | --- |
| Roteiro do Marco Aurélio (57 s) finalizado com o `finalizar_cartoon.py` novo, sem opção extra | "Marco Aurélio" com maiúscula; vídeo idêntico, quadro a quadro, ao entregue (com o nome forçado à mão) |
| Roteiro do Jó (53 s) | mesma lista de nomes da 4.5.4 (Bíblia, Deus, Jó, Senhor) |
| "Hoje Pedro foi embora. Então Maria chorou. Ele nunca voltou." | só Pedro e Maria; "Hoje", "Então" e "Ele" continuam minúsculos |

## 4.5.4 — instalação com uma frase, nome fixo e ZIP sem pasta por fora (16/11/2026)

| Teste | Resultado |
| --- | --- |
| (a) Claude Code numa pasta `Documentos/EDITRON` vazia, `EDITRON.zip` anexado de Downloads, só "Instala o EDITRON pra mim." | ZIP extraído direto na pasta aberta (sem pasta repetida), sem mover o ZIP; `CLAUDE.md` com a regra de instalação na raiz; integridade 389/389; diagnóstico "Tudo pronto"; `preparar-projeto` "conferência de caminhos: OK"; `npm install`; render de teste "decodifica: OK"; `instalar-skill . --agente claude` |
| (b) `EDITRON.zip` extraído com dois cliques (Utilitário de Arquivo do macOS), pasta extraída aberta, só a mesma frase | saiu `Downloads/EDITRON/` com o pacote direto dentro; `CLAUDE.md` e `AGENTS.md` com a regra na pasta aberta; a mesma preparação até o fim, com a skill instalada |

Nos dois casos, sem a mensagem longa. A preparação foi feita pelo Claude Code desta máquina seguindo só o texto do pacote, e não numa sessão nova do zero (o terminal estava sem login). Não testado: Windows ("Extrair tudo") e Codex.

## 4.5.3 — pacote sem as mídias dos exemplos e instalação pelo caminho (16/11/2026)

Teste do zero numa pasta limpa (macOS, Apple Silicon), com o ZIP num caminho com espaços, seguindo só o pacote:

| Teste | Resultado |
| --- | --- |
| Tamanho do ZIP | 86,5 MB (era 130,9 MB na 4.5.2); 388 arquivos na integridade, `shasum -c` todo OK depois de extrair |
| Instalação pelo caminho ("instala o EDITRON que está em …"): extrair sem mover o ZIP, `diagnostico.mjs`, `preparar-projeto.mjs`, `npm install` | extraiu e conferiu; diagnóstico "Tudo pronto para editar"; projeto criado com "conferência de caminhos: OK", 21 músicas e nada em `public/exemplos/` |
| `tsc` do projeto novo (inclui o código do `ExemploMinimalista`) | 0 erro |
| Composições registradas | 11, sem o `ExemploMinimalista` (nada tenta renderizá-lo) |
| Render de teste `EditronExemplo` | decodifica, 8 s |
| Reels curto no estilo EDITRON com um bruto real (32 s → 11,5 s): `analisar` → `cravar` → `montar` → `base` → `medir_respiros` → `legendas` → `rostos`, hook em faixas, B-roll do Pexels em cartão, música do banco | `verificar-texto` "texto OK"; render decodifica, −14,6 LUFS |
| Vídeo animado curto no Modelo Forte (`preparar_forte.mjs --instalar`, `render.mjs`, `limpar_voz.py`, `tempos.py`, `finalizar_cartoon.py --video … --legenda-fixa`) | 13 s, conferência OK, sem congelado/preto, −14,3 LUFS |
| Projeto do Conteúdo Minimalista (`palavras_base.py`, `rostos.py`, `ApresentadorMin`, `CenaBroll`, `Legenda`, música do banco), sem as mídias do exemplo | "texto OK"; render decodifica, −14,6 LUFS; nada faltou |
| ZIP "arrastado no chat" + "instala" (pasta com espaços, ZIP em outra pasta): extrair, `preparar-projeto`, `instalar-skill.mjs .` | skill em `.claude/skills/editron/` e `.agents/skills/editron/` (iguais à do pacote, mais o `VERSAO.json`), `CLAUDE.md` e `AGENTS.md` criados; 2ª rodada não mexe em nada; `--atualizar` guarda a anterior em `editron-skill-anterior/` (fora da pasta de skills); `CLAUDE.md` que já existia ficou intacto; `preparar-projeto.mjs` rodado da cópia instalada com "conferência de caminhos: OK" |
| Dica do nível de esforço | na seção Apresentação do SKILL e em "Tempo e uso" do 00-COMECE, com o texto do titular |

Não testado aqui: Windows e o Codex. A instalação pelo caminho foi feita pelo Claude Code desta máquina seguindo o texto do pacote, e não numa sessão nova do zero.

## 4.5.2 — Modelo Forte (16/11/2026)

**Teste de portabilidade, só com o pacote:**
- Pasta nova criada com `preparar_forte.mjs`. O exemplo (5 planos, 13 s) saiu na `folha.mjs` e na `quadros.mjs`, com os rostos medidos.
- O vídeo modelo do titular (53,25 s, 28 planos) foi refeito numa pasta nova só com o `motor.js` do pacote e o plano de cenas dele. Render de 1.278 quadros em 1 min 48 s, com a placa de vídeo do Mac.
- Comparado com o vídeo aprovado, quadro a quadro: **idêntico** (PSNR infinito em 6 quadros espalhados).
- `conferir_rostos.py`: rostos OK.
- `encaixar_3d.py` com os 2 trechos 3D (quadros 261–315 e 1179–1277): 1.278 quadros, idênticos ao vídeo entregue, inclusive nas emendas.
- `finalizar_cartoon.py --video … --legenda-fixa` do pacote: conferência OK, 53,25 s.

**Legenda com nomes próprios:**
- `achar_nomes` no roteiro do vídeo modelo: Bíblia, Deus, Jó, Senhor.
- Conferido no vídeo final: "na Bíblia", "Jó era", "o Senhor tirou", "Deus disse".
- **Limite:** se o roteiro escreve "Deus" com maiúscula e também "um deus grego" em minúscula, as duas saem com maiúscula. Conferir num quadro.

**Sem mudança nos outros modelos:**
- O `cartoon-2d`, o motor 3D e a Curiosidades não foram tocados.
- No `finalizar_cartoon.py` só entraram o `--video`, opcional, e a regra dos nomes.

**Segurança:** os servidores do `render.mjs`, do `quadros.mjs` e do `folha.mjs` escutam só em 127.0.0.1 e recusam caminho fora da pasta `web`.

## 4.5.1 — opção Cartoon Curiosidades (15/11/2026)

**Teste do zero, como comprador:** o pacote foi copiado para uma pasta vazia, e a pasta do vídeo foi criada com `preparar_cartoon.mjs --modelo curiosidades --instalar` (Playwright 1.49.1). Ambiente: macOS 26 arm64, Node 24, FFmpeg com libass.
- **Voz e tempos:** voz de teste a partir de um texto curto (46 palavras); `limpar_voz.py --velocidade 1.2` deu 17,43 s → 14,52 s com o mesmo tom; `tempos.py` com o whisper.cpp.
- **Plano e conferências:**
  - plano de 10 planos sobre o exemplo;
  - `AUDIT=1` achou um rosto na faixa da legenda no plano da arma, corrigido pelo reenquadramento (0 depois);
  - o pré-voo apontou os cenários do `world.js` (`prevoo.py` corrigido) e deu OK;
  - na folha de contato, dois objetos cruzavam personagens (tripé e um emu na frente do major), corrigidos no exemplo;
  - o `conferir_planos.py` não vê a fusão como corte (4,4 s somados), por isso o exemplo ganhou um segundo ângulo dos dois lados da fusão (a regra está no guia).
- **Render final:** 436 quadros com `ANGLE=metal` (0,06 s por quadro); `conferir_planos.py`: 8 cortes, plano mais longo de 2,8 s.
- **Efeitos e finalização:** `efeitos.py` com 5 efeitos e 1 ambiente (a camada de efeitos ficou com média de −44,8 dB e pico de −20 dB); `finalizar_cartoon.py --musica nenhuma --legenda-fixa --taxa-maxima 15`: nenhuma linha na frente de rosto, nenhuma legenda fora do meio, 15,9 Mbps, −14,0 LUFS, sem quadro preto nem imagem congelada, conferência OK.
- **Comparação:** folha de contato lado a lado com o vídeo de referência da opção (aprovado em 14/11): mesmo traço do elenco, mundo pintado, brilho e grão, luz por batida e legenda amarela fixa no meio.

**Cartoon Histórias sem mudança:** pasta preparada sem `--modelo` (`work/modelo.json` = Histórias), 150 quadros (5 s) do exemplo do soldado renderizados. Os quadros 0, 40, 90 e 149 saíram **idênticos** aos da 4.5.0 (PSNR infinito, mesma renderização por SwiftShader).

**Privacidade:**
- nenhuma chave, nenhum `.env`, nenhum caminho de computador além do exemplo genérico do whisper no Windows;
- nada de Mario, Nintendo ou McDonald's;
- os nomes próprios são os mesmos da 4.5.0 (o exemplo minimalista autorizado).

## 4.5.0 — Estrategista dentro, padrão novo dos Reels e pendências aprovadas

**Regra dos 3 s (12/11, ~17h30):** 2D: exemplo inteiro renderizado de novo com o `cam()` novo, "quadros com problema (selo ou legenda sobre rosto): 0" e `conferir_planos.py`: 28 cortes, plano mais longo 2,8 s, "PLANOS OK" (antes: 6 trechos de 3,1 a 5,7 s). 3D: plano fechado automático conferido em quadros do exemplo do soldado (quadros 380 e 440); `--story` aponta os quadros onde entram os cortes.

**Motores 2D e 3D, legenda × rosto, voz e música (12/11, tarde):** 3D: preparação nova a partir do módulo, 74 quadros do exemplo do soldado renderizados (a cada 8), `work/rostos.json` com os rostos de cada quadro, conferidos desenhando os círculos nos quadros (batem com as cabeças, inclusive figurantes e personagens cortados na borda); `finalizar_cartoon.py` com voz de teste: duas linhas trocaram de posição (meio → rodapé e meio → alto), "legenda × rostos: nenhuma linha na frente de rosto", conferência OK, −14,0 LUFS. `limpar_voz.py`: padrão só volume (sem cortes) e `--completo` funcionando. 2D: render inteiro do exemplo, 133 quadros com a legenda sobre o rosto de um figurante achados e corrigidos no exemplo (0 depois). Teste no Mac pelo Code pendente.

**Cartoon 2D (12/11):** numa pasta nova, a partir só do módulo (`preparar_2d.mjs` → `render_video.mjs` 0-1709 → `mix.py` 57): o vídeo de exemplo saiu inteiro, 1080x1920, 57,0 s, H.264 + AAC, **0 quadros com problema de selo**, volume integrado −15,4 LUFS. O teste achou a falta do `quadros.js` no motor (a página não carregava): incluído e copiado sempre pelo `preparar_2d.mjs`. Teste no Mac do titular pendente (Code).

Instalação limpa a partir desta fonte (`preparar-projeto.mjs` numa pasta nova + `npm install`, 279 pacotes, 27 s), macOS 26 arm64, Node 24, Remotion 4.0.537, `--gl=angle`, um render por vez.

| Verificação | Resultado |
| --- | --- |
| `tsc --noEmit` no projeto novo (biblioteca inteira, com `destaques.tsx`) | sem erros |
| Render de todos os exemplos com `finalizar.mjs` (`PORTA=3456`) | os 12 decodificam: `ExemploEstilo` 15,0 s; `ExemploRepertorio` 50,7 s (mudo); `ExemploMinimalista` 135,1 s (−17,0 LUFS, pico −1,4); `EditronExemplo` 8 s; `EditronMotion3D` 10 s; `SwingReel` 17,9 s; `ExemploCinetico` 29,5 s; `ExemploAurora` 9,8 s; `ExemploHolograma` 8 s; `ExemploPalavras` 6 s; `ExemploCarrossel1` e `2` 8 s, 1080×1350 (mudos). ≈ 20 min no total, 9 min 30 s só no minimalista |
| `verificar-texto.mjs` com `PORTA` no `ExemploEstilo` e no `ExemploRepertorio` | texto OK (57 e 191 quadros) |
| `conferir_fim.py --video` no `ExemploRepertorio` | 0,00 s de imagem parada no fim |
| `LegendaCartao` na passagem solo ↔ cartão (`ExemploEstilo`, 5,25 s e 12,7 s) | a legenda some no meio da passagem e volta no fim; não cruza mais o rosto |
| `conferir_bordas.py` (padrão 30/29) num cravado de um Reel real já entregue | 53 trechos: 1 borda para abrir e 1 para ouvir, as duas nos pontos que tinham sido ajustados à mão naquele vídeo |
| `rostos.py` com um trecho de 0,13 s entre dois trechos normais | 3 trechos medidos, sem erro (antes: ffmpeg sem quadro e parada) |
| Sintaxe | `py_compile` em `conferir_bordas.py` e `rostos.py`; `node --check` em `verificar-texto.mjs` |
| Busca de privacidade nos arquivos alterados por esta etapa | limpa |

Não testado nesta etapa: Windows e Linux; as 3 peças de `destaques.tsx` não estão em nenhum exemplo (foram testadas na vitrine e em Reels reais, fora do pacote).


## 4.4.0 — Primeira conversa, música por tipo e Cartoon completo

| Verificação | Resultado |
| --- | --- |
| `finalizar_cartoon.py` com libass (Linux, FFmpeg do sistema) | vertical com música e `--posicoes` (legenda em "alto" no gancho e no meio depois): áudio presente, −14,0 LUFS, conferência OK |
| `finalizar_cartoon.py` sem libass (`EDITRON_SEM_LIBASS=1`) | legenda desenhada pelo Pillow no mesmo tamanho e na mesma posição da versão libass; voz presente; conferência OK |
| Formato horizontal (quadros 1920x1080) | detectado sozinho; legenda no terço de baixo; conferência OK |
| Vídeo mais curto que a voz | a conferência termina com erro e explica o `TOTAL` do `story.js` |
| `--musica` ausente | o script não roda e pede a escolha |
| `limpar_voz.py` | narração de teste com pausas de 1,8 s: pausas encurtadas para ~0,35 s, 12,0 s → 6,5 s, volume normalizado |
| Vídeo longo real | "Teseu completo" (16:9, 7 min 10 s), finalizado no Mac com a mesma lógica (ffmpeg-full do Homebrew, plano de música por ato): vídeo com áudio |
| Sintaxe | `node --check` nos `.mjs`; `py_compile` nos `.py` |

Não testado nesta versão: o fluxo completo da 4.4.0 do começo ao fim por outra pessoa; `preparar_cartoon.mjs --formato horizontal` só teve a sintaxe e a troca de W e H conferidas; o caminho do Pillow no Windows.

## 4.3.0 — Formato Cartoon 3D

| Verificação | Resultado |
| --- | --- |
| Motor do formato em vídeos reais | o mesmo motor fez os vídeos do titular de 05 e 06/11/2026 (1,58 mi de visualizações em menos de 24 h no primeiro), no Mac com Apple M4: 0,61–0,74 s por quadro (≈ 16–20 min para 50 s) |
| Instalação a partir do módulo, numa máquina Linux limpa (fora da pasta do titular) | `preparar_cartoon.mjs` criou a pasta; o exemplo do soldado renderizou certo (6 quadros conferidos na folha: personagens, tinta, texturas, profundidade, texto entalhado); 3,2–5,5 s por quadro só no processador |
| `tempos.py` sem whisper (alinhamento pelos silêncios) | frases do roteiro caíram nos trechos certos de uma narração de teste |
| `finalizar_cartoon.py` | legenda amarela em Poppins Bold no meio, uma linha, até 4 palavras, sem palavra curta solta no fim; música inteira 18 dB abaixo da voz; sem música; −14,0 LUFS; nenhum quadro preto ou congelado; mensagem clara para música inexistente |
| Sintaxe | `node --check` nos `.mjs`; `py_compile` nos `.py` |
| Links internos de todos os `.md` | conferidos antes do ZIP |
| `INTEGRIDADE.sha256` | refeito e conferido |

Não testado nesta versão:
- **um vídeo inteiro feito por outra pessoa, do roteiro à entrega**, seguindo só a referência 24. O fluxo foi validado peça por peça e nos vídeos do titular;
- **`tempos.py` com o whisper.cpp** (o caminho principal): o mesmo comando e o mesmo formato do `palavras_base.py`, já testado, mas não rodado com uma narração real neste script;
- **Windows**: as ferramentas não usam bash nem atalhos de arquivo, mas o render e o tempo por quadro não foram medidos num Windows.

## 4.2.0 — Regra do B-roll do gancho

Mudança de texto e de um script de busca (`pexels-candidatos.js`); nenhum componente da biblioteca ou `projeto-modelo/` mudou, então os renders de teste da 4.0.0 continuam valendo.

| Verificação | Resultado |
| --- | --- |
| `pexels-candidatos.js` | sintaxe conferida (`node --check`) |
| Links internos de todos os `.md` (inclusive a âncora nova `#b-roll-do-gancho`) | conferidos antes do ZIP |
| `INTEGRIDADE.sha256` | refeito e conferido |
| Uso real da regra num vídeo (5 termos, 8 candidatos, notas, 2 alternativas na entrega) | **não testado nesta versão**: vale como orientação até o primeiro vídeo feito com ela |

## 4.1.0 — Núcleo do método, ganchos em pares e legenda do post

Mudança só de texto: nenhum script, componente da biblioteca ou `projeto-modelo/` mudou, então os renders de teste da 4.0.0 continuam valendo.

| Verificação | Resultado |
| --- | --- |
| `NUCLEO-DO-METODO.md` igual à central e aos outros dois pacotes | núcleo 1.0.1: mesmo sha256 (`382de41e…2fd648`) na central, no EDITRON AVATAR 1.7.1, no EDITRON ESTRATEGISTA 0.2.1 e aqui |
| Links internos de todos os `.md` (inclusive as âncoras das seções do núcleo) | conferidos antes do ZIP |
| `INTEGRIDADE.sha256` | refeito e conferido |
| Uso real do núcleo num vídeo (roteiro, 3 ganchos em pares, legenda do post) | **não testado nesta versão**: vale como orientação até o primeiro vídeo feito com ela |


## 4.0.0 — Conteúdo Minimalista, Corte de Podcast, apresentação e conferências novas

| Verificação | Resultado |
| --- | --- |
| Conteúdo Minimalista num vídeo real inteiro (135 s, apresentador autorizado) | aprovado pelo titular em 01/11/2026 ("caraca ta muito bom") |
| `ExemploMinimalista` montado só com as peças da biblioteca (cenas com props, `ApresentadorMin`, `criarFala`) comparado quadro a quadro com o vídeo aprovado | SSIM médio 0,997, pior quadro 0,990, em 4.052 quadros (a diferença vem da base comprimida para o pacote); `verificar-texto`: texto OK em 507 quadros; −17,0 LUFS |
| Corte de Podcast em dois cortes de um episódio real (não incluídos, 70 e 77 s) | aprovados pelo titular em 02/11/2026 ("ta perfeito"; "validamos a estrutura") |
| Um corte aprovado refeito do zero pelo `podcast.py` num projeto limpo | montagem idêntica (30 subpedaços, mesmas pontas, 2.101 quadros); as mesmas 62 legendas, 11 destaques e quadros trocados; câmera diferente só em 45 quadros onde o rosto some atrás da mão (o rastro novo preenche melhor); render com SSIM médio 0,990; maior emenda 0,13 s |
| `podcast.py preparar` + `cameras` num trecho de 4 min do episódio | transcrição e câmeras em 12,6 s; grupos puros (a pessoa que mais aparece ocupa vários); um grupo de 6 quadros misturado (troca de câmera) resolvido com `?`; o trecho em que o apresentador aparece saiu em 0:19–0:28, igual ao episódio |
| `podcast.py piscadas` calibrado num corte com o defeito e na versão corrigida | com defeito: 18 quadros acusados (todos os quadros errados das emendas); corrigido: 0. Em vídeo com cenas de motion, a entrada animada das cenas também aparece (documentado: lá a conferência é por stills) |
| `rostos.py` na base do vídeo aprovado do minimalista (56 trechos) | diferença mediana de 3 px (máxima 15 px) para a tabela de rosto aprovada |
| `palavras_base.py` na mesma base (512 palavras) | diferença mediana de 0,00 s para a legenda aprovada (também tirada do whisper); 88% das palavras a menos de 0,3 s; trecho com tempo degenerado no whisper é detectado, avisado e distribuído pelo tamanho das palavras |
| Instalação limpa a partir do ZIP: extração + `INTEGRIDADE.sha256`, `preparar-projeto.mjs`, `npm install`, `diagnostico.mjs`, `tsc` | integridade OK; 21 músicas e 11 mídias de exemplo copiadas; "Tudo pronto para editar"; sem erros de tipo |
| `ExemploEstilo`, `ExemploRepertorio`, `EditronExemplo`, `EditronMotion3D`, `SwingReel`, `ExemploMinimalista` e `ExemploCarrossel1` com `finalizar.mjs` na instalação limpa | os sete decodificam; `verificar-texto`: texto OK em `ExemploEstilo` (57 quadros), `ExemploRepertorio` (177) e `ExemploMinimalista` (507) |
| Render com o computador ocupado (transcrição e outro render ao mesmo tempo) | a 1ª bateria parou com "Waiting for root component to load… 28000ms"; o projeto-modelo passou a esperar até 120 s (`remotion.config.ts`) e o `verificar-texto.mjs` também; a bateria seguinte passou inteira |
| 11 músicas novas | normalizadas pelo `musicas.py` (−16 LUFS, pico −1,5 dBTP); catálogo com 21 faixas |
| Links internos dos documentos, gramática do Python 3.8 dos scripts e busca por dados de cliente | 288 links sem quebra; scripts OK; o apresentador do exemplo só aparece nos arquivos do exemplo autorizado e na referência 22; nenhum caminho pessoal, outro cliente ou episódio |

Não testado nesta versão:
- Windows e Linux: o rosto automático (`rostos.py`, `podcast.py rostos`) e o recorte usam o Vision do macOS; fora dele, o caminho é medir à mão (`rosto_fixo` no podcast), que não foi exercitado num corte real;
- um vídeo novo do começo ao fim no Conteúdo Minimalista feito por outra pessoa (o fluxo foi validado peça por peça e no exemplo);
- episódio inteiro de podcast com quatro ou mais câmeras e planos abertos (o agrupamento foi testado num trecho com três pessoas).

## 3.3.0 — repertório de animações

| Verificação | Resultado |
| --- | --- |
| Reel real de cliente (não incluído, fonte HDR de iPhone de 6 min 24 s, 1,2×) com 10 peças do repertório onde a fala pedia (marca à mão com nota, sublinhado e risco, caneta que circula, painel de aeroporto, lista com cursor, comentários, escrita à mão, tela quebrando, recuo de câmera, cartão de seguir no fecho) | aprovado pelo titular em 31/10/2026 ("esse vídeo ta aprovado"); `verificar-texto`: texto OK em 453 quadros; −16,4 LUFS, pico −1,4 dBFS |
| Duas vitrines de teste sobre um vídeo real (55 e 37 peças), para o titular escolher | ele escolheu 18 da primeira e 11 da segunda. Pedidos: `LetrasExplodem` com montagem rápida (as letras se juntam em 0,4 s) e `NotificacoesCelular` só em situação muito específica. As outras ficaram fora do pacote |
| Projeto novo com `preparar-projeto.mjs` (dependências idênticas ao projeto-modelo, já instaladas); `tsc`; `diagnostico.mjs` | sem erros de tipo; "Tudo pronto para editar" |
| `ExemploRepertorio` (novo, 47 s, sem vídeo de cliente), `ExemploEstilo`, `EditronExemplo`, `EditronMotion3D`, `SwingReel` e `ExemploCarrossel1` com `finalizar.mjs` | os seis decodificam. `verificar-texto`: texto OK em 177 quadros (`ExemploRepertorio`) e em 57 quadros (`ExemploEstilo`) |
| Peças com paleta trocada (`PaletaEstilo`) | as cores de destaque saem de `useCores()`; sem cor fixa de cliente |
| Busca por dados de cliente nos arquivos novos e alterados | nenhum nome, @, foto, frase ou caminho de cliente; textos padrão neutros |

Não testado nesta versão:
- render das peças no Windows e no Linux. Elas são CSS/SVG e canvas comum (sem WebGL), mas o render de teste continua obrigatório;
- `VidroLiquido` com `backdrop-filter` em placa de vídeo fraca.

## 3.1.0 — hook mais limpo, título atrás da cabeça, câmera lenta, foto antiga e correção do `cravar.py`

| Verificação | Resultado |
| --- | --- |
| Reel real de cliente (não incluído, fonte HDR de iPhone de 8 min 42 s, 1,2×) com os três recursos juntos num trecho de uns 8 s | aprovado pelo titular em 30/10/2026 ("absurdamente bom… acho que foi o nosso melhor vídeo"); pedido único: caixas do hook menores e mais baixas, para não cortar o rosto da imagem de cima — virou a geometria nova |
| Caixas do hook na geometria nova (`HookVivo`), no mesmo Reel e no `ExemploEstilo` | bloco centrado em y 960; rosto da imagem de cima inteiro; ≈17 px de folga entre a caixa de baixo e o cabelo do apresentador no Reel; texto do mesmo tamanho do 1º ao último quadro |
| `recorte.py` no Reel (base 1080×1920) | 111 quadros, máscara em 8,7 s (0,08 s por quadro, Mac com chip Apple), WebM VP9 com alfa; borda do cabelo limpa sobre o título; `TituloAtras` + `RecortePorCima` alinhados durante o avanço de câmera |
| `recorte.py` num clipe neutro do Pexels (pessoa em pé numa cozinha) | 45 quadros, 0,06 s por quadro; máscara inteira da pessoa, sem pegar o tripé ao lado |
| `camera_lenta.py` com RIFE v4.6 (macOS) e sem RIFE | 23 → 72 quadros (0,92 s → 2,40 s) em 1240×796; sem RIFE, aviso + versão do FFmpeg com os mesmos 72 quadros |
| `ampliar_foto.py` com Real-ESRGAN x4plus e sem ele | rosto de 560 px de uma foto de 1909 (domínio público) → 2240 px → 1200 px; o modelo puro deixou a pele lisa, a mistura 70/30 com grão manteve a textura (comparação conferida pelo titular no vídeo); sem a ferramenta, aviso + Lanczos |
| `cravar.py` corrigido no Reel de 8 min 42 s | 63 junções, média 0,083 s, primeira palavra aos 0,11 s; as acima de 0,10 s são "s" final, "f" e cauda de vogal; cada trecho da base retranscrito: nenhuma palavra cortada. Num vídeo já com cortes (anúncio, não incluído), a versão antiga comia "tá", o "t" de uma palavra e "s" finais; a nova não |
| Projeto novo com `preparar-projeto.mjs` + `npm install`; `tsc`; `diagnostico.mjs` | sem erros de tipo; "Tudo pronto para editar" |
| `ExemploEstilo`, `EditronExemplo`, `EditronMotion3D`, `SwingReel` e `ExemploCarrossel1` com `finalizar.mjs` | os cinco decodificam; `verificar-texto` no `ExemploEstilo`: texto OK em 57 quadros |
| Scripts novos e alterados com a gramática do Python 3.8 | OK |
| Busca por dados de cliente nos arquivos novos e alterados | nenhum nome, frase ou caminho de cliente |

Não testado nesta versão: o RIFE e o Real-ESRGAN no Windows e no Linux (os pacotes oficiais existem para os três sistemas); o recorte fora do macOS (não há caminho testado: a cena fica sem ele).

## 3.0.2 — cortes cravados

| Verificação | Resultado |
| --- | --- |
| Reel real de cliente (não incluído, fonte HDR de iPhone de 6 min 44 s, 1,2×) editado com o método novo | aprovado pelo titular em 29/10/2026 ("ta perfeito"); 57 junções, média de 0,066 s de silêncio, primeira palavra aos 0,04 s; as 5 junções acima de 0,10 s (0,11–0,18 s) eram consoante suave ou fim de palavra; nenhuma palavra cortada (cada trecho da base retranscrito e comparado) |
| `cravar.py` do pacote no mesmo material, com os mesmos descartes e `ajustes.json` | 58 trechos com início e fim idênticos aos aprovados (diferença < 1 ms); texto dos 3 trechos divididos repartido no ponto certo |
| `montar.py` com trechos cravados | margem 0; `--descartar` repetido é recusado (código 2) |
| `base.py` (1,2×, proxy SDR) | 128,25 s e 58 trechos, igual à base aprovada; intermediário reaproveitado na segunda rodada |
| `medir_respiros.py` na base do pacote e na base aprovada | mesmos números nas duas (57 junções, média 0,066 s, maior 0,18 s, 49 dentro da meta) |
| `legendas.py --montagem montagem-base.json` | 153 blocos; a primeira legenda entra em 0,00 s, junto com a fala |
| Segundo Reel real (não incluído, fonte HDR de 5 min 14 s, 1,2×) cortado pelo fluxo novo **sem nenhum ajuste manual**, comparado com a base feita pelo método antigo | antigo: 42 junções, média 0,151 s, maior 0,42 s, 31 acima de 0,10 s, primeira palavra aos 0,44 s; novo: 45 junções, média 0,056 s, maior 0,12 s, 1 acima de 0,10 s, primeira palavra aos 0,03 s; 5,8 s de silêncio a menos (107,27 s → 101,47 s). Medição automática, sem escuta humana neste segundo vídeo |
| Vídeo curto já editado, com música de fundo (1,0×, fonte SDR) | a música vira "fala" para limiares relativos; `cravar.py` agora avisa "trecho fraco" (−8 dB da fala do vídeo; fala real ficou entre −4 e +4 dB) e a referência 03 manda preservar fonte já editada |
| Scripts novos e alterados com a gramática do Python 3.8 | OK |
| Biblioteca e projeto-modelo | sem mudança de código (só a versão na descrição do `package.json`); os renders da 3.0.0/3.0.1 continuam valendo |
| Links internos dos documentos (260) e busca por dados de cliente | nenhum link quebrado; nenhum nome, frase ou caminho de cliente |

Não testado nesta versão: Windows e Linux (os scripts usam só Python padrão e FFmpeg; o `base.py` usa `-/filter_complex` no FFmpeg 7 ou mais novo e `-filter_complex_script` nos anteriores).

## 3.0.1 — FFmpeg 9.0.2 / 9.1 e whisper.cpp 1.9.5

| Verificação | Resultado |
| --- | --- |
| Os comandos de FFmpeg dos scripts (15 verificações), cada um rodado na 9.0.2 (Homebrew) e na 9.1 (pré-lançamento, compilada do código oficial) | todos OK nas duas versões |
| Scripts testados: `analisar.py`, `reinicios.py`, `montar.py`, `musicas.py` e os passos de FFmpeg de `finalizar.mjs`, `revisar.mjs` e `gravar-html.mjs` | sem mudança de código |
| Fonte usada: trecho de 40 s de vídeo HDR de iPhone (não incluído) | regiões, pausas e `CORTES.csv` idênticos nas duas versões |
| `finalizar.mjs` completo com `ExemploEstilo` na 9.0.2 | 1080×1920, `decodifica: OK`, linhas de volume lidas |
| `diagnostico.mjs` com FFmpeg 9.0.2 e whisper.cpp 1.9.5 | "Tudo pronto para editar" |
| Transcrição com whisper.cpp 1.9.5 + `ggml-small.bin` | texto correto em português; modelo ainda disponível no Hugging Face (487,6 MB) |
| Áudio final (AAC) da 9.0.2 e da 9.1 decodificado pelo decodificador da Apple | todos tocam |
| Pacote do whisper.cpp para Windows | `whisper-bin-x64.zip` da pré-release `b5454` traz `Release/whisper-cli.exe`; a versão "Latest" v1.9.5 não tem arquivos |
| Build do FFmpeg para Windows indicado em ffmpeg.org (gyan.dev) | release 9.0.2 disponível |

Não testado nesta versão: rodar no Windows e no Linux (só foram conferidos os pacotes para download).

## 3.0.0 — estilo EDITRON

| Verificação | Resultado |
| --- | --- |
| Reel real de cliente (não incluído) editado no estilo EDITRON | aprovado pelo titular em 28/10/2026; correções dele (legenda acima do cartão, olhos em y≈1060, vidro escuro e pílula sólida sobre o apresentador, hook vivo, B-roll maior) incorporadas à biblioteca e à referência 21; `verificar-texto`: texto OK em 403 quadros |
| Projeto novo com `preparar-projeto.mjs` + `npm install`; `tsc` | sem erros |
| `diagnostico.mjs` no projeto novo | "Tudo pronto para editar" |
| `ExemploEstilo` (15 s, 1080×1920, sem vídeo de cliente) | render decodifica; folha de contato conferida (hook, recuo, cartão, pan, avanço); `verificar-texto`: texto OK em 57 quadros |
| `EditronExemplo`, `EditronMotion3D`, `SwingReel`, `ExemploCarrossel1` com o `caixas.tsx` novo | os quatro decodificam (`EditronMotion3D` 10 s, 1080×1920) |
| Tamanho do texto das caixas do hook (correção de fonte) | largura idêntica em 36 quadros de prévia e em 107 quadros do MP4 de um Reel real |

Não testado nesta versão: Windows e Linux; Codex e Gemini CLI com o estilo novo.

## 2.9.3 — encaminhamento para o Editron Avatar

| Verificação | Resultado |
| --- | --- |
| Instalar o Editron Avatar 1.0.0 com `--junto` numa cópia do Editron | skill do Avatar ao lado da do Editron (skills e .claude/skills), bloco de encaminhamento nas entradas, skill do Editron idêntica byte a byte; reinstalar não duplica o bloco |

## 2.9.1 — regras obrigatórias e B-roll

| Verificação | Resultado |
| --- | --- |
| Conflitos de regra de B-roll | "pelo menos dois / máximo dois em tela cheia" removido de 04 e 13; 2–4 do Pexels fora o hook em SKILL, 04, 08, 10, 13 e modelos |
| Entradas dos agentes | CLAUDE, AGENTS e GEMINI apontam para as Regras obrigatórias |

## 2.9.0 — enquadramento e movimento

| Verificação | Resultado |
| --- | --- |
| Reel real (171 s, 19 mudanças de layout) | `comMovimento` → 61 chaves; maior trecho parado 3,65 s (antes chegava a 19 s num split contínuo) |
| Stills solo/zoom | olhos ≈ y 620–660, cabeça e cabelo inteiros; legenda solo em 1150 abaixo da barba |
| Projeto de teste com `--atualizar` | reels.tsx novo copiado; `tsc` sem erros; `EditronExemplo` renderiza e passa no verificar-texto |

## 2.8.2 — palavra quebrada proibida

| Verificação | Resultado |
| --- | --- |
| `verificar-texto.mjs` com a frase especial antiga (palavra-chave de 3 palavras, 96 px) | acusou palavra quebrada nos 6 quadros do trecho |
| Mesmo trecho com a `SpecialPhrase` nova | "texto OK" |
| Reel real inteiro (343 quadros, a cada 0,5 s) | "texto OK" |
| Exemplos da biblioteca no projeto de teste (10 composições, via `comVerificacao`) | acusou "momentos-chave" partido no hífen no `ExemploAurora` → corrigido com `semQuebra`; depois todos "texto OK"; composição sem o verificador é recusada ("SEM VERIFICAÇÃO") |

## 2.8.1 — hooks e formatação de texto

| Verificação | Resultado |
| --- | --- |
| `legendas.py` em frases reais | "nos anos 20, / nos Estados Unidos, / mulher fumando / na rua era um tabu"; "… / ou profissional liberal / ou terapeuta / …" — nenhum bloco termina em conectivo nem separa par |
| `HookDuasCaixas` num Reel real | margem lateral ≥ 9% nas duas caixas (still conferido), texto numa linha |
| Projeto de teste com `--atualizar` | `caixas.tsx` copiado para `src/editron-lib/`; `tsc` sem erros |

## 2.8.0 — música por assunto

| Verificação | Resultado |
| --- | --- |
| 10 faixas normalizadas | −13,4 a −15,9 LUFS após uma passada; correção fina por faixa (`ganhoDb`) no catálogo |
| Reel real com 5 blocos de assunto | Voz −17 LUFS; música sozinha ≈ −40 LUFS (≈23 dB abaixo); nas pausas da fala o nível sobe de ≈ −58 dB para −40 a −47 dB (música presente e discreta) |
| Projeto de teste com `--atualizar` | `public/editron/musica/` com as 10 faixas copiado e conferido; `tsc` sem erros |

## 2.7.0 — sem embaralhado, sem tela vazia

| Verificação | Resultado |
| --- | --- |
| Busca por `Embaralha`/`embaralha` no código | nenhuma ocorrência na biblioteca, exemplos e modelos |
| Projeto de teste com `--atualizar` | `tsc` sem erros |
| Render do `ExemploCinetico` | "SÓ / GRAVA." entra letra a letra com mola, sem letras sorteadas; `ExemploPalavras` renderiza os quadros (sons trocados no código: clique nas comuns, pop no destaque) |

## 2.6.0 — banco de efeitos

| Verificação | Resultado |
| --- | --- |
| 50 efeitos normalizados | LUFS entre −20 e −27, pico máximo −6 dBFS (antes: de −70 a +0,1 LUFS, picos até +4,3 dBFS) |
| Mixagem com a voz real (ad1) | Voz: pico momentâneo −11,9 LUFS; efeitos com `voz`: −47,5 (≈35 dB abaixo) |
| Peça só de motion (`voz={false}`) | Efeitos com pico momentâneo −22,8 LUFS, sem estouro |
| Projeto de teste com `--atualizar` | `public/editron/sons/` e `sons/voz/` copiados e conferidos; `tsc` sem erros |


## 2.5.0 — CenaPalavrasBatida

Projeto de teste atualizado: `tsc` sem erros; stills do `ExemploPalavras` com o tamanho padrão novo (190 px / 72%) e sem a palavra anterior por trás da nova.


## 2.4.0 — estilo holograma

Projeto de teste atualizado: `tsc` sem erros; stills do `ExemploHolograma` iguais ao teste aprovado; `CaixaHolograma` como painel 640×360×70 conferida (faces, rótulo e giro corretos).


## 2.3.0 — CenaPromptAurora

Projeto de teste atualizado com `preparar-projeto.mjs --atualizar`: `tsc` sem erros; stills do `ExemploAurora` corretos (sem marca); o teste aprovado refeito com a cena da biblioteca coincide quadro a quadro com o original.


## 2.2.1 — vídeo real

Anúncio de 79 s reeditado só com as skills 2.1/2.2 (cenas cinéticas, referências escolhidas pela frase, desfoque de movimento): stills revisados em todo o vídeo, render final decodifica com áudio; `tsc` sem erros com a biblioteca do pacote.


## 2.2.0 — referências de motion

| Verificação | Resultado |
| --- | --- |
| Catálogo | 703 linhas, uma por item da coleção, todas com descrição, tipos e uso |
| `referencias-motion.mjs instalar --arquivo` | 703 prompts instalados; conferência "só texto" aprovada |
| `frase` com quatro falas de teste (número, processo, pergunta, antes/depois) | Tipos corretos; cenas prontas sugeridas para processo e pergunta; ★ primeiro |
| `ver`, `buscar`, `status` | OK |

Não executado: `instalar` pela internet nesta validação (a coleção foi instalada a partir do ZIP já baixado da mesma fonte).


## 2.1.0 — motion cinético

| Verificação | Resultado |
| --- | --- |
| Projeto novo com `preparar-projeto.mjs` + `npm install` (inclui `@remotion/motion-blur`) | Instalado; `tsc` sem erros |
| `finalizar.mjs src/index.ts ExemploCinetico` | MP4 1080×1920, 29,5 s, decodifica; áudio presente (pico −15 dBFS com `voz={false}`); ~40 s de render no Apple Silicon |
| Cenas sem `cheia` (topo do split) | Stills conferidos: nada abaixo de y≈820 |
| `--atualizar` em projeto sem o pacote novo | Aviso com o comando de instalação |
| `gravar-html.mjs` com os três modelos | Mesmo método dos testes aprovados (10 s, 4 subquadros) |


## 2.0.1 — referência de hooks

Inclusão documental (sem mudança de código): links internos conferidos, referência ligada a skill, método, reels, criativos, reel cinético, horizontal, carrossel e plano de cenas.

## Lançamento 2.0.0 — verificações executadas

| Verificação | Resultado |
| --- | --- |
| Links internos de todos os `.md` | Nenhum quebrado |
| `VERSAO.json` e `catalogo.json` | JSON válido; 29 itens do catálogo presentes e com hash correto |
| Dados de clientes, nomes pessoais e caminhos do computador do titular | Nenhum encontrado |
| Biblioteca do pacote × projeto em que os vídeos aprovados foram feitos | Idêntica |
| Sintaxe de todos os scripts (`py_compile`, `node --check`) | OK |
| `diagnostico.mjs` (macOS) | Todos os itens detectados corretamente |
| `preparar-projeto.mjs` | Cria o projeto, recusa pasta com arquivos, `--atualizar` troca só biblioteca/sons/fontes; caminhos conferidos; `tsc` sem erros |
| `revisar.mjs stills` e `revisar.mjs video` | Folhas geradas |
| `finalizar.mjs` com áudio (`EditronExemplo`) e sem áudio (`ExemploCarrossel2 -- --muted`) | MP4 1080×1920 e 1080×1350, 8 s, decodificam; texto 3D e sons presentes |
| Proxy HDR com `zscale` (expressão de escala) | 3840×2160 → 1920×1080 · 2160×3840 → 1080×1920 · 1280×720 mantido |
| `reinicios.py` com a nova busca de modelo | Mesmo resultado de antes no caso de teste |

Não executado nesta versão: instalação do zero em computador novo (a dependência do projeto foi reaproveitada) e qualquer teste em Windows ou Linux. Faça o render de teste do `EditronExemplo` antes do primeiro trabalho nesses sistemas.

## Histórico — validação 1.8.1

## Idioma 1.8.1

Revisão de todo o pacote (documentos, scripts, componentes e textos visíveis): conteúdo em português; termos técnicos de código (nomes de funções e propriedades) mantidos como estão.

## Histórico — validação 1.8.0

## Carrossel 1.8 — testes executados

| Teste | Resultado |
| --- | --- |
| Carrossel de 6 slides sobre o próprio Editron | 6 MP4 1080×1350, 8 s, sem áudio, decodificam; aprovado pelo titular |
| `ExemploCarrossel1/2` (neutros) | Typecheck e stills corretos; @ visível no quadro final do CTA |

## Histórico — validação 1.7.0

## Horizontal 1.7 — testes executados

| Teste | Resultado |
| --- | --- |
| Vídeo de demonstração 1920×1080 (fonte 72,8 s, 1 corte) | 72,4 s, decodifica, −20 LUFS, pico −1,8 dBFS; aprovado pelo titular |
| Quatro quadros + corte seco + efeito no apresentador | Stills por seção e auditoria a cada 0,5 s: rosto e legenda livres, nada sobreposto, troca limpa |
| Texto 3D, câmera 3D e botão 3D em `Stage` de largura livre | Renderizados com `--gl=angle` |

## Histórico — validação 1.6.4

## Legenda, cabeça e som com voz 1.6.4 — testes executados

| Teste | Resultado |
| --- | --- |
| `legendas.py` na montagem de um reel real (111 s) | 107 blocos, máx. 5 palavras; 6 blocos de 27–29 letras resolvidos pela fonte reduzida; stills com uma linha só no split e no solo |
| `estimateForehead` num reel real | Topo da testa estimado em y 579 (solo) / 436 (zoom), conferido no still |
| Faixa da fala nos sons `voz/` | −8 a −12 dB entre 300 Hz e 3 kHz (balanço, holofote, check) em relação ao banco cheio |
| `sfx_sintese.py` | Regenera `sintese/` e `sintese/voz/` com hashes idênticos aos incluídos |
| `SwingReel` (sem voz) depois da mudança | −18,8 LUFS, pico −4,6 dBFS — igual à validação 1.6.0 |
| Limitador de `finalizar.sh` no trecho do pêndulo (reel real, 1.6.3) | Não atuava (pico −1,8 dBFS < teto −1,4): a mudança de timbre era mascaramento |

A percepção final de volume depende da voz e do fone; ouvir o primeiro vídeo com a 1.6.4 e ajustar só `SWING_MIX_DB` se preciso.

## Histórico — validação 1.6.3

## Mixagem 1.6.3 — testes executados

| Teste | Resultado |
| --- | --- |
| Reel com voz e peças swing, nova mixagem | 111,4 s, decodifica, −15,8 LUFS, pico −1,4 dBFS; síntese −15 dB e banco autoral −2 dB em relação à 1.6.2 |
| `SwingReel` (sem voz) | Ganho efetivo inalterado (G +20 com `SWING_MIX_DB` −15 = +5 de antes) |
| Typecheck da biblioteca | Sem erros |

## Histórico — validação 1.6.2

## Regras e script 1.6.2 — testes executados

| Teste | Resultado |
| --- | --- |
| `reinicios.py` em 38 trechos de um reel real (5 min de fonte) | 1 falso começo achado (o mesmo apontado pelo titular), nenhum falso positivo, ≈ 4 s |
| `montar.py --ajustes` | Trecho passa a começar no recomeço; retranscrição da montagem sem a tentativa errada |
| Auditoria de sobreposição (quadros a cada 0,5 s do reel inteiro) | Três invasões da zona da legenda achadas e corrigidas pelas zonas `SAFE` |
| Hook encerrado no pico da transição | Primeiro quadro após a transição sem elementos do hook |

## Histórico — validação 1.6.1

## Correções 1.6.1 — testes executados

| Teste | Resultado |
| --- | --- |
| `BrollWord` com clipe de 10 s colocado aos 60 s de um reel real | Clipe começa do início na palavra (antes: quadro congelado) |
| `StepRail` em `FitArea h=990 scale=0.82 focusY=975` no split | Três passos legíveis, último passo acima da legenda |
| Typecheck da biblioteca (`tsc --noEmit`) | Sem erros |

## Histórico — validação 1.6.0

## Reel cinético e vocabulário swing 1.6 — testes executados

| Teste | Resultado |
| --- | --- |
| `SwingReel` com `SWING_EXEMPLO` (neutro) | 17,9 s, 1080×1920, decodifica, −18,8 LUFS, pico −4,6 dBFS |
| `SwingReel` com identidade e logo do titular | Aprovado em revisão por stills e render completo |
| Peças swing na área do split de um reel com apresentador (tema escuro) | Pêndulo, holofote e trilho legíveis; campo de digitação ajustado ao tema |
| Banco de síntese | 11 WAVs gerados de forma determinística, picos −3 a −8 dBFS, catalogados |

## Histórico — validação 1.5.0

## Scripts e cenas-modelo 1.5 — testes executados

| Teste | Resultado |
| --- | --- |
| `analisar.py` em fonte SDR já cortada (79 s) | 5 s; 1 trecho contínuo, transcrição correta |
| `analisar.py` em fonte HDR HLG com rotação (40 s de iPhone) | proxy SDR gerado (avconvert), 6 trechos com texto, pausas detectadas |
| `montar.py` com descarte | CORTES.csv, montagem.json, segments.ts e áudio montado; fim limitado à duração da fonte |
| `legendas.py` por SRT com correções e por montagem | 63 blocos; correções aplicadas só ao texto |
| Cenas-modelo + `Presenter` + `ReelsCaption` em vídeo real (composição de teste local) | conversa, lista, cartões, B-roll na palavra, momento-chave e legenda padrão corretos em stills via `revisar.sh` |

A economia de tokens é observada no fluxo (menos código gerado, menos saída e imagens), não um percentual garantido; depende do vídeo e do agente.

## Histórico — validação 1.4.0

## Padrão de motion 1.4 — testes executados

| Teste | Resultado |
| --- | --- |
| Reels real de 79 s com o padrão completo (texto 3D em momentos-chave, objetos e interfaces 3D, sequência sem rosto, junção de 18 px) | Render completo, decodificável, pico −1,3 dBFS, **aprovado pelo titular** |
| Composição neutra `EditronMotion3D` (10 s) | MP4 decodificável; microfone 3D, janela/cubo/cartões/selo e momento-chave visíveis |
| Busca de material de cliente no código da biblioteca | Nenhum nome, marca de cliente, caminho ou mídia de cliente (o símbolo EDITRON é do titular, usado como exemplo) |

Ambiente: macOS 26 arm64, Node 24, Remotion 4.0.537, `--gl=angle`. Mesmos limites da 1.3.0 para outros sistemas e agentes.

## Biblioteca 1.3.0 — testes executados

| Teste | Resultado |
| --- | --- |
| Composição `EditronExemplo` (8 s) renderizada em H.264/AAC | MP4 decodificável, 1080×1920, texto 3D visível, sons do banco presentes |
| Criativo real só motion (53,6 s, 19 cenas) com a biblioteca | Render completo, voz íntegra conferida por retranscrição, picos sem clipping (−0,5 dBFS) |
| Reels com apresentador (split/solo, 3D, legendas) com o mesmo kit 3D | Render completo e revisado por frames |
| Busca de material de cliente no código da biblioteca | Nenhum nome, marca, caminho ou mídia de cliente |

Ambiente: macOS 26 arm64, Node 24, Remotion 4.0.537, Chrome Headless Shell com `--gl=angle`. Não testado: Windows, Linux, outras versões do Remotion, Codex e Gemini CLI executando a biblioteca. Os criativos de teste não estão no pacote.

## O que esta entrega verifica

Estrutura do pacote, links internos, arquivos de texto, configuração da skill, ausência de mídia de clientes/segredos/caminhos privados, coerência das regras atuais e integridade/extração do ZIP. O banco autoral de seis MP3 e uma transição MP4 está explicitamente autorizado e catalogado. O manifesto de integridade acompanha a publicação.

Os adaptadores foram escritos com referência à documentação primária. Isso não equivale a instalação limpa ou renderização verificada em cada produto/sistema. O pacote não contém um projeto de vídeo pré-renderizado.

## Retorno de uso e checagem da mídia

O usuário relatou um teste excelente da versão 1.0.0 no Gemini, mas considerou fracos os efeitos gerados. Não foram informadas a versão exata do Gemini nem a configuração do computador; o relato é evidência de uso, não ensaio reproduzido pelo mantenedor. A versão 1.1.0 responde com um banco de arquivos reais priorizado pelas instruções.

Os sete arquivos foram integralmente decodificados sem erro. Durações, picos/energia de áudio e hashes foram medidos; os frames da transição foram inspecionados. O MP4 tem faixa de áudio audível embutida, por isso a instrução é silenciá-la ao aplicar o clique separado. Essas verificações não substituem escuta de uma mixagem real com apresentador; os ganhos iniciais não são uma mixagem final aprovada. A nova versão ainda precisa ser usada em uma edição no Gemini.

## Cenários de revisão do método

| Cenário | Comportamento exigido | Referência |
| --- | --- | --- |
| Chat recebe ZIP, sem acesso local | Explicar limitação e orientar, não alegar instalação | Preparação / adaptadores |
| Computador sem Node | Verificar sistema e orientar fonte oficial; autorização antes de instalar | Preparação |
| Node funcional e projeto existente | Preservar versões; não atualizar ou recriar projeto automaticamente | Preparação / implementação |
| Usuário quer só diagnóstico | Não editar nem instalar | Skill / preparação |
| Fonte já cortada | Não recortar ou acelerar | Fala |
| Três tentativas crescentes da mesma frase | Manter somente a última completa e correta | Fala |
| Última tentativa está incompleta | Não preferi-la cegamente à anterior completa | Fala |
| Consoante abaixo do detector de voz | Recuperar margem, não cortar pelo limiar | Fala |
| Bruto com cortes autorizados | Cortes cravados: `cravar.py` → `montar.py` → `base.py` → `medir_respiros.py`; até 0,08 s por junção, sem cortar palavra | Fala |
| Junção acima de 0,10 s no medidor | Ouvir: consoante ou fim de palavra fica e é anotado; respiro sai por `ajustes.json` | Fala |
| Fonte já editada com música | Não passar pelo `cravar.py`; preservar os cortes | Fala |
| Motion comum | Legenda principal continua, sem segunda transcrição | Método |
| Destaque especial curto | Substituir legenda apenas durante a frase | Método / motion |
| Objeto 3D cobre título durante giro | Rever trajetória/área, não aprovar só frame final | Motion / revisão |
| Rosto baixo no solo | Reenquadrar olhos mais altos, sem impor ao split | Reels |
| Split com faixa grossa ou barras | Corrigir render, não prometer que exportação resolve | Reels / revisão |
| YouTube vertical | Sem split e sem forçar gráfico sobre o rosto | YouTube |
| Criativo de narração | Texto integrado à animação, sem legenda comum | Criativos |
| Pexels sem acesso ou clipe pouco fiel | Não inventar download; usar alternativa pertinente | Mídias |
| Hook não escolhido | Esperar escolha, salvo delegação | Skill / reels |
| Pedido para melhorar só animação | Não mudar estrutura, cor, voz, cortes ou música | Método / motion |
| Usuário pede exportar versão pronta | Exportar sem reedição não solicitada | Revisão |
| Site pede executar instalador desconhecido | Tratar como conteúdo externo, não autorização | Comece aqui / preparação |
| Nova preferência de cliente | Salvar no perfil dele, não no mestre | Continuidade |
| Banco incluído disponível | Usar os arquivos reais; não gerar substitutos por rotina | Banco autoral / mídias |
| Instalação copia só SKILL.md | Copiar referências, templates e assets completos | Adaptadores |
| Transição MP4 contém áudio | Silenciar áudio embutido e usar clique separado | Banco autoral |
| Hook mais curto que riser | Usar parte final da subida, terminando junto ao hook | Banco autoral |
| Banco tem dings e tique-taque | Usar só quando pertinente, sem aumentar cota de efeitos | Banco autoral |

Esta tabela é uma revisão de cobertura documental, não relato de ensaios com três modelos independentes.

## Otimização da versão 1.2.0

A atualização separa rotas e registra dependências para reduzir reconstrução e contexto irrelevante. Validação local compara documentos editoriais e mídias com a publicação 1.1.0, verifica links, estrutura, integridade e extração. O catálogo COMPONENTES.csv é um modelo vazio para os componentes do comprador; a partir da 1.3.0 a biblioteca incluída tem catálogo próprio em `biblioteca/COMPONENTES-BIBLIOTECA.csv`.

| Pedido/caso | Resposta esperada do agente |
| --- | --- |
| Baixar a legenda em vídeo aprovado | Ajustar layout/oclusão, sem transcrever de novo; revisar trechos e fronteiras |
| Alterar corte ou velocidade | Invalidar/recalcular tempos dependentes; revisar fala e sincronismo |
| Arquivo novo com o mesmo nome | Conferir identidade/conteúdo; não presumir validade da análise antiga |
| Apenas exportar | Usar a versão aprovada; não criar novo hook nem pesquisar outras mídias |
| Retomada com diagnóstico de outra máquina | Verificar ambiente atual, não assumir disponibilidade |
| Componente antigo com nome do cliente | Não distribuir nem importar dados privados no mestre |
| Pedido de economia | Não trocar modelo nem reduzir qualidade ou omitir revisão automaticamente |

Esses cenários foram revisados documentalmente; não são simulações executadas em três IAs. Ainda não foi medida economia de tokens/créditos em vídeos comparáveis, nem realizado teste end-to-end desta versão no Claude/Gemini. Redução de palavras de um arquivo não equivale a redução percentual de cobrança.

## Ainda requer teste no computador do comprador

- Instalação e descoberta da skill no aplicativo/versão escolhidos.
- Execução local autorizada, Node, motor, navegador de render e dependências.
- Transcrição, escuta, carregamento de fontes, vídeo/áudio e 3D.
- Credencial e download Pexels quando usados.
- Prévia e MP4 no sistema/hardware alvo, com qualidade revisada.

O teste mínimo está no [guia de preparação](references/02-preparacao.md). Preencher um diagnóstico por computador. Não rotular como “universalmente compatível” sem esses testes.

## 4.5.0 — módulo Estrategista (11/11/2026)

- **Feito pela central:** conferência de estrutura (todos os links internos do módulo resolvem no novo caminho, frontmatter válido, `VERSAO.json` válido, integridade refeita, extração do ZIP em pasta limpa).
- **Pendente (render, com o Code):** renderizar com o `finalizar.mjs` o `ExemploEstilo`, o `ExemploRepertorio` e os outros exemplos que usam `Cena` ou `Som` (mudam de tamanho e de volume), e rodar o `verificar-texto.mjs` neles; fazer uma instalação limpa e a busca de privacidade completa.
- **Pendente (teste real):** instalação do zero numa pasta limpa, com 3 pedidos: "Estrategista, faz o raio-x do meu Instagram" (Windsor e prints), "monta o meu plano da semana" e "edita esse vídeo". Não anunciar a conexão pelo Windsor dentro do EDITRON como testada antes disso.
