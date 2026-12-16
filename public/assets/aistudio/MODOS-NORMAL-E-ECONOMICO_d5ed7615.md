# Vídeo animado: modo rápido, modo detalhado e modo econômico

## Modo rápido ou modo detalhado (desde a 4.5.19)

No primeiro vídeo animado, o EDITRON pergunta como você quer aprovar:

- **Modo rápido:** poucas perguntas. O EDITRON te mostra uma vez só o roteiro, o plano de cenas e alguns quadros do vídeo (o primeiro, um do meio e o fecho). Com o seu "ok", ele faz o vídeo inteiro e entrega. Se quiser mudar alguma coisa, é só pedir no fim. Se você não escolher, é este.
- **Modo detalhado:** você aprova cada etapa antes de ele seguir: o roteiro, o plano de cenas, a prévia e a folha com um quadro de cada cena. Leva mais tempo e gasta mais do seu plano de IA, mas você controla tudo.

A escolha fica guardada. Para trocar, diga "muda para o modo detalhado" ou "muda para o modo rápido".

Nos dois modos:
- **Sem código:** para aprovar, é só responder com as suas palavras ("ok", "pode fazer", "aprovo").
- **Plano mudado depois de aprovado:** a aprovação cai e o plano volta para você aprovar de novo.
- O EDITRON sempre confere a prévia e a folha antes de renderizar, mesmo quando não pergunta nada.

## Modo econômico (só se você pedir)

Para quem quer gastar menos tokens. O trabalho é dividido em duas partes:

1. **O plano de cenas, com o modelo mais inteligente.** É a parte que decide o vídeo. É só texto, então gasta pouco.
2. **A execução, com um modelo mais leve**, numa conversa nova. Ele segue o plano aprovado, cena por cena, sem mudar nada.

Para usar, diga "quero o modo econômico". Depois que você aprovar o plano, o EDITRON avisa qual modelo escolher e pede para abrir uma conversa nova com a frase "continua o vídeo da pasta <nome>".

## Onde fica o seletor de modelo

- **Codex** (no app do ChatGPT ou no terminal): o seletor de modelo fica embaixo da caixa de mensagem. No terminal, também dá pelo comando `/model`. O esforço ("médio") fica no mesmo seletor.
- **Claude Code**: comando `/model`. No app, também pelo seletor de modelo embaixo da caixa de mensagem. O esforço, se a sua versão tiver, fica no mesmo lugar.

Os nomes exatos dos modelos ficam no arquivo `config/modelos.json` e aparecem na mensagem do EDITRON na hora de trocar.
