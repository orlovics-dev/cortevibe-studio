#!/usr/bin/env python3
"""Editron 5.0 · broll_taxa.py — B-roll na MESMA taxa de quadros do vídeo, sem quadro repetido (Reels gravado).

Por quê: num vídeo de 30 q/s, um B-roll de 24 ou 25 q/s ganha um quadro repetido a cada 4 ou 5 — a "travadinha" que se vê
no B-roll. Aqui cada quadro original vira um quadro na taxa do vídeo (o clipe toca 1,2–1,25× mais rápido, sem trepidação;
para câmera lenta de verdade, use o camera_lenta.py). Clipes que já estão na taxa (29,97 incluso para 30) ficam como estão.
O original fica ao lado, em <nome>.orig.mp4 (não use o .orig no vídeo).

  python3 -I broll_taxa.py public/<projeto>/broll/clipe.mp4 [outro.mp4 ...] [--fps 30]
Rodar em TODO B-roll baixado, antes de pôr no vídeo. O --fps é o da base (padrão 30).
Requer ffmpeg/ffprobe.
"""
import argparse, os, subprocess, sys


def taxa(c):
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=r_frame_rate", "-of", "csv=p=0", c],
                       capture_output=True, text=True).stdout.strip().strip(",")
    n, _, d = r.partition("/")
    return float(n) / float(d or 1)


def main():
    ap = argparse.ArgumentParser(description="deixa B-rolls na taxa de quadros do vídeo, sem repetir quadro")
    ap.add_argument("clipes", nargs="+")
    ap.add_argument("--fps", type=float, default=30.0)
    a = ap.parse_args()
    erro = 0
    for c in a.clipes:
        if c.endswith(".orig.mp4"):
            continue
        if not os.path.exists(c):
            print(f"{c}: não encontrei")
            erro = 1
            continue
        f = taxa(c)
        if abs(f - a.fps) < 0.2:
            print(f"{c}: {f:.3f} q/s, fica como está")
            continue
        orig = os.path.splitext(c)[0] + ".orig.mp4"
        if not os.path.exists(orig):
            os.rename(c, orig)
        r = subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", orig, "-an", "-vf", f"setpts=N/{a.fps:g}/TB", "-r", f"{a.fps:g}",
                            "-c:v", "libx264", "-crf", "18", "-preset", "veryfast", "-pix_fmt", "yuv420p", c])
        if r.returncode:
            print(f"{c}: a conversão falhou (o original continua em {orig})")
            erro = 1
            continue
        print(f"{c}: {f:.3f} → {a.fps:g} q/s, cada quadro original mantido ({a.fps / f:.2f}× mais rápido)")
    sys.exit(erro)


if __name__ == "__main__":
    main()
