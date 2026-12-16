# Manutenção do Editron Master

A pasta-fonte é a base oficial; o ZIP é uma publicação dessa base. Não usar histórico de chat como único registro. Este documento atende o mantenedor e também orienta atualizações privadas do comprador; a licença limita redistribuição por compradores.

## Fonte de verdade

Regras: `references/01-metodo.md` e suas referências específicas. Adaptadores só conectam ao núcleo. Templates não guardam dados reais no mestre. A skill é o roteador; não deve repetir o manual inteiro. O arquivo [VERSAO.json](VERSAO.json) identifica o pacote e as limitações de validação.

## Incorporar uma melhoria

1. Registrar pedido, problema observado, origem e escopo: motion, áudio, layout ou montagem.
2. Se for somente animação, preservar todos os outros controles. Descrever a técnica em linguagem própria.
3. Conferir licença antes de copiar qualquer código, imagem, som, fonte ou prompt externo. Preferir link e implementação independente.
4. Criar teste neutro sem marca/dados de cliente. Registrar resultado e limitações.
5. Separar estados experimental, testado e aprovado. Aprovação de um caso não prova todo o catálogo.
6. Atualizar o documento canônico pertinente, não adicionar instruções contraditórias no fim de diversos arquivos.
7. Atualizar changelog, versão e matriz de validação. Gerar nova publicação sem sobrescrever a anterior; depois que a nova estiver conferida (soma de verificação e teste de extração), mandar as versões anteriores para a Lixeira, mantendo só a mais nova e a cópia oficial protegida.

## Versões

- Correção de texto/link sem mudança editorial: versão de correção.
- Receita adicional compatível ou orientação nova: versão secundária.
- Mudança de regra/estrutura ou compatibilidade: versão principal, com migração explicitada.

Não substituir o perfil do usuário durante atualização. Comparar diferenças, preservar escolhas locais e manter o mestre separado dos projetos. Sincronizar cópias da skill em agentes diferentes somente após conferir a versão.

## Arquivo de entrega e pasta "EDITRON ZIP" (regra fixa do titular, 16/11/2026)

- O arquivo de entrega leva **o número da versão no nome**: `EDITRON-vX.Y.Z.zip` (ex.: `EDITRON-v4.5.8.zip`), para o cliente saber, só pelo nome, se precisa baixar de novo (decisão do titular, 17/11/2026; entre a 4.5.4 e a 4.5.7 o nome era fixo, `EDITRON.zip`). A versão também fica por dentro (`VERSAO.json`, `CHANGELOG.md`, `00-COMECE-AQUI.md`).
- Na raiz da pasta "EDITRON ZIP" fica **só o ZIP da última versão** (`EDITRON-vX.Y.Z.zip`, o que vai para a Hotmart).
- A subpasta **`versoes-antigas/`** guarda **só a versão anterior**, com o número no nome (ex.: `EDITRON-v4.5.10.zip`) (decisão do titular, 19/11/2026; antes eram até 3 em `backup-versoes/`).
- A cada versão nova: o ZIP atual da raiz vai para `versoes-antigas/` (já com o número no nome) e a que estava lá vai para a lixeira; a nova entra na raiz como `EDITRON-vX.Y.Z.zip`.
- Não mexer na pasta "OFICIAL 2.0.1 - NAO MEXER". A pasta "_para-apagar" só é apagada com autorização do titular.

## Antes de publicar um ZIP

- Excluir mídia de cliente, transcrições reais, nomes privados, caminhos pessoais e credenciais. A única exceção é o código do exemplo do Conteúdo Minimalista (`biblioteca/src/conteudo-minimalista/exemplo/`), autorizado pelo apresentador (desde a 4.5.3, sem as mídias: vídeo, fotos e B-rolls do exemplo não entram no ZIP); os padrões internos de clientes nunca entram.
- Não incluir repositórios, packs comprados, fontes ou sons sem permissão específica de redistribuição.
- Conferir todos os links internos, UTF-8, frontmatter da skill e integridade do arquivo compactado.
- Revisar cenários de [validação](VALIDACAO.md), incluindo chat sem ferramentas e computador novo.
- **ZIP numa pasta só (desde a 4.5.16; da 4.5.4 à 4.5.15 os arquivos ficavam soltos na raiz do ZIP):** o ZIP abre em `editron/`, com o `SKILL.md` no primeiro nível e tudo o mais junto (o "Enviar uma habilidade" do app exige o `SKILL.md` no primeiro nível de uma pasta). A pasta-fonte continua no formato antigo (`` + os arquivos da raiz); o ZIP sai pelo montador `montar_zip.py` (na pasta de montagem do mantenedor), que move os arquivos, corrige os links e os caminhos dos textos, gera a INTEGRIDADE e confere tudo. Nunca montar o ZIP à mão. Nomes portáveis e somente conteúdo previsto.
- Verificar que ZIP não contém `.git`, `node_modules`, caches, arquivos temporários ou dados de análise privada.
- Registrar checksum e conteúdo entregue. Testar extração em pasta limpa.
- **Número da versão no `00-COMECE-AQUI.md`** (desde a 4.5.15; o ZIP 4.5.14 saiu dizendo "4.5.13" em 8 lugares): o topo ("Versão X.Y.Z") e todos os exemplos de nome do arquivo (`EDITRON-vX.Y.Z.zip`) têm de ser a versão nova; só o "Novo na …" das versões antigas fica com o número delas. Conferir com `grep -n "4\.5\." 00-COMECE-AQUI.md` antes de gerar o ZIP.
- Para o banco autoral incluído, validar hashes do catálogo (7 itens do banco autoral: seis MP3 e uma transição) e o banco `sons/` (53 MP3 + 53 da versão com voz, catálogo `sons/sons.json`), decodificação, ausência de metadados privados e cópia da pasta `assets/` nas instalações. O MP4 de transição contém áudio; a edição deve silenciá-lo quando usar o clique separado.
- Não anunciar testes em Windows, Claude ou Gemini que não foram executados.

## Antes de venda pública

Recomenda-se testar onboarding real em cada combinação de sistema/agente anunciada. Completar dados do vendedor e canais de suporte na oferta, definir política de atualização/reembolso e revisar juridicamente os termos comerciais conforme o mercado. Não anunciar “funciona em qualquer IA”, “instala tudo sozinho”, “sem custos adicionais” ou “resultado garantido”.

O pacote 4.0.0 continua instrucional, com banco autoral, fluxo incremental e uma biblioteca de componentes Remotion testados. Não inclui DRM, verificador de compra ou bloqueio técnico de cópia; a limitação de revenda é contratual. Ao alterar a biblioteca, os scripts ou o `projeto-modelo/`: criar um projeto com `preparar-projeto.mjs`, rodar `diagnostico.mjs`, renderizar `ExemploEstilo`, `ExemploRepertorio` e `ExemploMinimalista` (rodar também `verificar-texto.mjs` nos três), `EditronExemplo`, `EditronMotion3D`, `SwingReel` e `ExemploCarrossel1` com `finalizar.mjs`, rodar os scripts num vídeo de teste, refazer um corte aprovado com o `podcast.py` (fora do pacote) e comparar com a entrega, atualizar `COMPONENTES-BIBLIOTECA.csv` com evidência e não incluir cenas de clientes. Construir esses mecanismos seria outro produto, não uma capacidade escondida neste ZIP.

Na manutenção de economia, evitar multiplicar regras: a fonte operacional é [11 — Continuidade](references/11-memoria-e-evolucao.md). Medir custo somente com métricas reais e vídeos comparáveis. Não anunciar redução percentual baseada em tamanho de arquivo ou quantidade de palavras. A orientação de carregar recursos por necessidade segue a [documentação oficial de skills](https://learn.chatgpt.com/docs/build-skills); não é promessa de comportamento idêntico em todas as IAs.

## EDITRON só vídeo e Estrategista à parte (5.0, 07/12/2026)
- A `PRIMEIRA-CONVERSA.md` do EDITRON (2.0) é **só do EDITRON** e deixou de ser idêntica à do EDITRON AVATAR e à do Estrategista (que continuam com a 1.8, o padrão de antes). Não copiar uma sobre a outra.
- O `NUCLEO-DO-METODO.md` continua idêntico nas cópias.
- O Estrategista não vai no ZIP do EDITRON. A fonte dele fica em `Claude/pacote/build-1111/estrategista-5.0-fonte/` e sai num ZIP próprio, instalado por cima do EDITRON (`skills/editron-estrategista/`).
- O `instalar-skill.mjs --atualizar` precisa continuar guardando o `modulos/estrategista` de instalações antigas (até a 4.5.20) em `skills/editron-estrategista/` antes de trocar a skill. Não tirar.
