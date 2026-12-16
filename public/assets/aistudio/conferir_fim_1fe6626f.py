#!/usr/bin/env python3
"""Confere o fim do reel para não sobrar tempo com a imagem travada.

Regra (4.5): o vídeo termina no último quadro da fala. Se ele segue depois da última palavra, o apresentador fica
parado no último quadro da base e o Reel parece travado antes de recomeçar (reclamação real de cliente).
Rodar dentro da pasta do projeto.

Uso:
  python3 -I <skill>/scripts/conferir_fim.py --base public/<projeto>/base.mp4
      -> diz o FIM certo (o último quadro da base) para pôr em `const FIM` no Main.tsx
  python3 -I <skill>/scripts/conferir_fim.py --video saida/<video>.mp4 [--base public/<projeto>/base.mp4]
      -> mede quanto tempo o final fica congelado; falha se passar de 0,25 s
"""
import argparse, re, subprocess, sys

FPS = 30
LIMITE = 0.25  # s de imagem parada tolerados no fim


def duracao(arq: str) -> float:
    s = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", arq],
                       capture_output=True, text=True, check=True).stdout
    return float(s.strip())


def congelado_no_fim(arq: str, janela: float = 5.0) -> float:
    """Segundos de imagem parada que terminam no último quadro (0 se o fim tem movimento)."""
    dur = duracao(arq)
    janela = min(janela, dur)
    r = subprocess.run(["ffmpeg", "-nostats", "-hide_banner", "-sseof", f"-{janela}", "-i", arq, "-an",
                        "-vf", "freezedetect=n=0.001:d=0.15", "-f", "null", "-"], capture_output=True, text=True)
    inicios = [float(x) for x in re.findall(r"freeze_start: ([0-9.]+)", r.stderr)]
    fins = [float(x) for x in re.findall(r"freeze_end: ([0-9.]+)", r.stderr)]
    if not inicios or len(fins) >= len(inicios):
        return 0.0  # nenhum congelamento aberto até o fim
    return max(0.0, janela - inicios[-1])


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--base")
    ap.add_argument("--video")
    a = ap.parse_args()
    if not a.base and not a.video:
        ap.error("passe --base e/ou --video")
    ok = True
    if a.base:
        fb = duracao(a.base)
        fim = int(fb * FPS) / FPS  # último quadro inteiro da base
        print(f"base: {fb:.3f} s -> use  const FIM = {fim:.3f};  (fim da fala; o cartão de seguir já terminou antes)")
    if a.video:
        fv = duracao(a.video)
        parado = congelado_no_fim(a.video)
        print(f"vídeo: {fv:.3f} s, imagem parada no fim: {parado:.2f} s")
        if a.base and fv - duracao(a.base) > LIMITE:
            print(f"ERRO: o vídeo passa {fv - duracao(a.base):.2f} s do fim da base (apresentador congelado)")
            ok = False
        if parado > LIMITE:
            print(f"ERRO: final travado por {parado:.2f} s — encurtar o FIM até o fim da fala")
            ok = False
        if ok:
            print("fim OK (sem trecho travado)")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
