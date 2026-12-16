# 23 — Corte de Podcast

Formato desde a 4.0. Entra um episódio **longo e horizontal** de podcast; saem cortes **verticais de 1 min a 1 min 30**. Cada corte tem um hook forte, um clarão de luz e uma história completa, com o rosto de quem fala sempre no centro.

O estilo EDITRON ([21](21-estilo-editron.md)) continua sendo o padrão para Reels com apresentador; o Corte de Podcast é o formato para episódios gravados com câmeras horizontais.

## 1. Estrutura de cada corte

1. **Hook (3 a 7 s):** a frase mais forte e polêmica, que faz a pessoa parar de rolar. O corte nasce dela. Pode ser:
   - uma frase do meio do assunto, que depois volta no lugar dela (a promessa que o corte entrega no fim);
   - a tese pura, que não se repete;
   - a pergunta ou o problema que o resto responde.

   Se a pessoa faz uma pausa dramática antes da frase, o hook começa **depois** da pausa.
2. **Transição:** clarão de luz no fim do hook (`ScreenTransition` + clique) e whoosh.
3. **Corpo:** uma história ou um raciocínio completo, com começo, meio e fim. Nunca termina no meio da ideia. A ordem das falas pode ser montada para fazer sentido.

**3 ideias de hook** por corte, com a usada marcada (regra 1 do SKILL).

## 2. Ritmo e fala

- Velocidade 1,0×.
- Saem: pausas, repetições, falsos começos, autocorreções e vícios ("né", "tá", "então", "tipo", "sei lá", "entendeu", "cara" solto). Também sai fala de outra pessoa que só reage ("Legal", "Exato") quando não ajuda a história.
- **Cortes cravados na voz:** emenda de até 0,12 s de silêncio; nenhuma palavra cortada e nenhuma palavra vizinha grudada. **Na dúvida, 0,1 s de garantia na ponta:** é melhor sobrar um respiro curto do que comer o fim de uma palavra.
- **Fim do corte seco:** o corte termina no fim de uma frase completa, com a última palavra inteira mais 0,1 s de garantia, e corta antes de qualquer respiração ou começo de palavra seguinte. Nada pode soar como se a pessoa fosse continuar falando, e nada de terminar no meio de um raciocínio. Ouvir o fim de cada corte antes do render.
- **Palavras sensíveis** na legenda ganham número no lugar de letra ("tr4nsa", "s3xo"), para não derrubar o alcance.

### Como achar as pontas (o mais importante)

O whisper **completa palavra cortada** pelo contexto e, em janela curta, às vezes **inventa uma palavra no começo**. Por isso:

1. o tempo das palavras do whisper (mesmo com DTW) é só um ponto de partida: pode vir até 0,3 s atrasado;
2. a ponta se decide na **curva de som** (`podcast.py curva`): contar as sílabas e cortar no vale real depois da última;
3. em fala corrida, o **chiado das consoantes** (`podcast.py espectro`) mostra onde a palavra começa: o "s" de "só", a explosão do "t" de "tá" e a pausa antes do "dj" de "-dade" marcam as fronteiras;
4. o pedaço é conferido transcrevendo sozinho (`podcast.py testar`);
5. **cada emenda é conferida pelo ouvido** (`podcast.py montar` faz isso: o fim de um pedaço junto com o começo do seguinte). É aí que aparece a palavra vizinha grudada, como um "ele não" que transforma "tem dois tipos" em "ele não tem dois tipos";
6. ponta que o `montar` marca como suspeita (queda menor que 12 dB) se resolve na curva, nunca só pelo whisper. Fala corrida é normal; palavra cortada, não.

## 3. Pessoas e câmeras

- **Quem aparece:** o rosto de quem fala, sempre centralizado. A reação de quem escuta entra quando ajuda.
- **Câmera errada no episódio:** às vezes o episódio mostra quem escuta enquanto o outro fala (no bruto, a câmera demora a trocar). **Até 3 s pode ficar; mais de 3 s, não usar o trecho.**
- Regras do cliente sobre quem precisa aparecer em cada corte (ex.: "o convidado e o apresentador no mesmo corte") ficam no `PERFIL-DO-USUARIO.md` e valem para todos os cortes.

## 4. Visual

| Elemento | Regra |
| --- | --- |
| **Formato** | Vertical 1080×1920 recortado do horizontal. Em fonte 1080p o recorte amplia ~1,8×: peça o episódio em 4K quando existir. |
| **Câmera virtual** | O rosto vem do Vision a 10 quadros/s e é suavizado **atravessando as emendas da mesma câmera**: o quadro desliza em vez de pular, e só salta quando a câmera do episódio troca. Olhos a 40% da altura do recorte. |
| **Zoom contínuo** | Vai e volta entre 1,02 e 1,16 num ciclo de 9 s, sem nível alternado a cada emenda. Zoom que muda de nível no corte "pisca a tela". |
| **Sem piscadas** | Nenhum quadro com enquadramento errado. Plano de até 3 quadros na base (troca de câmera bem na emenda) e troca de câmera até 12 quadros depois do hook (escondida no clarão) mostram o plano vizinho. |
| **Legenda** | Poppins 800 amarela (`#FFE039`), contorno preto, em y 1310, uma linha de até 5 palavras e até 28 letras. Nunca termina em conectivo nem separa número da palavra seguinte ou nome e sobrenome. |
| **Legenda em toda fala** | **Toda palavra falada tem texto na tela, na hora em que é dita** (entra na palavra, com até ~0,1 s de diferença). O `dados` tira o tempo das palavras transcrevendo cada pedaço sozinho (no corte inteiro de uma vez, a legenda saía adiantada ou atrasada), mantém cada legenda até 0,6 s depois da última palavra dela e grava o `conferencia-legenda.txt` (passo 8). |
| **Margem** | Nenhum texto (legenda ou destaque) a menos de ~8% da largura da borda (≈ 90 px em 1080) e nada na faixa de cima nem na de baixo, onde ficam o nome do perfil e os botões. Conferir no still do maior texto de cada corte. |
| **Destaques** | Nas frases mais fortes, a legenda de duas fontes do Conteúdo Minimalista ([22](22-conteudo-minimalista.md)): palavras pequenas em branco, **a palavra forte grande em amarelo**, sombra forte. Um bloco de 2 ou 3 linhas por vez, **na mesma altura da legenda comum**; quando a frase continua, o bloco seguinte entra no lugar (nada empilhado). **Linha de até ~18 letras**; acima disso, dividir (o `dados` avisa). Clique leve em cada palavra grande. |
| **Sem marca d'água** | Nada de avatar, nome ou selo de outros perfis; sem caixa de título no hook. |
| **Som** | Música do banco **bem baixa** (−28 dB, `MusicaPorAssunto`), uma faixa por bloco de assunto, entrando no fim do hook. Clique no clarão e whoosh. Sem B-roll. |

## 5. Fluxo (`scripts/podcast.py`)

Cada corte fica em `projetos/<podcast>/<corte>/` com um `corte.json` (modelo em `templates/corte-podcast.json`).

1. **Preparar o episódio:** `python3 -I scripts/podcast.py preparar EPISODIO.mp4 projetos/<podcast>/analise --prompt "nomes"`. Gera:
   - o áudio 16 kHz e a transcrição do episódio inteiro (leva alguns minutos);
   - as câmeras agrupadas, com uma folha de imagens por grupo (`analise/cameras/grupo-N.jpg`).
2. **Dar nome às câmeras:** olhar as folhas e rodar `podcast.py cameras projetos/<podcast>/analise --nomes "0=Ana,1=Bruno,2=Ana,3=geral,4=?"`. Gera o `quem.json` e o `roteiro.txt` (fala com quem está na tela).
   - A pessoa que mais aparece costuma ocupar vários grupos: todos ganham o mesmo nome.
   - Grupo pequeno e misturado (quadros de troca de câmera) recebe `?` e herda a pessoa do trecho vizinho.
   - Se um grupo grande mistura duas pessoas, rodar `preparar` de novo com `--grupos 10`.
3. **Lista de cortes antes de editar:** ler o roteiro e mandar ao usuário uma tabela (`LISTA-DE-CORTES.md`) com:
   - o tema;
   - o trecho no episódio;
   - a duração estimada;
   - quem fala;
   - 3 hooks, com o recomendado marcado;
   - o resumo.

   Recomendar um. **Só editar os cortes que o usuário escolher.**
4. **Montar a fala:**
   - escolher as frases: hook, depois o corpo, sem vícios;
   - achar as pontas (seção 2) com `curva`, `espectro` e `testar`;
   - preencher `pecas` no `corte.json` com a grafia certa;
   - rodar `podcast.py montar`, que faz o refino (pausas internas ≥ 0,25 s viram corte), a base numa passada só (`public/podcast/<id>-base.mp4`), a medição das emendas, as pontas suspeitas e as emendas pelo ouvido;
   - corrigir e repetir até tudo limpo.
5. **Rosto:** `podcast.py rostos` (Vision, macOS). Sem macOS: `rosto_fixo` no `corte.json` com o rosto medido num still de cada pessoa.
6. **Destaques e dados:**
   - escolher 6 a 11 frases fortes para `destaques` no `corte.json`;
   - rodar `podcast.py dados`, que gera `src/<pasta>/dados-<id>.ts` com a legenda, os destaques e a câmera virtual.
7. **Composição:** um arquivo por corte em `src/<pasta>/`, por exemplo:

   ```tsx
   import React from "react";
   import { CortePodcast } from "../editron-lib/corte-podcast/CortePodcast";
   import { CORTE01 } from "./dados-corte01";

   export const CORTE01_FRAMES = Math.round(CORTE01.duracao * 30);
   const MUSICA = [
     { de: CORTE01.hookFim, ate: 40.0, faixa: "parte-falada-explicacao-curiosidade" as const },
     { de: 40.0, ate: CORTE01.duracao, faixa: "parte-reveladora-momento-bom-do-video" as const },
   ];
   export const Corte01: React.FC = () => <CortePodcast dados={CORTE01} musica={MUSICA} />;
   ```

   Registrar no `Root.tsx` com `comVerificacao(Corte01)` (1080×1920, 30 fps).
8. **Conferir ANTES de renderizar** (nada de renderizar, achar problema e renderizar de novo):
   - **resolver cada linha do `conferencia-legenda.txt`** que o `podcast.py dados` grava na pasta do corte:
     - "falado sem legenda": cortar a palavra do áudio ou acrescentá-la no texto do `corte.json` e rodar o `dados` de novo;
     - "tempo estimado": still na palavra; se a legenda estiver fora da fala, corrigir;
     - "palavra sem texto na tela": nunca entregar assim;
     - legenda ou destaque longo: dividir;
   - `verificar-texto.mjs src/index.ts <Corte>` com "texto OK": ele lê a composição em quadros de baixa resolução e não precisa do vídeo pronto (ele não mede margem nem sobreposição, por isso os stills abaixo);
   - `revisar.mjs stills` (uma imagem só) no **1º quadro de cada emenda e de cada troca de câmera** (é onde aparece a piscada, o quadro com o enquadramento do pedaço anterior), no meio do hook, em cada destaque, nas palavras com tempo estimado e no maior texto do corte: rosto inteiro, legenda e destaque fora do rosto, nada sobreposto, nenhum texto perto da borda;
   - ouvir o começo, o fim (fim seco, seção 2) e cada emenda;
   - corrigir tudo o que aparecer e conferir de novo **só os segundos que mudaram**.
9. **Renderizar uma vez:** `finalizar.mjs`.
10. **Depois do render, só a conferência técnica e a entrega:**
   - `podcast.py piscadas saida/corte.mp4 <quadros do clarão>` sem piscadas (gesto rápido da pessoa não é defeito: olhar os quadros) e o volume que o `finalizar.mjs` imprime;
   - se aparecer defeito, mostrar à pessoa o que é e onde está **antes** de renderizar de novo;
   - entregar o MP4 com os 3 hooks, as músicas, quem aparece e as câmeras erradas que ficaram (com a duração de cada uma).

## 6. Erros que já aconteceram (e a regra que veio deles)

| O que aconteceu | Regra |
| --- | --- |
| Fim de "credibilidade" e de "autoridade" cortado, mas o whisper transcrevia a palavra inteira | A ponta se decide pela curva; o whisper não prova que a palavra está inteira |
| Alongar uma ponta trouxe o "ele não" seguinte e mudou o sentido da frase | Depois de mexer numa ponta, ouvir a **emenda**, não só o pedaço |
| Tela "piscando": o 1º quadro de cada pedaço pegava o enquadramento do pedaço anterior | Câmera calculada quadro a quadro (nunca procurar o pedaço por segundos arredondados) e `piscadas` antes de entregar |
| Zoom alternando a cada corte dava aflição | Zoom contínuo e câmera que desliza nas emendas |
| Destaque muito abaixo da legenda e frase inteira empilhada | Destaque na altura da legenda, 2 ou 3 linhas por vez |
| Legenda adiantada ou atrasada em relação à fala | Tempo das palavras pela transcrição de cada pedaço (não do corte inteiro) e still nas palavras com tempo estimado |
| Pessoa falando e nenhum texto na tela | Legenda até 0,6 s depois da última palavra dela; `conferencia-legenda.txt` sem "palavra sem texto na tela" nem "falado sem legenda" |
| Texto grande demais, quase encostando na borda | Legenda até 28 letras, linha de destaque até ~18, margem de ~8% e still do maior texto |
| Fim do corte parecendo que a pessoa ia continuar | Fim seco: frase completa, última palavra inteira + 0,1 s, corte antes da respiração |
| Renderizar, achar defeito e renderizar de novo | Conferir antes, na composição (passo 8); um render só |
| "Mel" numa legenda e "Robbins" na outra | Nome e sobrenome juntos; legenda com mais de 28 letras se divide |
