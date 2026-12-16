# Codex / ChatGPT — guia de uso

O ChatGPT comum (site ou app de conversa) não acessa o computador e não gera o vídeo: para editar com a OpenAI, use o **Codex** (app ou terminal), que roda os programas na pasta autorizada. Confira se o seu plano inclui o Codex.

1. Identificar se a sessão tem acesso autorizado a arquivos e execução local. Em chat sem isso, seguir a rota orientativa de [COMECE AQUI](../00-COMECE-AQUI.md).
2. Se a pessoa pedir para instalar ("Instala o EDITRON pra mim", com o ZIP anexado, com a pasta aberta ou com o caminho do ZIP), seguir o "Pedido de instalação" da parte "Para a IA" do [COMECE AQUI](../00-COMECE-AQUI.md), sem pedir mais instruções. Abrir a pasta extraída como área de trabalho ou disponibilizar seus arquivos. Pedir leitura da [skill](../SKILL.md).
3. Para descoberta por projeto, copiar a pasta completa `editron/` para `.agents/skills/editron/` na pasta do projeto autorizada, preservando conteúdo existente.
4. Invocar `$editron` quando esse mecanismo estiver disponível; também é possível pedir explicitamente “use o método Editron deste pacote”. Confirmar qual arquivo foi lido.
5. Seguir a rota recomendada de [02](../references/02-preparacao.md) (`diagnostico.mjs` → instalar o que faltar → `preparar-projeto.mjs` → `npm install` → render de teste), não começar instalando todo o catálogo. No fim, `instalar-skill.mjs <pasta-de-trabalho> --agente codex` deixa a skill em `.agents/skills/editron/` para as próximas conversas. Guardar perfil e andamento no projeto, não em configurações globais de outros trabalhos.
6. Antes de escrever ou ajustar qualquer roteiro (tema, gancho, legenda do post), ler o [núcleo do método](../NUCLEO-DO-METODO.md); ele prevalece sobre o que contar e como contar, e o SKILL sobre como editar.

A documentação oficial descreve skills como pastas de instruções e recursos e a descoberta local por `.agents/skills`. O guia do Editron é original; não inclui as skills internas da OpenAI nem concede ferramentas por si só. [Skills oficiais](https://learn.chatgpt.com/docs/build-skills)

Se o Codex não estiver instalado, seguir a [documentação oficial de acesso/CLI](https://developers.openai.com/codex/cli/), de acordo com a plataforma e a conta. Não exigir API key quando o modo escolhido usa login, nem supor que assinatura de um produto paga serviços externos.

Validação: em sessão apropriada, perguntar quais são velocidade padrão, música, hook e regra de cortes; o agente deve localizar a fonte, não responder de memória. Depois executar o teste de vídeo descrito no guia de preparação, se autorizado. Leitura correta não comprova renderização.
