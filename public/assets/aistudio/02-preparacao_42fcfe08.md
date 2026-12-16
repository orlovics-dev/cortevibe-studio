# 02 — Preparar um computador do zero

Instruções, não um instalador. Compatibilidade documental com macOS e Windows; Linux somente após verificar suporte das ferramentas escolhidas. Não presumir sistema, hardware ou programas pelo conteúdo do ZIP. Revalidar requisitos oficiais na data de uso: [fontes](12-fontes.md).

## Rota recomendada (testada) — faça nesta ordem

Use esta rota em computador novo. As seções A–E abaixo detalham critérios e cuidados. `<skill>` é a pasta da skill, a que tem o `SKILL.md`: no ZIP, desde a 4.5.16, a pasta `editron/` (antes, `skills/editron/`), ou a cópia instalada. Rode os comandos no terminal do agente, um grupo por vez, com autorização do usuário para cada instalação.

**1. Diagnóstico (não altera nada)**

```sh
node <skill>/scripts/diagnostico.mjs
```

Mostra Node, npm, FFmpeg, ffprobe, suporte a HDR, Python, whisper.cpp, modelo de transcrição, projeto e espaço livre, cada um como PRONTO / FALTA / OPCIONAL, com a próxima ação. Se o próprio Node faltar, o script não roda: instale o Node primeiro.

**2. Instalar só o que faltar**

| Item | macOS | Windows |
| --- | --- | --- |
| Node.js LTS (20.19+, 22.13+ ou 24+) | instalador de [nodejs.org](https://nodejs.org/en/download) (ou `brew install node`, se o Homebrew já existir) | instalador de [nodejs.org](https://nodejs.org/en/download) |
| FFmpeg + ffprobe | `brew install ffmpeg` ([Homebrew](https://brew.sh)) | build indicado em [ffmpeg.org](https://ffmpeg.org/download.html) (prefira a versão "full", que traz `zscale` para vídeos HDR); extraia e coloque a pasta `bin` no PATH |
| Python 3.8+ | normalmente já existe (`python3`); senão [python.org](https://www.python.org/downloads/) | [python.org](https://www.python.org/downloads/) marcando "Add python.exe to PATH"; o comando é `py -3` |
| whisper.cpp (`whisper-cli`) | `brew install whisper-cpp` | `whisper-bin-x64.zip` da página de releases de [whisper.cpp](https://github.com/ggml-org/whisper.cpp/releases). Desde a 1.9, a versão marcada como **Latest** (ex.: v1.9.5) sai **sem arquivos para baixar**; o pacote fica na **pré-release com número de build** publicada no mesmo dia (ex.: `b5454`). Extraia e coloque a pasta `Release` (onde está o `whisper-cli.exe`) no PATH |
| Modelo `ggml-small.bin` (~466 MB, multilíngue) | baixe de [huggingface.co/ggerganov/whisper.cpp](https://huggingface.co/ggerganov/whisper.cpp) e salve em `~/.cache/editron/ggml-small.bin` | o mesmo arquivo em `C:\Users\<você>\.cache\editron\ggml-small.bin` |

Não use o modelo `.en` (só inglês). Outro local de modelo: defina `EDITRON_WHISPER_MODEL` com o caminho completo ou passe `--modelo` aos scripts. Linux: as mesmas ferramentas pelos pacotes da distribuição; whisper.cpp compilado conforme o README oficial. Depois de instalar, rode o diagnóstico de novo (pode ser preciso abrir um terminal novo para o PATH valer).

Versões testadas das ferramentas (28/10/2026): FFmpeg 9.0.2 (Homebrew) e whisper.cpp 1.9.5. Os scripts também rodaram sem mudança no FFmpeg 9.1 (pré-lançamento), com os mesmos cortes e pausas. Instale a versão atual; não é preciso procurar uma versão antiga. O diagnóstico e o render de teste do passo 4 confirmam que está tudo certo.

**3. Criar o projeto de edição (versões testadas)**

```sh
node <skill>/scripts/preparar-projeto.mjs <pasta-de-trabalho>/editron-video
cd <pasta-de-trabalho>/editron-video
npm install
```

O script copia o [projeto-modelo](../projeto-modelo/LEIA-ME.md), a biblioteca (`src/editron-lib/`), os sons e a transição (`public/editron/`, com `sons/` e `sons/voz/`) e as fontes (`public/fonts/`) exatamente onde o código espera, e confere os caminhos. Ele se recusa a escrever numa pasta que já tem arquivos. Num projeto Editron existente, `--atualizar` troca só biblioteca, sons e fontes.

**4. Render de teste**

```sh
node <skill>/scripts/finalizar.mjs src/index.ts EditronExemplo saida/teste-editron.mp4
```

Aprovado quando imprime 1080×1920, `decodifica: OK` e linhas de loudness, e o MP4 de 8 s mostra o texto "3D" em volume e toca os sons. Para conferir a imagem sem abrir o vídeo: `node <skill>/scripts/revisar.mjs video saida/teste-editron.mp4 saida/folha.jpg`.

**5. Transcrição de teste (quando houver um vídeo curto autorizado)**

```sh
python3 -I <skill>/scripts/analisar.py --fonte <video> --saida projetos/teste/analise
```

(No Windows: `py -3 -I` no lugar de `python3 -I`.) Aprovado quando `regioes.txt` mostra o texto falado. Se algo falhar, veja [17 — Problemas comuns](17-problemas-comuns.md).

**6. Deixar o EDITRON achável nas próximas conversas**

```sh
node <skill>/scripts/instalar-skill.mjs <pasta-de-trabalho>
```

Copia a skill para `<pasta-de-trabalho>/.claude/skills/editron/` (Claude Code) e `.agents/skills/editron/` (Codex) e cria um `CLAUDE.md` e um `AGENTS.md` curtos apontando para o EDITRON, só se a pasta ainda não tiver esses arquivos (nunca mexe nos que existem). Skill já instalada só é trocada com `--atualizar`, guardando a anterior em `editron-skill-anterior/` (fora da pasta de skills, para o agente não achar duas). `--agente claude` ou `--agente codex` instala só para um. Depois, a pessoa abre **a mesma pasta** numa conversa nova e o agente já acha o método.

**7. Referências de motion (recomendado, com autorização)**

```sh
node <skill>/scripts/referencias-motion.mjs instalar
```

Baixa a coleção pública de 703 prompts de animação (~1 MB, só texto) para `~/.cache/editron/referencias/`, usada para escolher o motion de cada frase ([20](20-referencias-motion.md)). Sem ela, o catálogo e os links continuam funcionando. Sem internet: baixe o ZIP pelo navegador e use `instalar --arquivo <zip>`.

## A — Descobrir o que a IA pode fazer

Informe se consegue: ler arquivos locais, executar comandos, acessar internet, ouvir áudio, ver frames, baixar mídia, gerar imagens e renderizar. Não presuma acesso às ferramentas de outro aplicativo. Em chat sem acesso local, pergunte o sistema e forneça um comando/ação por vez, explicando onde executar. Peça somente a saída pertinente, nunca dados de conta ou segredos.

Confirme uma pasta de trabalho escolhida pelo usuário, com espaço para fonte, derivados e render. Verifique nome de arquivo e acesso; caminhos com espaços precisam de aspas. Não use uma pasta de outro cliente. Estime armazenamento pelo material real e informe que renderização 3D pode ser demorada; não invente requisitos de RAM ou GPU universais.

## Primeiro uso e o computador da pessoa (4.5.20)

- **O primeiro uso é o único demorado:** é nele que as ferramentas são instaladas e o perfil é montado. Na apresentação, mostrar o aviso da [PRIMEIRA-CONVERSA](../PRIMEIRA-CONVERSA.md) (seção 2.1) e sugerir um primeiro vídeo curto (15 a 30 s) no modo rápido.
- **Medir o computador** no diagnóstico (o `diagnostico.mjs` já mostra) e gravar: `node <skill>/scripts/recursos.mjs --gravar meu-perfil.md` → linha `computador: Leve | Médio | Forte (...)`. Dizer à pessoa a frase honesta que o script mostra. Classes: **Leve** = até 8 GB de memória, até 4 núcleos ou sem placa de vídeo (o desenho cai no processador); **Forte** = 16 GB ou mais, 8 núcleos ou mais e placa de vídeo; **Médio** = o resto.
- **Regra única dos renders** (os 16 modelos animados): quantas páginas/processos abrir sai do `recursos.mjs` (que o preparar de cada modelo copia para a pasta do vídeo): nunca mais que núcleos − 1, no máximo 60% da memória livre na hora e um teto por classe (Leve 2, Médio 4). Entre um bloco de quadros e outro, se a memória livre cair abaixo de ~15%, o render fecha uma página; se ficar crítica, pausa, espera e, se não melhorar, para avisando (os quadros prontos ficam salvos e o mesmo comando com `--pular` continua). Um render por vez no computador (trava simples, que some sozinha). `--paginas` / `--processos` continuam valendo para escolher à mão.

## B — Diagnóstico sem alteração

Exemplos para executar apenas no terminal correto:

```text
node --version
npm --version
git --version
ffmpeg -version
ffprobe -version
```

Essas consultas não instalam as ferramentas. Se algum comando não existir, investigue se está ausente ou fora do PATH; não conclua que precisa reinstalar imediatamente.

macOS, quando autorizado:

```sh
sw_vers
uname -m
command -v node
command -v npm
command -v git
command -v ffmpeg
df -h .
```

Windows PowerShell, quando autorizado:

```powershell
[System.Environment]::OSVersion.VersionString
[System.Runtime.InteropServices.RuntimeInformation]::OSArchitecture
Get-Command node,npm,git,ffmpeg,ffprobe -ErrorAction SilentlyContinue
Get-PSDrive -PSProvider FileSystem
```

Não publique inventário pessoal completo. Se o agente usa WSL/container, diferencie esse ambiente do Windows/macOS hospedeiro: ferramentas instaladas em um não comprovam disponibilidade no outro.

Inspecione apenas a pasta autorizada: manifesto de dependências, arquivo de versões travadas, instruções locais e skills existentes. Repositório público no GitHub não significa repositório instalado. Ter uma skill não significa ter o renderizador. Ter Node não significa ter transcritor.

Apresente uma tabela com item, versão encontrada, estado e próximo passo simples. Estados: pronto / ausente / incompatível demonstrado / não verificado. Não use “pronto” só porque um download terminou.

## C — O que pode ser necessário

| Item | Função e decisão |
| --- | --- |
| Node.js e npm | Base do fluxo Remotion. Preservar instalação compatível; para computador novo escolher uma LTS suportada pelas dependências atuais. |
| Git | Obter referências quando necessário e registrar versões; não exige publicar o projeto. |
| Remotion e dependências do projeto | Motor principal sugerido para edição com apresentador. Instalar por projeto, não clonar todos os exemplos. |
| FFmpeg/ffprobe | Análise de mídia, áudio e cortes conforme o fluxo escolhido. Verificar se já existe binário funcional disponível, inclusive do motor. |
| Navegador de render | Usar o mecanismo recomendado pelo motor instalado; verificar teste real. |
| Transcritor | Escolher uma opção local ou serviço autorizado, não instalar todas. |
| Recursos 3D | Somente dependências compatíveis com o motor e necessárias à cena. |
| Fontes | Obter Poppins/Anton ou alternativas pedidas de origem oficial, guardando licença. |
| Pexels | Opcional; conta/chave do comprador quando necessário. Ausência não bloqueia um vídeo que possa usar motions fiéis. |
| Python 3.8+ | Scripts de análise, cortes, falsos começos, base e legendas (`analisar.py`, `reinicios.py`, `cravar.py`, `montar.py`, `base.py`, `medir_respiros.py`, `legendas.py`). `numpy` não é necessário. |
| Banco Editron | Incluído em `assets/` da skill: seis MP3, uma transição MP4 e o banco de efeitos `sons/` (53 MP3 normalizados + versão com voz). `preparar-projeto.mjs` copia para `public/editron/`. Não baixar/gerar substitutos. |
| Ferramentas opcionais (3.1) | Título atrás da cabeça (macOS, `swift` das Command Line Tools), câmera lenta (RIFE) e foto antiga ampliada (Real-ESRGAN). Ver "Ferramentas opcionais" abaixo. Nenhuma é obrigatória. |
| HyperFrames | Alternativa opcional para projetos HTML de motion, não pré-requisito obrigatório nem migração automática. |
| Galerias de motion | Links de estudo, não dependências que precisam ser instaladas. |

## D — Instalar apenas o necessário

Explique origem, finalidade, pasta de destino e impacto antes de cada grupo de mudanças. Solicitação para “instalar o Editron” autoriza a preparação descrita dentro do escopo aceito, não compras, envio de material privado, desligamento de segurança, atualização global ou troca de projetos existentes. Peça aprovação específica quando surgir uma dessas necessidades.

- **Node:** usar o [download oficial](https://nodejs.org/en/download) e o procedimento da plataforma. Se já há gerenciador de versões, prefira isolá-las a substituir o Node de outros projetos.
- **Git:** [instaladores oficiais](https://git-scm.com/downloads). Não instalar pacote enorme de desenvolvimento se uma alternativa oficial mais simples resolver.
- **FFmpeg:** [página oficial de downloads](https://ffmpeg.org/download.html), que também aponta builds externos. Identifique qual fornecedor realmente entrega o binário; não chamar todo build de oficial.
- **Ferramentas de IA:** o comprador escolhe o ambiente. Os adaptadores do pacote explicam Codex, Claude e Gemini. Não exigir os três instalados.

### Ferramentas opcionais (3.1)

Só instalar quando um vídeo for usar o recurso, com autorização da pessoa (nome, fonte e tamanho do download). Os três rodam no computador, sem internet e sem conta.

| Recurso | O que instalar | Fonte e licença | Onde deixar |
| --- | --- | --- | --- |
| Rosto automático (`rostos.py`, `podcast.py rostos`, 4.0) | Nada além do macOS; precisa do `swift`: `xcode-select --install`. O rosto vem do Vision, que já faz parte do sistema. | Apple | — (compila o `rostos-mac.swift` em `~/.cache/editron/` na 1ª vez) |
| Título atrás da cabeça (`recorte.py`) | Nada além do macOS; precisa do `swift`: `xcode-select --install` (Command Line Tools da Apple). A máscara vem do Vision, que já faz parte do sistema. | Apple | — (o script compila o `recorte-mac.swift` em `~/.cache/editron/` na 1ª vez) |
| Câmera lenta (`camera_lenta.py`) | `rife-ncnn-vulkan` + o modelo `rife-v4.6` (≈25 MB + 10 MB; o ZIP oficial tem ≈420 MB porque traz todos os modelos: copiar só o executável e a pasta `rife-v4.6`). | [nihui/rife-ncnn-vulkan](https://github.com/nihui/rife-ncnn-vulkan/releases) · MIT · Windows, macOS e Linux | `~/.cache/editron/rife/` (executável e pasta `rife-v4.6` lado a lado) ou `EDITRON_RIFE` |
| Foto antiga ampliada (`ampliar_foto.py`) | `realesrgan-ncnn-vulkan` + o modelo `realesrgan-x4plus` (≈52 MB no ZIP). | [xinntao/Real-ESRGAN](https://github.com/xinntao/Real-ESRGAN/releases) (versão ncnn-vulkan portátil) · BSD-3 · Windows, macOS e Linux | `~/.cache/editron/realesrgan/` (executável e pasta `models` lado a lado) ou `EDITRON_REALESRGAN` |

No macOS, o executável baixado pode ser bloqueado na primeira execução. Se a pessoa confiar na origem, ela mesma libera em Ajustes > Privacidade e Segurança; não desligar a proteção do sistema. Testado só no macOS (Apple Silicon); no Windows e no Linux, fazer um teste com um clipe curto antes do vídeo.

Não usar comandos remotos desconhecidos, `sudo` por rotina ou instalação global silenciosa. Se usar gerenciador de pacotes, primeiro verifique que ele já existe; não instale outro sem necessidade. Não imprimir variáveis de ambiente completas nem tokens nos registros.

### Novo projeto Remotion (não executar dentro de projeto existente)

Prefira `scripts/preparar-projeto.mjs` (rota recomendada, versões testadas). Só se o usuário pedir um projeto do zero com a versão mais nova do Remotion, depois da autorização, pasta de destino inexistente e requisitos conferidos, use o exemplo da documentação oficial e copie a biblioteca e os assets na mesma estrutura que o script usa:

```sh
npx create-video@latest --yes --blank editron-video
cd editron-video
npm run dev
```

`@latest` busca a versão atual: consulte requisitos antes e registre a versão efetiva e o lockfile depois. Não usar esse comando para atualizar ou sobrescrever projeto funcional. Confirmar os scripts gerados antes de executá-los. Fonte: [criação de projeto](https://www.remotion.dev/docs).

Skills oficiais são separadas do método. Se faltarem, conferir o escopo e as opções do instalador e usar a orientação oficial:

```sh
npx skills add remotion-dev/skills
```

Não acrescentar instalação global ou aceitação de tudo por conveniência. Escolher o agente e o escopo do projeto; não sobrescrever skills homônimas. Fonte: [skills Remotion](https://www.remotion.dev/docs/ai/skills).

Projetos existentes: ler o lockfile e scripts antes. `npm ci` substitui a pasta de dependências; não tratá-lo como diagnóstico sem alteração. Não executar `npm update`, `remotion upgrade` ou migrar motor apenas para usar o pacote.

## E — Teste mínimo, separado do primeiro vídeo

Em projeto de teste autorizado, criar uma composição neutra de 2–3 s com texto e uma forma animada. Verificar fonte, abertura da prévia, render local, dimensões, duração e reprodução. Incluir objeto 3D simples se o fluxo vai precisar de 3D. Para áudio, usar um whoosh/clique do banco incluído com ganho discreto; não gerar outro efeito para o teste. Se testar a transição, sobrepor em Screen e silenciar seu áudio embutido. Não usar mídia privada de outro projeto.

Testar transcrição com trecho autorizado e verificar pelo menos uma palavra/tempo. Testar Pexels apenas se configurado; registrar falha sem mostrar chave. Se algo opcional faltar, deixar explícito o que continua possível.

Entregar: diagnóstico, ações realizadas, versões efetivas, teste aprovado/reprovado, limitações e próximo passo. Não anunciar “ambiente completo” se exportação, áudio ou transcrição ainda não foram verificados. Falhas pedem diagnóstico específico; não repetição ilimitada de instaladores.

## Remoção e atualização

Registrar quais arquivos do Editron foram adicionados e onde. Para desativar, orientar remover somente sua cópia da skill/entrada após confirmar caminho e preservar projetos. Não desinstalar Node, Git ou dependências compartilhadas automaticamente. Atualizar o método como nova versão, comparar mudanças e preservar perfil do usuário.
