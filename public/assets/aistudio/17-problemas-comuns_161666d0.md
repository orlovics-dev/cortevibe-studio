# 17 — Problemas comuns e soluções

Ler quando algo falhar na preparação, no render ou na revisão. Primeiro rode `node <skill>/scripts/diagnostico.mjs`: ele aponta a maioria das faltas. Explique ao usuário em linguagem simples o que aconteceu e o que será feito; não repita a mesma tentativa sem uma hipótese nova.

## Instalação e ambiente

| Sintoma | Causa provável | O que fazer |
| --- | --- | --- |
| A IA diz que não consegue rodar comandos / não gera o vídeo | Chat no navegador ou celular (ChatGPT, Claude, Gemini) não acessa o computador | Usar Claude Code, Codex ou Gemini CLI ([adaptadores](../adaptadores/LEIA-ME.md)). No chat, só orientar passo a passo. |
| `node` não encontrado | Node.js ausente ou terminal aberto antes da instalação | Instalar a LTS de nodejs.org e abrir um terminal novo |
| `python3` não existe (Windows) | No Windows o comando é outro | Usar `py -3 -I script.py` (ou `python`) |
| `whisper-cli` não encontrado | whisper.cpp ausente ou fora do PATH | macOS `brew install whisper-cpp`; Windows: pasta `Release` do `whisper-bin-x64.zip` no PATH ([02](02-preparacao.md)) |
| Página de releases do whisper.cpp sem nada para baixar (Windows) | Desde a 1.9, a versão marcada como "Latest" sai sem arquivos | Abrir a pré-release com número de build do mesmo dia (ex.: `b5454`, logo abaixo na lista) e baixar `whisper-bin-x64.zip` |
| Transcrição vazia em `regioes.txt` | Modelo não encontrado | Salvar `ggml-small.bin` em `~/.cache/editron/` ou definir `EDITRON_WHISPER_MODEL` |
| Transcrição em inglês ou estranha | Modelo `.en` ou idioma errado | Usar `ggml-small.bin` (multilíngue) e `--idioma pt` |
| `npm install` falha | Node antigo, internet ou permissão da pasta | Conferir versão do Node no diagnóstico; não usar `sudo`; tentar de novo numa pasta do usuário |
| Primeiro render para com "Downloading Chrome Headless Shell" e um erro de conexão (`ENOTFOUND`, `EPERM`, `ECONNREFUSED`, `fetch failed`); desde a 4.5.16, o `finalizar.mjs` avisa em português que o download do navegador falhou | O render baixa uma vez por projeto o navegador do Remotion (~100 MB, de remotion.media) e a internet está desligada ou bloqueada (o Codex bloqueia a rede por padrão; rede de empresa ou antivírus também podem bloquear) | Conferir a internet; no Codex, rodar de novo pedindo a permissão de rede para o comando (ou a pessoa roda `npx remotion browser ensure` no Terminal, dentro do projeto); depois repetir o render. Nunca dizer que o pacote está sem arquivo: não falta nada no ZIP |
| `preparar-projeto.mjs` recusa a pasta | A pasta já tem arquivos | Escolher pasta nova, ou `--atualizar` se for um projeto Editron |
| Caminho com espaços quebra o comando | Falta de aspas | Sempre `"caminho com espaço/arquivo.mp4"` |
| O login (Claude Code, Codex ou Gemini CLI) abre no Internet Explorer ou a página não carrega | O navegador padrão do computador é antigo ou está quebrado | Primeiro, mostrar o link completo para a pessoa copiar e colar no Chrome, no Edge ou no Firefox. Se não resolver, guiar a troca do navegador padrão, um passo por vez: **Windows 11:** Configurações → Aplicativos → Aplicativos padrão → Chrome ou Edge → Definir como padrão. **Windows 10:** Configurações → Aplicativos → Aplicativos padrão → Navegador da Web. **Mac:** Ajustes do Sistema → Área de Trabalho e Dock → Navegador padrão. A senha é digitada só na página oficial de login, nunca no chat |

## Render

| Sintoma | Causa provável | O que fazer |
| --- | --- | --- |
| Render ou `verificar-texto` para com "Waiting for root component to load… not cleared after 28000ms" | O projeto demorou a abrir (dezenas de fontes do Google, computador ocupado ou rede lenta) | Desde a 4.0 o projeto-modelo espera até 120 s (`Config.setDelayRenderTimeoutInMilliseconds(120000)` no `remotion.config.ts`); num projeto antigo, acrescente essa linha. Feche tarefas pesadas (transcrição, outro render) e rode de novo |
| "não é um projeto Remotion" / porta ocupada | Outro programa usa a porta 3000 | Os scripts já usam `--port=3456`; se ocupada, `PORTA=3457 node .../finalizar.mjs ...` (Windows PowerShell: `$env:PORTA=3457`) |
| Erro de WebGL / 3D preto / render trava no 3D | Driver gráfico ou máquina sem GPU | Tentar `GL=swangle` (render por software, mais lento); reduzir sombras só se necessário ([09](09-implementacao.md)) |
| Texto 3D não aparece | Fonte carregada dentro do canvas 3D | `useOTFont` na raiz da composição e fonte por props ([biblioteca](../biblioteca/LEIA-ME.md)) |
| Fonte trocada / letras padrão no render | Sem internet (fontes do Google são baixadas no render) | Conectar e renderizar de novo |
| Som não toca / erro 404 de arquivo em `editron/` | Sons fora de `public/editron/` | `node <skill>/scripts/preparar-projeto.mjs <projeto> --atualizar` |
| B-roll congelado ou preto | Clipe sem `<Sequence>` tocando no tempo da composição | Usar `BrollWord`/`Sequence from` (armadilha da biblioteca) |
| MP4 do carrossel sem som | Esperado: slides são mudos | Renderizar com `-- --muted` |
| Render muito lento | 3D pesado, máquina simples | Revisar com `revisar.mjs stills` antes; um render completo por versão |
| Cartoon 3D: "Playwright: FALTA" ou `Cannot find package 'playwright'` | O Playwright não foi instalado na pasta do vídeo | Pedir autorização (≈ 170 MB) e rodar `node <skill>/modulos/cartoon-3d/ferramentas/preparar_cartoon.mjs <pasta> --instalar` ([24](24-cartoon-3d.md)) |
| Cartoon 3D: `Executable doesn't exist` / Chromium não encontrado | Falta o navegador do Playwright | `npx playwright install chromium` dentro da pasta do vídeo (o `--instalar` já faz isso) |
| Cartoon 3D: render demorado | WebGL pelo processador num computador simples | Avisar que pode demorar, sem prometer tempo; deixar rodando na tomada, sem suspender; se parar, `RESUME=1 node render.mjs frames "0-N"` continua de onde parou |
| Vídeo animado: a prévia veio com outro personagem (um soldado romano no lugar do escolhido) ou com o cenário de um exemplo (a ponte, o enquadramento da pedra) | O projeto foi montado a partir de um exemplo do pacote, não do cardápio (até a 4.5.11, o Cartoon 3D começava pelo exemplo do soldado e o `main.js` tinha a ponte dentro) | Pasta nova pelo catálogo: `node <skill>/modulos/catalogo/novo_projeto.mjs <pasta> --modelo NN --personagem NN`; prévia com `quadro.mjs` e `conferir_previa.mjs` antes de mostrar. Depois de 2 prévias reprovadas, parar e oferecer outro personagem ou modelo com preset ([catálogo](../modulos/catalogo/LEIA-ME.md)). |
| Cartoon 3D: quadro preto ou `page error` no render | Erro no `story.js`/`main.js` (o terminal mostra `ERR …`) ou driver de vídeo | Corrigir o erro mostrado e renderizar 1 quadro (`node render.mjs stills/t "10"`) antes do completo |
| Vídeo animado: **conferência da entrega REPROVADO** (vídeo virou `_REPROVADO.mp4`) | O MP4 saiu vazio (quadros pretos ou de uma cor só), mudo, congelado, fora da duração da voz ou sem legenda | **Não entregar.** Ler o motivo impresso e voltar para a etapa indicada: quadros vazios → o render não desenhou as cenas (renderizar 1 still e olhar); sem áudio ou mudo → conferir a voz e finalizar de novo; duração → o total de quadros tem de ser a duração da voz; sem legenda → conferir o `work/words.json`. Explicar à pessoa em português simples. Sem solução: parar e pedir ajuda pelo contato@editronpro.com. Nunca montar o MP4 por outro caminho ([24, seção 8](24-cartoon-3d.md#8-finalização-obrigatória-voz-legenda-e-música)) |
| Vídeo animado: **render sai todo preto** (stills ou quadros) | O navegador sem janela não está desenhando o 3D (WebGL), comum no Windows sem placa de vídeo ou dentro de um ambiente isolado | Renderizar 1 still e olhar antes de seguir; tentar de novo fora do ambiente isolado (no Codex, pedir permissão para rodar o render normalmente) e com o driver de vídeo atualizado; no Cartoon 3D o `render.mjs` já desenha pelo processador (`swiftshader`); no Windows, tentar `ANGLE=d3d11` (usa a placa de vídeo). **Nunca** trocar as cenas por fundo de cor sólida ou pela referência para "entregar assim mesmo": sem cenas, parar e pedir ajuda |
| Vídeo animado: a finalização para com "Falta a aprovação da pessoa" | O estilo ou a folha (no 2D, a prévia) não foram aprovados e anotados | Mostrar o still do estilo e a folha à pessoa, esperar o ok no chat e anotar com `scripts/aprovar.py`. Nunca anotar sem a resposta dela |
| Cartoon 3D: personagem novo não aparece | O `web/toon.js` não foi refeito depois de editar o elenco | `node <skill>/modulos/cartoon-3d/ferramentas/preparar_cartoon.mjs . --recompor` |
| Cartoon 3D: **vídeo sem som** | O MP4 foi montado sem o `finalizar_cartoon.py` (por exemplo, juntando os quadros direto com o FFmpeg) | Nunca montar de outro jeito: rodar o `finalizar_cartoon.py` (seção 8 da [24](24-cartoon-3d.md)). Ele junta a voz e a música e termina com erro se o áudio faltar |
| Cartoon 3D: "FFmpeg sem libass" no começo da finalização | FFmpeg mínimo, sem o filtro de legenda (o `ffmpeg` atual do Homebrew vem assim) | Não precisa fazer nada: o script desenha a legenda pelo Pillow (mais lento). Para ficar mais rápido, com autorização: `brew install ffmpeg-full` no Mac ou o build "full" no Windows. Sem Pillow e sem libass: `python3 -m pip install pillow` |
| Cartoon 3D: a voz ficou picotada depois do `limpar_voz.py --completo` | Voz baixa: partes da fala foram lidas como silêncio | Rodar de novo a partir da `voz_original` com `--completo --limiar -45` (ou `-50`), ou sem `--completo` (só volume), e ouvir antes de seguir |
| Vídeo animado: `conferir_planos.py` acusa "LONGO" | Cena com mais de 3 s sem troca de plano (cena escrita sem o `cam()`/`main.js` da 4.5, ou corte muito parecido com o plano anterior) | Dividir a cena em planos de até 3 s (outro ângulo ou outro zoom) e renderizar o trecho de novo |
| Cartoon 3D: a finalização para com "cobre um rosto em qualquer posição" | Personagem enquadrado bem na faixa da legenda (plano muito fechado) | Mudar o enquadramento da cena (rosto acima ou abaixo da faixa da legenda), renderizar o trecho de novo e finalizar |
| Cartoon 3D: legenda fora do tempo | Frase alinhada no lugar errado pelo `tempos.py` | Conferir `work/phrases.json` contra o áudio, corrigir à mão e rodar o `finalizar_cartoon.py` de novo (não precisa renderizar de novo) |
| Cartoon 2D: `waitForFunction: Timeout` no render | Arquivo faltando em `motor2d/` ou erro em `cenas.js`/`video.js` | Rodar o `preparar_2d.mjs` de novo na pasta (repõe o motor sem tocar nas cenas) e corrigir o erro mostrado em `ERR …` ([25, seção 10](25-cartoon-2d.md#10-problemas-comuns)) |
| Cartoon 2D: "quadros com problema de selo" maior que 0 | Selo cortado ou encostado em outro | Abrir `video/layout_issues.txt`, mover o personagem ou o selo e renderizar só aquele trecho |

## Imagem e som do vídeo

| Sintoma | Causa provável | O que fazer |
| --- | --- | --- |
| Vídeo de iPhone com cor lavada/escura | Fonte HDR (HLG/PQ) | `analisar.py` gera `proxy` SDR; usar o proxy na edição. Sem zscale/avconvert, instalar FFmpeg "full" |
| Proxy horizontal pequeno/borrado | Versões antigas reduziam para 1080 de largura | Corrigido na 2.0.0: lado maior até 1920 |
| Ficou um erro de fala ou frase repetida | Falso começo dentro do mesmo trecho | `reinicios.py` antes de `cravar.py --ajustes` ([03](03-cortes-transcricao.md)) |
| Frase dita duas vezes no vídeo, mas a transcrição mostra uma só | O whisper do trecho inteiro limpa a repetição | `conferir_repeticoes.py` na base: ouvir cada "OUVIR" e cortar a tomada abandonada com `ini`/`fim` em `ajustes.json` ([03](03-cortes-transcricao.md), passo 5b) |
| Sobrou respiro ou silêncio entre as frases | Corte pelo tempo da transcrição, sem cravar | `cravar.py` → `montar.py` → `base.py` → `medir_respiros.py`; junção apontada que for respiro: `ini`/`fim`/`fim_max` em `ajustes.json` ([03](03-cortes-transcricao.md)) |
| Cortou o começo ou o fim de uma palavra | Borda cravada em cima da voz (aviso "em som" no `CRAVAR.txt`) | Ouvir; afrouxar só aquele trecho em `ajustes.json` (`ini` um pouco antes ou `fim` um pouco depois) e rodar de novo |
| `montar.py` recusa `--descartar`/`--ajustes` | Trechos já cravados (ids novos) | Mudar o `ajustes.json` da análise e rodar o `cravar.py` de novo |
| Imagem atrasa em relação à voz no fim do vídeo | Base cortada direto da fonte de fps variável (celular) | Gerar a base com `base.py` (intermediário de fps exato, cortes no mesmo quadro) |
| Nomes ou termos errados na legenda | Transcrição | `correcoes.json` no `legendas.py`/`montar.py` (só o texto muda, nunca o áudio) |
| Legenda em cima de motion ou do rosto | Zona protegida invadida | Regras de [13](13-padrao-motion.md) (não sobreposição, testa livre); auditar quadros a cada 0,5 s |
| Texto do gancho continua depois da transição | Cena encerrada depois do pico | A cena anterior some no frame da união da transição |
| Áudio estourando | Pico da voz perto de 0 dBFS | `finalizar.mjs` aplica limitador só nos picos |
| Voz "muda" quando entra um efeito | Efeito na faixa da fala | Usar os sons `sons/voz/` (padrão do `Som`/`SwingSound` em vídeo com voz) e baixar o efeito ([08](08-audio-midias.md)) |

## Ferramentas opcionais (3.1)

| Sintoma | Causa provável | O que fazer |
| --- | --- | --- |
| `recorte.py` para com "só no macOS" | O recorte usa o Vision da Apple | Fazer a cena sem o recorte: título no vidro escuro do topo, longe da cabeça |
| `recorte.py`: "falta o swift" | Command Line Tools ausentes | `xcode-select --install` e rodar de novo |
| Título atrás da cabeça desalinhado ou com "fantasma" | O `quadro0` ou as `chaves`/`rosto` do `RecortePorCima` diferem do `ApresentadorCartao` | Usar o `quadro0`/`quadros` que o script imprimiu e as mesmas `chaves` e `rosto` |
| Título atrás da cabeça some no render | `RecortePorCima` antes do título no JSX, ou vídeo sem transparência | Ordem: `ApresentadorCartao` → `TituloAtras` → `RecortePorCima`; o FFmpeg precisa do `libvpx-vp9` |
| `camera_lenta.py` avisa "rife-ncnn-vulkan não encontrado" | RIFE não instalado ou pasta `rife-v4.6` longe do executável | Instalar ([02](02-preparacao.md), "Ferramentas opcionais") ou aceitar a versão do FFmpeg só em movimento lento |
| Câmera lenta com borrão duplicado ou quadriculado | Versão do FFmpeg em movimento rápido | Usar o RIFE ou escolher um trecho com movimento mais calmo |
| Foto ampliada com pele lisa "de plástico" | Real-ESRGAN puro em foto com grão | Manter `--mistura 0.7 --grao 5` (padrão); em foto muito ruidosa, `--mistura 0.6` |
| Letras borradas depois de ampliar | Ampliação não recupera texto pequeno | Não ampliar print com texto; redesenhar o texto em motion |

## Conteúdo Minimalista e Corte de Podcast (4.0)

| Sintoma | Causa provável | O que fazer |
| --- | --- | --- |
| `rostos.py` ou `podcast.py rostos` para com "só roda no macOS" | O rosto automático usa o Vision da Apple | Minimalista e estilo EDITRON: medir à mão um still por trecho. Podcast: `rosto_fixo` no `corte.json` com `[centro x, olhos y, largura]` de cada pessoa |
| "falta o swift" | Command Line Tools ausentes | `xcode-select --install` e rodar de novo |
| `palavra não achada na fala` no render do minimalista | O texto de um `ln(...)` não bate com a fala, ou o segundo `desde` está depois da palavra | Copiar o texto exatamente como foi falado e usar um `desde` um pouco antes da 1ª palavra |
| `podcast.py dados`: "destaque não achado na fala" | A frase do destaque difere do `texto` das peças | Usar a frase exatamente como está no `corte.json`; para uma repetição da frase, `"depois": <segundo da base>` |
| Palavra cortada no fim, mas o whisper mostra a palavra inteira | O whisper completa a palavra pelo contexto | Decidir pela curva (`podcast.py curva`): som ainda no nível da voz no ponto do corte = cortada ([03](03-cortes-transcricao.md), passo 6b) |
| Frase com sentido trocado depois de alongar uma ponta | A palavra vizinha entrou junto | Ouvir a emenda (o `montar` mostra cada uma) e cortar no vale antes da palavra vizinha |
| Tela "piscando" nas emendas | Um quadro com o enquadramento de outro trecho | `podcast.py piscadas`; o `CortePodcast` calcula a câmera quadro a quadro. Se aparecer num vídeo seu, confira se a composição procura o trecho por segundos arredondados |
| Rosto descentralizado por alguns quadros no podcast | O Vision perdeu o rosto (mão na frente, rosto de perfil) | Normal em gesto rápido; se durar, ajuste a ponta do trecho ou use outro trecho da fala |

## B-roll

| Sintoma | Causa provável | O que fazer |
| --- | --- | --- |
| A IA não consegue buscar no Pexels | Sem ferramenta de navegador | Usar a API do Pexels com chave do usuário, ou o usuário escolhe e baixa os clipes e entrega a pasta |
| Clipe baixado é 720p | É a resolução original no Pexels | Avisar o usuário; escolher outro se a nitidez importar |

Se o problema não estiver aqui, registre sintoma, comando, mensagem de erro (sem chaves ou dados pessoais) e o que já foi tentado no `ESTADO-DO-PROJETO.md`, e proponha um próximo passo concreto.
