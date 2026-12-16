#!/usr/bin/env python3
"""Editron 5.0 · conferir_piscadas.py — quadro solto, quadro congelado e emenda com duas trocas (Reels gravado).

Por quê: com muitos cortes, um quadro errado por emenda vira um "glitch" que quem assiste percebe: o enquadramento que
troca 1 quadro antes do corte, o B-roll de 24/25 q/s que repete quadro num vídeo de 30, a transição que deixa um quadro
do apresentador entre dois B-rolls. Rodar no vídeo FINAL, antes de entregar.

O que aponta:
  SOLTO      quadro que muda e volta no seguinte (A-B-A): piscada;
  CONGELADO  quadro igual ao anterior (imagem parada, render que repetiu quadro);
  TRAVADA    no meio de um movimento, quadros quase iguais ao anterior que se repetem (≥ 3 em 2 s): a "travadinha" do
             B-roll de 24/25 q/s num vídeo de 30 (rodar broll_taxa.py no clipe);
  EMENDA     (com --montagem) em volta de cada corte da base: quadro repetido ou dois saltos de imagem em até 3 quadros
             (o corte do take e, logo depois, a troca de enquadramento: "a imagem muda duas vezes"). A rampa de um
             movimento de câmera (recuo, avanço, zoom) não conta como salto.
Gesto rápido, piscar de olho e flash de propósito podem aparecer: olhe os quadros apontados antes de mexer.

  python3 -I conferir_piscadas.py saida/<video>.mp4 [--montagem <pasta>/montagem-base.json] [--ignorar 3.0-3.4 ...]
--ignorar: janelas em segundos já olhadas (o pico de uma transição de propósito, por exemplo).
Sai com 1 quando há caso para olhar, 0 quando está limpo ("piscadas OK"). Requer ffmpeg/ffprobe. numpy não é necessário.
"""
import argparse, json, subprocess, sys

W, H = 54, 96


def fps_do_video(v):
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=r_frame_rate", "-of", "csv=p=0", v],
                       capture_output=True, text=True).stdout.strip().strip(",")
    n, _, d = r.partition("/")
    return float(n) / float(d or 1)


def main():
    ap = argparse.ArgumentParser(description="quadro solto, congelado e emenda com duas trocas no vídeo final")
    ap.add_argument("video")
    ap.add_argument("--montagem", help="montagem-base.json: confere também cada emenda da base")
    ap.add_argument("--ignorar", nargs="*", default=[], help="janelas já olhadas, em segundos (ex.: 3.0-3.4)")
    ap.add_argument("--congelado", type=float, default=0.05, help="diferença média abaixo da qual o quadro é igual ao anterior")
    a = ap.parse_args()
    fps = fps_do_video(a.video)
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", a.video, "-an", "-vf", f"scale={W}:{H},format=gray", "-f", "rawvideo", "-"],
                         capture_output=True).stdout
    n = len(raw) // (W * H)
    if n < 3:
        sys.exit("não consegui ler os quadros do vídeo")
    Q = [raw[i * W * H:(i + 1) * W * H] for i in range(n)]
    dif = lambda x, y: sum(abs(p - q) for p, q in zip(x, y)) / (W * H)
    d = [0.0] + [dif(Q[i], Q[i - 1]) for i in range(1, n)]
    ign = [tuple(float(v) for v in x.split("-")) for x in a.ignorar]
    livre = lambda i: not any(x <= i / fps <= y for x, y in ign)

    soltos = []
    for i in range(1, n - 1):
        if d[i] > 6 and d[i + 1] > 6 and livre(i):
            volta = dif(Q[i + 1], Q[i - 1])
            if volta < 0.45 * min(d[i], d[i + 1]):
                soltos.append((i, d[i], d[i + 1], volta))
    grupos = []
    for i in range(1, n):
        if d[i] < a.congelado and livre(i):
            if grupos and i - grupos[-1][-1] <= 1:
                grupos[-1].append(i)
            else:
                grupos.append([i])
    # travada: no meio de movimento (vizinhos mudando), um quadro que quase não muda = quadro repetido re-codificado
    quase = [i for i in range(1, n - 1) if d[i - 1] > 1.0 and d[i + 1] > 1.0 and d[i] < 0.25 * min(d[i - 1], d[i + 1]) and livre(i)]
    travadas = []
    for i in quase:
        if travadas and i - travadas[-1][-1] <= round(2 * fps):
            travadas[-1].append(i)
        else:
            travadas.append([i])
    travadas = [g for g in travadas if len(g) >= 3]
    emendas = []
    if a.montagem:
        med = sorted(d[1:])[len(d) // 2]
        for x in json.load(open(a.montagem, encoding="utf-8"))[1:]:
            j = round(x["mont"][0] * fps)
            viz = range(max(1, j - 3), min(n, j + 4))
            rep = [k for k in viz if d[k] < a.congelado]
            # troca de imagem = salto isolado (corte), não a rampa de um movimento de câmera: bem acima do normal e mais
            # que o dobro de pelo menos um vizinho. Dois saltos perto da emenda = a imagem mudou duas vezes.
            picos = [k for k in viz if 0 < k < n - 1 and d[k] > max(4.0, 3 * med) and d[k] > 2 * min(d[k - 1], d[k + 1])]
            if (rep or len(picos) > 1) and livre(j):
                emendas.append((x["mont"][0], j, rep, picos))

    print(f"{n} quadros ({fps:g} q/s) · {len(soltos)} solto(s) · {len(grupos)} trecho(s) congelado(s) · {len(travadas)} trecho(s) com travadinha"
          + (f" · {len(emendas)} emenda(s) para olhar" if a.montagem else ""))
    for i, x, y, v in soltos:
        print(f"  SOLTO q{i} ({i / fps:.2f} s): muda {x:.1f}, volta {y:.1f}, vizinhos diferem {v:.1f}")
    for g in grupos:
        print(f"  CONGELADO q{g[0]}–q{g[-1]} ({g[0] / fps:.2f}–{g[-1] / fps:.2f} s, {len(g)} quadro(s) igual(is) ao anterior)")
    for g in travadas:
        print(f"  TRAVADA {g[0] / fps:.2f}–{g[-1] / fps:.2f} s: {len(g)} quadro(s) repetido(s) no meio do movimento (B-roll fora da taxa? broll_taxa.py)")
    for t, j, rep, picos in emendas:
        motivo = (f"quadro repetido {rep}" if rep else "") + (" · " if rep and len(picos) > 1 else "") + (f"duas trocas {picos}" if len(picos) > 1 else "")
        print(f"  EMENDA {t:.2f} s (q{j}): {motivo}")
    tem = soltos or grupos or travadas or emendas
    print("olhar cada caso nos quadros (gesto rápido não é defeito)" if tem else "piscadas OK")
    sys.exit(1 if tem else 0)


if __name__ == "__main__":
    main()
