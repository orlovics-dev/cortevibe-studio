# Ficha · Vídeo horizontal 16:9 e YouTube vertical

> Parte do EDITRON 5.0: o SKILL é só o tronco; esta ficha tem o que vale **só** para este formato (texto movido do SKILL da 4.5.20, sem reescrever). As regras de criação e qualidade estão no **diretor**: antes de cada etapa, `node <skill>/modulos/diretor/diretor.mjs <pasta> --briefing <etapa>`; depois da prévia, da folha e do vídeo pronto, `--etapa previa|folha|final`. Sem o diretor aprovado, não mostra e não entrega.

> **Herda as Regras obrigatórias da [ficha de Reels](reels.md)** que valem para todo vídeo gravado (português, hook com 3 ideias, fala e cortes, texto verificado, entrega); o resto, abaixo e na referência do formato.

## Rota

| Tarefa | Ler | Executar (scripts/) |
| --- | --- | --- |
| Horizontal 16:9 | 01, 03, 13, 15, 18 e LEIA-ME | `analisar.py` → `reinicios.py` → `cravar.py` → `conferir_bordas.py --aplicar` → `montar.py` → `base.py` → `medir_respiros.py` → `legendas.py --srt/--montagem` → `horizontal.tsx` → `revisar.mjs` → `finalizar.mjs` |

## Referência do formato

| Pedido | Ler |
| --- | --- |
| Vídeo horizontal 16:9 com apresentador (sem split) | [15 — Horizontal](../references/15-horizontal.md) |
| Planejar/alterar YouTube vertical sem split | [06 — YouTube](../references/06-youtube-vertical.md) |
