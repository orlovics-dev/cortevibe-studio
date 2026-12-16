# 13 — Padrão de motion Editron 1.4 (aprovado pelo titular)

Padrão aprovado em 20/10/2026 a partir de um vídeo real de reels com apresentador. Vale para os próximos vídeos, salvo pedido diferente do usuário. Implementação testada na [biblioteca](../biblioteca/LEIA-ME.md) (`fx3d.tsx`, `ui3d.tsx`, `objects3d.tsx`, `reels.tsx`) e cenas-modelo prontas em `cenas.tsx` (conversa, lista, cartões, B-roll na palavra).

> **Atualização 2.1 (22/10/2026):** a [linguagem cinética](19-motion-cinetico.md) passou a ser a referência principal das partes de motion (aprovada pelo titular). Este padrão continua valendo para a estrutura, a divisão de papéis do texto, o 3D dos momentos-chave e as regras de tela; nas cenas de motion, escolha primeiro `CenaImpacto`, `CenaReceita` ou `CenaBusca` e aplique as técnicas de 19 (mola, desfoque de movimento, punch-in) também às outras peças.

> **Atualização 3.0 (28/10/2026):** nos Reels com apresentador, o layout e a linguagem dos elementos seguem o [estilo EDITRON](21-estilo-editron.md): cartão com câmera, fundo sólido, vidro trabalhado e rótulos com linha de chamada. A legenda fica em y≈1150 no solo e logo acima do cartão (y≈745) no cartão; as posições de split abaixo valem para o layout clássico. Sobre o apresentador, nunca texto branco chapado nem pílula clara: só vidro escuro ou pílula de cor sólida. O 3D e as cenas cinéticas continuam disponíveis dentro de uma `Cena`.

## Divisão de papéis do texto

| Situação | Tratamento |
| --- | --- |
| Fala comum | **Legenda padrão Editron**, sem mudança: Poppins 800, amarelo #FFE039, contorno preto, 52 px, y≈907 no split e y≈1150 no solo (`ReelsCaption`). |
| Momento-chave | **Texto animado 3D** no lugar da legenda durante a frase: hook, frase especial (2–3 por vídeo), número/estatística, lista que marca itens, nome de marca, requisito/preço, CTA. |
| Títulos e rótulos dentro de motions | Texto 3D curto (2–4 palavras) com as mesmas entradas; não repetir a frase falada inteira. |

Não transformar todas as legendas em texto animado. A legenda comum só some na janela exata do momento-chave e volta na fala seguinte.

## Linguagem do texto animado

- **Entrada letra a letra**: cada caractere sai do desfoque, sobe e gira em X (≈80–95°), com mola e leve sobre-escala; atraso de ≈1 frame por letra.
- **Palavras em profundidade** (`DepthWords`): 2–3 palavras em planos Z diferentes, câmera em dolly lento, desfoque de foco nos planos distantes; saída borrando e avançando na direção da câmera.
- **Caixa de seleção** (`SelectBox`, `SpecialPhrase`): retângulo vermelho que "seleciona" a palavra-chave da esquerda para a direita, com cursor de texto, sombra sólida inferior e letras extrudadas por camadas.
- Fonte dos títulos: Inter 900 com tracking negativo (≈ −0,045 em). Cores da identidade: branco, vermelho #F12E42, cinza claro para o apoio.

## Linguagem dos motions

- **3D real em toda cena**: objetos em Three.js (símbolo extrudado, números/glifos com fonte real, microfone, câmera, botão, cartões de opção) ou interface em perspectiva CSS 3D com espessura por camadas (`Window3D`, `Card3D`, `Cube3D`, `Badge3D`).
- **Interfaces genéricas em perspectiva**: janela inclinada (≈14° em Y, 7° em X), balões que saltam da profundidade, reflexo de vidro que passa uma vez, cursor que clica com ondulação. Nunca imitar a interface de uma marca.
- **Continuidade entre ideias**: o objeto de uma frase vira o da próxima (ex.: número 3D entra no símbolo do agente; linha do tempo do bruto colapsa no tempo editado).
- **Acabamento cinematográfico**: moldura HUD discreta (cantos, contador, marcações), grão fino, vinheta, feixe de luz anamórfico uma vez por revelação, brilho vermelho de fundo.
- **Ritmo**: uma leitura por vez; ação rápida, significado com repouso; nada girando sem parar.
- **Sem aparecer / criativo por voz**: quando a fala disser que a pessoa não precisa aparecer, tirar o apresentador da tela e mostrar em tela cheia um criativo sem rosto sendo montado (câmera que apaga → microfone → celular 3D com o criativo rodando, cartões orbitando com B-roll).

## Vocabulário swing (1.6) — usar em vídeos de todos os tipos

Peças de `swing.tsx`, aprovadas pelo titular para qualquer formato quando encaixarem na fala (não em toda cena):

| Peça | Quando encaixa | Som (banco de efeitos `sons/`) |
| --- | --- | --- |
| `SwingLines` — bola em pêndulo revela linhas | hook, lista curta falada em sequência, "antes/depois", rótulos de 2–3 itens | `balanco` por passada; `pop` no logo; `check`/`erro` nas marcas |
| Logo com check/X (`SwingLine.mark`) | comparação: o que serve × o que não serve | `check` / `erro` |
| `Spotlight` — cone de luz que balança e abre | frase especial, revelação, promessa principal | `holofote` |
| `StepRail` — bola rola por passos com digitação/barra | "como funciona", processo de 3 etapas, tutorial | `impacto` em cada parada, `tecla1-3`, `progresso` |
| `EndKeyword` — nome digita, bola quica, pílula | CTA de comentário/palavra-chave, assinatura final | `tecla1-3`, `impacto`, `concluido` |
| `Ball` + rastro | substituto elegante de cursor/ponteiro que leva o olhar | `balanco` curto |

Em reels com apresentador, usar `SWING_ESCURO` (ou cores da marca) na área superior do split; `SwingLines` e `Spotlight` aceitam `area={{top: 0, h: 990}}`; `StepRail`/`EndKeyword` entram em `FitArea`. Em anúncios e reels sem apresentador, usar o [formato completo](14-reel-cinetico.md). Não somar o vocabulário swing com o texto 3D no mesmo instante: escolher a peça que explica melhor a fala.

## Cubos e elementos parecidos: estilo holograma (2.4, obrigatório)

Regra do titular (23/10/2026): **todo cubo ou elemento parecido** (caixa, prisma, painel, cartão com espessura, "bloco" de qualquer coisa) usa o estilo holograma de `holograma.tsx`: faces translúcidas com borda que brilha, quadro interno e diagonais, giro contínuo em Y com balanço em X, piso em grade com perspectiva, partículas subindo, feixes de luz e halo, nas cores da marca. Use `CaixaHolograma` (+ `FundoHolograma` quando a cena for só dela) ou a cena pronta `CenaCuboHolograma`. O `Cube3D` sólido antigo (`ui3d.tsx`) fica só para projetos antigos. Rótulos só aparecem na face virada para a câmera (nada espelhado). Detalhes em [19](19-motion-cinetico.md).

## Layout e passagens

- **Junção do split fina**: degradê de 18 px na divisão (antes 72 px). Sem faixa cinza grossa.
- Zooms, mudanças de quadro e transições do banco seguem o [método](01-metodo.md) e os [reels](04-reels.md).
- B-roll: pelo menos 2 de vídeo do Pexels por vídeo, fora o hook, e mais quando a fala trouxer exemplos visuais, entrando exatamente na palavra (cartão grande no estilo EDITRON; tela cheia ou topo do split no layout clássico).

## Regra de não sobreposição (obrigatória)

Nenhum elemento fica em cima de outro: legenda, motion, texto 3D, chip, lower third, botão, efeito. Fundo (vídeo do apresentador, B-roll, painel) não conta; qualquer coisa que se lê ou se destaca conta.

| Layout | Legenda ocupa (1080×1920) | Motions e sobreposições |
| --- | --- | --- |
| Split (área de cima 0–990) | centro y 907; duas linhas ≈ 843–970 | tudo da área de cima termina em **y ≤ 820** (`SAFE.splitBottom`) |
| Solo / zoom | centro y 1150 (2.9); uma linha ≈ 1118–1182 | chips, lower thirds e textos fora de **y 1070–1230** (`SAFE.soloCaption`) |
| Cabeça do apresentador (todos os layouts) | — | **nada abaixo do topo da testa**: no máximo cobrir um pouco do cabelo, nunca testa, olhos ou rosto. Medir o topo da testa na fonte e usar `foreheadScreenY(layout(frame), testaY)` (sem medida: `estimateForehead(faceY, eyesY)`); o rodapé de chips, lower thirds, botão de seguir e efeitos fica acima desse y. |

- Frases especiais e texto 3D no lugar da legenda: esconder a legenda na janela (`hidden`), nunca somar os dois.
- Duas peças não dividem o mesmo espaço ao mesmo tempo: a que sai termina antes da que entra ocupar o lugar.
- **Transição**: tudo o que pertence à cena anterior (hook, caixas, títulos) some no pico da transição, o frame da união. Depois do efeito, só a cena nova; nada "atrasado" na tela.
- Conferir nos stills de início, meio e fim de cada cena **e** no primeiro frame após cada transição.
- Legenda comum em **uma linha** (até 5 palavras): a zona de duas linhas acima é margem de segurança, não convite.

## Checklist de revisão do padrão

- A legenda comum está no padrão antigo e só some nos momentos-chave?
- Cada cena tem pelo menos um elemento 3D real ou em perspectiva?
- Quadro do apresentador: olhos no solo um pouco abaixo do terço superior (y≈620–720), cabeça nunca no meio; e **nenhum trecho com mais de 4 s sem movimento** (`maiorTrechoParado` ≤ 4)?
- Tela vazia no máximo 0,5 s em qualquer parte de motion? O primeiro elemento de cada cena entra até 0,2 s depois do início; se a palavra-chave só vem depois na fala, entra antes um elemento de espera ligado ao assunto (relógio, cartão com ícone, telas já postas) e a palavra chega na fala. Fundo sozinho não conta (conferir still em início + 0,5 s de cada cena).
- Nenhum texto com letras embaralhadas (removido em 2.7.0)?
- **PROIBIDO palavra quebrada entre linhas ou texto cortado** (erro gravíssimo): `verificar-texto.mjs` passou com "texto OK" no vídeo inteiro? Stills de texto animado são tirados com a animação **completa** (fim da frase especial, última palavra batida), não no meio.
- **Revisão de texto, caixa por caixa** (stills legíveis, ESCALA ≥ 0,34, no momento em que cada cena está completa): margem interna dos dois lados (caixas do hook ≥ 9% / 60 px; cartões ≥ 40 px); texto numa linha quando a ideia é uma linha (`whiteSpace: nowrap` ou quebra planejada com `<br>`), sem quebra acidental; nada encostado na borda ou cortado (barra de busca, botão, chip); nenhuma caixa ou legenda terminando em conectivo solto ("e", "de", "que"…) ou separando pares ("Estados Unidos", "10 anos", nome e sobrenome); destaque sobre fundo da mesma cor (vermelho sobre vidro vermelho) troca para branco com brilho.
- Nenhum título ou objeto encosta na legenda, no rosto ou nas bordas (conferir stills no início, meio e fim de cada cena)? Nada sobreposto, pelas zonas acima? Nada cobre a testa do apresentador?
- Depois de cada transição, sobra algum elemento da cena anterior?
- A junção do split está fina?
- Fontes 3D carregadas na raiz da composição (ver armadilhas da biblioteca)?
