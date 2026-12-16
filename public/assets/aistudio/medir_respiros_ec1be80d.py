#!/usr/bin/env python3
"""Editron · medir_respiros.py — mede o silêncio que sobrou em cada junção da base, no começo e dentro dos trechos.

Uso (depois de base.py, antes de animar):
  python3 -I medir_respiros.py --video public/projeto/base.mp4 --montagem PASTA/montagem-base.json [--teto 0.10]

Meta dos cortes cravados (medida na base, já na velocidade final):
  - até 0,08 s de silêncio por junção (cauda do trecho anterior + cabeça do seguinte), nenhuma acima de --teto;
  - fala a partir de 0,10 s do começo do vídeo;
  - nenhuma pausa interna de 0,25 s ou mais dentro de um trecho.
Puxar o ar antes da frase conta como silêncio (limiar = 20 dB abaixo da fala, nunca menos que 10 dB acima do piso).
Consoante suave ("f", "s", "v") e o fim de uma palavra que cai devagar também aparecem como silêncio: ouvir cada
junção apontada; se for fala, fica (anote no plano); se for respiro, crave em ajustes.json (ini, fim ou fim_max),
rode cravar.py, montar.py e base.py de novo e meça outra vez.
Sai com código 1 enquanto houver junção acima do teto, começo lento ou pausa interna. Aceita a chave "mont" ou "base".
Requer ffmpeg. numpy não é necessário.
"""
import argparse, array, json, math, subprocess, sys


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--video", required=True)
    ap.add_argument("--montagem", required=True)
    ap.add_argument("--teto", type=float, default=0.10)
    ap.add_argument("--meta", type=float, default=0.08)
    a = ap.parse_args()
    SR, P = 16000, 0.01
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", a.video, "-vn", "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True, check=True).stdout
    x = array.array("h", pcm)
    if sys.byteorder == "big":
        x.byteswap()
    hop = int(SR * P)
    n = len(x) // hop
    db = [10 * math.log10(sum(v * v for v in x[k * hop:(k + 1) * hop]) / hop / 32768 ** 2 + 1e-12) for k in range(n)]
    o = sorted(db)
    fala, piso = o[int(n * .9)], o[int(n * .05)]
    lim = max(piso + 10, fala - 20)
    voz = [v > lim for v in db]
    d = json.load(open(a.montagem))
    chave = "base" if "base" in d[0] else "mont"
    print(f"fala {fala:.1f} dB · piso {piso:.1f} dB · limiar {lim:.1f} dB · meta {a.meta:.2f} s · teto {a.teto:.2f} s")

    ini = 0
    while ini < n and not voz[ini]:
        ini += 1
    lento = ini * P > 0.10
    print(f"começo: primeira palavra em {ini * P:.2f} s" + ("  <- cravar o início (meta: até 0,10 s)" if lento else ""))

    ruins, na_meta, soma, maior = 0, 0, 0.0, 0.0
    for k in range(len(d) - 1):
        t = d[k][chave][1]
        i = round(t / P)
        ant = i - 1
        while ant > 0 and not voz[ant]:
            ant -= 1
        prox = i
        while prox < n - 1 and not voz[prox]:
            prox += 1
        ca, cb = (i - 1 - ant) * P, (prox - i) * P
        soma += ca + cb
        maior = max(maior, ca + cb)
        na_meta += ca + cb <= a.meta + 1e-9
        if ca + cb > a.teto:
            ruins += 1
            print(f"  {d[k]['id']:>3} -> {d[k + 1]['id']:<3} em {t:7.2f} s: cauda {ca:.2f} + cabeça {cb:.2f} = {ca + cb:.2f} s  (ouvir)")
    j = max(1, len(d) - 1)
    print(f"{len(d) - 1} junções · média {soma / j:.3f} s · maior {maior:.2f} s · {na_meta} dentro da meta · {ruins} acima do teto")

    internas = []
    for s in d:
        i0, i1 = int(s[chave][0] / P) + 15, int(s[chave][1] / P) - 15
        corrida, visto = 0, False  # silêncio antes da 1ª palavra do trecho já conta como cabeça/começo
        for k in range(max(i0, 0), min(i1, n)):
            if not voz[k]:
                corrida += 1
            else:
                if corrida >= 25 and visto:
                    internas.append((s["id"], (k - corrida) * P, corrida * P))
                corrida, visto = 0, True
    for tid, t, dur in internas:
        print(f"  pausa interna no trecho {tid} em {t:.2f} s: {dur:.2f} s (cortar: rode cravar.py com --pausa menor ou ajuste)")
    return 1 if (ruins or internas or lento) else 0


if __name__ == "__main__":
    sys.exit(main())
