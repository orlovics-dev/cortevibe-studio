# 07 — Banco Editron de animação e acabamento

Receitas autorais de direção e execução. São instruções para criar cenas originais, não um pacote de código pronto, mídias de terceiros ou garantia de render. Consulte a [procedência das referências](12-fontes.md). Uma combinação precisa ser validada no layout e áudio do projeto antes de receber o status de testada.

## Linguagem aprovada

Profundidade verdadeira, montagem por partes, formas que se transformam com sentido, tipografia forte em etapas e leitura final estável. Complexidade está na encenação e no acabamento, não em quantidade de partículas ou rotação constante.

Um teste de direção aprovado usou a ideia “Não é sorte. É método.”: um objeto associado ao acaso se reorganiza em módulos ordenados e a palavra central ganha volume. Essa é uma referência de qualidade e raciocínio visual, não uma frase, objeto ou cena a repetir em todos os vídeos. Nenhuma mídia desse teste está incluída no pacote.

## Como escolher

Escrever: ideia da fala → verbo visual → objeto/sistema → receita → instante de ênfase → espaço de leitura. Selecionar uma ação principal e, no máximo, complementos que a tornem mais clara. Não instalar outro motor para obter uma técnica que o motor atual já suporta.

| Necessidade | Receitas |
| --- | --- |
| Construção / estrutura / partes | M01, M02, M03 |
| Transformação / mudança de estado | M04, M09, M10 |
| Frase especial ou hook | M05, M06 |
| Relação / ordem / comparação | M07, M08, M12 |
| Volume e acabamento | M11, M13 |
| Assinatura e conclusão | M14 |
| Texto falado como encenação (criativo só motion) | M15, M17 |
| Ritmo de cenas, fundo e passagem | M16, M18 |
| Pontuar atenção, revelação ou clique | M19, M20 |
| Exemplo citado, depoimento de ideia, antes/depois | M21 |
| Objeto-herói simbólico da fala | M22 |

Implementações testadas de M05, M12, M13 e M15–M22 estão na [biblioteca](../biblioteca/LEIA-ME.md). O **padrão aprovado 1.4** (como combinar as receitas, texto 3D só em momentos-chave, acabamento HUD) está em [13 — Padrão de motion](13-padrao-motion.md) e prevalece sobre escolhas genéricas desta lista. Usar o componente não dispensa a ideia visual nem a revisão.

Não aplicar o banco às caixas estáticas quando esse hook tiver sido escolhido. Técnicas de passagem aqui descritas são internas à cena; não redefinem o layout do vídeo.

## Gramática temporal

**Leituras primeiro.** Para cada cena, listar em ordem o que o espectador precisa entender (cada item é uma leitura). Uma leitura por vez: causa e reação em sequência, nunca sobrepostas. Ação rápida, significado com tempo: o gesto pode durar poucos frames se for antecipado; o que ele significa precisa de repouso. Conduzir o olhar antes da leitura importante (algo se move, acende ou cresce primeiro). A cena dura o que suas leituras pedem, não um intervalo fixo.

**Grupos.** Itens × atraso ≤ cerca de 0,5 s para um grupo ler como uma batida só (`stagger` limita isso).

Quatro estados: apresentação, ação, leitura e saída. Antecipação curta prepara a ação; uma acomodação pode terminar depois do corpo principal. Como partida a 30 fps: atraso de 2–3 quadros entre grupos e movimento principal de 10–18 quadros. São parâmetros ajustáveis, não regra de duração universal.

Limitar a duração total de uma revelação por letras: não multiplicar atraso indefinidamente por palavra longa. Objetos pesados param com firmeza; peças leves admitem acomodação menor. Após a ação, dar leitura estável. Não animar posição e escala de tudo sem pausa. Se o áudio for curto, simplificar a cena, nunca atropelar voz e texto.

## M01 — Montagem por encaixe

**Serve para:** método, estrutura, componentes de uma solução.

Uma base chega a uma posição legível; peças entram por percursos curtos distintos, se orientam e encaixam. A ordem acompanha a ideia falada. Um detalhe funcional termina depois, reforçando peso e causalidade. Segurar o conjunto montado.

**Qualidade:** chanfros, espessura coerente e sombras de contato; os encaixes precisam parecer possíveis. Separar área dos rótulos da trajetória das peças. Variar eixos e ordem entre cenas, não apenas a cor.

**Evitar:** chuva de cubos sem função, colisões, título encoberto no meio do percurso.

## M02 — Vista explodida explicativa

**Serve para:** camadas, mecanismo interno, fatores que formam algo.

Apresentar a forma completa; abrir camadas sobre um eixo compreensível; destacar a camada citada; recompor ou terminar numa vista organizada. Manter relação entre peças visível. Usar linha de ligação só se a geometria não bastar.

**Qualidade:** alinhamentos e proporções consistentes, abertura limitada à área disponível, sombra que ajude a ler profundidade. Pausar o giro para leitura de rótulos.

**Evitar:** afastar peças até o topo, atravessar a legenda, explodir todas as partes sem hierarquia.

## M03 — Card articulado volumétrico

**Serve para:** descoberta, possibilidade, revelação de conteúdo.

Um card espesso entra em perspectiva curta; uma aba abre num pivô de dobradiça; objeto interno emerge em partes; o conjunto se acomoda numa vista frontal de leitura. O card pode ter um pequeno percurso lateral que revela sua espessura antes de estabilizar.

**Qualidade:** interior, laterais, dobradiça e sombra verdadeiros. A câmera revela volume sem oscilação eterna. A aba não esconde o título e não atravessa o objeto interno.

**Evitar:** chamar um retângulo CSS inclinado de objeto 3D elaborado; manter balanço enquanto se lê.

## M04 — Transformação com continuidade

**Serve para:** mudança de estado, simplificação, evolução de uma ideia.

Conservar um traço reconhecível enquanto a forma muda de função: linha vira caminho, contorno vira suporte, peças de um ícone formam outro. Se as geometrias forem incompatíveis, fazer desmontagem/remontagem explícita em vez de morph defeituoso.

**Qualidade:** centro de atenção e direção coerentes. A transformação comunica o significado mesmo sem uma segunda legenda. Manter palavras estáveis e separar o gesto do momento de leitura.

**Evitar:** brilho que disfarça um corte sem relação, deformar rosto ou texto essencial.

## M05 — Palavra volumétrica em construção

**Serve para:** termo principal de frase curta, hook ou título de máximo impacto.

O trecho de apoio menor prepara a ideia; grupos de letras com extrusão chegam por trajetórias curtas; a palavra principal termina alinhada e quase frontal. Um reflexo controlado ou encaixe conclui a ação. Manter leitura antes da saída.

**Qualidade:** extrusão real, face/lateral distinguíveis, kerning óptico, acentos completos, sombras legíveis. Conferir pontuação e caracteres portugueses na fonte convertida.

**Evitar:** letras em órbita, palavra só completa depois da fala, acento cortado pela máscara, dupla legenda.

## M06 — Revelação tipográfica em hierarquia

**Serve para:** frase de 2–4 palavras com palavra-chave clara.

Apoio menor entra por máscara local; palavra-chave maior entra de outra direção ou por escala curta; um elemento semântico finaliza. Tudo se estabiliza. Pode combinar lettering 2D muito nítido com suporte 3D.

**Qualidade:** máscara abre totalmente, contornos e descendentes não ficam cortados, tempos acompanham a fala. Só os destaques especiais substituem a legenda; títulos comuns não a eliminam.

**Evitar:** glitch, tremor, embaralhamento e som em cada letra como preenchimento de complexidade.

## M07 — Conexão que constrói uma relação

**Serve para:** causa/efeito, sequência, percurso, dependência.

Mostrar origem; desenhar uma linha/tubo até o destino; a chegada aciona uma resposta do segundo elemento. A leitura final mostra a relação inteira. Um terceiro nó entra somente quando fizer parte da explicação.

**Qualidade:** sentido evidente, espessura legível no celular, curvas limpas e ausência de cruzamento sobre texto. Linha pode ter volume, sem comprometer a leitura.

**Evitar:** fluxo infinito de partículas ou conexões que levam a nada.

## M08 — Pilha que se organiza

**Serve para:** escolhas, excesso, prioridade, seleção.

Uma pequena pilha ganha separação; o cartão escolhido sai para o plano de leitura; os demais se acomodam. Outra variante distribui a pilha em uma estrutura ordenada pela fala.

**Qualidade:** espessura e distância entre planos; cards do fundo sugerem contexto sem parágrafos ilegíveis. Área do título fica fora do leque.

**Evitar:** a mesma abertura em leque para todo assunto, elementos de fundo competindo com a escolha.

## M09 — Ícone com mecanismo

**Serve para:** filtrar, buscar, destravar, conectar, escolher, organizar.

Construir silhueta reconhecível com corpo, parte móvel e detalhe funcional. A ação demonstra o verbo: trava abre, filtro seleciona, ponteiro encontra. A reação secundária tem pequeno atraso causal.

**Qualidade:** geometria sólida, contraste e leitura em tamanho pequeno. O mecanismo deve ser compreensível sem frase explicativa adicional.

**Evitar:** emoji ampliado girando, peças sem conexão ou animação que não corresponde à ação narrada.

## M10 — Passagem por objeto persistente

**Serve para:** ligar dois estados relacionados de uma explicação.

Preservar objeto, detalhe ou direção enquanto o entorno se reorganiza. A peça selecionada vira o resultado; um módulo torna-se parte de um conjunto maior. A atenção acompanha uma continuidade real, não um efeito cobrindo o vídeo.

**Qualidade:** velocidade, direção e escala coerentes no encontro. Desacelerar até nova leitura estável.

**Evitar:** prolongar a fala, mudar cortes ou substituir a animação de enquadramento para acomodar a receita.

## M11 — Câmera interna revelando volume

**Serve para:** mostrar profundidade ou encaixe que de frente não aparece.

Definir pose inicial que revela espessura e final que favorece leitura. Percurso curto com alvo estável; alguns graus geralmente bastam. Encerrar antes da leitura mais longa. Não confundir com tracking do apresentador.

**Qualidade:** verificar projeção no começo, meio e fim, inclusive partes perto da lente. Reservar margens pelo volume visível, não pelo centro do canvas.

**Evitar:** órbita ampla somada a giro do objeto, FOV distorcendo palavras, balanço permanente.

## M12 — Dado construído visualmente

**Serve para:** quantidade ou comparação explícita no material.

Blocos se agrupam, uma coluna cresce ou uma escala chega ao valor falado. Exibir número definitivo quando a construção terminar. Comparações compartilham referência espacial.

**Qualidade:** unidade correta, escala honesta, perspectiva moderada, rótulo em zona exclusiva.

**Evitar:** inventar percentuais, usar alturas distorcidas ou chamar organização conceitual de estatística.

## M13 — Material que explica a forma

**Serve para:** acabamento das outras receitas, não uma cena extra obrigatória.

Distinguir face, lateral e borda pela resposta à luz. Materiais escuros e acentos vermelhos/brancos seguem o perfil ativo; outras marcas podem ter sua paleta. Luz principal suave, preenchimento suficiente, contato e sombra compatíveis com a escala.

**Qualidade:** silhueta boa, chanfro visível, texto não apagado por reflexão, antialiasing e sombra estáveis. Volume não depende só de glow. Testar materiais no render, não apenas na viewport.

**Evitar:** plástico genérico em tudo, z-fighting, serrilhado, ruído cintilante e luz alterando o vídeo do apresentador.

## M14 — Assinatura e conclusão

**Serve para:** nome, credencial, missão e CTA já presentes na fala.

Símbolo ou suporte pequeno prepara o título; texto e detalhe entram em sequência curta; manter estável durante a informação. Usar menos peças quando o tempo é curto, mas não deixar a conclusão sem acabamento.

**Qualidade:** informação exata, contraste, saída coordenada e uma única legenda.

**Evitar:** credenciais inventadas, tela final extra não pedida, repetição de voz e objetos flutuando no silêncio final.

## M15 — Palavra a palavra no tempo da fala

**Serve para:** criativo sem apresentador em que o texto é a encenação.

Cada palavra entra quando é falada (2–4 frames de antecipação): sai do desfoque, sobe pouco e assenta. A palavra-chave muda de família (serif itálico ou peso extra), cresce com mola curta e, no fundo escuro, ganha brilho na cor de acento. Linhas com quebra por sentido; layout fixo desde o primeiro frame, sem reflow. Frase antiga sai com blur e subida antes da próxima.

**Qualidade:** a palavra nunca chega depois de falada; no máximo duas palavras-chave por frase; contraste do apoio menor ainda legível no celular.

**Evitar:** destacar toda frase, letras pulando uma a uma, palavra-chave na mesma fonte do apoio.

## M16 — Alternância de campo e faixa de fundo

**Serve para:** marcar mudança de ideia sem efeito pesado.

Corte seco entre campo claro e escuro quando a ideia muda; texto inverte a cor para continuar legível. No campo claro, uma faixa curva larga e suave atravessa o quadro, desenhando-se na entrada e derivando lentamente; muda de traçado a cada cena. No escuro, vinheta quente e grão fino.

**Qualidade:** alternância segue a copy (problema escuro, solução clara, ou o inverso), não um relógio. A faixa nunca passa por cima do texto principal.

**Evitar:** alternar a cada frase só por ritmo, fundo animado sem intenção, gradientes que mudam a cor da identidade.

## M17 — Risco e reescrita (mudança de percepção)

**Serve para:** "isso que você chama de X é Y", mitos, antes/depois.

A palavra antiga aparece normal; quando a fala chega à nova ideia, um traço na cor de acento a risca (8–10 frames, leve inclinação) e ela perde opacidade; a palavra nova entra como destaque. Variante: o contorno de um ícone vira outro (M04).

**Qualidade:** o risco começa depois que a palavra antiga foi lida; a nova não chega antes de ser falada.

**Evitar:** riscar sem a fala sustentar a troca, apagar a palavra antiga a ponto de não ser lida.

## M18 — Íris e passagem por objeto

**Serve para:** mudar de cena a partir de algo que a fala aponta.

Um disco cresce a partir do objeto (célula do calendário, botão, foto) e vira o fundo da cena seguinte; variante com zoom dentro do objeto antes da íris (5–7×, desfoque leve no meio do movimento). Whoosh no ponto mais rápido. Transição de luz do banco autoral fica para mudanças de assunto maiores.

**Qualidade:** a origem da íris é o elemento que conecta as duas ideias; o texto continua legível durante o zoom (apagar o entorno do objeto-alvo).

**Evitar:** íris no centro vazio do quadro, duas transições seguidas, zoom que esconde a frase falada.

## M19 — Pulso de atenção e faíscas de pagamento

**Serve para:** "presta atenção", "isso tem nome", revelação de número/produto.

Dois ou três anéis finos irradiam uma única vez do elemento (atraso ~7 frames); na revelação de um objeto, faíscas sobem e se apagam em menos de 1 s. Ding opcional no assentamento.

**Qualidade:** um pulso por momento-chave; opacidade decrescente; nada em loop.

**Evitar:** anéis contínuos, faíscas em todo texto, brilho que lava a palavra.

## M20 — Interface com cursor e botão físico

**Serve para:** "toque em saiba mais", "abre, escolhe e grava", demonstração de passo.

Cursor viaja em arco curto até o alvo, desacelera, comprime junto com o botão (sombra do botão encurta), solta com ondulação e brilho. Interface simplificada e fiel ao gesto: card, campo de texto com cursor piscando, celular com barra de progresso. Não imitar a interface real de uma marca.

**Qualidade:** clique coincide com a palavra do verbo; botão legível e com profundidade (sombra sólida inferior).

**Evitar:** clique sem consequência visível, cursor parado em cena, mockup com dados falsos que pareçam reais.

## M21 — Card de exemplo citado

**Serve para:** "olha só alguns" — exemplos de frase, gancho ou ideia vindos da copy.

Card espesso (papel no claro, borda fina de acento no escuro) entra com mola e leve rotação; rótulo curto no topo (ex.: "Exemplo 1"); aspas grandes translúcidas; o texto do exemplo entra palavra a palavra entre aspas, com destaque e risco quando a fala contrasta ideias. Variar o suporte entre exemplos: card, polaroid, balança, quadro.

**Qualidade:** aspas distinguem exemplo de promessa do anúncio; cada exemplo tem um objeto que o explica (ex.: sorriso que vira lágrima, balança que pesa).

**Evitar:** três cards idênticos em sequência, exemplo sem aspas, numeração inventada.

## M22 — Objeto-herói simbólico

**Serve para:** abrir cena com um objeto que resume a fala (divã, câmera, medalha, calendário, celular).

Objeto 3D real ou 2D muito limpo, montado por partes ou entrando com peso; uma ação funcional curta (luz REC acende, página vira, células enchem, medalha gira e assenta); texto acima, objeto abaixo do centro. Reflexo controlado ou faíscas concluem a ação.

**Qualidade:** silhueta reconhecível em 1 s; peças com espessura, chanfro e sombra de contato; a orientação de cada peça conferida no render (placa deitada não é placa em pé).

**Evitar:** objeto decorativo sem relação com a palavra, giro contínuo, material que some no fundo (ex.: dourado sobre dourado).

## Revisão de qualquer receita

Renderizar uma amostra com layout, tamanho e som reais. Ver início, antecipação, máxima abertura/rotação, leitura e saída; as maiores oclusões costumam estar no meio, não no frame final. Testar busca fora de ordem: um instante deve produzir o mesmo resultado sempre.

Separar transforms do grupo, da peça e da câmera; evitar aplicar escala duas vezes. Aleatoriedade precisa de semente; física não deve depender da ordem de reprodução. Reutilizar geometrias e materiais sem sacrificar silhueta.

Registrar estados distintos: proposta → implementada → renderizada → revisada → aprovada. A aprovação de um teste de direção não aprova todas as combinações futuras. Se a receita invadir rosto, legenda ou título, adaptar ou descartar a receita, não relaxar essas regras.
