// Configuração do Remotion usada nos testes do Editron (vale para "npx remotion render/studio").
import { Config } from "@remotion/cli/config";

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);
// 4.0: a biblioteca carrega dezenas de fontes do Google ao abrir; em computador mais lento ou rede ruim, 30 s não bastam
Config.setDelayRenderTimeoutInMilliseconds(120000);
