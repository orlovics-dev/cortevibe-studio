#!/usr/bin/env python3
"""Editron 5.0 · alinhar_rosto.py — troca de enquadramento no QUADRO EXATO de cada corte (Reels gravado).

Por quê: o rostos.py marca o começo de cada trecho pelo tempo da montagem, e na base (sobretudo com velocidade, 1,2×) o
corte de verdade às vezes cai 1 quadro depois. O apresentador trocava o enquadramento 1 quadro ANTES do corte: um quadro do
take anterior com o enquadramento do seguinte (a "piscada" ou "bugada" na troca de take). Num vídeo real isso aconteceu
em 39 de 57 emendas.

Como corrige: para cada fronteira da tabela do rosto (rosto.ts), procura na base, entre o quadro da emenda e os vizinhos
(±1), o quadro que mais muda em relação ao anterior (o corte real) e põe a fronteira nele. Sem salto claro (corte quase
igual), fica o quadro da emenda pela montagem. A fronteira é gravada no meio do quadro anterior, como no rostos.py, para
qualquer busca "t >= início" acertar o quadro.

Rodar SEMPRE depois do rostos.py (e de novo sempre que a base mudar):
  python3 -I alinhar_rosto.py --base public/<projeto>/base.mp4 --montagem <pasta>/montagem-base.json --rosto src/<projeto>/rosto.ts
Reescreve o rosto.ts (cópia do anterior em rosto.ts.antes) e imprime quantas fronteiras mudaram.
Requer ffmpeg/ffprobe. numpy não é necessário.
"""
import argparse, json, math, shutil, subprocess, sys

W, H = 54, 96


def fps_do_video(v):
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=r_frame_rate", "-of", "csv=p=0", v],
                       capture_output=True, text=True).stdout.strip().strip(",")
    n, _, d = r.partition("/")
    return float(n) / float(d or 1)


def diferencas(v):
    """d[i] = quanto o quadro i muda em relação ao i-1 (média do valor absoluto, imagem cinza 54×96)"""
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", v, "-an", "-vf", f"scale={W}:{H},format=gray", "-f", "rawvideo", "-"],
                         capture_output=True).stdout
    n = len(raw) // (W * H)
    q = [raw[i * W * H:(i + 1) * W * H] for i in range(n)]
    return [0.0] + [sum(abs(a - b) for a, b in zip(q[i], q[i - 1])) / (W * H) for i in range(1, n)]


def main():
    ap = argparse.ArgumentParser(description="alinha as trocas de enquadramento do rosto.ts ao quadro exato de cada corte")
    ap.add_argument("--base", required=True)
    ap.add_argument("--montagem", required=True, help="montagem-base.json (tempos da base)")
    ap.add_argument("--rosto", required=True, help="rosto.ts gerado pelo rostos.py")
    ap.add_argument("--fps", type=float, help="padrão: o da base")
    a = ap.parse_args()
    fps = a.fps or fps_do_video(a.base)
    d = diferencas(a.base)
    if len(d) < 2:
        sys.exit("não consegui ler os quadros da base (ffmpeg instalado? caminho certo?)")
    emendas = [x["mont"][0] for x in json.load(open(a.montagem, encoding="utf-8"))[1:]]
    txt = open(a.rosto, encoding="utf-8").read()
    ini = txt.index("= [") + 2
    fim = txt.rindex("]") + 1
    R = json.loads(txt[ini:fim])

    def corte_real(t):
        q0 = round(t * fps)
        janela = [q for q in (q0 - 1, q0, q0 + 1) if 0 < q < len(d)]
        q = max(janela, key=lambda i: d[i])
        return q, ("salto" if d[q] >= 3.0 else "corte suave")

    qc = lambda b: math.ceil(b * fps - 1e-6)  # primeiro quadro em que "t >= b" vale
    mudou = 0
    for k in range(1, len(R)):
        b = R[k][0]
        e = min(emendas, key=lambda x: abs(x - b)) if emendas else b
        if abs(e - b) > 0.2:
            continue
        q, como = corte_real(e)
        if qc(b) != q:
            mudou += 1
            print(f"   {b:8.4f} s → quadro {q} ({como}; antes trocava no quadro {qc(b)})")
        novo = max(0.0, round((q - 0.5) / fps, 4))
        R[k][0] = novo
        R[k - 1][1] = novo
    shutil.copyfile(a.rosto, a.rosto + ".antes")
    open(a.rosto, "w", encoding="utf-8").write(txt[:ini] + json.dumps(R) + txt[fim:])
    print(f"rosto alinhado aos cortes: {mudou} de {len(R) - 1} fronteiras corrigidas")


if __name__ == "__main__":
    main()
