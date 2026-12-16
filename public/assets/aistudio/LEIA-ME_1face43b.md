# Escolha o ambiente, não outro método

Os três guias apontam para a mesma [skill Editron](../SKILL.md). Não há três bancos de regras divergentes. O que contar e como contar (roteiro, ganchos, legenda do post) vem do [núcleo do método](../NUCLEO-DO-METODO.md), o mesmo do EDITRON AVATAR e do EDITRON ESTRATEGISTA (este, vendido à parte): ler antes de escrever qualquer roteiro. Confira a capacidade real do aplicativo antes de escolher a rota.

Após a preparação, usar o fluxo incremental da skill e a [continuidade](../references/11-memoria-e-evolucao.md). Não reler todos os adaptadores, reinstalar ou refazer etapas válidas a cada vídeo. Essa economia é de organização/reuso, não configuração de desconto ou garantia de uso igual entre plataformas.

| Ambiente | Rota |
| --- | --- |
| Claude Code (app Claude para computador, aba Code, ou terminal) — **recomendado, testado** | [CLAUDE.md](CLAUDE.md) |
| Codex (agente da OpenAI no computador; é a rota para quem usa ChatGPT) | [CODEX.md](CODEX.md) |
| Gemini CLI com pasta de trabalho | [GEMINI.md](GEMINI.md) |
| ChatGPT, Claude ou Gemini no navegador/celular (sem execução local) | Só lê o método e orienta; não gera vídeo. Nenhum guia transforma um chat em terminal |

Documentação consultada em 19/10/2026. Guias adaptados, não certificação de instalação limpa nos três produtos. Antes de instalar, confirmar sintaxe e requisitos na versão presente. Não desativar permissões, confirmação de comandos ou políticas da empresa.

## Biblioteca de motion por ambiente

A biblioteca é código Remotion comum. Claude Code, Codex e Gemini CLI com execução local autorizada copiam os arquivos para o projeto, instalam as dependências e renderizam da mesma forma. Chat sem execução lê e orienta; a pessoa executa os comandos. Testado até agora no macOS (Apple Silicon) com Claude Code. Os scripts de preparação, revisão e render são em Node (`.mjs`) e Python, sem depender de bash, para funcionar também no Windows.

## Ativação sem instalação de skill

Abrir a pasta extraída no ambiente, conceder somente acesso necessário e pedir: “Leia editron/SKILL.md e siga o Editron neste projeto.” O agente deve ler também as referências relevantes; não basta reconhecer o nome. Isso permite usar as instruções sem registrar uma skill global.

## Registro opcional como skill local

Copiar **a pasta inteira** `editron/`, incluindo `references/`, `templates/`, `agents/`, `assets/`, `biblioteca/` e `scripts/`, para o destino do agente. Não copiar somente `SKILL.md`. Os sons, a transição e o catálogo em `assets/`, o `projeto-modelo/` e os `scripts/` são necessários: `preparar-projeto.mjs` usa todos eles. Priorizar escopo do projeto. Se o destino já existir, comparar versão e perguntar antes de substituir. Não instalar as três cópias sem necessidade.

Manter uma origem canônica. Se houver cópias em mais de um agente, registrar versão em cada uma e sincronizá-las só após aprovação. Não editar uma e assumir que as demais mudaram.

As entradas AGENTS.md, CLAUDE.md e GEMINI.md na raiz do pacote são ponteiros. Não sobrescrever arquivos homônimos do comprador; combinar apenas instruções acordadas ou usar a leitura explícita.
