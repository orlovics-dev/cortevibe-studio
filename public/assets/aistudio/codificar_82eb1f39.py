#!/usr/bin/env python3
"""EDITRON 5.0 · codificar.py — a codificação do MP4 final dos vídeos animados, igual em todos os motores.

Sempre H.264, yuv420p e +faststart (o MP4 que o Instagram, o TikTok e o YouTube aceitam sem reclamar).
- No Mac: tenta o h264_videotoolbox (o chip do Mac codifica; não ocupa o processador), com taxa alta o bastante para ficar
  visualmente igual ao libx264: 0,4 bit por ponto (~20 Mb/s em 1080x1920 a 24 q/s); nos motores com teto de taxa (grão forte:
  Impasto, 13–16, Curiosidades), o dobro do teto (14 → 28 Mb/s), porque com o grão o chip precisa de ~2× a taxa do libx264
  para a mesma qualidade (medido no Impasto, 06/12: 14 Mb/s no chip ficou pior que o antigo; 30 Mb/s, igual ou melhor).
- Se ele não existir (Windows, Linux, FFmpeg sem ele) ou falhar: volta sozinho para o libx264, com o MESMO CRF de antes
  e -preset veryfast (no lugar do medium/slow). Com teto de taxa, -preset fast: preso no teto, o veryfast perde qualidade
  no grão (Impasto: SSIM contra a fonte 0,967 × 0,973 do antigo); o fast fica igual ao antigo (0,973) e ainda é mais rápido.
- EDITRON_CODIFICADOR=libx264 força o caminho do libx264 (o mesmo do Windows), para testar no Mac.

Uso nos montar_<motor>.py (o comando do FFmpeg dividido em duas partes, sem as opções de vídeo):
    sys.path.insert(0, os.path.join(SKILL, "scripts")); from codificar import codificar
    r, nome, seg = codificar(FF, antes, depois, crf=15)
  antes  = [FF, "-y", ..., entradas, -filter_complex ..., -map ..., -t ...]
  depois = ["-c:a", "aac", ..., "-movflags", "+faststart", saida]
  x264=[...] acrescenta opções só do libx264 (ex.: -maxrate/-bufsize, -tune); teto=14 = o teto de taxa do motor no libx264 (Mb/s):
  o chip usa o dobro e o libx264 usa -preset fast;
  cor=True grava as marcas BT.709.
Devolve (resultado do subprocess, nome do codificador usado, segundos).
"""
import os
import subprocess
import sys
import time

_TEM = {}


def tem_videotoolbox(ff):
    if ff not in _TEM:
        try:
            r = subprocess.run([ff, "-hide_banner", "-encoders"], capture_output=True, text=True, timeout=20)
            _TEM[ff] = "h264_videotoolbox" in (r.stdout or "")
        except Exception:
            _TEM[ff] = False
    return _TEM[ff]


def opcoes(nome, crf, largura=1080, altura=1920, fps=24, x264=(), cor=False, teto=None):
    marcas = ["-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709"] if cor else []
    if nome == "h264_videotoolbox":
        taxa = max(8, round(0.4 * largura * altura * fps / 1e6))  # Mb/s
        if teto:
            taxa = 2 * teto  # grão forte: o chip precisa de ~2× a taxa do libx264 com teto para a mesma qualidade
        return ["-c:v", "h264_videotoolbox", "-b:v", f"{taxa:g}M", "-profile:v", "high", "-pix_fmt", "yuv420p", *marcas]
    return ["-c:v", "libx264", "-crf", str(crf), "-preset", "fast" if teto else "veryfast", *x264, "-pix_fmt", "yuv420p", *marcas]


def escolha(ff):
    forcado = (os.environ.get("EDITRON_CODIFICADOR") or "").strip().lower()
    if forcado in ("libx264", "x264"):
        return ["libx264"]
    if (sys.platform == "darwin" or forcado.startswith("videotoolbox") or forcado == "h264_videotoolbox") and tem_videotoolbox(ff):
        return ["h264_videotoolbox", "libx264"]
    return ["libx264"]


def codificar(ff, antes, depois, crf, largura=1080, altura=1920, fps=24, x264=(), cor=False, teto=None, cwd=None):
    saida = depois[-1] if cwd is None else os.path.join(cwd, depois[-1])
    r = None
    nome = "libx264"
    for nome in escolha(ff):
        t0 = time.time()
        r = subprocess.run(list(antes) + opcoes(nome, crf, largura, altura, fps, x264, cor, teto) + list(depois), capture_output=True, text=True, cwd=cwd)
        if r.returncode == 0 and os.path.exists(saida) and os.path.getsize(saida) > 0:
            return r, nome, round(time.time() - t0, 1)
        if nome == "h264_videotoolbox":
            print("O chip do Mac (h264_videotoolbox) não codificou este vídeo (" + (r.stderr or "").strip()[-160:].replace("\n", " ") +
                  "): vou pelo libx264, que sai igual, só demora um pouco mais.")
            try:
                os.remove(saida)
            except OSError:
                pass
    return r, nome, round(time.time() - t0, 1)
