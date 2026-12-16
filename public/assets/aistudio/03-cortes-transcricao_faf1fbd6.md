# 03 — Fala, transcrição e seleção de tomadas

Leia antes de cortar, legendar ou revisar qualquer vídeo falado. O nome do arquivo não informa sozinho se ele está bruto. Pergunte somente se o pedido e a inspeção não resolverem essa distinção.

## Fonte e análise

Preserve o original. Registre duração de áudio e vídeo, orientação, fps, rotação, resolução e taxa de áudio. Assista ao início, meio e fim; veja se há pausas de preparação, retomadas, mudanças de distância ou zoom gravado. Se precisar de proxy ou WAV para análise, crie derivados identificados, sem substituir a fonte.

Transcreva com timestamps por palavra ou segmento e indicação de incerteza. Se só houver transcrição sem tempos, alinhe-a antes de sincronizar efeitos. Reconhecimento automático não é prova de ausência de repetições: alguns modelos omitem gaguejos e reinícios no texto.

Para transcrição local, use ferramenta disponível e verificada. Um modelo ausente pode exigir download grande; informe antes. Para serviço externo, obtenha concordância para envio do áudio e eventuais custos. Sem acesso ao áudio ou transcrição confiável, não invente falas nem decisões de corte: peça o material necessário.

## Quando a fonte já está editada

Preserve sequência, cortes e velocidade. Mudanças gráficas não devem reiniciar a reprodução ou criar cortes de áudio. Não estique a fala para acomodar uma animação. Uma suspeita de erro pode ser apontada; não autoriza remontar tudo.

## Quando os cortes estão autorizados

1. Marque pausas e possíveis retomadas como candidatos, não como cortes definitivos.
2. Compare o começo repetido e toda a continuação de cada tentativa. Agrupe tomadas da mesma ideia mesmo quando houver pouco silêncio entre elas.
3. Escolha a última tentativa **completa e correta**, não simplesmente o último segmento temporal. Se a última está incompleta, procure a anterior completa ou peça direção quando o sentido ficar ambíguo.
3a. **Falso começo dentro do mesmo trecho**: quando a pessoa erra e recomeça após uma pausa curta (0,2–0,5 s), o trecho não se divide e a transcrição costuma juntar as duas tentativas numa frase que parece correta ("E eu que… E eu que sou…" vira "E eu que sou…"). Rode **sempre** `scripts/reinicios.py` antes de cravar: ele mede as pausas internas, transcreve antes/depois e propõe `ajustes.json` para `cravar.py --ajustes`. Conferir também ouvindo o começo de cada trecho.
4. Descarte a tentativa abandonada inteira, incluindo palavras que a tentativa válida repete. Não conserve um “e aí”, artigo ou última palavra residual.
5. Preserve ordem e sentido. Não una pedaços contraditórios nem fabrique uma frase que a pessoa não concluiu.
6. Defina os limites pela voz real (`cravar.py`, seção "Cortes cravados"), conferindo pela escuta e pelo contexto. Consoantes suaves, sibilantes e caudas podem ficar abaixo do limiar de voz.
7. Monte primeiro a fala, meça e revise todas as junções e só depois derive legendas, motions e B-rolls.

### Exemplo genérico de retomada

Fonte: “Então...” / “Então você precisa...” / “Então você precisa escolher uma ideia antes de gravar.”

Montagem: apenas “Então você precisa escolher uma ideia antes de gravar.” Não encadear as três regiões detectadas como voz. Se a pessoa repetir intencionalmente uma expressão para ênfase, não eliminar como erro sem considerar o contexto.

## Cortes cravados: até 0,08 s por junção

O corte tem que ser **cravado e dinâmico**: a fala de um trecho emenda na do próximo sem respiro, sem sobra e sem cortar palavra. Meta, medida na base já na velocidade final:

- até **0,08 s** de silêncio por junção (cauda do trecho anterior + cabeça do seguinte, cerca de 2 quadros) e **nenhuma acima de 0,10 s**;
- fala desde os primeiros **0,10 s** do vídeo;
- nenhuma pausa interna de **0,25 s** ou mais dentro de um trecho: ela vira corte;
- puxar o ar antes da frase, estalo de boca e "hã" contam como silêncio e saem.

Exceção: pausa dramática pedida ou intencional, anotada no plano. Não se insere silêncio artificial em nenhum caso.

**Reels gravado (5.0): nunca apertar as pontas.** A meta acima vale para tirar respiro, "hã" e espera; ela **não autoriza** encurtar a ponta de uma palavra. O eco/rabo da última sílaba fica, e **pausas de 0,1–0,3 s nas emendas são aceitas** quando são essa cauda natural (um corte que come sílaba é muito pior que uma emenda de 0,2 s). Acima de 0,3 s, ouvir. Toda ponta suspeita é conferida pelo texto e **ouvida** (`conferir_pontas.py`, passo 3b).

**Por que não cortar pelo tempo da transcrição:** ele costuma começar 0,1–0,3 s antes da fala e terminar depois dela. Com margem fixa sobre esse tempo, num Reel real a mediana ficou em 0,12 s por junção, com emendas de até 0,4 s e a primeira palavra só aos 0,44 s. Arredondar cada corte para o quadro mais próximo ainda pode somar um quadro de cada lado.

### Começo sem respiro (4.5)

**PROIBIDO o vídeo começar numa respiração.** O 1º trecho do `cravado` pode ser só a inspiração antes da 1ª frase: o `cravar.py` pega o ataque do som, e o whisper costuma "ler" palavras inventadas nesse respiro (num Reel real, uma inspiração de 0,57 s saiu como "Todo vídeo que"). Por isso o texto do trecho não serve de prova.

1. Na fonte, olhar a curva de som (RMS em janelas de 20 ms) do começo do 1º trecho até a 1ª palavra real: respiro é um sopro largo e baixo, sem o ataque de uma sílaba.
2. Ouvir os primeiros 0,6 s da base sozinhos.
3. Se for respiro: tirar o trecho no `montar.py` ou, com a base já animada, pular esses quadros na composição (`<Sequence from={-QUADROS} layout="none">` em volta do vídeo inteiro, com a duração da composição descontada; os tempos internos continuam em segundos da base). A legenda do respiro sai junto.
4. Conferir no MP4: o 1º quadro já tem a 1ª sílaba.

### Passo a passo (depois de decidir os descartes)

1. `reinicios.py` (falsos começos) gera `analise/ajustes.json`.
2. **`cravar.py`** prende cada trecho na voz, pelo envelope de energia do áudio:
   ```
   python3 -I cravar.py --regioes analise/regioes.json --saida cravado --descartar 3,11 --ajustes analise/ajustes.json
   ```
   - começo no ataque da 1ª sílaba, com a consoante suave que vem antes ("f", "s", "v"), sem a respiração;
   - fim na cauda da última sílaba, sem o eco da sala;
   - pausa interna de 0,22 s ou mais cortada (o trecho se divide);
   - início no quadro de antes e fim no quadro de depois: nunca se perde som.

   Leia `cravado/CRAVAR.txt`. "Conferir texto" = trecho dividido (confira em `cravado/regioes.txt` se cada parte ficou com as suas palavras; corrija com `correcoes.json` no `montar.py`). "Em som" = a borda caiu com voz alta: ouça.
   **Depois, sempre: `conferir_bordas.py` (4.5).** Mesmo com o envelope, uma ponta ainda pode comer o "s", "f" ou "t" final, ou o começo de uma vogal fraca. O script mede, em cada borda, quanto som contínuo sobra do lado de fora (limiar pela própria voz: 30 dB abaixo dela no fim, 29 dB no começo, para não levar a respiração):
   ```
   python3 -I conferir_bordas.py --cravado cravado --aplicar
   ```
   - som de 0,02 a 0,15 s colado do lado de fora: a borda abre até o fim dele (quadro inteiro), sem invadir o trecho vizinho; o anterior fica em `cravado/regioes-antes-bordas.json`;
   - som mais longo que 0,15 s (respiração, palavra vizinha, final abandonado de propósito): só aponta em `cravado/BORDAS.txt`, para ouvir e decidir.
3. `montar.py --regioes cravado/regioes.json --saida montagem` (margem 0, porque já vem cravado; descartes e ajustes já foram aplicados e o script recusa repeti-los; `correcoes.json` usa os ids de `cravado/regioes.txt`).
3b. **`conferir_pontas.py` (5.0), sempre antes da base:**
   ```
   python3 -I conferir_pontas.py --montagem montagem/montagem.json --audio analise/audio16k.wav [--prompt "nomes e termos"]
   ```
   Transcreve cada trecho nos limites exatos e com folga (até 0,3 s); se a 1ª ou a última palavra muda e há voz encostada no corte do lado de fora, o corte pode estar em cima da fala: **OUVIR**. Também aponta o engasgo na emenda (a mesma palavra no fim de um trecho e no começo do seguinte). Corte em cima da fala → abrir a ponta em `analise/ajustes.json` (`"ini"`/`"fim"` pelo id da análise) e refazer os passos 2 e 3; engasgo → tirar a palavra repetida; de propósito → anotar no plano. Só seguir com "pontas OK" ou cada caso ouvido.
4. **`base.py`** gera a base com cada corte preso ao quadro, a partir de um intermediário de fps exato (sem a imagem atrasar em relação à voz):
   ```
   python3 -I base.py --fonte analise/proxy.mov --montagem montagem/montagem.json --saida public/<projeto>/base.mp4 [--velocidade 1.2]
   ```
   Fonte HDR: use o proxy; fonte SDR: o vídeo original. Também gera `montagem/montagem-base.json` (tempos da base), que serve para legendas, rosto e cenas.
5. **`medir_respiros.py`**, antes de animar:
   ```
   python3 -I medir_respiros.py --video public/<projeto>/base.mp4 --montagem montagem/montagem-base.json
   ```
   Para cada junção acima de 0,10 s, ouça (no Reels gravado, até 0,3 s de cauda natural fica, ver acima). Consoante suave ou o fim de uma palavra que cai devagar é fala: fica, anotada no plano. Respiro, "hã" ou sopro de ar se crava em `analise/ajustes.json`, pelo id da análise:
   - `"ini"`: começar depois;
   - `"fim"`: terminar antes, por exemplo num final abandonado;
   - `"fim_max"`: teto do fim, para o sopro logo depois da última palavra.

   Depois, rode os passos 2 a 5 de novo.
5b. **`conferir_repeticoes.py`** (3.2), também antes de animar:
   ```
   python3 -I conferir_repeticoes.py --video public/<projeto>/base.mp4 --montagem montagem/montagem-base.json --regioes cravado/regioes.json
   ```
   Retranscreve cada trecho **da base**, exatamente nos tempos dele e sem margem, e aponta frase dita duas vezes: o fim de um trecho que volta no começo do seguinte, a mesma sequência de palavras duas vezes dentro do trecho, dois trechos seguidos que começam igual e trecho dividido pelo `cravar.py` cuja 2ª parte repete a 1ª. O motivo: quando a pessoa erra e recomeça ("a primeira coisa… a primeira coisa que você faz"), o whisper do trecho inteiro costuma limpar a repetição, e nem o texto da análise nem o `reinicios.py` mostram o erro. Num Reel real (não incluído), uma tomada repetida assim chegou ao vídeo entregue; o script acusa esse caso. Regras:
   - **palavra a mais na retranscrição da base é áudio de verdade**, nunca margem ou vizinho: ouça;
   - todo trecho que o `cravar.py` dividiu ("conferir texto") tem as duas partes ouvidas;
   - erro: `ini`/`fim` da tomada abandonada em `analise/ajustes.json` e passos 2 a 5 de novo; repetição de propósito (anáfora): anote no plano.

   O relatório completo (`repeticoes.txt`, ao lado da montagem: texto × ouvido de cada trecho) serve também para a conferência de palavras do passo 6.
6. Ouça cerca de 1 s em volta de cada emenda e a frase inteira. Na dúvida sobre palavra cortada, retranscreva aquele trecho da base e compare com o texto.
6b. **(4.0) O whisper não prova que a ponta está inteira.** Ele completa a palavra cortada pelo contexto e, em janela curta, às vezes inventa uma palavra no começo. Em toda ponta duvidosa:
   - olhe a curva (`python3 -I podcast.py curva analise/audio16k.wav DE ATE`): se no ponto do corte o som ainda está no nível da voz, a palavra foi cortada. Conte as sílabas e corte no vale real depois da última;
   - em fala corrida, o chiado das consoantes (`podcast.py espectro`) mostra onde a palavra começa: o "s" de "só", a explosão do "t" de "tá", a pausa antes do "dj" de "-dade";
   - depois de mexer numa ponta, **ouça a emenda inteira** (o fim do trecho junto com o começo do seguinte), não só o trecho: alongar uma ponta pode trazer a palavra vizinha e mudar o sentido (num corte real, "credibilidade" alongado trouxe um "ele não", e "tem dois tipos de autoridade" virou "ele não tem dois tipos de autoridade").
7. Na entrega, diga quantas junções o vídeo tem, a média e a maior que ficou.

Sem `audio16k.wav` não dá para cravar. Nesse caso, use `montar.py` com a margem antiga (0,06 s antes e 0,08 s depois, em 1,0×), ajuste pela escuta e pelo waveform e avise na entrega que os cortes não foram cravados.

O script mede; a decisão continua sendo de quem edita. Não use corte cego por amplitude sem ouvir. Consoantes suaves, sibilantes e caudas podem ficar abaixo do limiar de voz e precisam ser preservadas. Fade curtíssimo (4 ms, já no `base.py`) evita clique de áudio sem apagar ataques. Não aplicar dissolução visual longa entre rostos para esconder uma má decisão editorial.

## Linha do tempo única

Registre uma tabela: origem, início, fim, motivo, tomada mantida, velocidade, início e fim na montagem. Use intervalos sem sobreposição e uma convenção consistente, como fim exclusivo. Para um trecho: duração final = (fim da fonte − início da fonte) / velocidade. Um instante interno é convertido por início da montagem + (instante da fonte − início da fonte) / velocidade.

Default 1,0×. Se outra velocidade for pedida, preservar tom e sincronismo; não acelerar em duas etapas (`base.py --velocidade` aplica uma vez só). Não multiplicar novamente tempos já convertidos: depois da base, os tempos são os do `montagem-base.json`. Limites em quadros: início no quadro de antes da fala e fim no de depois (o `cravar.py` já entrega assim), cortando vídeo e áudio no mesmo quadro (`base.py`). Verificar o último frame e a cauda de áudio.

Os textos e eventos devem usar a montagem final, não timestamps antigos da gravação. Refaça o alinhamento após qualquer alteração de cortes. Guarde a decisão para poder recuperar margem sem reconstruir todo o vídeo.

## Critérios para seguir

- Nenhuma sílaba cortada no início ou final; `conferir_pontas.py` com "pontas OK" ou cada caso ouvido.
- Nenhuma palavra da tentativa descartada ou duplicação na emenda; `conferir_repeticoes.py` sem caso pendente (cada "OUVIR" ouvido e resolvido ou anotado).
- Última tentativa completa escolhida com contexto.
- Cortes cravados: `medir_respiros.py` sem junção acima de 0,10 s, ou cada uma ouvida e anotada como fala (consoante, cauda).
- Nenhuma respiração, estalo ou espera entre frases; nenhuma palavra atropelada.
- Legenda corresponde à fala montada; motion explica a versão mantida.
- Conclusão inteira, sem silêncio ou frame congelado acrescentado no final.

Se não foi possível ouvir as emendas, marque essa revisão como pendente. Inspeção textual e detector de silêncio não substituem escuta.
