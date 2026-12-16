# 12 — Fontes, ferramentas e limites de importação

Catálogo de links, não conteúdo externo redistribuído. Consulta documental: 19/10/2026. Documentação e licenças podem mudar; conferir a versão usada antes de instalar ou copiar. O método não exige clonar todas as fontes.

## Ferramentas e documentação primária

| Fonte | Uso |
| --- | --- |
| [Node.js](https://nodejs.org/en/download) | Download conforme plataforma e versão suportada |
| [Git](https://git-scm.com/downloads) | Instaladores e acesso a repositórios |
| [FFmpeg](https://ffmpeg.org/download.html) | Conversão/análise quando necessária; distinguir builds de terceiros |
| [Remotion — início](https://www.remotion.dev/docs) | Projeto, requisitos e fluxo de prévia |
| [Remotion — skills](https://www.remotion.dev/docs/ai/skills) | Orientações técnicas obtidas da fonte original |
| [Remotion — render](https://www.remotion.dev/docs/cli/render) | Exportação e flags da versão |
| [Remotion — Three](https://www.remotion.dev/docs/three) | Integração 3D |
| [Remotion — licença](https://www.remotion.dev/license) | Gratuito para pessoas físicas e empresas pequenas; empresas maiores precisam comprar a licença do Remotion. Avisar o usuário e conferir os termos atuais — não presumir uso irrestrito por ser público |
| [Three.js](https://threejs.org/docs/) | Geometria, materiais, iluminação e câmera |
| [HyperFrames](https://github.com/heygen-com/hyperframes) | Alternativa HTML quando escolhida; não obrigatória |
| [Skills Codex/ChatGPT](https://learn.chatgpt.com/docs/build-skills) | Descoberta e empacotamento de instruções |
| [Codex CLI](https://developers.openai.com/codex/cli/) | Acesso ao ambiente local |
| [Claude Code — skills](https://code.claude.com/docs/en/skills) | Registro de skill e escopo |
| [Claude Code — setup](https://code.claude.com/docs/en/setup) | Requisitos e instalação do agente |
| [Gemini CLI — instalação](https://geminicli.com/docs/get-started/installation/) | Requisitos e distribuição |
| [Gemini CLI — skills](https://geminicli.com/docs/cli/using-agent-skills/) | Gestão das instruções |
| [Gemini CLI — GEMINI.md](https://geminicli.com/docs/cli/gemini-md/) | Contexto de projeto |
| [Pexels API](https://www.pexels.com/api/documentation/) | Pesquisa quando houver credencial própria válida |
| [Pexels licença](https://www.pexels.com/license/) / [termos](https://www.pexels.com/terms-of-service/) | Verificar finalidade e limitações do material |
| [Poppins](https://fonts.google.com/specimen/Poppins) / [Anton](https://fonts.google.com/specimen/Anton) | Fontes de referência; obter arquivo e licença na origem |
| [Whisper.cpp](https://github.com/ggml-org/whisper.cpp) / [modelos](https://huggingface.co/ggerganov/whisper.cpp) | Transcrição local usada pelos scripts (`whisper-cli` + `ggml-small.bin`, multilíngue); modelos não incluídos no pacote |

Remotion, OpenAI, Anthropic, Google e demais marcas são de seus titulares. Editron é um método independente, sem afiliação ou endosso implícito. Links não incluem assinaturas nem transferem licenças.

## Curadoria de animação

| Referência | O que estudar | O que não importar automaticamente |
| --- | --- | --- |
| [PDoomVideo](https://github.com/JohnHeibel/PDoomVideo) | Continuidade e ligação visual de cenas | Filme, música, identidade e pipeline inteiro |
| [ClaudeAnimationBase](https://github.com/JohnHeibel/ClaudeAnimationBase) | Antecipação, peso e ação seguida de leitura | Obrigatoriedade de 2D, ausência de texto e estilo do projeto |
| [claude-animation-skill](https://github.com/buildwithhanif/claude-animation-skill) | Atrasos entre partes e contraste entre ação e repouso | Jitter, estética obrigatória e regras de áudio |
| [HyperFrames](https://github.com/heygen-com/hyperframes) | Composições reproduzíveis e referências de componentes | Migração ou reinstalação por rotina |
| [Battle-of-Austerlitz-Film](https://github.com/WinterArc21/Battle-of-Austerlitz-Film) | Câmera com alvo e enquadramento planejados | Código/assets sem licença conferida, terrenos e pós-processamento |
| [awesome-ai-motion](https://github.com/guanmo-ai/awesome-ai-motion) | Ideias de transformação, tipografia e produto | Tratar vídeos, marcas e prompts de criadores como templates próprios |
| [awesome-claude-5-5-videos](https://github.com/athemeroy/awesome-claude-5-5-videos) | Galeria de referências; antigo endereço opus redireciona | Garantia de reprodução ou pacote de mídia liberada |
| Licenças conferidas em 19/10/2026 (API do GitHub) | ClaudeAnimationBase e claude-animation-skill: MIT · HyperFrames: Apache-2.0 · PDoomVideo, Battle-of-Austerlitz, remotion-dev/skills e awesome-claude-5-5-videos: sem licença declarada · awesome-ai-motion: licença não reconhecida automaticamente (ver arquivos do repositório) | Repositórios sem licença: só estudo, nunca copiar código para o pacote |
| Skill pública "swing reel" (recebida do titular, 20/10/2026) | Pêndulo que revela texto, holofote, trilho de passos, card de palavra-chave, um som por gesto | Sem licença declarada: nada copiado; conceito reimplementado em `swing.tsx` com sons e fontes próprios |
| Aula pública sobre ganchos para vídeos curtos (autor: Callaway; transcrição fornecida pelo titular, 22/10/2026) | Assunto + motivo, hook triplo (texto, fala, imagem), zona seguinte de confirmação e âncora de confiança | Texto, exemplos e frases do autor: só os conceitos foram reescritos em [18](18-hooks.md) |
| Pasta de músicas de fundo do titular (recebida em 24/10/2026; 10 faixas, nome do arquivo = momento do vídeo) | Música de fundo dos Reels por bloco de assunto | Incluída em `assets/musica/`, normalizada pelo Editron; o titular declarou que todas são liberadas para uso, sem direito autoral |
| Pacote "sfxreels — 50 Free Instagram Reels Sound Effects" (https://sfxreels.com; recebido do titular em 23/10/2026) | Efeitos de transição, impacto, interface, clima e memes | Incluído no pacote como parte da ferramenta, normalizado, com a licença original (`assets/efeitos-sonoros/sons/LICENCA-sfxreels.txt`); não revender nem redistribuir os sons separados |
| Preset público "Kinetic Typography" (MotionKit; código enviado pelo titular em 23/10/2026) | Palavra que bate grande e desfocada, assenta com mola e é empurrada pela próxima; destaque a cada N palavras; pulso no fundo | Nenhuma linha copiada: reescrito com tempos da fala, fonte que cabe na largura, saída sem sobreposição, desregistro e punch-in em `palavras.tsx` |
| Preset público "Hologram Cube" (MotionKit; código enviado pelo titular em 23/10/2026) | Cubo de arame translúcido com quadro interno e diagonais, giro em Y com balanço em X, piso em grade, partículas subindo, feixes | Nenhuma linha copiada: reescrito e ampliado (caixa de qualquer proporção, montagem com mola, rótulos sem espelhar, centro de frente, grade em SVG com perspectiva) em `holograma.tsx` |
| Preset público "Aurora Prompt Card" (MotionKit; código enviado pelo titular em 23/10/2026) | Manchas de luz que flutuam por seno/cosseno, brilhos que piscam, card de vidro com mola, barra de digitar | Nenhuma linha copiada: lógica reescrita e ampliada (digitação, balão, etapas, pílula final) em `aurora.tsx` ([19](19-motion-cinetico.md)) |
| Lista pública "awesome-opus5-5-videos" (Skillry; licença MIT da lista, © 2026 yihui-dev; recebida do titular em 22/10/2026) — prompts de @techhalla (bumper cinético), @Ror_Fly (receita explicativa) e @cgclick (ponto que vira barra de busca) | Mola fechada, letra a letra escalonada na batida, máscara, desregistro, punch-in, desfoque por subquadros, física simples, ritmo de digitação | Os 703 prompts são textos dos criadores: nenhum incluído no pacote; técnicas reescritas e implementadas do zero em `cinetico.tsx`, `desfoque.tsx` e `modelos/motion-html/` ([19](19-motion-cinetico.md)). Desde a 2.2.0 o pacote traz um catálogo próprio das 703 (descrições do Editron, autor e links) e `referencias-motion.mjs`, que instala a coleção original da fonte no computador do usuário ([20](20-referencias-motion.md)) |
| [Me Dá Um Exemplo — motion](https://www.medaumexemplo.com/geracao-videos/#motion) | Vocabulário de formas, hierarquia e revelação | Prompts inteiros, identidade e regras de edição padrão do gerador |

As receitas Editron são descrições próprias para implementar cenas originais. Não são cópias de prompts, código ou vídeos dessas fontes. Galeria demonstra repertório; não prova que uma implementação foi testada. Verificar [avisos de terceiros](https://github.com/guanmo-ai/awesome-ai-motion/blob/main/THIRD_PARTY.md) quando pertinente.

## Critério para incorporar algo novo

Registrar URL, autor quando disponível, versão/commit, data, licença e finalidade. Distinguir licença do código de fontes, áudio, vídeos, personagens e marcas. Ter comprado um pack não autoriza redistribuí-lo. Uma referência com licença incerta pode permanecer como link de estudo, não como arquivo dentro de produto comercial.

Primeiro extrair o princípio visual e implementar de forma independente. Se copiar código elegível for realmente útil, cumprir seus termos e atribuições; não remover avisos. O banco atual distribui instruções e links, não esses arquivos externos. A biblioteca (1.3.0 e 1.4.0) é implementação própria: nenhum arquivo, trecho de código, prompt ou mídia desses repositórios foi copiado; deles vieram princípios (leituras e tempo, atraso de grupo limitado, mola com repouso, pulso único, passagem por objeto) reescritos e testados no Remotion. Fontes incluídas na biblioteca: Anton e Cormorant Garamond, ambas SIL Open Font License 1.1, distribuídas com o texto da licença.
