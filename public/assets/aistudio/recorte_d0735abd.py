#!/usr/bin/env python3
"""Editron · recorte.py — o apresentador recortado (vídeo com transparência) para o título atrás da cabeça (3.1).

Uso (rodar na pasta do projeto, com a base pronta):
  python3 -I recorte.py --video public/<projeto>/base.mp4 --de 18.6 --ate 22.3 --saida public/<projeto>/recorte.webm [--fps 30]

--de/--ate: segundos da BASE (pegue uns 0,1 s antes e depois do trecho em que o título aparece).
Imprime quadro0 e quadros para o <RecortePorCima> (biblioteca/src/cartao.tsx).

Como funciona: extrai os quadros do trecho, gera a máscara da pessoa quadro a quadro e junta imagem + máscara num
WebM VP9 com transparência (borda: erosão de 1 px + desfoque de 1,3 px, sem halo). Num Mac com chip Apple, um quadro
1080×1920 leva cerca de 0,06–0,08 s.

Só macOS por enquanto: a máscara vem do Vision da Apple (VNGeneratePersonSegmentationRequest, qualidade alta), pelo
recorte-mac.swift ao lado deste script. Precisa do `swift` das Command Line Tools (xcode-select --install). No Windows
e no Linux o script avisa e para: faça a cena sem o recorte (título no vidro escuro do topo, por exemplo).
"""
import argparse, os, platform, shutil, subprocess, sys, tempfile, time

AQUI = os.path.dirname(os.path.abspath(__file__))
CACHE = os.path.expanduser("~/.cache/editron")


def run(cmd, **kw):
    return subprocess.run(cmd, capture_output=True, text=True, **kw)


def ferramenta_mac():
    """compila o recorte-mac.swift uma vez (cache em ~/.cache/editron); se não der, roda pelo interpretador"""
    fonte = os.path.join(AQUI, "recorte-mac.swift")
    binario = os.path.join(CACHE, "recorte-mac")
    if os.path.exists(binario) and os.path.getmtime(binario) >= os.path.getmtime(fonte):
        return [binario]
    if shutil.which("swiftc"):
        os.makedirs(CACHE, exist_ok=True)
        r = run(["swiftc", "-O", fonte, "-o", binario])
        if r.returncode == 0:
            return [binario]
    if shutil.which("swift"):
        return ["swift", fonte]
    return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--video", required=True)
    ap.add_argument("--de", type=float, required=True)
    ap.add_argument("--ate", type=float, required=True)
    ap.add_argument("--saida", required=True)
    ap.add_argument("--fps", type=int, default=30)
    a = ap.parse_args()
    if platform.system() != "Darwin":
        sys.exit("recorte.py: por enquanto só no macOS (máscara do Vision da Apple). Faça a cena sem o recorte.")
    cmd = ferramenta_mac()
    if not cmd:
        sys.exit("recorte.py: falta o swift. Instale as Command Line Tools com: xcode-select --install")
    quadro0 = round(a.de * a.fps)
    quadros = round((a.ate - a.de) * a.fps)
    tmp = tempfile.mkdtemp(prefix="editron-recorte-")
    q, m = os.path.join(tmp, "q"), os.path.join(tmp, "m")
    os.makedirs(q); os.makedirs(m)
    r = run(["ffmpeg", "-v", "error", "-y", "-ss", f"{quadro0 / a.fps:.4f}", "-i", a.video, "-frames:v", str(quadros), "-q:v", "1", "-start_number", "0", os.path.join(q, "q%04d.jpg")])
    if r.returncode != 0:
        sys.exit("recorte.py: não consegui extrair os quadros\n" + r.stderr[-800:])
    n = len([f for f in os.listdir(q) if f.endswith(".jpg")])
    t0 = time.time()
    r = run(cmd + [q, m])
    if r.returncode != 0 or len(os.listdir(m)) != n:
        sys.exit("recorte.py: a máscara falhou\n" + (r.stderr or r.stdout)[-800:])
    t1 = time.time() - t0
    os.makedirs(os.path.dirname(os.path.abspath(a.saida)), exist_ok=True)
    r = run(["ffmpeg", "-v", "error", "-y", "-framerate", str(a.fps), "-start_number", "0", "-i", os.path.join(q, "q%04d.jpg"),
             "-framerate", str(a.fps), "-start_number", "0", "-i", os.path.join(m, "q%04d.png"),
             "-filter_complex", "[1]format=gray,erosion,gblur=sigma=1.3[m];[0]format=yuva420p[v];[v][m]alphamerge",
             "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-b:v", "6M", "-auto-alt-ref", "0", "-row-mt", "1", a.saida])
    if r.returncode != 0:
        sys.exit("recorte.py: não consegui gravar o WebM com transparência (o FFmpeg precisa do libvpx-vp9)\n" + r.stderr[-800:])
    shutil.rmtree(tmp, ignore_errors=True)
    print(f"recorte: {n} quadros, máscara em {t1:.1f} s ({t1 / max(1, n):.2f} s por quadro) → {a.saida}")
    print(f"<RecortePorCima src=\"…/{os.path.basename(a.saida)}\" quadro0={{{quadro0}}} quadros={{{n}}} chaves={{CHAVES}} rosto={{rosto}} />")


if __name__ == "__main__":
    main()
