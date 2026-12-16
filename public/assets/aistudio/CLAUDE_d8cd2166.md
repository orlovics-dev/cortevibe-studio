# Claude / Claude Code — guia de uso

Rota recomendada (onde o EDITRON foi criado e testado): **Claude Code**, no app Claude para computador (aba *Code*) ou no terminal, com uma pasta de trabalho aberta. O Claude no navegador ou no celular lê o método e orienta, mas não acessa o computador nem gera o vídeo.

No Claude Code com acesso local:

1. Abrir a pasta autorizada e ler [COMECE AQUI](../00-COMECE-AQUI.md). Se a pessoa pedir para instalar ("Instala o EDITRON pra mim", com o ZIP anexado, com a pasta aberta ou com o caminho do ZIP), seguir o "Pedido de instalação" da parte "Para a IA" do COMECE AQUI, sem pedir mais instruções.
2. Usar a skill por leitura explícita ou copiar a pasta completa `editron/` para `.claude/skills/editron/` no projeto. Não sobrescrever uma instalação existente sem comparar.
3. Quando disponível, invocar `/editron`. Verificar que as referências foram carregadas conforme a tarefa.
4. O arquivo CLAUDE.md do pacote é um ponto de entrada. Em projeto que já possui esse arquivo, não substituir seu conteúdo.
5. Preparar pela rota recomendada de [02](../references/02-preparacao.md) (`diagnostico.mjs` → instalar o que faltar → `preparar-projeto.mjs` → `npm install` → render de teste), mantendo as permissões normais do aplicativo. No fim, `instalar-skill.mjs <pasta-de-trabalho>` deixa a skill em `.claude/skills/editron/` para as próximas conversas.
6. Antes de escrever ou ajustar qualquer roteiro (tema, gancho, legenda do post), ler o [núcleo do método](../NUCLEO-DO-METODO.md); ele prevalece sobre o que contar e como contar, e o SKILL sobre como editar.

As pastas de skills e o mecanismo de invocação são descritos na [documentação Claude Code](https://code.claude.com/docs/en/skills). Acesso em uma sessão local não comprova acesso em uma sessão remota.

Se Claude Code estiver ausente, consultar [setup oficial](https://code.claude.com/docs/en/setup) e escolher o método da plataforma. O agente deve explicar instalação e acesso à conta; não fornecer um comando de download/execução sem verificar a origem e obter autorização. Depois conferir `claude --version`; usar `claude doctor` se houver problema pertinente.

Teste comportamental: pedir as regras iniciais do Editron e uma proposta de preparação sem executar instalações. Depois validar uma composição curta, se autorizado. Não marcar este adaptador como testado naquele computador antes disso.
