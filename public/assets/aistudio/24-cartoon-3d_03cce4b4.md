# 24 — Cartoon 3D (vídeo animado sobre narração)

Formato novo da 4.3.0; fluxo revisto na 4.4.0 (quadro do estilo, finalização obrigatória, legenda fora do personagem, horizontal), na 4.5.0 (voz só com volume, música só se a pessoa quiser, legenda tirada da frente dos rostos sozinha) e na 4.5.11 (referência só como inspiração, aprovações anotadas e conferência da entrega que reprova vídeo vazio). Personagens 2D desenhados (cartões com contorno de tinta) num mundo 3D pintado, com câmera em movimento, profundidade de campo, legenda amarela no meio da tela e música do banco. A pessoa **não aparece**: o vídeo é feito sobre uma narração (a voz dela ou uma voz de IA). Funciona com **qualquer tema**: história, curiosidade, lição, explicação, bastidor, notícia, analogia do nicho dela.

**Desde a 4.5.12, o Cartoon 3D Histórias (modelo 03 do cardápio) usa o MOTOR DAS HISTÓRIAS** (`modulos/cartoon-3d/motor-historias/`): o do barco de Teseu, com personagens no traço editorial (`cast.js`), cenários de cada vídeo no `web/cenario.js` (kit limpo) e render rápido (`render_v2.mjs`). **O projeto nasce pelo catálogo** ([`modulos/catalogo/`](../modulos/catalogo/LEIA-ME.md)): `novo_projeto.mjs --modelo 03 --personagem NN` carrega o estilo do card (o traço, o personagem, a câmera base e a luz); o cenário e as cenas saem do roteiro (4.5.13); nenhum exemplo é copiado (o motor antigo, com a ponte do soldado dentro do `main.js`, saiu do pacote). A prévia é conferida contra o card (`conferir_previa.mjs`) e, depois de 2 prévias reprovadas, o agente para e oferece outro caminho. O motor antigo continua só na opção Curiosidades (modelo 04).

O motor fica em [`modulos/cartoon-3d/`](../modulos/cartoon-3d/LEIA-ME.md) e roda à parte do Remotion: uma página com three.js desenhada quadro a quadro por um Chromium sem janela (Playwright). As regras de edição de Reels (cartão, split, B-roll do Pexels, caixas do hook) **não se aplicam** aqui. Valem as deste arquivo, o núcleo e a 18 para os ganchos.

## 0. Uma aprovação só (4.5.19) e o modo econômico

Vale para **todos** os modelos de vídeo animado do cardápio: 03, 04, 01 e 05–08, 09, 10, 02, 11 (Pincel 1, 4.5.16; a conferência e a prévia dele estão no [guia do módulo](../modulos/pincel/LEIA-ME.md)) 12 (Impasto, 4.5.17; idem, no [guia do módulo](../modulos/impasto/LEIA-ME.md)) e 13 a 16 (Aquarela, Caneta e aguada, Tinta lavada, Xilogravura, 4.5.18; idem, nos guias dos módulos [aquarela](../modulos/aquarela/LEIA-ME.md), [caneta](../modulos/caneta/LEIA-ME.md), [tinta](../modulos/tinta/LEIA-ME.md) e [xilogravura](../modulos/xilogravura/LEIA-ME.md)).

**Primeira coisa no primeiro vídeo animado (4.5.19): perguntar o modo de aprovação**, se o `meu-perfil.md` não tiver `modo de aprovação:` (na mesma mensagem do cardápio, se o modelo ainda não foi escolhido):
> **Você quer fazer no modo rápido ou no modo detalhado?** (1) **Rápido:** poucas perguntas. Eu te mostro o plano e alguns quadros do vídeo uma vez só, faço o vídeo inteiro e, no fim, ajusto o que você quiser. (2) **Detalhado:** você aprova cada etapa (o roteiro, o plano de cenas, a prévia e a folha de quadros) antes de eu seguir. Gasta mais tempo e mais do seu plano de IA, mas você controla tudo.

Gravar `modo de aprovação: rápido | detalhado` no perfil e não perguntar de novo (a pessoa troca quando quiser: "muda para o detalhado"). Sem resposta = rápido. Sem código de aprovação nos dois modos.

**Modo rápido: a única parada é o plano de cenas em texto + a folha de 5 quadros espalhados (5.0), NA CONVERSA.** Os clientes reclamavam de responder 5 a 7 vezes para sair um vídeo (roteiro, modo, modelo forte, downloads, plano com código, conversa nova, prévia, folha). No rápido:
1. **Pedido:** a pessoa diz o tema (e o modelo do cardápio, se ainda não escolheu). Roteiro, voz e tempos saem direto, sem perguntar.
2. **Plano de cenas** (seção 4): voz com volume regulado (`limpar_voz.py`), transcrição (`tempos.py voz.mp3 roteiro.txt`), projeto pelo catálogo (`novo_projeto.mjs`, que cria o `PLANO-DE-CENAS.md` com os cortes da voz) e a direção de cada plano. `python3 -I <skill>/scripts/plano_cenas.py conferir .` confere; reprovado, corrigir sozinho.
3. **Cenas e prévia, antes de perguntar:** os planos no código, um por linha do plano, na mesma ordem e nos mesmos tempos, e a folha com **5 quadros espalhados** (5.0: o primeiro quadro, 3 do meio incluindo a virada e o fecho, com a legenda): `quadro.mjs` + `conferir_previa.mjs`, ou o `--previa` do motor. Confira você antes de mostrar.
4. **A aprovação:** `python3 -I <skill>/scripts/aprovar.py pedir plano --previa <imagem>` imprime o roteiro e o plano **em texto**. Cole na conversa, mande a imagem, diga numa linha o que ainda vai baixar (ferramentas do motor, navegador do render) e pergunte "Posso renderizar assim?". **Termine a resposta.** Sem código. A duração fora do alvo do modelo vai na mesma mensagem (o `aprovar.py` escreve).
5. **Com o "ok" dela**, numa mensagem dela: `aprovar.py plano "palavras dela"` e **o vídeo inteiro, sem outra pergunta**: folha de quadros (`plano_cenas.py folha .`, conferência sua: olhe em tamanho grande e corrija o que não bate com o plano) → render → finalização → conferência da entrega.
6. **Ajuste depois de entregue**, se a pessoa pedir: mude o plano (a aprovação cai; mostre só as linhas mudadas e peça o "ok" de novo) ou só o código da cena, e renderize de novo.
7. **Mudança pedida na resposta** (outra cena, outra frase): mude, gere a prévia de novo e peça de novo.

**Modo detalhado** (`modo de aprovação: detalhado`): cada etapa com a aprovação da pessoa, sem código, cada uma numa resposta: o roteiro (em texto, antes da voz) → o plano de cenas (`aprovar.py pedir plano`, em texto) → a prévia (`aprovar.py pedir estilo --arquivo <imagem>`) → a folha (`aprovar.py pedir folha --arquivo work/folha_planos.jpg`) → render e entrega.

**Não pergunte** (nos dois modos) o modo normal × econômico, não pare para pedir "use o modelo forte" e não ofereça conversa nova no meio do vídeo. O `work/ESTADO.md` continua sendo gravado depois da aprovação, só para retomar se a conversa cair (seção 4.1).

**O arquivo do plano é um só: `PLANO-DE-CENAS.md`, na pasta do vídeo** (seção 4). É ele que a execução segue e que a aprovação protege: se a tabela mudar depois de aprovada, a aprovação cai e o render completo para.

### 0.1 Modo econômico (só se a pessoa pedir pelo nome)
Para quem tem plano de IA pequeno e pede "modo econômico": o plano de cenas é feito no modelo forte e a execução no leve. Mesmo fluxo de cima, com uma diferença: depois do "ok" do plano, gravar o `work/ESTADO.md` e dizer a frase do `python3 -I <skill>/scripts/ambiente.py --aviso execucao --pasta <nome>` (trocar para o leve e abrir uma conversa nova). O modelo leve segue o `PLANO-DE-CENAS.md` **plano por plano, sem mudar cenas, cenários nem ordem**; a `conferir_previa.mjs` reprova o código que não segue o plano. Os nomes dos modelos vêm só do [`config/modelos.json`](../config/modelos.json).

## 1. Quando usar

- Pedido de "vídeo animado", "cartoon", "desenho", "bonequinhos", "no estilo daquele vídeo animado", ou escolha na apresentação.
- Pessoa sem vídeo gravado, só com uma ideia ou uma narração.
- **Vertical** (Reels, Shorts, TikTok): 30 a 60 s (até 90 s). **Horizontal 16:9** (YouTube): vídeo longo, desde a 4.4.0 (`--formato horizontal`).
- **Tempo:** não prometer quanto vai levar. Avisar só que o render pode demorar, dependendo do computador, e que dá para deixar rodando.

### 1b. Vídeo ou imagem de referência (4.5.11)

A pessoa pode mandar um vídeo de referência (um Reel animado baixado do Instagram, por exemplo) e pedir para "ilustrar o áudio usando esse vídeo". **A referência serve só de inspiração de estilo:**
- **nunca** reaproveitar, copiar ou recortar os quadros dela, e **nunca** usá-la como fundo do vídeo;
- extrair alguns quadros (`ffmpeg -i referencia.mp4 -vf fps=1/3,scale=360:-1 work/ref_%02d.jpg`), olhar e descrever em 3 a 5 linhas o que vai aproveitar: tipo de personagem, cenário, paleta, luz, câmera e ritmo. Anotar no `PLANO-DE-CENAS.md` (fora da tabela, numa seção "Referência");
- avisar numa frase: **"Vou usar o seu vídeo como inspiração de estilo e criar as cenas do zero para o seu áudio."**;
- seguir o fluxo da seção 2 **desde o passo 1**, com a aprovação do modo escolhido (rápido ou detalhado, seção 0). O áudio que ela mandou é a voz (passo 2); o roteiro é o texto dele (transcrever e mostrar para ela confirmar);
- **sem o formato dito** (só áudio + referência): perguntar o formato antes de começar, com as opções da apresentação do SKILL; referência animada → vídeo animado como primeira opção, depois o cardápio se for a primeira vez.

**O estilo desta referência (o Cartoon Histórias) é o padrão.** A opção **Cartoon Curiosidades** (4.5.1) só entra quando a pessoa pedir ("faz no estilo Curiosidades"). Ela traz brilho e granulação, elenco no traço do kit, mundo pintado e um roteiro de fato curioso, e tem guia próprio: [CARTOON-CURIOSIDADES.md](../modulos/cartoon-3d/CARTOON-CURIOSIDADES.md). Sem esse pedido, siga esta referência como está.

## 2. Fluxo padrão (4.4.0)

**No modo rápido (o padrão), a aprovação é uma só: o roteiro, o plano de cenas e a folha de 5 quadros (5.0), juntos, na conversa; no detalhado, cada etapa** (seção 0, 4.5.19). No rápido, a folha (passo 7) é conferência sua. Depois do "ok", seguir até o fim sem parar.

1. **Tema e roteiro.** A pessoa diz o que quer: tema ou vídeo de referência (a referência é só inspiração de estilo, seção 1b). Se não tiver, perguntar e sugerir temas pelo estilo de conteúdo dela. O roteiro segue o [núcleo do método](../NUCLEO-DO-METODO.md): roteiro central, **3 ganchos** nos pares do núcleo (o escolhido marcado) e a legenda do post.
   - No modo rápido, o roteiro vai para a pessoa **junto com o plano de cenas e a prévia** (seção 0); no detalhado, numa parada própria, antes da voz. Se ela for gravar a própria voz, mande o roteiro antes, para ela gravar; com voz de IA, mudar uma frase depois = gerar a voz de novo.
   - **Tamanho:** cerca de 2,5 a 3 palavras por segundo de fala (40 s ≈ 100 a 120 palavras). Frases curtas, uma ideia por frase: cada frase vira uma cena. Nada de rubrica ("[pausa]") dentro do texto falado.
   - **O primeiro quadro já é o gancho:** a primeira frase precisa de uma imagem forte e literal (seção 4).
   - **Sem texto de gancho na tela:** só a legenda da fala, desde a primeira frase. A imagem sozinha já tem que indicar o tema ([núcleo, seção 2](../NUCLEO-DO-METODO.md#2-ganchos), regra 3).
2. **Voz.** Pedir o arquivo de voz e explicar as opções: gravar no microfone ou no gravador do celular (lugar silencioso, sem música, uma pausa natural no fim de cada frase) ou gerar com IA.
   - Avisar uma vez: **o plano grátis do ElevenLabs não permite uso comercial e exige "elevenlabs.io" no título**. Para publicar com voz de IA, usar um plano pago ou uma opção com licença comercial no limite grátis (Google Cloud Text-to-Speech, Microsoft Azure Speech).
   - Pedir o texto final, se a pessoa mudou alguma coisa ao gravar.
3. **Regular o volume da voz** (seção 3): guardar a original como `voz_original.*` e rodar o `limpar_voz.py`. Por padrão ele **só regula o volume**: não corta pausa nem mexe na fala. Encurtar pausas e limpar a voz (`--completo`) só quando a pessoa pedir. Depois da transcrição, conferir **tropeços, frases repetidas e palavras erradas**. Se houver, mostrar à pessoa e perguntar se ela quer regravar o trecho ou se o agente corta.
4. **Preparar a pasta e marcar os tempos** com o `tempos.py` (seção 3).
5. **Plano de cenas** no `PLANO-DE-CENAS.md` (seção 4), conferido (`plano_cenas.py conferir`) e aprovado pela pessoa (no rápido, junto com a prévia; no detalhado, aqui: `aprovar.py pedir plano`) antes do render. No modo econômico, esta etapa é a do modelo forte (seção 0.1). Depois, **mundo, elenco e história** no código (seção 5), um plano por linha do plano.
6. **Quadro do estilo (aprovação obrigatória).** Antes de qualquer outra coisa, desenhar **um still do personagem escolhido no cenário do preset** (`node <skill>/modulos/catalogo/quadro.mjs . --t 0`), conferir contra o card (`node <skill>/modulos/catalogo/conferir_previa.mjs . --quadro work/previa-0.00.png`: reprovado, refazer a partir do preset sem perguntar) e só então mandar à pessoa: "Esse é o estilo do vídeo. Aprovado? Posso continuar?".
   - O personagem principal é o do card escolhido (bloco PRESET do `story.js`): mesma roupa, mesmas cores. Personagens secundários da história usam o mesmo traço (`cast.js`).
   - **Nunca propor uma folha de estilo que o motor não desenha** (imagem gerada, desenho feito por fora): toda proposta visual é um quadro do próprio motor.
   - **Duas prévias reprovadas** (pela conferência ou pela pessoa; anotar a dela com `conferir_previa.mjs . --reprovada "motivo"`): parar, explicar em português simples e oferecer outro personagem ou modelo com preset testado.
   - Se a pessoa pedir mudança ("mais gordinho", "mais redondo", outra roupa, outra cor), mudar, renderizar um still novo e perguntar de novo, até aprovar.
   - No modo rápido a prévia vai **dentro da aprovação única** (`aprovar.py pedir plano --previa <imagem>`); no detalhado, numa parada própria (`aprovar.py pedir estilo --arquivo <imagem>`).
7. **Folha de quadros** (4.5.14: `python3 -I <skill>/scripts/plano_cenas.py folha .` → `work/folha_planos.jpg`, um quadro do meio de cada plano com a frase e o que o plano pede embaixo): conferir cada quadro contra a linha do plano, corrigir o que não bate e seguir até o fim sem parar (no rápido, conferência sua; no detalhado, `aprovar.py pedir folha --arquivo work/folha_planos.jpg` e esperar).
8. **Conferência antes do render (4.5.9, passo fixo, sem parada):** no Cartoon Histórias (motor das histórias, 4.5.12), `node render_v2.mjs --conferir` na pasta do vídeo (personagem cortado, torto, pé fora do chão, atravessando objeto, rosto na faixa da legenda; só aponta: corrigir no `story.js` e rodar de novo). No 03, o número de ajustes da frase da entrega é a contagem dos planos corrigidos depois dos alertas. Desde a 4.5.14, num projeto do cardápio ele confere e para; o render completo só roda com a prévia e a folha aprovadas. No Pincel 1 (11, 4.5.16), `node render_pincel.mjs --conferir` na pasta do vídeo (primeiro quadro avançado, olho e boca fora da faixa da legenda, pastel só da virada em diante, 52 a 58 s, código seguindo o plano; [guia do módulo](../modulos/pincel/LEIA-ME.md)). Na Curiosidades, `node <skill>/modulos/conferencia/conferir.mjs` na pasta do vídeo. Ela confere corpo inteiro, pés no chão, cenário sem distorção, planos (nunca cortar entre o quadril e o pé, nunca 3 iguais seguidos), nada na frente do rosto e legenda fora dos olhos e da boca; corrige sozinha (até 2 tentativas por plano) e grava `ajustes.json`, que o motor lê no render. Olhar `work/conferencia/folha.jpg` e `alertas.jpg` antes do render e dizer à pessoa, na entrega, a linha que ela imprime: "Conferi os planos antes de renderizar: X ajustes feitos." Checklist e detalhes: [conferência](../modulos/conferencia/LEIA-ME.md). O personagem afundado já é corrigido na raiz pelo motor: um raio para baixo acha o piso embaixo de cada personagem e apoia os pés ali, com sombra de contato.
9. **Render completo** (seção 7): no Histórias, `node render_v2.mjs` → `work/video_mudo.mp4`; na Curiosidades, os quadros e a **conferência dos planos** (`conferir_planos.py --quadros frames` tem que dar "PLANOS OK").
10. **Finalização obrigatória** com o `finalizar_cartoon.py` (seção 8): voz, legenda e, se a pessoa quiser, música no MP4. **É o único caminho de entrega.** É proibido montar o MP4 por outro caminho: FFmpeg direto, fundo de cor sólida com o áudio, a referência como fundo ou qualquer "plano B". Ela para sem as aprovações do estilo e da folha e termina com a **conferência da entrega**, que reprova o vídeo vazio (seção 8).
11. **Entrega** (seção 9), só com "conferência: OK" e depois de **olhar a folha de 12 quadros**: cenas, personagens e legenda na tela.

**Se uma etapa falhar** (render preto, erro do navegador, conferência reprovada): explicar o erro à pessoa em português simples e tentar corrigir ([17](17-problemas-comuns.md)). Se não conseguir, **parar e pedir ajuda**, indicando o **contato@editronpro.com** (com um print do erro, o sistema e a etapa). **Nunca entregar um vídeo incompleto como se estivesse pronto**, e nunca trocar a etapa que falhou por um atalho.

## 3. Preparar a pasta do vídeo, tratar a voz e marcar os tempos

```bash
mkdir <pasta-de-trabalho>/cartoon-<tema> && cd <pasta-de-trabalho>/cartoon-<tema>
# copiar a narração da pessoa para voz_original.<ext> e o texto aprovado para roteiro.txt
python3 -I <skill>/modulos/cartoon-3d/ferramentas/limpar_voz.py voz_original.<ext> voz.mp3
python3 -I <skill>/modulos/cartoon-3d/ferramentas/tempos.py voz.mp3 roteiro.txt --saida work
# 4.5.12: o projeto nasce pelo CATÁLOGO (o modelo e o personagem que a pessoa escolheu no cardápio); nada de exemplo
node <skill>/modulos/catalogo/novo_projeto.mjs . --modelo 03 --personagem 09 [--formato horizontal]
# se responder "Playwright: FALTA": pedir autorização (download de ≈ 170 MB, uma vez só) e rodar de novo com --instalar
```

- `--formato horizontal` deixa o motor, o render e a finalização em 1920x1080. O formato fica guardado em `work/formato.txt`. Sem ele, o vídeo é vertical (1080x1920).
- `limpar_voz.py`: **por padrão só regula o volume** (−16 LUFS), sem cortar nada. Com `--completo` (só se a pessoa pedir), também encurta as pausas acima de 0,35 s e tira o ronco grave, mostrando a duração antes e depois; se cortar demais (voz baixa), rodar de novo com `--completo --limiar -45`.
- `tempos.py` usa o whisper.cpp do EDITRON (tempo por palavra, grafia do roteiro). Sem ele, alinha as frases pelos silêncios. Conferir a lista impressa: **as pausas têm de cair no fim das frases**. Se uma frase caiu no lugar errado, corrigir `work/phrases.json` à mão.
- Total de quadros = round(duração × 30). É o `TOTAL` do `story.js` (o `novo_projeto.mjs` já escreve com a duração da voz).
- Windows: `py -3 -I` no lugar de `python3 -I`.

## 4. Plano de cenas (`PLANO-DE-CENAS.md`, antes do código das cenas; 4.5.14)

**Um arquivo só**, na pasta do vídeo: o `novo_projeto.mjs` (ou `python3 -I <skill>/scripts/plano_cenas.py montar .`) cria a tabela com os cortes já marcados pela voz e a frase de cada plano. A direção preenche o resto:

| nº | início–fim | frase | cenário | o que aparece | tipo de plano | câmera |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 0.00–2.62 | Sísifo enganou os deuses duas vezes. | montanha | Sísifo já empurrando a pedra enorme encosta acima, ofegante | médio | aproxima |
| 2 | 2.62–5.79 | Como castigo, Zeus mandou que ele empurrasse uma | olimpo | Zeus no trono entre nuvens aponta para baixo, furioso | geral | desce |

**Modelo forte:** o plano de cenas é a parte que decide a qualidade. Se o perfil indicar que a pessoa usa um modelo leve, avise **uma vez, numa linha, junto com o plano** ("para os próximos, o plano sai melhor no modelo forte"), sem parar e sem esperar resposta.

**Regras de direção** (`plano_cenas.py conferir` reprova o que dá para medir e escreve no alto do arquivo quantos planos e cenários):
- **Um plano novo a cada 2–3 s**, cortando no começo da frase (~0,1 s antes da primeira palavra; os tempos do `montar` já vêm assim). **Nenhum plano acima de 3 s** (a conferência do vídeo pronto reprova acima disso); no mínimo 15 planos por minuto (o ideal, 20–30).
- **Cada frase ilustrada literalmente:** o que a frase diz aparece na tela. Frase abstrata: metáfora visual (as contas que voltam = o personagem empurrando uma moeda gigante), close no rosto ou diagrama.
- **Close no rosto na emoção** e quando a frase fala com "você"; objeto importante em destaque (tipo "detalhe").
- **Cenário novo a cada mudança de ato** (do mito para a vida de hoje, de um lugar para outro), aberto com um plano geral. Vídeo de mais de 30 s nunca fica num cenário só.
- **Nenhuma cena vazia:** plano sem personagem só com o objeto ou a ação da frase.
- **Poses e câmera variando:** nunca a mesma pose em planos seguidos; nunca 4 planos seguidos do mesmo tipo (geral, médio, close, detalhe, diagrama), a não ser numa montagem rápida de planos curtos; a câmera sempre se mexe (aproxima, afasta, lateral, sobe, desce, segue).
- **Gancho no 1º segundo:** a ação já acontecendo e o objeto principal na tela. **Fecho visual no último plano.**
- **Conferências da 4.5.15** (cada uma diz o nº do plano e o que fazer): **cena repetida** (duas linhas seguidas quase iguais em "o que aparece", ou a mesma cena em mais de 2 planos); **câmera repetida** (o mesmo movimento em mais de 3 planos seguidos); **personagem parado** ("parado", "em pé olhando", "olhando para a câmera"…) em plano geral ou médio, e **close sem a expressão** do rosto (close de objeto é "detalhe"); **plano sem ação** (geral ou médio sem verbo de ação em "o que aparece"; passa o plano geral que abre um cenário novo e um plano de passagem de vez em quando, nunca dois seguidos nem mais de 1 em cada 4).

- **Variar o tamanho dos planos:** gancho em plano médio-fechado → plano aberto revelando o lugar → dois personagens → detalhe no objeto-chave → reação em close → movimento pelo cenário no desfecho.
- **Regra dos 3 s (4.5.0): a câmera nunca fica mais de 3 s no mesmo plano.** No `PLANO-DE-CENAS.md`, cada plano dura até 3 s; se a mesma cena precisa de mais tempo, ela volta de outro ângulo ou com outro zoom. Na Curiosidades (04), o `main.js` corta sozinho para um plano mais fechado a cada 2,5 s quando um plano do `story.js` passa de 3 s; **no 03 (motor das histórias) não há corte automático**: cada linha do `PLANO-DE-CENAS.md` já tem até 3 s (zoom 1,22; muda com `punch` no plano ou na câmera). Antes do render, `python3 -I <skill>/modulos/cartoon-3d/ferramentas/conferir_planos.py --story web/story.js` mostra em que quadros entram esses cortes, para conferir nos stills; depois do render, `conferir_planos.py --quadros frames` precisa dar "PLANOS OK".
- **Luz marca a virada:** dia para o normal, dourada para drama ou decadência, azul-noite para explicação. Salto de tempo ganha um clarão branco de 6 quadros.
- **A virada ganha impacto:** câmera avançando com leve giro. O desfecho físico cai na última palavra.
- **Legenda nunca em cima dos olhos ou da boca de nenhum personagem** (4.5.0; desde a 4.5.9 ela pode passar pelo rosto, só não pelos olhos e pela boca). O `render.mjs` grava onde está cada rosto em `work/rostos.json`, e o `finalizar_cartoon.py` tira a legenda de cima dos olhos e da boca sozinho; se não houver posição livre, ele para com erro e a cena precisa de outro enquadramento.
  1. **Primeiro, enquadrar:** a legenda fica no meio (vertical ≈ 45 a 55% da altura; horizontal, no terço de baixo). Compor a cena com o personagem acima ou abaixo dessa faixa: nos planos fechados, olhos acima de ~40% da altura no vertical.
  2. **Se não der, mover a legenda daquela cena:** no `PLANO-DE-CENAS.md`, numa seção **"Legenda"** fora da tabela (plano nº → meio / alto / baixo) (vertical: alto ≈ 35%, baixo ≈ 63%; horizontal: alto ≈ 14%). Isso vira o `work/legenda_posicoes.json` da finalização: `[[de_s, ate_s, "alto"], ...]`. Nunca longe do centro. Se as três estiverem ocupadas por rostos, o script ainda tenta as reservas do vertical, topo (≈ 22%) e rodapé (≈ 72%); nunca acima disso nem nos ~25% de baixo (é onde o Instagram põe a legenda do post e os botões).
- **Qualquer tema vira cena:** um conceito abstrato ganha um personagem fazendo algo concreto (um homem empurrando uma pedra, alguém trocando tábuas de um barco, uma balança, uma porta, uma estrada que se divide).

### 4.1 Retomar numa conversa nova (4.5.15; só se a conversa cair ou no modo econômico)

Desde a 4.5.19 a conversa nova **não é oferecida** no meio do vídeo. O `work/ESTADO.md` serve para retomar se a conversa cair, se a pessoa abrir outra por conta própria ou no modo econômico.
1. **Com o plano aprovado**, gravar o `work/ESTADO.md` na pasta do vídeo:
   ```
   # Estado do vídeo <nome da pasta>
   Modelo do cardápio: <NN> · personagem: <NN>
   Feito: roteiro, voz e tempos, projeto pelo catálogo, PLANO-DE-CENAS.md aprovado (<n> planos, <n> cenários)
   Aprovação: veja work/aprovacoes.json (plano: sim)
   Próximo passo: os planos no código, um por linha do plano aprovado; depois prévia e folha (conferência) → render → finalização (24, seção 0)
   ```
2. **Não ofereça a conversa nova** no modo normal: siga direto para o vídeo. No modo econômico, a frase do `ambiente.py --aviso execucao --pasta <nome>` (seção 0.1).
3. **Na conversa nova** ("continua o vídeo da pasta <nome>"): ler só o `work/ESTADO.md`, o `PLANO-DE-CENAS.md` e a parte desta referência do passo seguinte, e continuar de onde parou. As aprovações continuam valendo pelo `work/aprovacoes.json` (o `aprovar.py` e os renders conferem). A cada etapa feita, atualizar o `work/ESTADO.md`.

## 5. Mundo, elenco e história (no código)

### 5.0 Cartoon Histórias (motor das histórias, 4.5.12)

**Desde a 4.5.13, o preset dá só o estilo e o plano nasce vazio:** os planos saem do `PLANO-DE-CENAS.md` aprovado (4.5.14: um `S(...)` por linha, no início, no cenário e com o tipo de plano da linha). Exemplo (Sísifo):

```js
// cenario.js: só os lugares que o roteiro pede
const lugares = [R.montanha(K)];
// story.js: um S(...) por frase
S('gancho', 0, 'montanha', 'gold', camLado('montanha', -1.4, -0.9, { dist: 6.2, roll: -4 }), ...empurraPedra('sis', 'teseu09', -1.4, -0.9), { tam: 'medio' });
S('castigo', 2.74, 'montanha', 'gold', camLado('montanha', -0.7, -0.7, { dist: 2.4, altura: 1.55, alvo: 1.4, frente: 0.15, recua: 0.4, fov: 36 }), (A) => pe(A, 'sis', 'teseu09', { ...POSE.STAND, head: -16 }, -0.7, fh('montanha', -0.7, 1.0), 1.0, EX.worry), (W) => { W.pedra = { x: 0.6, z: 0 }; }, { tam: 'close' });
S('montanha', 3.71, 'montanha', 'gold', mv([-6, 2.5, 17], [-5.5, 5.5, 16], [3, 4.6, 0], [4, 6.2, 0], 52, -6), ...empurraPedra('sis', 'teseu09', -0.7, 0.3), { tam: 'aberto' });
```

- **Lugares prontos** (`web/receitas.js`): `R.montanha` (o morro verde do Sísifo à beira-mar, com a pedra: `W.pedra = { x, z }`), `R.porto` (o barco do Teseu), `R.figueira` (a figueira do Epicteto; `W.estacao`), `R.campo` e `R.palacio`.
- **Ações:** `ACAO.empurrar`, `carregar`, `correr(f)`, `andar(f)`, `cair`, `apontar`, `ajoelhar`, `sentar`, `comemorar`, `pensar`, `triste`, `alcancar`, `golpear`, `oferecer`. `empurraPedra(id, chave, x0, x1)` devolve os atores e o mundo do plano, com a pedra encostada no chão e nas mãos.
- **Câmera:** os cartões dos personagens olham sempre para a câmera; no `empurraPedra` a pedra fica à direita dele (x maior), então a câmera vem do lado da frente (z positivo, como o `camLado` faz): por trás, a pedra aparece do lado errado. `camLado(lugar, x0, x1, { dist, altura, alvo, frente, recua, fov, roll })` segue o personagem no chão do lugar (lê a altura em cada quadro: use nas encostas); `mv(...)` é o travelling livre (alturas fixas, só em chão plano). O 8º parâmetro do `S` é `{ tam: 'aberto' | 'medio' | 'close' }`: o desfoque de fundo só existe no close.
- **Prévia e conferência** (só com o plano aprovado): `quadro.mjs . --ate 10 --passo 0.5 --saida work/previa/q`, depois `conferir_previa.mjs . --previa work/previa` (reprova também o código que não segue o plano).

Arquivos na pasta do vídeo (`web/`), escritos pelo `novo_projeto.mjs`:
- **`story.js`:** o plano de cenas. Mantém a estrutura (luzes `LP`, expressões `EX`, `pe()`, câmera `mv()`, `S(...)` e a linha do tempo no fim) e reescreve só o `TOTAL` e os planos. Cada plano: `S(id, início_s, cenário, luz, câmera, atores, mundo)`; o corte cai 3 quadros antes da palavra (`F(t)`).
  - **Elenco:** o bloco `// PRESET personagem NN … // /PRESET` traz o personagem do card e **não muda** (a conferência compara). Personagens secundários ganham entradas novas em `L` (cores da roupa) no mesmo traço: `L.nome = { skin, tunic, drape, hair, style, beard, ... }`.
  - **Atores:** `pe(A, id, chave, POSE.X, x, y, z, EX.y, { after })`. Poses em `POSE` (STAND, HERO, POINT, OFFER, REACH, SIT, KNEEL, WALK com `walkP`…), expressões em `EX`. Pés no chão: `y = fh('cenário', x, z)`.
  - **Câmera:** `mv(pos0, pos1, alvo0, alvo1, fov)`, travelling suave com deriva; o motor corta para um plano mais fechado a cada 2,5 s nos planos longos. No vertical, câmera baixa (~0,8–1,3 m) deixa o rosto acima da faixa da legenda.
- **`cenario.js`:** os lugares do vídeo: as receitas que o roteiro pede (`receitas.js`) e, para lugar novo, o kit limpo (`limpo.js`: `chaoLiso`, `paredeLisa`, `arvoreRedonda`, `morros`, `objeto`) e formas simples (`box`, `cyl`, `sph`, `toon`). Começa vazio: nenhum lugar padrão. No máximo 2 ou 3 objetos por plano, personagens sempre na frente. `ABERTOS` lista os cenários ao ar livre; `update(W, f, set)` move peças (a pedra que rola, uma porta).
- **`main.js`, `cast.js`, `char2.js`, `chars.js`, `limpo.js`, `conferencia.js`:** o motor. Não editar.

### 5.0b Curiosidades (motor da 4.5.1)

O `story.js` e o `world.js` saem do preset do modelo 04 (`novo_projeto.mjs --modelo 04 --personagem 12`); o guia é o [CARTOON-CURIOSIDADES.md](../modulos/cartoon-3d/CARTOON-CURIOSIDADES.md). As seções 5.1 a 5.4 abaixo descrevem esse motor (elenco em `roman.js` + `elenco_curiosidades.js`).

### 5.1 Mundo (Curiosidades: `web/world.js`)
- Construir com formas simples e as peças pintadas do `mundo_pintado.js` (chão, colinas, casas, árvores, plantação, estrada, cerca).
- **Peças que se mexem** (desabamento, queda, porta abrindo) são grupos com pivô, guiados por um progresso de 0 a 1, com suavização e partes defasadas.
- Texto dentro da cena (placa, inscrição) com UV planar. Conferir que não saiu espelhado.

### 5.2 Elenco (Curiosidades: `web/elenco_curiosidades.js` → `web/toon.js`)
- `curFront(p, roupa, opts)` desenha a pessoa; roupas em `OUTFITS_CUR` (ou o objeto da roupa direto, como no preset). Bichos no mesmo traço (`emuCur`).
- **Depois de editar o elenco:** `node <skill>/modulos/cartoon-3d/ferramentas/preparar_cartoon.mjs . --recompor` (refaz o `web/toon.js`).
- Os cartões giram só no eixo vertical, têm sombra no chão e nunca recebem a tinta do mundo.

### 5.3 Movimento: suave e vivo (`web/motion.js`)
- **Câmeras:** `camFromKeys(keys, f, {kicks})`.
  - Deslizes suaves de 18 a 45 quadros; `easeOut` em revelações e chicotes.
  - `path` com pontos intermediários para curvas.
  - Todo plano parado se mexe um pouco: **nada fica estático por 4 quadros ou mais**.
  - Giro de 3 a 5° no drama e tremida de 7 quadros nos impactos.
- **Continuidade:** preferir movimentos contínuos (sair de um close para o plano aberto, mudar o foco, passar pelo cenário, avançar até um objeto). Corte seco só em salto de lugar ou de tempo, com clarão.
- **Personagem nunca congela:** `idle(f, seed)` em todo cartão, piscadas com `blinkAt` e cabeça balançando nas palavras fortes.
- **Ações:** antecipação → passa do ponto (`back`) → assenta (`spring`). Uma pisada = mergulho de 2 quadros + poeira + tranco. Risada = inclinação alternada + balanço.
- **Movimento secundário:** pano balançando, folhas, poeira, gotas, "Zzz", água correndo. Sempre tem algo se mexendo.
- **Caminhada:** `walk()` dá a distância e a fase do passo; pés plantados, balanço de 3 a 7%.
- **Lente:** desfoque de fundo nos closes e planos médios (cInf 8–14 px), foco nos olhos. Planos abertos nítidos. Mudança de foco em ~14 quadros.

### 5.4 Armadilhas do motor da Curiosidades (manter se mexer no `main.js` dela)
- `#include <fog_vertex>` / `<fog_fragment>` ficam em linhas próprias.
- O passe final escreve `linearToOutputTexel(...)` (os alvos de render são lineares, HalfFloat).
- O passe de normal e profundidade troca os materiais por objeto:
  - mundo → normal/profundidade;
  - cartões → máscara com teste de alfa (rgb 0, a = profundidade);
  - sombras de contato, nuvens e céu escondidos;
  - água → normal plana.

  Névoa e sombras ficam desligadas nesse passe.
- A tinta entra só do lado de perto dos saltos de profundidade; os vincos vêm do produto escalar das normais; vizinhos de cartão são pulados; a tinta some entre ~140 e 520 m.
- Desfoque de lente: 48 amostras com teste de círculo de confusão por amostra (sem vazar o primeiro plano).
- O sol vem de azimute/elevação por preset de luz; a câmera de sombra fica centrada na ação de cada plano.

## 6. Folha de quadros principais (antes do render completo)

```bash
# Histórias (4.5.12): o meio de cada plano em PNG
node <skill>/modulos/catalogo/quadro.mjs . --t 1.2 --t 3.5 --t 6.0 ... --saida stills/a
python3 -I folha.py stills stills/folha_a.jpg
# Curiosidades
node render.mjs stills/a "5,40,120,..."     # o meio de cada cena + transições e ações-chave
python3 -I folha.py stills/a stills/folha_a.jpg
```

Olhar a folha e corrigir estas armadilhas:
- **Quadro vertical estreito:** meia largura visível = d·tan(hfov/2), com hfov = 2·atan(tan(vfov/2)·0,5625). A 4 m com fov 40, isso dá ±0,8 m. Escalonar os personagens em profundidade.
- **Câmera mal posicionada:**
  - grade ou poste na frente do rosto (câmera dentro da grade ou a ~2,5 m de altura);
  - caminho da câmera atravessando casa, telhado ou arbusto;
  - objeto a menos de ~2 m da câmera;
  - herói escondido atrás de uma coluna.
- Texto espelhado; peça solta deslocada para o lado errado.
- Grupos de material na extrusão: 0 = tampas, 1 = laterais + topo.
- **Tinta faltando:** depurar a saída só de bordas. Raio da tinta ~2,5 px em 1080. O céu conta como profundidade distante, não como cartão.
- **Legenda sobre rosto** (seção 4): a finalização tira a legenda da frente sozinha; se ela parar com erro, ajustar o enquadramento daquela cena. Quadros feitos antes da 4.5.0 não têm `work/rostos.json`: conferir à mão.

Mandar a folha à pessoa com um resumo de uma linha por cena. **Com o "ok", seguir sem parar até a entrega.** (O estilo do personagem já foi aprovado antes, no quadro do estilo.)

## 7. Render completo

```bash
# Histórias (4.5.12): vídeo mudo direto, 24 q/s, placa de vídeo e vários processos
node render_v2.mjs                              # -> work/video_mudo.mp4 (e work/rostos.json); --continuar retoma
# Curiosidades
node render.mjs frames "0-<TOTAL-1>"           # em segundo plano, acompanhando o progresso
RESUME=1 node render.mjs frames "0-<TOTAL-1>"  # continua de onde parou (Windows PowerShell: $env:RESUME=1)
```

- **Tempo:** não prometer. Avisar que pode demorar (depende do computador) e que dá para deixar rodando. Em vídeo longo, renderizar por partes (intervalos de quadros) e avisar o progresso a cada parte.
- Os quadros saem como `frames/f00000.jpg` (5 dígitos, para vídeos longos).
- **Espaço:** cerca de 1 GB por minuto de vídeo em quadros JPG temporários. Depois da entrega aprovada, a pasta `frames/` pode ser apagada (com autorização).
- Não rodar transcrição pesada ao mesmo tempo em computador fraco. Notebook: ligado na tomada e sem suspender.

## 8. Finalização obrigatória: voz, legenda e música

```bash
python3 -I <skill>/modulos/cartoon-3d/ferramentas/finalizar_cartoon.py [--video work/video_mudo.mp4] --saida out/<tema>.mp4 \
  --musica <faixa-do-banco | caminho/da/musica.mp3 | nenhuma> \
  [--plano-musica work/plano_musica.json] [--posicoes work/legenda_posicoes.json]
```

- **É o único caminho de entrega.** Nunca juntar os quadros com outro comando: sem este script o vídeo sai **sem voz**. Se o script falhar, resolver (ver a [17](17-problemas-comuns.md)) e rodar de novo.
- **Música (obrigatório informar):**
  - **só se a pessoa quiser:** vale a resposta da pergunta 5 do perfil; se ela não respondeu, perguntar uma vez e gravar no perfil;
  - quer música → uma faixa do banco escolhida pelo clima do roteiro, pelo nome do arquivo em `assets/musica/`; não quer → `nenhuma`;
  - **vertical:** uma faixa só, inteira, do começo, sem cortes nem trocas;
  - **horizontal longo:** `--plano-musica` com `[["faixa", início_s], ...]`, trocando **só nas viradas de ato**, com transição de 3 s, nunca no meio de uma frase;
  - a música fica 18 dB abaixo da voz (`--musica-db`; conferir ouvindo). Regra completa por tipo de vídeo em [08](08-audio-midias.md#música-por-tipo-de-vídeo-440).
- **Legenda:** amarela, Poppins Bold.
  - Vertical: no meio, uma linha de até 4 palavras, tamanho 96.
  - Horizontal: no terço de baixo, até 6 palavras, tamanho 64.
  - Quebra na pontuação; frase longa vira linhas equilibradas, sem palavra curta solta no fim. Letras minúsculas como no padrão (`--manter-maiusculas` se a pessoa pedir).
  - **Nunca em cima de olho ou boca (4.5.9):** antes de montar, o script confere cada linha contra os olhos e a boca dos rostos de `work/rostos.json` e troca a posição se precisar ("legenda: … saiu de meio para alto"). Se nenhuma posição estiver livre, termina com erro: mudar o enquadramento da cena e renderizar o trecho de novo. `--permitir-legenda-no-rosto` só se a pessoa pedir.
  - `--posicoes` dá a posição preferida nos trechos marcados no plano de cenas (seção 4).
- **Formato:** vem do tamanho dos quadros (ou `--formato`).
- **FFmpeg:** o script procura sozinho um FFmpeg com libass (o `ffmpeg-full` do Homebrew no Mac, os builds completos no Windows). Sem libass, ele desenha a legenda com o Pillow nos quadros: é mais lento, mas o resultado é o mesmo. A voz e a música entram sempre.
- **Aprovações:** o script para antes de montar se o `work/aprovacoes.json` não tiver o **estilo** e a **folha** (anotados com `scripts/aprovar.py` depois do ok da pessoa). Também para se os quadros não baterem com a duração da voz (mais de 0,5 s).
- **Saída e conferência da entrega (4.5.11, `scripts/conferir_entrega.py`, automática):**
  - saída em −14 LUFS, pico −1,5 dBTP, H.264 + AAC;
  - **REPROVA** se: não houver faixa de áudio ou ela estiver muda; a duração diferir da voz em mais de 0,5 s; mais de 10% dos quadros amostrados (1 por segundo) estiverem quase pretos ou quase de uma cor só; a imagem ficar congelada por mais de 3 s; ou a legenda estiver ligada e não aparecer em nenhum quadro amostrado;
  - reprovado, o MP4 vira `out/<tema>_REPROVADO.mp4` e a mensagem diz para qual etapa voltar: **não entregar**;
  - grava `out/<tema>_folha.jpg` com 12 quadros do vídeo inteiro: **olhar antes de entregar**.

## 9. Entrega

- O MP4 (com a conferência "OK" do script: cenas na tela, sem congelar, voz com som, duração certa e legenda) e a folha de 12 quadros.
- **As 3 ideias de gancho** (a usada marcada) e **a legenda do post pronta**, conforme o [núcleo, seção 5](../NUCLEO-DO-METODO.md#5-legenda-do-post-e-legenda-no-vídeo).
- Uma linha por cena, contando o que ela mostra.
- A música usada (ou "sem música", quando a pessoa pediu).
- Oferecer ajustes por conversa: trocar uma cena, mudar a música, deixar a legenda maior. **Mexer só no que foi pedido**; se o ajuste mudar a imagem, refazer só os quadros afetados (`node render.mjs frames "a-b"`) e finalizar de novo.

## 10. Créditos

O motor deste formato vem do kit gratuito `cartoon-short-kit` / skill `cartoon-audio-short` (liberado pelo autor para uso e venda), com a biblioteca de personagens Pen de mromidev/claude-animated-shorts (MIT) e three.js r160 (MIT). Detalhes em [LICENCAS-DE-TERCEIROS.md](../LICENCAS-DE-TERCEIROS.md).

## Rota do 3D (5.0)

(Movida do SKILL na 5.0.)

| Tarefa | Ler | Executar (scripts/) |
| --- | --- | --- |
| Cartoon 3D (vídeo animado) | núcleo, 18, **24** e o [LEIA-ME do módulo](../modulos/cartoon-3d/LEIA-ME.md) | roteiro pelo núcleo (3 ganchos + legenda do post; vai para a pessoa junto com o plano) → voz da pessoa ou de IA → `preparar_cartoon.mjs` (`--formato horizontal` para o YouTube) → **`limpar_voz.py`** (só volume, por padrão) → `tempos.py` (conferir tropeços; nomes pelo roteiro) → `novo_projeto.mjs` (catálogo) → **`PLANO-DE-CENAS.md` conferido (`plano_cenas.py conferir`)** → mundo, elenco e `story.js`, um plano por linha → folha de 5 quadros (diretor `--etapa previa` aprovado) → **aprovação única NA CONVERSA (plano em texto + prévia: `aprovar.py pedir plano --previa`)** → `plano_cenas.py folha` (conferida por você) → render completo → `conferir_planos.py --quadros frames` (nenhum plano acima de 3 s) → **`finalizar_cartoon.py`, obrigatório e único caminho de entrega** (para sem o plano aprovado; voz, legenda tirada da frente dos rostos pelo `work/rostos.json`, música só se a pessoa quiser; **conferência da entrega**: reprova vídeo vazio, mudo, congelado, fora da duração da voz ou sem legenda) → olhar a folha de 12 quadros → entrega |
