# 09 — Implementação reproduzível

O método descreve decisões editoriais e visuais. O motor executa essas decisões. Use o motor funcional do projeto; para projeto novo com apresentador, Remotion é a rota principal sugerida. HyperFrames pode servir a um criativo HTML quando escolhido e verificado, mas não é pré-requisito nem motivo para migrar um projeto pronto.

## Ambiente e projeto

Consultar documentação da versão instalada, manifesto e lockfile. Confirmar dependências compatíveis antes de instalar extensões. Não misturar versões de pacotes Remotion arbitrariamente. Não atualizar Three.js, React ou renderizador para reproduzir uma referência sem demonstrar a necessidade e preservar versão anterior.

Usar uma pasta por projeto e separar fontes, derivados, mídia selecionada, composição, análise e exportação. Nenhum caminho deve depender do computador de quem criou o método. Preferir referências relativas ao projeto e arquivos locais resolvidos pelo motor. Não inserir mídia de outro cliente como exemplo.

## Remotion

Ler as skills oficiais disponíveis pertinentes a animação, mídia, legendas, 3D e renderização. Elas orientam a API; o Editron define o resultado editorial. Não copiar instruções de uma versão incompatível. Fontes: [documentação](https://www.remotion.dev/docs), [animação](https://www.remotion.dev/docs/animating-properties), [Three](https://www.remotion.dev/docs/three), [render](https://www.remotion.dev/docs/cli/render).

Derivar estados do frame/tempo da composição. Câmera, peças, texto e áudio devem reproduzir o mesmo resultado ao buscar qualquer instante. Não usar relógio real, aleatoriedade sem semente, setInterval ou física acumulada a cada reprodução. Prévia correta em ordem linear não comprova busca correta.

Separar reprodução da fonte, janela de crop e camadas de gráficos. Um layout não deve remontar o áudio a cada troca. Evitar duas fontes audíveis simultâneas. Se usar vídeo silenciado com áudio separado, garantir offsets, velocidade e duração iguais. Após um novo corte, atualizar todos os consumidores da linha do tempo.

Dimensionar duração pela montagem e cauda completa do áudio. Cuidar de fim exclusivo, arredondamento para frames e arquivos com VFR/rotação. Não congelar o final ou cortar a última sílaba para encaixar uma duração estimada.

## Scripts do pipeline

Use `../scripts/` antes de escrever código de análise, cortes ou legendas (ver [LEIA-ME da biblioteca](../biblioteca/LEIA-ME.md#scripts-do-pipeline-scripts)). Rodar Python com `python3 -I` (Windows: `py -3 -I`) e passar caminhos como argumentos. Revisão e render com `node scripts/revisar.mjs` e `node scripts/finalizar.mjs`, dentro da pasta do projeto.

## Biblioteca Editron

Para projeto Remotion, a [biblioteca](../biblioteca/LEIA-ME.md) traz tempo determinístico, texto cinético, fundos, transições, interface, contador, kit 3D com fonte real e posicionamento do banco autoral. Copiar para o projeto em vez de reescrever; adaptar tema e parâmetros por cena. Registrar no estado do projeto qual versão da biblioteca foi usada.

Armadilhas já observadas em render real: fonte 3D carregada dentro do canvas pode faltar no frame (carregar na raiz e passar por props); porta 3000 ocupada por outro servidor faz o render falhar com "não é um projeto Remotion" (usar `--port`); WebGL no Chrome headless do macOS funcionou com `--gl=angle`; caminhos relativos de saída dependem da pasta atual do terminal — conferir onde o MP4 foi escrito.

## 3D de verdade

Criar objetos com geometria volumétrica, materiais, luz, sombra e movimento determinístico. Texto extrudado precisa preservar acentos e espaçamento. Não chamar paralaxe de planos de “3D real”; técnicas 2D são válidas quando identificadas corretamente.

Medir projeção do objeto e sombra em todos os estados. Usar grupos separados para posicionamento no layout e animação interna. Controlar clipping, profundidade, ordem de render, transparência e superfícies coplanares. Testar antialiasing e sombras em MP4, não somente na viewport.

Reutilizar geometria/material quando possível. Reduzir resolução de sombra, subdivisões ou custo de efeitos apenas após verificar o impacto visual. Se GPU/renderer não suportar a cena, explicar o limite e oferecer simplificação honesta ou render isolado; não travar o projeto tentando configurações ilimitadas.

## HyperFrames, quando escolhido

Consultar as skills/documentação do ambiente e cumprir o contrato de composição e render. Animações devem ser buscáveis por tempo; assets e fontes precisam carregar de forma reproduzível. Não usar playback de relógio independente como base do vídeo. Não instalar o repositório inteiro de uma galeria para obter uma única técnica.

## Cor e decodificação

“Sem tratamento” significa ausência de alteração estética: nenhuma LUT, contraste, saturação ou filtro aplicado ao apresentador. Metadados HDR, espaços de cor e decodificação podem exigir gerenciamento técnico para saída SDR. Não anunciar HDR preservado se o motor produz SDR. Verificar um frame exportado com referência corretamente exibida; se houver diferença relevante, explicar e resolver a compatibilidade sem inventar um tratamento estético.

## Assets e fontes

Congelar arquivos usados no projeto, respeitando licenças. Aguardar carregamento de fontes, imagens e geometrias antes de capturar. Nunca depender de uma fonte substituta silenciosa ou URL expirada. Não copiar fontes de um pack sem verificar sua licença. Para modelos/assets externos, conferir a licença do arquivo, não só a do repositório.

## Renderização

Confirmar a composição e testar um trecho representativo quando ainda não houver prévia válida dessa versão. Em ajustes, testar primeiro o trecho afetado e suas fronteiras, conforme [continuidade](11-memoria-e-evolucao.md). Pedido de exportação de versão já revisada não reinicia a criação nem exige repetir um teste idêntico; o novo MP4 ainda precisa ser verificado. Em projeto com CLI compatível, estes são exemplos, não comandos a executar cegamente:

```sh
npx remotion compositions
npx remotion render CAMINHO_DO_ENTRY ID_DA_COMPOSICAO saida/teste.mp4 --codec=h264
```

Substituir os campos de exemplo com valores verificados, colocar caminhos com espaços entre aspas e escolher nome de saída novo. Confirmar flags na versão local. Não executar o exemplo enquanto contiver os nomes ilustrativos.

Para MP4, combinar contêiner, codec e áudio de acordo com destino e motor. A referência de entrega é H.264/AAC quando apropriado e disponível. Não mudar resolução, fps ou voz sem necessidade. O processo só está completo depois de o arquivo existir, ser decodificável e passar pela [revisão](10-revisao-exportacao.md).
