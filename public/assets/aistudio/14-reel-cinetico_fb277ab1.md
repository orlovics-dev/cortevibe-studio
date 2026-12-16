# 14 — Reel cinético sem apresentador (anúncios e reels só de texto e gráfico)

Formato aprovado pelo titular em 20/10/2026. Use quando o pedido for **anúncio** ou **reel sem apresentador** e não houver narração obrigatória (ou houver só trilha/efeitos). Para criativo guiado por voz, continue no [modo criativos](05-criativos-motion.md) — as peças deste formato podem entrar nele.

Implementação própria: `biblioteca/src/SwingReel.tsx` (formato completo) e `swing.tsx` (peças). Sons: banco de efeitos Editron (`assets/efeitos-sonoros/sons/`, ver [08](08-audio-midias.md)); peça sem voz usa o volume normal (`voz={false}`).

## Estrutura (≈18 s com 3 linhas; +1,1 s por linha extra)

1. **Linhas no pêndulo** (2 a 5): uma bola em pêndulo cruza a tela; cada passada revela uma linha curta e apaga a anterior. Uma linha pode ter logo que entra com mola, com check verde (sim) ou X vermelho (não).
2. **Painel escuro + holofote**: a última passada puxa um painel escuro; a bola sobe e vira fonte de um cone de luz que balança e se abre sobre a frase principal (forte + itálico serifado).
3. **Como funciona**: a bola rola por um trilho com 3 passos — chip que digita e confirma, campo que digita um pedido, barra que enche até 100%.
4. **Card final**: nome digita, a bola cai e quica sobre ele, pílula "comente “PALAVRA” …" e convite para seguir.

Cada gesto tem um som curto (passada, pop, check, erro, teclas, impacto, holofote, progresso, conclusão), mixados em ≈ −18 LUFS.

As primeiras linhas do pêndulo são o hook: assunto + dor, resultado ou mudança ([18 — Hooks](18-hooks.md)).

## O que perguntar (uma mensagem)

Linhas curtas (2–4 palavras por linha, 2 linhas por bloco), frase do holofote (parte forte + palavra em itálico), 3 passos e textos que digitam, nome/@, palavra-chave e CTA, logos (imagem do usuário) e cores. Se o usuário pedir "faz um pra mim", rascunhe tudo a partir do tema pelo [roteiro central do núcleo](../NUCLEO-DO-METODO.md#1-o-roteiro-central-situação--virada--ponte) (situação → virada → ponte → lição → fechamento), com os 3 ganchos ([núcleo, seção 2](../NUCLEO-DO-METODO.md#2-ganchos)) e a legenda do post, e **mostre o texto antes de renderizar**. Não inventar resultados, números ou depoimentos.

## Configuração

`SwingConfig` (ver `SWING_EXEMPLO` no fim de `SwingReel.tsx`). Marcação: `|` quebra linha · `[x]` cor de destaque · `{x}` segunda cor · `*x*` itálico serifado. `logo: {image: "arquivo.png"}` (em `public/`) ou ícone desenhado `{text, bg, fg, border}` — não desenhar logos de marcas de terceiros. `mark: "check" | "cross"`. Tema: `SWING_EDITRON` (claro, identidade Editron), `SWING_ESCURO`, `SWING_QUENTE` ou cores da marca do cliente.

## Regras

- Área segura: conteúdo entre x 60–960 e y 160–1440 (botões e legenda da plataforma).
- Até ~14 caracteres por linha de texto grande; acima disso, reescrever mais curto.
- Revisar com `scripts/revisar.mjs stills` antes do render (pontos: meio de cada passada, holofote aberto, cada passo, card final) e finalizar com `finalizar.mjs`.
- Logos e marcas citados precisam ser do cliente ou autorizados.

## Linguagem cinética 2.1

As cenas de [19](19-motion-cinetico.md) (`CenaImpacto`, `CenaReceita`, `CenaBusca`, com `cheia` e `voz={false}`) servem como blocos de abertura, meio ou fechamento de um anúncio, antes ou depois do `SwingReel`, e os modelos HTML de `modelos/motion-html/` geram peças avulsas de 10 s.

## Origem

Conceito inspirado numa skill pública de motion ("swing reel") estudada em 20/10/2026, sem licença declarada; **nenhum código, fonte, som ou template dela foi copiado** — implementação, banco sonoro e tipografia (Google Fonts, OFL) são próprios do Editron.
