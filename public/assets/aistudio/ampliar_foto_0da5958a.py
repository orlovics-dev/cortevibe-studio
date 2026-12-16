#!/usr/bin/env python3
"""Editron · ampliar_foto.py — foto pequena ou antiga ampliada 4× com o Real-ESRGAN, sem cara de plástico (3.1).

Uso:
  python3 -I ampliar_foto.py --foto foto.jpg --saida public/<projeto>/fotos/foto.png
                             [--recorte x:y:l:a] [--mistura 0.7] [--grao 5] [--lado 1200]

--recorte: pedaço da foto em pixels (ex.: o rosto de uma pessoa numa foto de grupo), antes de ampliar.
--mistura: quanto do Real-ESRGAN entra (0–1). O x4plus puro deixa pele lisa "de plástico" em foto antiga com grão;
  0,7 ESRGAN + 0,3 da ampliação comum (Lanczos) + --grao leve devolve a textura sem perder a nitidez dos olhos.
--lado: maior lado da saída em pixels (a imagem final não precisa ser 4×; 1200 basta para um cartão).

Com o realesrgan-ncnn-vulkan instalado (references/02-preparacao.md, "Ferramentas opcionais") usa o modelo
realesrgan-x4plus. Sem ele, avisa e faz só a ampliação comum.
Onde procura: variável EDITRON_REALESRGAN (caminho do executável), o PATH ou ~/.cache/editron/realesrgan/.
Os modelos ficam ao lado do executável, na pasta models.
Texto pequeno vira borrão em qualquer ampliação: não usar em print de tela com letra.
"""
import argparse, os, shutil, subprocess, sys, tempfile

EXE = "realesrgan-ncnn-vulkan.exe" if os.name == "nt" else "realesrgan-ncnn-vulkan"


def achar():
    for c in [os.environ.get("EDITRON_REALESRGAN"), shutil.which(EXE), os.path.expanduser(f"~/.cache/editron/realesrgan/{EXE}")]:
        if c and os.path.isfile(c) and os.path.isfile(os.path.join(os.path.dirname(c), "models", "realesrgan-x4plus.param")):
            return c
    return None


def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--foto", required=True)
    ap.add_argument("--saida", required=True)
    ap.add_argument("--recorte")
    ap.add_argument("--mistura", type=float, default=0.7)
    ap.add_argument("--grao", type=float, default=5)
    ap.add_argument("--lado", type=int, default=1200)
    a = ap.parse_args()
    tmp = tempfile.mkdtemp(prefix="editron-ampliar-")
    base = os.path.join(tmp, "base.png")
    vf = []
    if a.recorte:
        x, y, w, h = a.recorte.split(":")
        vf.append(f"crop={w}:{h}:{x}:{y}")
    r = run(["ffmpeg", "-v", "error", "-y", "-i", a.foto] + (["-vf", ",".join(vf)] if vf else []) + [base])
    if r.returncode != 0:
        sys.exit(r.stderr[-800:])
    lanczos = os.path.join(tmp, "lanczos.png")
    run(["ffmpeg", "-v", "error", "-y", "-i", base, "-vf", "scale=iw*4:ih*4:flags=lanczos", lanczos])
    os.makedirs(os.path.dirname(os.path.abspath(a.saida)), exist_ok=True)
    final = f"scale='if(gte(iw,ih),{a.lado},-2)':'if(gte(iw,ih),-2,{a.lado})':flags=lanczos"
    exe = achar()
    if not exe:
        print("aviso: realesrgan-ncnn-vulkan não encontrado — só ampliação comum (Lanczos)")
        r = run(["ffmpeg", "-v", "error", "-y", "-i", lanczos, "-vf", final, a.saida])
        sys.exit(r.returncode)
    esr = os.path.join(tmp, "esrgan.png")
    r = run([exe, "-i", base, "-o", esr, "-n", "realesrgan-x4plus", "-m", os.path.join(os.path.dirname(exe), "models")])
    if r.returncode != 0 or not os.path.exists(esr):
        sys.exit("ampliar_foto.py: o Real-ESRGAN falhou\n" + (r.stderr or r.stdout)[-800:])
    m = max(0.0, min(1.0, a.mistura))
    grao = f",noise=alls={a.grao:g}:allf=t" if a.grao > 0 else ""
    r = run(["ffmpeg", "-v", "error", "-y", "-i", esr, "-i", lanczos, "-filter_complex",
             f"[0]format=gbrp[e];[1]format=gbrp[l];[e][l]blend=all_expr='A*{m:g}+B*{1 - m:g}'{grao},{final},format=rgb24", a.saida])
    if r.returncode != 0:
        sys.exit(r.stderr[-800:])
    shutil.rmtree(tmp, ignore_errors=True)
    print(f"ampliada com Real-ESRGAN x4plus (mistura {m:g}, grão {a.grao:g}) → {a.saida}")


if __name__ == "__main__":
    main()
