# 11 — Continuidade e economia sem perder qualidade

Retome pelos arquivos, não pela conversa inteira. Economize contexto e reconstrução, nunca fidelidade da fala, criatividade ou revisão. Não trocar modelo, esforço ou configuração da conta automaticamente. Não há porcentagem de economia garantida; o consumo depende do aplicativo e do trabalho.

## Quatro camadas separadas

1. **Mestre Editron:** regras e receitas genéricas, versionadas, sem dados de clientes.
2. **Perfil do comprador:** personalizações permanentes explicitamente aprovadas, identidade e preferências.
3. **Projeto do vídeo:** fonte, transcrição, decisões de corte, hook escolhido, cenas e revisão.
4. **Estado da sessão:** o que está pronto, etapa atual, pendência e próximo passo verificável.

Copiar os [templates](../templates/PERFIL-DO-USUARIO.md) para a pasta autorizada do projeto. Não preencher modelos dentro do ZIP ou editar o mestre a cada vídeo. Não armazenar chaves, cookies, credenciais ou material de outros clientes nesses registros.

## Entrada curta

Começar por skill, perfil e [ESTADO-DO-PROJETO](../templates/ESTADO-DO-PROJETO.md), com resumo de retomada de até cerca de 250 palavras. Ler as instruções obrigatórias do ambiente e somente as referências do modo/etapa necessários; cada arquivo selecionado deve ser lido por completo. Se já estiver íntegro, atual e no contexto, não recarregar por hábito. Uma instrução vigente prevalece sobre resumo antigo.

Localizar arquivos com busca direcionada antes de abrir conteúdo. Não carregar de uma vez todos os projetos, transcrições, logs, galerias ou descrições de ferramentas. Pedir saídas compactas, ampliando só quando houver erro ou informação faltando. Não repetir pesquisas/downloads de mídia já escolhida e disponível; projetos novos continuam exigindo mídia fiel e não repetitiva.

Diagnóstico e teste do ambiente são feitos na preparação. Em retomadas, verificar disponibilidade dos recursos usados, não reinstalar/retestar tudo sem mudança de máquina, versão ou indício de falha. Em outro computador, reconfirmar o ambiente: um diagnóstico antigo não prova capacidade local.

## Reuso verificável

Guardar fonte identificada, transcrição original, versão revisada, seleção de tomadas, montagem, legenda, tracking, plano, mídias e revisão em arquivos separados. O estado aponta para eles; não os copia por inteiro. Registrar fonte/versão, velocidade, fps e demais entradas relevantes de cada derivado. Quando houver dúvida sobre conteúdo, comparar hash; nome igual ou arquivo existente não provam validade. Não recalcular hash de mídia enorme a cada turno sem necessidade.

| Mudança solicitada | Refazer/conferir | Preservar se entradas iguais |
| --- | --- | --- |
| Fonte substituída ou nova gravação | Análise da nova fonte e todos os derivados afetados | Componentes e perfil compatíveis, não decisões da fala antiga |
| Cortes, ordem, fps ou velocidade | Mapa de tempo, voz, legendas, tracking derivado, cenas e sons afetados; todas as novas emendas | Transcrição na coordenada da fonte, se fonte/áudio iguais |
| Correção de palavra reconhecida | Texto correspondente, agrupamento, hook/motion dependente e sincronismo local | Montagem e tracking, se áudio/tempo não mudaram |
| Posição/estilo de legenda ou gráfico | Layout, oclusão e movimento nos estados afetados, inclusive fronteiras | Transcrição, cortes e tracking válidos |
| Volume/efeito sonoro | Mixagem e sincronismo afetados | Análise de voz, decisões de corte e visuais não alterados |
| Somente MP4 | Composição exata, recursos necessários, render e revisão do novo arquivo | Todas as decisões aprovadas; sem nova rodada criativa |

Em dados por cena, atualizar apenas intervalos afetados; num arquivo global dependente da montagem, recalcular o necessário para manter tudo consistente. Não conservar tempos antigos só para economizar. Se não conseguir provar o reuso, investigar e repetir a etapa necessária.

## Componentes em vez de reconstrução

Antes de escrever mecanismo novo, consultar o [catálogo do projeto](../templates/COMPONENTES.csv), quando existir. Reutilizar a base de legenda, máscara de split, zoom sustentado, transição, palco 3D e posicionamento de sons. Separar conteúdo/tempos de implementação quando isso simplificar o projeto; não impor refatoração ampla durante correção pequena.

Este ZIP oferece receitas, não uma biblioteca executável pronta de motions. Registrar componentes próprios conforme forem implementados e testados: arquivo/export, parâmetros, dependências, licença e evidência. Conferir compatibilidade antes de reaproveitar. Não importar código de cliente ou pack restrito no mestre. Reutilizar mecanismos não significa repetir B-roll ou a mesma coreografia; manter criação específica nos motions importantes.

## Revisões incrementais, entrega completa

Testar primeiro o trecho alterado, incluindo entrada/saída e margem das transições. Reusar verificações antigas só quando a versão/entradas correspondem; registrar escopo. A [revisão final](10-revisao-exportacao.md) permanece obrigatória. Não reduzir qualidade/resolução final, eliminar 3D, pular escuta ou aprovar frames não vistos para economizar.

Uma prévia representativa válida da mesma versão pode ser reaproveitada; não renderizar outro teste idêntico só por ritual. A renderização local usa recursos do computador; o raciocínio, código e inspeções enviados à IA são outro consumo. Evitar consultas frequentes de progresso sem mudança; respeitar as atualizações ao usuário exigidas pelo ambiente.

## Ao receber uma mudança

“Neste vídeo” afeta só o projeto. “Daqui para frente” pode atualizar o perfil do comprador. “Adicionar ao método mestre” é manutenção do produto e requer pedido específico; registrar proposta e efeito antes de publicar uma versão.

Separar técnica visual de estrutura: uma nova animação não altera cor, fonte, divisão, velocidade, áudio ou corte. Registrar técnica em estado experimental e só promovê-la após teste. Guardar origem e licença de qualquer material; não anexar um repositório inteiro por ter uma ideia interessante.

## Economia de tokens sem perder qualidade

Medido em edições reais: o que mais gasta não é a documentação, e sim **código reescrito, saídas longas, imagens de revisão e tentativas repetidas**. Regras:

1. **Scripts antes de código novo.** Análise, cortes, base e legendas por `scripts/analisar.py`, `reinicios.py`, `cravar.py`, `montar.py`, `base.py`, `medir_respiros.py` e `legendas.py`. O agente decide o que é editorial (quais trechos descartar, correções de nome, momentos-chave) e o script executa.
2. **Cenas-modelo antes de cena do zero.** `cenas.tsx` (`ChatScene`, `ChecklistScene`, `CardsScene`, `BrollWord`) + `fx3d`/`ui3d`/`objects3d`. Escrever código novo só para a ideia que nenhum modelo cobre — a cena-herói do vídeo merece isso; as demais, configuração.
3. **Não ler o código da biblioteca.** As assinaturas estão na tabela do [LEIA-ME da biblioteca](../biblioteca/LEIA-ME.md). Abrir `src/` só para depurar.
4. **Saídas curtas no terminal.** Render e ferramentas com log em arquivo (`finalizar.mjs` já faz); imprimir só resumo, `tail` ou `grep`. Transcrições longas ficam em arquivo; ler `regioes.txt` em vez da saída bruta.
5. **Revisão visual em uma imagem por passada.** `revisar.mjs stills` (escala 0,3, quadros lado a lado) ou `revisar.mjs video` (folha de contato). Em ajustes, só os segundos afetados. Still em alta apenas para conferir um detalhe.
6. **Um render completo por versão.** Corrigir por stills; renderizar o vídeo inteiro só quando a passada de stills estiver limpa.
7. **Busca de B-roll pela página, não por capturas.** `scripts/pexels-candidatos.js` lista candidatos e mostra as capas numa captura; `curl -sIL` informa o tamanho antes de pedir autorização.
8. **Armadilhas conhecidas evitam voltas.** Antes de implementar, conferir a lista do [LEIA-ME da biblioteca](../biblioteca/LEIA-ME.md#armadilhas-já-resolvidas-não-repetir) (fonte 3D fora do canvas, porta 3000 ocupada, `zsh` sem divisão de palavras, `tile` do ffmpeg com `-frames:v 1`, caminho absoluto na saída do render, HDR HLG → proxy SDR).
9. **Estado compacto.** Registrar decisões e tempos em `ESTADO-DO-PROJETO.md`; numa retomada, ler o estado e não refazer análise válida.

Nada disso dispensa: escuta das emendas, três hooks, prévia no primeiro projeto, revisão de oclusão e verificação do MP4 final.

## Ao encerrar uma etapa

Atualizar status, arquivos gerados, decisões, pontos aprovados, revisão realizada e próximo passo. Incluir tempo/frame quando ajuda a localizar erro. Não escrever “revisado” genericamente: especificar texto, áudio, vídeo ou exportação. Registrar bloqueio e evidência de tentativas, em vez de repetir sem hipótese nova.

Se a IA não puder salvar arquivos, entregar resumo para o usuário guardar e reenviar. Não fingir que foi salvo. Preferir um chat por vídeo e um espaço separado para evoluir o método, levando estado e arquivos; não criar chats sem pedido. Isso organiza contexto, não garante desconto. Só comparar custo quando o aplicativo expuser métricas reais, junto de duração/complexidade/revisões; não converter palavras ou tempo de render em tokens inventados.
