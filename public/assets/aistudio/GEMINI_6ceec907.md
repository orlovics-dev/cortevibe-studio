# Gemini / Gemini CLI — guia de uso

No chat Gemini, começar com os documentos anexados e declarar se existe ou não execução local. O método continua útil para orientar; não simular instalação no computador do usuário.

No Gemini CLI:

1. Confirmar a pasta de trabalho e ler [COMECE AQUI](../00-COMECE-AQUI.md).
2. Usar leitura explícita da skill ou copiar `editron/` inteiro para `.gemini/skills/editron/` no projeto autorizado.
3. Verificar descoberta com `/skills list`; se a versão oferecer, atualizar com `/skills reload`. Um projeto pode exigir confirmação de confiança; o usuário decide depois de inspecionar o pacote.
4. A entrada GEMINI.md aponta ao mesmo método. Não substituir um GEMINI.md existente nem supor que ele leu todas as referências automaticamente.
5. Executar a rota recomendada de [02](../references/02-preparacao.md) (`diagnostico.mjs` → `preparar-projeto.mjs` → `npm install` → render de teste) somente dentro das permissões concedidas.
6. Antes de escrever ou ajustar qualquer roteiro (tema, gancho, legenda do post), ler o [núcleo do método](../NUCLEO-DO-METODO.md); ele prevalece sobre o que contar e como contar, e o SKILL sobre como editar.

Fontes: [criar skills](https://geminicli.com/docs/cli/tutorials/skills-getting-started/), [gerenciar skills](https://geminicli.com/docs/cli/using-agent-skills/) e [contexto GEMINI.md](https://geminicli.com/docs/cli/gemini-md/).

Se o programa estiver ausente, consultar [instalação oficial](https://geminicli.com/docs/get-started/installation/). Conferir requisitos atuais do sistema e Node antes de usar o instalador. Escolher versão suportada e registrar o resultado; não instalar uma versão de prévia apenas por ser mais nova. Login e eventuais chaves pertencem ao usuário e não entram em arquivos de entrega.

Validação: pedir que o agente identifique defaults e limite de escopo; depois testar análise de mídia e render curto. Skill descoberta e login funcionando não demonstram que toda a cadeia de vídeo funciona.
