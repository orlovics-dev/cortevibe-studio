# Plano de cenas — modelo

Usar tempos da montagem revisada, não da fonte antes dos cortes.

## Hook ([18 — Hooks](../references/18-hooks.md))

Assunto: · Público: · Dor, resultado ou curiosidade:

| Opção | Direção | Texto na tela | Fala que abre (trecho) | Imagem de abertura | Confirmação + âncora de confiança (mm:ss) |
| --- | --- | --- | --- | --- | --- |
| 1 | Polêmica | | | | |
| 2 | Impactante | | | | |
| 3 | Curiosa | | | | |

Teste da troca: nenhuma caixa repete a fala de abertura, nem com outras palavras ([18](../references/18-hooks.md), seção 4.1).

Usada no vídeo (✔) e por quê:
Escolha/delegação do usuário:
**Obrigatório:** as 3 opções acima vão também no chat da entrega, mesmo com hook delegado.
Formato: faixas de ponta a ponta (`HookFaixas`, estilo EDITRON desde a 4.5: frase inteira numa linha por faixa, paradas) por padrão; caixas vivas, motion contextual ou caixas paradas somente quando escolhidos.

## Regras obrigatórias (copiar do SKILL e marcar)

- [ ] 3 ideias de hook: polêmico / dor, impactante / causa real e curioso / curiosidade, nenhuma repetindo a fala (chat + aqui) · [ ] legenda do post pronta (núcleo, seção 5) e, se houver cenas realistas com IA, o lembrete "marque Informações de IA ao publicar" · [ ] B-roll do gancho com nota ≥ 8 (5 termos, 8 candidatos, quadros conferidos) · [ ] ≥ 2 B-rolls do Pexels fora o hook (mais se houver exemplos visuais) · [ ] música por assunto (Reels) · [ ] fala sem erro/tomada repetida · [ ] cortes cravados (medir_respiros: ≤ 0,08 s por junção, nenhuma > 0,10 s sem ser fala)
- [ ] estilo EDITRON: cartão (olhos y≈1060, legenda y≈745) e solo 5–6 vezes (olhos ≈36%, legenda 1150), nunca > 4 s parado, nada branco/claro sobre o apresentador · [ ] texto: verificar-texto = "texto OK" · [ ] motion 2.1, nada sobreposto, sem tela vazia · [ ] sons −22 dB, clique/pop
- [ ] começo sem respiro (1º quadro já na 1ª sílaba) · [ ] zonas seguras: nada acima de y≈200 nem abaixo de y≈1440 (etiqueta y 200, cenas y≈260–700, cartão de seguir a 500 px de baixo) · [ ] música −22 dB nivelada (`nivelar_musica.py`) e efeitos nivelados (`Som`) · [ ] fim no último quadro da fala (`conferir_fim.py` = "fim OK")

## B-roll do gancho (se o gancho usar B-roll; ver 08, B-roll do gancho)

Termos buscados (literal · simbólico · emocional · ação · contraste):

| Candidato (id Pexels) | Encaixe com o tema | Força simbólica | Movimento | Qualidade no vertical | Média | Escolhido / alternativa |
| --- | --- | --- | --- | --- | --- | --- |

Motivo da escolha (o tema em 1 s, sem som):

## B-rolls (pelo menos 2, vídeo do Pexels, fora o hook; mais com exemplos visuais)

| Palavra / tempo | Clipe (id Pexels) | Cartão (estilo EDITRON) ou tela cheia/topo do split (clássico) | Duração |
| --- | --- | --- | --- |

## Cenas

| Início/fim final | Fala mantida | Layout | Ideia → ação visual | Receita | Referência de motion (id + por quê) | Texto/rótulos | Legenda comum ou especial | Mídia/SFX | Revisão |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |

Referência de motion: nos trechos de motion, rodar `referencias-motion.mjs frase "<fala>"` e anotar o id escolhido em uma linha ([20](../references/20-referencias-motion.md)).

Reservar entrada, ação, leitura e saída no tempo disponível. Planejar também apresentação e CTA finais quando falados. Marcar áreas protegidas de rosto, título e legenda.
