# 16 — Carrossel animado (Instagram 4:5)

Formato para post em carrossel com slides em vídeo curto (cada slide um MP4 1080×1350, 30 fps, 7–9 s, **sem áudio**). Aprovado pelo titular em 21/10/2026. Implementação: `biblioteca/src/carrossel.tsx` (exemplo neutro pronto para copiar: `ExemploCarrossel.tsx`) (`CarouselSlide`, `UICard`, `Aurora`, `NumPill`, `CheckChip`, `CarCursor`, `Mono`, tema `CAR_EDITRON`).

## Linguagem

- Fundo escuro com feixes de luz no canto superior direito (cor de destaque da marca), trama sutil embaixo.
- Cabeçalho: logo + @ da pessoa à esquerda; à direita `MARCA · 01 / 06` em mono.
- Título em duas linhas: a 1ª em sans (Inter Tight 500), a 2ª em **itálico serifado** (Instrument Serif) na cor de destaque; sobem de trás de uma máscara.
- Subtítulo de 2 linhas curtas, cinza.
- Um **cartão de interface** (barra ● ● ● + rótulo mono + botão ✦) que entra em perspectiva e mostra a função acontecendo: chat que recebe arquivo e pedido, linha do tempo que corta, prévia de celular com legenda, busca com resultados, botão clicado. Pílulas brancas numeradas ("01 Bruto", "02 Pronto"), chips que marcam ✓, cursor que clica.
- Rodapé: fonte/assinatura em mono à esquerda e pílula "ARRASTA →" (no último slide, o CTA).
- A animação termina por volta de 5–6 s e segura o quadro final (é ele que fica parado quando o vídeo acaba).

## Como montar

1. Escrever o texto antes, pelo [roteiro central do núcleo](../NUCLEO-DO-METODO.md#1-o-roteiro-central-situação--virada--ponte) (situação → virada → ponte → lição → fechamento), com os 3 ganchos ([núcleo, seção 2](../NUCLEO-DO-METODO.md#2-ganchos)) e a legenda do post: 5–7 slides — gancho (slide 1 pela lógica de [18 — Hooks](18-hooks.md): assunto + dor, resultado ou mudança, legível de primeira), 3–5 funções (uma por slide), CTA com o @. Título ≤ 18 caracteres por linha; subtítulo ≤ 45 por linha. Não inventar números: só valores reais do projeto.
2. Um componente por slide com `<CarouselSlide theme page total handle logo brand title sub footer cta?>` e o conteúdo dentro de `<UICard at label>` (área interna 960×588).
3. Registrar cada slide como composição 1080×1350 e renderizar com `--muted` (Instagram aceita vídeo sem áudio no carrossel).
4. Revisar com `revisar.mjs stills` (ESCALA 0.33) em ~3 s e ~7 s de cada slide; conferir que nada encosta no rodapé e que o @ aparece no quadro final do CTA.

## Referências de terceiros

Referência de carrossel serve só para estudar ritmo e linguagem. Não copiar texto, marca, @, logo ou interface de outra pessoa; trocar pela identidade de quem pediu.
