# 08 — Áudio, apoio visual e procedência

## Voz e efeitos

**Música:** depende do tipo de vídeo e da preferência da pessoa (seção "Música por tipo de vídeo", logo abaixo). Nos Reels falados, uma música por bloco de assunto (seção "Música de fundo nos Reels"). A voz é prioritária. Whoosh acompanha zoom, mudança real de quadro ou passagem pertinente de assunto; não é obrigatório em cada entrada de objeto. Não sobrepor dois whooshes para a mesma passagem.

Clique de mouse apenas em interação visual concreta ou momento-chave. Pop pode pontuar um encaixe/revelação pertinente. Clique de câmera discreto pode acompanhar uma sobreposição de transição aprovada. Não tocar clique por letra, palavra ou objeto.

Usar o riser incluído, baixo e terminando exatamente no fim do hook, salvo quando o usuário/brief o dispensar. Não estender o hook ou adicionar silêncio para encaixar o arquivo. Não trocar trilha contínua por um efeito longo disfarçado de riser.

## Música por tipo de vídeo (4.4.0)

**A preferência da pessoa vem antes de tudo** (perfil `meu-perfil.md` ou pedido): "sem música" ou "eu coloco no app" → entregar sem música.

| Tipo de vídeo | Música |
| --- | --- |
| **Falado, com 2 ou mais assuntos e mais de ~40 s** (Reels estilo EDITRON, horizontal, corte de podcast longo) | **Troca por bloco de assunto** (seção abaixo, `MusicaPorAssunto`), 3 a 4 faixas. |
| **Falado, curto ou de um assunto só** | **Uma faixa só**, do começo ao fim. |
| **Sem fala**: montagem de fotos e vídeos, carrossel animado, reel cinético, anúncio só com motion | **Uma faixa só, contínua**, com os cortes no ritmo da música. Se o vídeo for mais longo que a faixa, emendar outra com transição de 2 a 3 s **numa mudança de cena**. **Nunca trocar de música a cada assunto.** |
| **Cartoon 3D vertical** | **Só se a pessoa quiser** (pergunta 5 do perfil; sem resposta, perguntar uma vez). Se quiser: **uma faixa inteira** do banco, do começo, sem cortes ([24](24-cartoon-3d.md#8-finalização-obrigatória-voz-legenda-e-música)). |
| **Cartoon 3D horizontal longo** (YouTube) | Troca **só nas viradas de ato**, com transição de 3 s, nunca no meio de uma frase (`--plano-musica`). |
| **Cartoon 2D** | **Só se a pessoa quiser** (pergunta 5 do perfil). Sem música: voz e efeitos do banco. Com música: uma faixa do banco baixa, a −24 dB (`mix.py --musica`; [25](25-cartoon-2d.md#7-mixagem-caminho-de-entrega)). |

Caso que originou a regra (08/11/2026): um vídeo só com fotos e vídeos, sem fala, ficou trocando de música porque caiu na regra dos Reels falados.

## Música de fundo nos Reels (2.8)

Regra do titular (24/10/2026), para todo Reel do Editron — do titular e dos clientes:

1. Hook normal, com o riser terminando no fim do hook e a transição de sempre. **Quando o hook acaba, já começa a 1ª música.**
2. Dividir o vídeo em **blocos de assunto** pela transcrição (apresentação/promessa, história, virada, mecanismo, aplicação, fechamento…). Mudou de assunto, troca a música: em geral 3–4 músicas por vídeo (5 num vídeo longo com muitos assuntos).
3. Escolher cada faixa pelo **nome do arquivo**, que descreve o momento: ex. "parte misteriosa, curiosa, meio tensao" para contexto e suspense, "parte reveladora, momento bom do video" para a virada, "explicacao, algo forte, partes importantes" para o mecanismo, "parte leve, parte esperançosa, reflexiva" para a aplicação e o fechamento, "momento de quebra, relaxante…" para uma pausa de reflexão. Não repetir faixa no mesmo vídeo quando houver opção. Catálogo: `assets/musica/musicas.json` (`descricao` = nome original).
4. **Volume baixo e nivelado** (4.5, aprovado pelo titular): `MusicaPorAssunto` usa `MUSICA_MIX_DB` = −22 dB sobre a faixa normalizada (−16 LUFS), ≈ 20 dB abaixo da voz (até a 4.4 era −24, e a música quase sumia). **Nivelar cada bloco:** o catálogo iguala a faixa pelo arquivo inteiro, mas cada bloco toca só um pedaço, que pode ser 4 dB mais alto ou mais baixo. Rodar, dentro do projeto, `python3 -I <skill>/scripts/nivelar_musica.py faixa:inicio:duracao …` (duração = bloco + 0,8 s) e pôr o `ganhoDb` impresso em cada bloco; dizer na entrega que a música foi nivelada. Cruzamento de 0,8 s na troca, entrada de 0,6 s, saída de 1,5 s no fim. Conferir ouvindo: a música é clima, nunca compete com a fala.
5. As faixas foram fornecidas pelo titular como livres para uso, sem direito autoral. Músicas novas: colocar na pasta fonte e rodar `scripts/musicas.py` (normaliza, corta silêncio inicial e atualiza o catálogo e `biblioteca/src/musica-catalogo.ts`).

```tsx
import { MusicaPorAssunto } from "./editron-lib/musica";
<MusicaPorAssunto blocos={[
  { de: HOOK_FIM, ate: 21.8, faixa: "parte-falada-explicacao-curiosidade" },
  { de: 21.8, ate: 42.8, faixa: "parte-misteriosa-curiosa-meio-tensao" },
  { de: 42.8, ate: 80.9, faixa: "parte-reveladora-momento-bom-do-video" },
  { de: 80.9, ate: FIM, faixa: "parte-leve-parte-esperancosa-reflexiva" },
]} />
```

Fora do `DesfoqueMovimento` (no nível da composição), para não duplicar o áudio.

## Ajuste fino dos efeitos

O pico perceptivo do som deve encontrar a ação, não simplesmente o início do arquivo. Preparar o som com margem suficiente, aplicar fades curtos quando necessário e conferir transientes. Ouvir a mixagem: ganho relativo não é loudness padronizado. Não copiar valores de volume entre WAVs diferentes e assumir o mesmo resultado.

Medir pico/true peak quando disponível e evitar clipping; distinguir dBFS e LUFS. Testar voz inteligível sobre os efeitos, sobretudo consoantes. Não aplicar processamento agressivo, remover respirações úteis ou alterar tom por iniciativa própria.

## Banco de efeitos sonoros (2.6) — sfxreels normalizado

Os sons sintéticos foram aposentados em 2.6 (titular: "os efeitos atuais estão muito ruins"). Agora o EDITRON usa **dois bancos**: o autoral do titular (whoosh, riser, dings, clique, tique-taque, transição — base dos reels com apresentador, em `Sfx.tsx`) e `assets/efeitos-sonoros/sons/`, com os 50 efeitos do pacote gratuito sfxreels normalizados pelo Editron (pico −6 dBFS, no máximo −20 LUFS, silêncio inicial cortado para o som bater no tempo certo) e três teclas suaves derivadas do pop. Catálogo com nome, categoria, duração e nível em `sons/sons.json`; código em `biblioteca/src/sons.tsx` (`<Som nome="whoosh" at={f} voz />`, apelidos em português como `boom`, `tapa`, `ding`, `magia`, `relogio`).

Categorias: transição (whoosh, whoosh-snap, whoosh-cinematic, riser, riser-metallic, glitch, dj-scratch, tape-rewind, paper-flip, zoom), impacto (vine-boom, core-bass-hit, slap, boxing-bell), interface (pop, notification-ding, camera-capture-shutter, cash-register-chaching, pc-shutdown-chime, censor-beep, tecla1-3), clima (suspense, clock-ticking, crickets), comédia e memes (só quando o tom do vídeo pedir) e trilhas curtas de meme.

Os nomes antigos das cenas (`SwingSound`: `balanco`, `pop`, `check`, `erro`, `tecla1-3`, `impacto`, `holofote`, `progresso`, `concluido`) continuam valendo e tocam os efeitos novos (whoosh-snap, pop, notification-ding, doubt-music, teclas, core-bass-hit, riser-metallic, zoom, magic-wand).

**Regra de volume (4.5, aprovada pelo titular em 09/11/2026: "o som tá bom"):**
- **Reel com voz → efeitos nivelados um a um.** Padrão `voz` = banco `sons/voz/` (faixa da fala recortada) e cada efeito **no mesmo volume momentâneo na mistura**: −36 LUFS (impactos graves `vine-boom` e `core-bass-hit` −33; teclas −40). O `Som` faz a conta sozinho (`ganhoNivelado` = alvo − volume máximo do arquivo, tabela `M_SOM_VOZ` em `sons.tsx`). Até a 4.4 todos levavam o mesmo −22 dB, e como os arquivos variam ≈10 dB entre si, uns sumiam e outros apareciam demais. `gainDb` soma por cima (no máximo ±3 dB); `nivelar={false}` volta ao −22 fixo. **Som novo no banco:** medir o máximo momentâneo com `ffmpeg -i som.mp3 -af "apad=pad_dur=0.6,ebur128" -f null -` e acrescentar em `M_SOM_VOZ`. Nunca em cima de palavra-chave.
- **Peça só de motion (sem fala) → volume normal.** `voz={false}`: banco cheio, sem desconto.
- Banco autoral nos reels com voz: **whoosh das passagens −12,8 dB e riser do hook −15,6 dB** (padrões do `Sfx.tsx` desde a 4.5; eram −14 e −20); ding −20 e clique −16 continuam.
- Normalização final de sempre: −16 LUFS, pico −1,5 dBTP.

**Voz que "muda" quando o efeito toca** é mascaramento: o som divide a faixa da fala (300 Hz–3 kHz) e altera o timbre percebido. Por isso a versão `voz/` recorta essa faixa (−12 dB em 1,2 kHz, −6 dB em 2,6 kHz, −4 dB em 450 Hz). Efeito nunca em cima de palavra-chave; preferir o espaço entre palavras; não somar dois efeitos no mesmo instante; conferir no MP4 se o limitador de `finalizar.mjs` não está atuando no trecho.

Licença dos sons sfxreels (`sons/LICENCA-sfxreels.txt`): uso livre em vídeos, inclusive comerciais e para clientes, sem atribuição; proibido revender ou redistribuir os arquivos de som separados ou num pacote de sons. Eles vêm dentro do EDITRON como parte da ferramenta, não como produto à parte.

## Banco incluído — primeira opção

O pacote inclui riser, clique de câmera, whoosh, dois dings, tique-taque e a transição visual (banco autoral), mais o banco de efeitos `sons/` acima. Ler o [guia dos arquivos](../assets/LEIA-ME.md) e o [catálogo](../assets/catalogo.json) antes de posicionar sons. Usar esses arquivos em vez de sintetizar substitutos. O banco autoral são cópias autorizadas pelo titular; o `sons/` vem do pacote gratuito sfxreels, sob a licença dele.

Ao instalar em Codex, Claude ou Gemini, copiar a pasta `assets/` junto com a skill. No projeto de vídeo, copiar somente os arquivos usados para sua pasta de mídia e registrar a origem; não referenciar um caminho absoluto do computador do vendedor. Não normalizar ou recodificar os originais do banco autoral (os do `sons/` já vêm normalizados). Ajustes de duração, ganho e fades acontecem na composição ou em derivados do projeto.

Se faltar um efeito realmente necessário que o banco não cobre, primeiro informar isso e usar arquivo autorizado do comprador ou fonte com licença clara. Geração sintética é alternativa excepcional, não substituição automática do banco. Guardar fonte, licença, data e modificações.

Licença para usar som dentro de um vídeo não significa licença para distribuir o WAV em um produto. Não coletar sons de um pack comprado para revenda. Se não houver som elegível, informar e deixar a passagem sem efeito em vez de alegar que o adicionou.

## Transição em sobreposição

A transição incluída está em [transicao-screen.mp4](../assets/transicoes/transicao-screen.mp4): 1080×1920, sem alfa, fundo preto para composição Screen. Posicionar a maior luminosidade (aproximadamente 0,333 s do arquivo) sobre a união entre blocos. Silenciar sua faixa AAC embutida e inserir o [clique de câmera](../assets/efeitos-sonoros/clique-camera.mp3) separado, baixo. Não somar os dois áudios.

Sobrepor à união dos blocos, sem inserir um clipe isolado que interrompe voz ou acrescenta duração. Usar no fim do hook e em mudanças de assunto pertinentes; não em todo zoom ou a cada intervalo fixo. Preservar as animações suaves de crop/layout já definidas. Conferir margem suficiente antes e depois, sem congelar frames. Para outra transição pedida pelo usuário, verificar sua licença e modo de composição; não presumir que toda mídia tem fundo preto.

## Pexels e B-roll

**Quantidade obrigatória: pelo menos 2 B-rolls de vídeo do Pexels por vídeo, fora o hook, e mais quando a fala trouxer exemplos visuais** (titular, 24/10 e 28/10/2026). No estilo EDITRON, entram como `MidiaCartao` (cartão grande acima do apresentador). Fluxo: marcar na transcrição as palavras que pedem imagem real (objeto, ação, lugar) → `scripts/pexels-candidatos.js` no navegador (orientação vertical nos Reels) → escolher os fiéis vendo o trecho → **pedir autorização de download** informando nome, fonte (link) e tamanho → baixar, fazer proxy vertical e registrar em `MIDIAS.csv` (id, link, licença, uso). Menos de 2 só se não houver clipe fiel; dizer na entrega.

O [Pexels](https://www.pexels.com/) é uma fonte opcional. API somente se houver acesso válido do usuário; conferir [documentação](https://www.pexels.com/api/documentation/) e condições atuais. Não colocar chave em código público, URL, conversa, registro ou entrega. Não incluir chaves de quem criou este pacote.

Sem API, usar download oficial quando disponível e permitido. Não burlar login, bloqueio ou restrição. Sem ferramenta de download, pedir que a pessoa envie o arquivo. Falha de uma fonte não autoriza raspagem irrestrita.

Pesquisar objeto, ação e contexto da fala. Ver o trecho completo que será usado, não só miniatura. Confirmar fidelidade, duração útil, orientação e possibilidade de crop. Material bonito mas impreciso é rejeitado. Não apresentar imagem ilustrativa como filmagem do evento histórico narrado.

Preencher a área escolhida, preservar proporções e centralizar o assunto. Rejeitar clipe que exige cortar cabeça/objeto essencial ou usar fundo desfocado para caber. Não repetir B-roll na edição e consultar histórico do perfil para evitar repetição recente. Se não houver representação muito boa, usar motion, imagem adequada autorizada ou o apresentador.

## B-roll do gancho

**É a escolha mais importante do vídeo:** o gancho decide se a pessoa fica nos 3 primeiros segundos, e o B-roll é a primeira coisa que ela vê. Vale sempre que o gancho usa B-roll (em cima do split, em tela cheia ou no cartão). Caso real que originou a regra: num vídeo sobre terapia com IA, o gancho saiu com um homem parado, sem ação e sem relação com o tema. O Pexels tem material de sobra: um clipe assim nunca é aceitável.

**O teste:** sem som, em 1 segundo, quem vê entende do que o vídeo fala.

Proibido no gancho (e evitar no resto do vídeo):

- pessoa parada, sem ação, ou só olhando para a câmera;
- plano genérico que serve para qualquer tema (escritório vazio, paisagem, cidade, pessoa andando na rua);
- clipe sem relação direta com a frase falada naquele momento;
- clipe com texto, logo, marca d'água ou cara de propaganda;
- clipe escuro, borrado, tremido ou que perde o assunto principal no corte vertical 9:16.

Obrigatório:

- **ação ou movimento visível já no primeiro meio segundo**;
- **um assunto principal claro**, que funcione no 9:16;
- **encaixe literal ou simbólico forte com o tema.** Exemplo, terapia com IA: uma pessoa desabafando com o celular à noite, mãos digitando uma mensagem emotiva, uma sessão de terapia, alguém aliviado depois de conversar. Nunca uma pessoa qualquer parada.

**Processo de escolha (obrigatório no gancho; recomendado nos outros B-rolls):**

1. **Buscar com pelo menos 5 termos**, um de cada ângulo: o **literal** (o assunto), o **simbólico** (a ideia por trás), o **emocional** (o sentimento), a **ação** (o que alguém faz) e o **contraste** (o antes, o problema). Termos em inglês costumam render mais no Pexels. O `scripts/pexels-candidatos.js` aceita os 5 de uma vez e junta os resultados.
2. **Juntar pelo menos 8 candidatos** e fazer uma primeira triagem pelas capas (`mostrarCapas`, uma captura de tela).
3. **Olhar os finalistas de verdade, nunca só pelo título ou pela capa:** abrir a página do clipe e assistir no navegador do agente, ou, com a autorização de download (nome, link e tamanho, como sempre), baixar a versão menor e extrair 3 quadros (início, meio e fim), por exemplo com `ffmpeg -ss <tempo> -i clipe.mp4 -frames:v 1 quadro.jpg`.
4. **Dar nota de 0 a 10** em quatro critérios: **encaixe com o tema**, **força simbólica**, **movimento** e **qualidade no vertical**.
5. **Só usar no gancho um clipe com média 8 ou mais.** Se nenhum chegar a 8: nova busca com outros termos; se ainda assim não houver, avisar a pessoa e propor outra solução (outra ideia visual, motion no lugar do B-roll, a própria tomada do apresentador com o gesto mais forte). Nunca usar um clipe fraco no gancho.
6. **Registrar no `PLANO-DE-CENAS.md`** (seção B-roll do gancho): os termos buscados, os candidatos, as notas, o id escolhido e o motivo.

**Na revisão:** o vídeo não é entregue se o B-roll do gancho não passar no teste de 1 segundo sem som, não tiver ação ou tiver nota abaixo de 8. **Na entrega:** o B-roll do gancho com a nota e o motivo, e as 2 alternativas que ficaram em segundo e terceiro.

## Fotos históricas e de arquivo (3.1)

Quando a fala cita uma pessoa ou um fato histórico, uma foto real da época vale mais que B-roll genérico. Fonte preferida: [Wikimedia Commons](https://commons.wikimedia.org/) com licença **domínio público** (sem crédito obrigatório). CC BY e CC BY-SA exigem crédito visível e mesma licença: só com acordo da pessoa. Conferir a licença na página do arquivo, pedir autorização de download (nome, link, tamanho) e registrar em `MIDIAS.csv`. Não apresentar foto de outro ano ou de outra pessoa como se fosse a do fato narrado; um retrato genérico da pessoa pode ilustrar a fala sobre ela.

Foto pequena ou antiga mostrada grande: `scripts/ampliar_foto.py` (Real-ESRGAN com mistura, [21](21-estilo-editron.md), seção 5). Um rosto recortado de foto de grupo também passa por ele.

## Imagem gerada

Usar geração somente se disponível, autorizada e pertinente. Não inventar fotografia documental, prova, depoimento ou interface real. Uma cena simbólica não precisa receber selo genérico automático, mas contexto potencialmente enganoso exige indicação clara de ilustração. Textos, nomes e marcas requerem revisão visual; não usar imagem com palavra errada só porque a geração foi bonita.

Para composição, congelar os assets escolhidos como arquivos locais do projeto quando permitido. Não depender de link temporário no render. Registrar em [MIDIAS.csv](../templates/MIDIAS.csv) e considerar [licença Pexels](https://www.pexels.com/license/) e [termos](https://www.pexels.com/terms-of-service/). Uso em anúncio, marca e pessoas pode ter condições adicionais; consultar o caso, não prometer liberação universal.
