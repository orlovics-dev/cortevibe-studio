# Licenças de terceiros

O EDITRON é um produto próprio. Algumas peças vêm de terceiros e seguem as licenças abaixo. O resto do pacote (método, regras, referências, biblioteca de componentes, scripts, músicas e efeitos autorais) segue a [LICENCA-DE-USO.md](LICENCA-DE-USO.md).

## Formato Cartoon 3D (`modulos/cartoon-3d/`)

| Peça | Origem | Licença |
| --- | --- | --- |
| Motor de render da Curiosidades (`paint.js`, `motion.js`, `roman.js`) e `render.mjs` / `folha.py` (o `main.js` antigo e o exemplo do soldado saíram na 4.5.12) | Kit gratuito `cartoon-short-kit` / skill `cartoon-audio-short` | Distribuído gratuitamente pelo autor, com liberação para usar e vender. O registro da liberação fica com o titular do EDITRON. |
| Biblioteca de personagens Pen (`motor/toonbase.js`, `origem/toon.ts`) | github.com/mromidev/claude-animated-shorts | MIT |
| three.js r160 (`motor/lib/three.module.js`) | github.com/mrdoob/three.js | MIT, © 2010–2023 three.js authors |
| Fonte Poppins Bold (`fontes/Poppins-Bold.ttf`) | github.com/itfoundry/Poppins (Google Fonts) | SIL Open Font License 1.1 (`fontes/OFL-Poppins.txt`) |

### Texto da licença MIT

> Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## Formato Cartoon 2D (`modulos/cartoon-2d/`)

| Peça | Origem | Licença |
| --- | --- | --- |
| Motor, cenas de exemplo e ferramentas | Feitos para o EDITRON | [LICENCA-DE-USO.md](LICENCA-DE-USO.md) |
| Fonte Anton (`motor/fonts/Anton.woff2`) | github.com/googlefonts/AntonFont (Google Fonts) | SIL Open Font License 1.1 (`motor/fonts/OFL-Anton.txt`) |
| Fonte Poppins Black (`motor/fonts/Poppins-Black.ttf`) | github.com/itfoundry/Poppins (Google Fonts) | SIL Open Font License 1.1 (`motor/fonts/OFL-Poppins.txt`) |

## Outras peças já citadas no pacote

- **Fontes Anton e Cormorant Garamond** (`biblioteca/fontes/`): SIL Open Font License 1.1, com os textos ao lado das fontes.
- **Efeitos sonoros do pacote gratuito sfxreels**: ver [08 — Mídias](references/08-audio-midias.md).
- **p5.brush e p5.js** (modelo Pincel 1, `modulos/pincel/`): o p5.brush é de Alejandro Campos Uribe, licença MIT (github.com/acamposuribe/p5.brush); o p5.js é da Processing Foundation, licença LGPL 2.1 (p5js.org). Nenhum dos dois vai dentro do ZIP: o `preparar_pincel.mjs --instalar` baixa pelo `npm`. O motor, as cenas e o exemplo do módulo são código próprio do EDITRON.
- **p5.brush e p5.js também no modelo 19 · Pincel 2** (`modulos/pincel-2/`, desde a 5.0): mesmas licenças (p5.brush MIT, p5.js LGPL 2.1), baixados pelo `preparar_pincel2.mjs --instalar`; nada vai no ZIP. O motor é código próprio do EDITRON.
- **Fonte Poppins Black** (modelo 18 · Silhueta Forte, `modulos/silhueta-forte/fontes/`, desde a 5.0): © 2020 The Poppins Project Authors, SIL Open Font License 1.1 (`OFL-Poppins.txt` ao lado).
- **Fonte Anton** (modelo 20 · Musical, `modulos/musical/fontes/`, desde a 5.0): SIL Open Font License 1.1 (`OFL-Anton.txt` ao lado).
- **Modelos 17 a 20 (5.0):** motores, cenários, personagens e exemplos são código próprio do EDITRON; nada do HyperFrames nem do Lemo-Opuscar. A Cabin Sketch (abaixo) também é a reserva da legenda de giz nos modelos 17 e 19.
- **Fonte Cabin Sketch Bold** (modelo Pincel 1, `modulos/pincel/fontes/CabinSketch-Bold.ttf`, desde a 4.5.16): a reserva da legenda de giz quando a Chalkduster do macOS não existe (Windows e Linux). © 2011 The Cabin Project Authors (Pablo Impallari e Igino Marini), de github.com/google/fonts (ofl/cabinsketch); SIL Open Font License 1.1, que permite usar, incluir no pacote e vender junto, inclusive em vídeos comerciais (texto em `fontes/OFL-CabinSketch.txt`). O nome reservado "Cabin Sketch" não é usado em nenhuma fonte modificada (o arquivo vai como veio).
- **Remotion, Playwright, FFmpeg, whisper.cpp e as dependências do `npm install`:** não vão dentro do ZIP; são baixados pela própria pessoa, das fontes oficiais, cada um com a sua licença ([12 — Fontes](references/12-fontes.md)).
