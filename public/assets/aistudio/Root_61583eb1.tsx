// Composições do projeto. Os exemplos abaixo servem de teste da instalação; cada vídeo novo
// ganha a sua própria composição (crie em src/<nome-do-projeto>/ e registre aqui).
import React from "react";
import { Composition } from "remotion";
import { EXEMPLO_FRAMES, EditronExemplo } from "./editron-lib/Exemplo";
import { EXEMPLO_AURORA_FRAMES, ExemploAurora } from "./editron-lib/ExemploAurora";
import { EXEMPLO_HOLOGRAMA_FRAMES, ExemploHolograma } from "./editron-lib/ExemploHolograma";
import { EXEMPLO_PALAVRAS_FRAMES, ExemploPalavras } from "./editron-lib/ExemploPalavras";
import { EXEMPLO_CINETICO_FRAMES, ExemploCinetico } from "./editron-lib/ExemploCinetico";
import { EXEMPLO_CARROSSEL_FRAMES, ExemploCarrossel1, ExemploCarrossel2 } from "./editron-lib/ExemploCarrossel";
import { EditronMotion3D, MOTION3D_FRAMES } from "./editron-lib/ExemploMotion3D";
import { SWING_EXEMPLO, SwingReel, swingDuration } from "./editron-lib/SwingReel";
import { comVerificacao } from "./editron-lib/caixas";
import { EXEMPLO_ESTILO_FRAMES, ExemploEstilo } from "./editron-lib/ExemploEstilo";
import { EXEMPLO_REPERTORIO_FRAMES, ExemploRepertorio } from "./editron-lib/ExemploRepertorio";
import { EXEMPLO_GRAVADO_FRAMES, ExemploGravado, ExemploGravadoFeminino } from "./editron-lib/ExemploGravado";
// Conteúdo Minimalista: o ExemploMinimalista fica só como código de referência (src/editron-lib/conteudo-minimalista/exemplo/).
// Desde a 4.5.3 as mídias dele não vêm no pacote (o vídeo de exemplo está no site), por isso ele não é registrado aqui.

// toda composição passa pela verificação de texto (PROIBIDO palavra quebrada ou texto cortado):
// antes de entregar, rode  node <skill>/scripts/verificar-texto.mjs src/index.ts <Composição>
const VEditronExemplo = comVerificacao(EditronExemplo);
const VExemploEstilo = comVerificacao(ExemploEstilo);
const VExemploRepertorio = comVerificacao(ExemploRepertorio);
const VExemploGravado = comVerificacao(ExemploGravado);
const VExemploGravadoFeminino = comVerificacao(ExemploGravadoFeminino);
const VEditronMotion3D = comVerificacao(EditronMotion3D);
const VSwingReel = comVerificacao(SwingReel);
const VExemploCinetico = comVerificacao(ExemploCinetico);
const VExemploAurora = comVerificacao(ExemploAurora);
const VExemploHolograma = comVerificacao(ExemploHolograma);
const VExemploPalavras = comVerificacao(ExemploPalavras);
const VExemploCarrossel1 = comVerificacao(ExemploCarrossel1);
const VExemploCarrossel2 = comVerificacao(ExemploCarrossel2);

export const RemotionRoot: React.FC = () => (
  <>
    {/* REELS GRAVADO (5.0): padrão masculino/geral e feminino — solo como padrão, tela dividida só com elemento, B-roll em tela cheia (15 s) */}
    <Composition id="ExemploGravado" component={VExemploGravado} durationInFrames={EXEMPLO_GRAVADO_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ExemploGravadoFeminino" component={VExemploGravadoFeminino} durationInFrames={EXEMPLO_GRAVADO_FRAMES} fps={30} width={1080} height={1920} />
    {/* ESTILO EDITRON (3.0): apresentador em cartão com máscara, câmera, vidro, rótulos e hook vivo (15 s) */}
    <Composition id="ExemploEstilo" component={VExemploEstilo} durationInFrames={EXEMPLO_ESTILO_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="ExemploRepertorio" component={VExemploRepertorio} durationInFrames={EXEMPLO_REPERTORIO_FRAMES} fps={30} width={1080} height={1920} />
    {/* teste rápido da instalação (8 s, 1080×1920): texto 3D, sons e motion */}
    <Composition id="EditronExemplo" component={VEditronExemplo} durationInFrames={EXEMPLO_FRAMES} fps={30} width={1080} height={1920} />
    {/* padrão de motion 3D (10 s) */}
    <Composition id="EditronMotion3D" component={VEditronMotion3D} durationInFrames={MOTION3D_FRAMES} fps={30} width={1080} height={1920} />
    {/* reel cinético sem apresentador (≈18 s) */}
    <Composition id="SwingReel" component={VSwingReel} defaultProps={{ cfg: SWING_EXEMPLO }} durationInFrames={swingDuration(SWING_EXEMPLO)} fps={30} width={1080} height={1920} />
    {/* técnicas cinéticas 2.1 — referência de motion (≈27 s) */}
    <Composition id="ExemploCinetico" component={VExemploCinetico} durationInFrames={EXEMPLO_CINETICO_FRAMES} fps={30} width={1080} height={1920} />
    {/* card de prompt sobre aurora — 2.3 (≈9 s) */}
    <Composition id="ExemploAurora" component={VExemploAurora} durationInFrames={EXEMPLO_AURORA_FRAMES} fps={30} width={1080} height={1920} />
    {/* estilo holograma (cubos e elementos parecidos) — 2.4 (8 s) */}
    <Composition id="ExemploHolograma" component={VExemploHolograma} durationInFrames={EXEMPLO_HOLOGRAMA_FRAMES} fps={30} width={1080} height={1920} />
    {/* palavras que batem na tela — 2.5 (6 s) */}
    <Composition id="ExemploPalavras" component={VExemploPalavras} durationInFrames={EXEMPLO_PALAVRAS_FRAMES} fps={30} width={1080} height={1920} />
    {/* carrossel animado 4:5 (renderizar com --muted) */}
    <Composition id="ExemploCarrossel1" component={VExemploCarrossel1} durationInFrames={EXEMPLO_CARROSSEL_FRAMES} fps={30} width={1080} height={1350} />
    <Composition id="ExemploCarrossel2" component={VExemploCarrossel2} durationInFrames={EXEMPLO_CARROSSEL_FRAMES} fps={30} width={1080} height={1350} />
  </>
);
