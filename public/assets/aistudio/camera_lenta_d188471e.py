#!/usr/bin/env python3
"""Editron · camera_lenta.py — B-roll em câmera lenta com quadros intermediários de verdade (RIFE), já no tamanho do cartão (3.1).

Uso:
  python3 -I camera_lenta.py --video broll.mp4 --ini 0.8 --dur 0.9 --fator 2.6 --saida public/<projeto>/broll/clip-lento.mp4
                             [--largura 1240] [--altura 796] [--fps 30]

--ini/--dur: o pedaço da fonte que vira câmera lenta (segundos); --fator: quantas vezes mais lento (2,6 → 0,9 s viram
2,34 s). A saída sai em --fps, sem som, cortada para --largura × --altura (padrão: o MidiaCartao do estilo EDITRON).

Com o rife-ncnn-vulkan instalado (references/02-preparacao.md, "Ferramentas opcionais"), cada quadro novo é criado pelo
RIFE v4.6: mão rápida, água e tinta ficam limpas. Sem ele, o script usa o minterpolate do FFmpeg e avisa: serve para
movimento lento de câmera, mas duplica e quadricula em movimento rápido.
Onde procura o RIFE: variável EDITRON_RIFE (caminho do executável), o PATH ou ~/.cache/editron/rife/.
O modelo fica ao lado do executável, na pasta rife-v4.6.
"""
import argparse, os, shutil, subprocess, sys, tempfile

EXE = "rife-ncnn-vulkan.exe" if os.name == "nt" else "rife-ncnn-vulkan"


def achar_rife():
    for c in [os.environ.get("EDITRON_RIFE"), shutil.which(EXE), os.path.expanduser(f"~/.cache/editron/rife/{EXE}")]:
        if c and os.path.isfile(c) and os.path.isdir(os.path.join(os.path.dirname(c), "rife-v4.6")):
            return c
    return None


def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--video", required=True)
    ap.add_argument("--ini", type=float, default=0)
    ap.add_argument("--dur", type=float, required=True)
    ap.add_argument("--fator", type=float, default=2.5)
    ap.add_argument("--saida", required=True)
    ap.add_argument("--largura", type=int, default=1240)
    ap.add_argument("--altura", type=int, default=796)
    ap.add_argument("--fps", type=int, default=30)
    a = ap.parse_args()
    W, H = a.largura, a.altura
    enquadra = f"crop='min(iw,ih*{W}/{H})':'min(ih,iw*{H}/{W})',scale={W}:{H}:flags=lanczos"
    n = max(2, round(a.dur * a.fator * a.fps))
    os.makedirs(os.path.dirname(os.path.abspath(a.saida)), exist_ok=True)
    rife = achar_rife()
    if not rife:
        print("aviso: rife-ncnn-vulkan não encontrado — usando o minterpolate do FFmpeg (bom só para movimento lento)")
        r = run(["ffmpeg", "-v", "error", "-y", "-ss", str(a.ini), "-t", str(a.dur), "-i", a.video, "-an",
                 "-vf", f"{enquadra},setpts=PTS*{a.fator},minterpolate=fps={a.fps}:mi_mode=mci:mc_mode=aobmc:vsbmc=1,tpad=stop_mode=clone:stop_duration=1,format=yuv420p",
                 "-frames:v", str(n), "-c:v", "libx264", "-crf", "16", "-movflags", "+faststart", a.saida])
        if r.returncode != 0:
            sys.exit(r.stderr[-800:])
        print(f"câmera lenta (FFmpeg): {n} quadros → {a.saida}")
        return
    tmp = tempfile.mkdtemp(prefix="editron-lento-")
    ent, sai = os.path.join(tmp, "in"), os.path.join(tmp, "out")
    os.makedirs(ent); os.makedirs(sai)
    r = run(["ffmpeg", "-v", "error", "-y", "-ss", str(a.ini), "-t", str(a.dur), "-i", a.video, "-vf", enquadra, os.path.join(ent, "%04d.png")])
    if r.returncode != 0:
        sys.exit(r.stderr[-800:])
    r = run([rife, "-i", ent, "-o", sai, "-n", str(n), "-m", os.path.join(os.path.dirname(rife), "rife-v4.6"), "-f", "%04d.png"])
    if r.returncode != 0 or len(os.listdir(sai)) < n:
        sys.exit("camera_lenta.py: o RIFE falhou\n" + (r.stderr or r.stdout)[-800:])
    r = run(["ffmpeg", "-v", "error", "-y", "-framerate", str(a.fps), "-i", os.path.join(sai, "%04d.png"), "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", "-movflags", "+faststart", a.saida])
    if r.returncode != 0:
        sys.exit(r.stderr[-800:])
    fonte = len(os.listdir(ent))
    shutil.rmtree(tmp, ignore_errors=True)
    print(f"câmera lenta (RIFE v4.6): {fonte} → {n} quadros, {n / a.fps:.2f} s → {a.saida}")


if __name__ == "__main__":
    main()
