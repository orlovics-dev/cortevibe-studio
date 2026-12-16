# Ficha · Corte de podcast

> Parte do EDITRON 5.0: o SKILL é só o tronco; esta ficha tem o que vale **só** para este formato (texto movido do SKILL da 4.5.20, sem reescrever). As regras de criação e qualidade estão no **diretor**: antes de cada etapa, `node <skill>/modulos/diretor/diretor.mjs <pasta> --briefing <etapa>`; depois da prévia, da folha e do vídeo pronto, `--etapa previa|folha|final`. Sem o diretor aprovado, não mostra e não entrega.

> **Herda as Regras obrigatórias da [ficha de Reels](reels.md)** que valem para todo vídeo gravado (português, hook com 3 ideias, fala e cortes, texto verificado, entrega); o resto, abaixo e na referência do formato.

## Rota

| Tarefa | Ler | Executar (scripts/) |
| --- | --- | --- |
| Corte de podcast | **esta ficha e a de Reels (Regras obrigatórias)**, 01, 18, **23** | `podcast.py preparar` → `cameras` → lista de cortes (o usuário escolhe) → `curva`/`espectro`/`testar` → `montar` → `rostos` → `dados` → `CortePodcast` → `verificar-texto.mjs` e `revisar.mjs stills` nas emendas (antes do render) → `finalizar.mjs` uma vez → `podcast.py piscadas` |

## Referência do formato

| Pedido | Ler |
| --- | --- |
| Corte de podcast: episódio horizontal → cortes verticais de 1 a 1,5 min | **[23 — Corte de Podcast](../references/23-corte-podcast.md)** |
