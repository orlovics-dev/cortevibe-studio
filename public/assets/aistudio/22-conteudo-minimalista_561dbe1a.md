# 22 — Conteúdo Minimalista (estilo alternativo)

Estilo **alternativo** de vídeo com apresentador, desde a 4.0: tipografia de duas fontes, fundos de papel e carvão com um azul só, e cenas feitas por código. É calmo e com cara de premium.

**O padrão continua sendo o estilo EDITRON** ([21](21-estilo-editron.md)). O Conteúdo Minimalista só entra quando o usuário pede por esse nome ("conteúdo minimalista", "estilo minimalista") ou escolhe essa opção na apresentação do SKILL. Pedido sem estilo = estilo EDITRON.

## 1. A linguagem é fixa; as cenas mudam a cada vídeo

Não é um molde para repetir. **Cada vídeo ganha o seu plano de cenas, tirado da fala:**

- ler a fala inteira e separar os trechos que **anunciam** dos que **descrevem**;
- para cada trecho que descreve, escolher a cena que **melhor mostra aquela frase** (um número vira gráfico ou número grande, uma citação vira aspas, um livro vira objeto, passos viram lista…);
- variar: não repetir a mesma cena seguida e não usar sempre as mesmas de um vídeo para o outro (comparar com o `PLANO-DE-CENAS.md` dos últimos vídeos);
- usar só números, datas, nomes e imagens que estão na fala ou que o usuário mandou; **nenhum número inventado**;
- quando nenhuma cena do catálogo encaixa, criar uma nova na mesma linguagem (papel, carvão ou azul; Inter + Playfair itálico; uma cor de destaque), em vez de forçar uma cena que não combina.

O que fica igual em todo vídeo é a linguagem descrita na seção 2.

## 2. Linguagem visual

| Elemento | Regra |
| --- | --- |
| **Ritmo** | Quando a fala **anuncia** algo (assunto, pessoa, pergunta, chamada), a tela mostra o apresentador. Quando a fala **descreve**, entra uma cena. Cerca de 5 a 6 cenas por minuto, com o rosto voltando entre elas. |
| **Legenda de duas fontes** | Blocos de até 5 palavras. A palavra forte fica grande em Inter 900 (`g`) ou Playfair Display itálico 800 (`s`); as de ligação ficam pequenas em Inter 500 (`p`), acima ou abaixo. O lugar de cada palavra é fixo desde o início do bloco, e ela aparece no tempo da fala, com um desfoque que some. |
| **Sombra** | Sobre o apresentador, sombra preta forte (`sombra="forte"`). Sobre foto e B-roll, sombra suave. |
| **Cores** | Papel `#EFEFEC` com pontilhado; carvão `#161616` com pautas ou quadriculado; um azul só, `#2346FF`; tinta `#141414`. Os fundos são gerados por código (ruído SVG), sem textura baixada. Para outra marca, troque a cor de destaque em `estilo.ts` e nos filtros `duoAzul`/`duoClaro`. |
| **Apresentador** | Tela cheia com o **zoom padrão do EDITRON** (`ApresentadorMin`): solo 1,25 com os olhos em y 690 ↔ zoom 1,45 com os olhos em y 650, pelo rosto medido em cada trecho. Alterna no começo das frases (≈ a cada 3,2 s, passagem de 0,6 s), nunca fica mais de 4 s parado e entra já enquadrado depois de cada cena. |
| **Acabamento** | Granulado de filme (`Granulado`) e vinheta leve (`Vinheta`) no vídeo todo. Sem a transição de luz do estilo EDITRON. |
| **Som** | Riser no fim do hook; whoosh na entrada de cada cena; papel nas cenas de papel; clique leve em cada palavra grande; música do banco por assunto, bem baixa (−27 dB, `MusicaPorAssunto`). |

**Continuam valendo** todas as regras obrigatórias do SKILL: 3 ideias de hook, fala sem pausa nem erro (cortes cravados, [03](03-cortes-transcricao.md)), B-roll fiel com autorização de download, `verificar-texto.mjs` com "texto OK", nada sobreposto e português do Brasil.

## 3. Catálogo de cenas (`biblioteca/src/conteudo-minimalista/`)

Cada cena recebe `de`/`ate` (segundos do vídeo) e fica dentro de uma `<Sequence from={de}>`. Texto, imagens, números e as marcas de tempo vêm por props, tirados da fala.

| Cena | Componente | Quando usar | Props principais |
| --- | --- | --- | --- |
| Hook azul | `CenaHook` | Abertura com retrato claro sobre o azul, órbita fina com números da fala e título em duas fontes | `src` (recorte), `rotulos`, `titulo`, `resposta` |
| Objeto + texto | `CenaObjeto` | Livro, documento, foto: a imagem inclinada com moldura (papel ou azul) | `src`, `topo`, `base`, `fundo` |
| Pintura | `CenaPintura` | Foto antiga ou pintura com textura de tinta; a câmera entra de lado | `src`, `linhas` |
| Aspas | `CenaAspas` | Citação ou frase-conclusão (azul ou papel) | `blocos`, `fundo` |
| Só texto | `CenaTexto` | Frase de efeito, com sublinhado à mão na palavra forte | `linhas`, `sublinhaEm` |
| B-roll com textura | `CenaBroll` | Vídeo do Pexels envelhecido, com o texto por cima | `src`, `blocos`, `inicio`, `pos` |
| Linha + texto | `CenaLinha` | Duas frases ligadas por uma linha azul com ponto aceso | `linhaA`, `linhaB`, `para`, `segue`, `chega` |
| Linha grossa | `CenaLinhaGrossa` | A lição em 3 ou 4 partes; a curva azul passa pelas frases e a câmera desce | `textos`, `marcas` |
| Recorte azul | `CenaRecorte` | Pessoa recortada em azul com borda de pincel e halo | `src` (PNG sem fundo), `topo`, `linhas` |
| Gráfico | `CenaGrafico` | Evolução no tempo: começo, trecho parado e subida, só com números da fala | `rotulos`, `marcas`, `blocos` |
| Linha do tempo | `CenaLinhaTempo` | Datas ou etapas em sequência, em zigue-zague | `textos`, `marcas` |
| Anéis de pontos | `CenaCirculo` | Grupo ou comunidade crescendo | `topo`, `base`, `aneisEm`, `viraEm` |
| Lombadas | `CenaEdicoes` | Quantidade de edições ou versões, e o tempo entre elas | `rotulo`, `n`, `marcas` |
| Dois lados | `CenaFormatos` | Comparação: o que não deu certo × o que deu | `topo`, `esq`, `dir`, `marcas` |
| Lista numerada | `CenaLista` | Passos de uma prática | `itens` |
| Posts em fila | `CenaPosts` | Desistir cedo × a tentativa que funcionaria | `rotulo`, `acende`, `marcas` |
| Número grande | `CenaNumero` | Prova com número, que rola até o valor | `valor`, `antes`, `marcas` |
| Cartão de seguir | `CartaoSeguirMin` | Chamada final para seguir, sem número de seguidores | `nome`, `usuario`, `iniciais`, `segueEm` |

**Peças da base:**
- `texto.tsx`: `Pilha`, `Legenda` e `criarLn(fala)`, que monta cada linha com o tempo das palavras.
- `estilo.ts`: cores, Playfair, `criarFala(PALAVRAS)` e `manual(texto, t)` para texto que não é fala.
- `fundos.tsx`: `PapelClaro`, `PapelEscuro`, `FundoAzul`, `Granulado`, `Vinheta` e `Fibras`.
- `apresentador.tsx`: `ApresentadorMin`, com o zoom do EDITRON.

## 4. Fluxo de um vídeo novo

1. **Fala:** o fluxo normal do Editron ([03](03-cortes-transcricao.md)): `analisar.py` → `reinicios.py` → `cravar.py` → `montar.py` → `base.py` (1,0×).
2. **Palavras com tempo:** `python3 -I scripts/palavras_base.py --video public/<projeto>/base.mp4 --montagem <pasta>/montagem-base.json --saida src/<projeto>/palavras.ts --prompt "nomes"`. Gera `PALAVRAS` e `FRASES`.
3. **Rosto:** `python3 -I scripts/rostos.py --video public/<projeto>/base.mp4 --montagem <pasta>/montagem-base.json --saida src/<projeto>/rosto.ts`. Só no macOS; em outro sistema, medir à mão um still por trecho.
4. **Plano:**
   - separar os trechos (anuncia/descreve) e escolher 3 opções de cena por trecho, a recomendada primeiro;
   - para o usuário escolher, preencher `TRECHOS` no modelo `modelos/plano-minimalista/plano-de-cenas.html` e mostrar a página. O botão "Copiar plano" devolve as escolhas para o chat;
   - registrar o plano final no `PLANO-DE-CENAS.md` do projeto.
5. **Código:**
   - copiar `src/editron-lib/conteudo-minimalista/exemplo/ExemploMinimalista.tsx` e `textos.ts` para `src/<projeto>/` como ponto de partida;
   - trocar os imports, nesta ordem: `../../` por `../editron-lib/`, depois `../` por `../editron-lib/conteudo-minimalista/`; os `./legendas`, `./rosto` e `./textos` do exemplo dão lugar aos arquivos do projeto;
   - ligar `ln` com `criarLn(criarFala(PALAVRAS))`, a base, o `ROSTO`, as `FRASES`, as músicas e o cartão de seguir (dados do cliente);
   - **reescrever do zero** os tempos das cenas (`C`), a legenda (`LEG_AROLL`) e os textos (`TX`) a partir da fala nova;
   - registrar a composição no `Root.tsx` com `comVerificacao(...)`.
6. **Mídias:**
   - B-roll do Pexels com autorização ([08](08-audio-midias.md));
   - fotos de domínio público;
   - recorte de pessoa com `scripts/recorte.py` (macOS);
   - tudo registrado no `MIDIAS.csv`.
7. **Revisão:**
   - `revisar.mjs stills` no começo, meio e fim de cada cena;
   - a última palavra de cada cena fica pelo menos 0,2 s na tela (se não, passar o fim da cena para depois dela);
   - `verificar-texto.mjs` com "texto OK";
   - um still logo depois de cada troca de cena: o apresentador já entra enquadrado;
   - `finalizar.mjs`.

## 5. Exemplo

O código `ExemploMinimalista.tsx` (em `src/editron-lib/conteudo-minimalista/exemplo/`, com o `textos.ts`) monta um vídeo inteiro (135 s) nesse estilo, aprovado em 01/11/2026. O apresentador, Luck Esprega, autorizou o uso como exemplo no pacote. Use o exemplo para estudar ritmo, cenas e legenda, e **não reutilize o vídeo, o nome nem a imagem dele**. Desde a 4.5.3 **as mídias do exemplo não vêm no pacote** (o vídeo pronto fica no site) e a composição não é registrada no `Root.tsx`: o estilo se aprende pelo código, e o vídeo se assiste no site. Para um projeto novo, copie o `.tsx` e o `textos.ts` e troque as mídias pelas do vídeo da pessoa (passo 4).

## 6. Limitações conhecidas

- **Palavra forte escolhida à mão:** a divisão dos blocos e a palavra forte de cada um ficam em `textos.ts`, escritas pelo agente.
- **Sem ilustrações desenhadas:** pessoa, objeto ou ícone em traço ainda não existem. Hoje o estilo usa foto, recorte, linha, gráfico e tipografia.
- **Recorte e rosto automáticos só no macOS** (Vision). Em outro sistema, recorte com outra ferramenta e rosto medido à mão.
