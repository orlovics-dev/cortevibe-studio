# 15 — Vídeo horizontal 16:9 com apresentador

Formato próprio (1920×1080, 30 fps), diferente do reels: **sem tela dividida**. Usar quando a pessoa pedir horizontal/16:9 (YouTube, página de vendas, aula, demonstração). O vertical sem split continua no [06](06-youtube-vertical.md).

Implementação: `biblioteca/src/horizontal.tsx` (`hzStates`, `makeHzLayout`, `HzPresenter`, `HzCaption`, `HzBackdrop`, `HZ_FREE`).

## Quatro quadros que se alternam

| Quadro | Apresentador | Área livre para motion |
| --- | --- | --- |
| `aberto` | tela inteira, como gravado | faixas laterais estreitas (rótulos e chips pequenos) |
| `zoom` | 1,32× no rosto (ênfase) | quase nenhuma; só rótulo pequeno no canto |
| `lado` | caixa à esquerda (0–1040), junção fina de 18 px | direita, x 1080–1880, altura inteira |
| `mini` | encolhe num cartão 9:16 (470×836) com canto e sombra — "corte de reels" | palco grande, x 640–1840, y 60–890 |

- A mudança entre quadros anima (16–20 frames) com whoosh; `dur: 0` = **corte seco** (sem som), útil para demonstrar corte ou trocar de quadro escondido atrás de um B-roll ou cena em tela cheia.
- Alternar os quatro para o vídeo não ficar parado: lado para listas e gráficos, mini para cenas que pedem espaço (texto 3D, busca, linha do tempo), aberto/zoom para fala direta.
- Cenas em tela cheia (B-roll, sequência "sem aparecer", card final) ficam por cima do apresentador; quadros podem mudar por baixo delas.
- `HzPresenter fx` aplica efeito visual no apresentador por frame (tremida, cor) — demonstração de "efeito".

## Medidas

Medir o centro do rosto na fonte 1920×1080 num still com grade (`hzStates(faceX, faceY)`). Topo da testa também: nada cobre a testa (regra de [13](13-padrao-motion.md)).

## Legenda

Padrão Editron (Poppins 800 amarela, contorno preto), 54 px, **embaixo** (centro y 985), até 2 linhas se a pessoa pedir; preferir blocos curtos (`legendas.py --max-palavras 7 --max-letras 42`). Centrada no apresentador no `lado` (x 520, largura 940) e na tela nos demais. Motions que cruzam a largura da legenda terminam acima de y 900 (`HZ_CAPTION_TOP`). No `lado`, a área livre da direita não cruza a legenda e pode usar a altura inteira.

## Gancho

Três opções de gancho pela lógica de [18 — Hooks](18-hooks.md), antes de aplicar. No horizontal, o título de abertura entra no lado livre (`lado` ou `mini`), nunca sobre o rosto.

## Roteiro de demonstração (quando cada fala descreve uma função)

Mostrar exatamente a função no instante da palavra: corte seco no "corte", efeito no "efeito", zoom com whoosh no "zoom"; lista que marca ✓; gráfico ao lado; palavra riscada e reescrita com ding; texto 3D substituindo a legenda; busca de B-roll com termos e resultados; cantos que abrem até a tela cheia antes do B-roll; som visível (transição sobreposta + clique de câmera, cursor clicando botão, card com ding); "sem aparecer" em motion; arquivo entrando no chat; ícones de texto e microfone; card final com logo, frase e botão 3D clicado (≥ 2,5 s). Contadores e números só com valores reais medidos.

## B-roll horizontal

`scripts/pexels-candidatos.js` com `ORIENTACAO = "landscape"`. Converter para 1920×1080/30 fps (`scale=...:force_original_aspect_ratio=increase,crop=1920:1080`). Clipe de origem menor que 1080p sobe de escala: avisar.

## Revisão

Stills por seção com `revisar.mjs stills` (ESCALA 0.25) e auditoria do MP4 a cada 0,5 s olhando: legenda livre, rosto livre, nada sobreposto, primeiro frame após cada transição.
