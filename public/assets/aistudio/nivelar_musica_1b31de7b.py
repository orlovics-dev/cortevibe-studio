#!/usr/bin/env python3
"""Nivela a música por bloco (4.5): com várias músicas no vídeo, todas precisam ficar no mesmo volume sob a voz. O catálogo já iguala cada faixa pelo volume do arquivo inteiro, mas cada bloco toca só
um pedaço (do `inicio` até a duração do bloco), e esse pedaço pode ser bem mais alto ou mais baixo que a média.
Mede o volume integrado (EBU R128) exatamente do trecho que toca e imprime o `ganhoDb` de cada bloco para todos ficarem
em −16 LUFS antes do ganho geral (MusicaPorAssunto soma ganho geral + ganho do catálogo + ganho do bloco).
Rodar dentro da pasta do projeto (lê public/editron/musica e src/editron-lib/musica-catalogo.ts). Duração = bloco + 0,8 s
do cruzamento. Pôr o `ganhoDb` impresso em cada bloco do MusicaPorAssunto.
  python3 -I <skill>/scripts/nivelar_musica.py faixa:inicio:duracao [faixa:inicio:duracao ...]
"""
import json, os, re, subprocess, sys

PASTA = os.path.join(os.getcwd(), "public", "editron", "musica")
CAT = os.path.join(os.getcwd(), "src", "editron-lib", "musica-catalogo.ts")
ALVO = -16.0

cat = {m[1]: float(m[2]) for m in re.finditer(r'"([^"]+)": \{ dur: [\d.]+, ganhoDb: (-?[\d.]+)', open(CAT).read())}

def lufs(caminho, ini, dur):
    out = subprocess.run(["ffmpeg", "-nostats", "-ss", str(ini), "-t", str(dur), "-i", caminho, "-af", "ebur128", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", out)[-1])

res = []
for arg in sys.argv[1:]:
    faixa, ini, dur = arg.split(":")
    l = lufs(os.path.join(PASTA, faixa + ".mp3"), float(ini), float(dur))
    g = round(ALVO - l - cat.get(faixa, 0.0), 1)  # o catálogo já aplica cat[faixa]
    res.append({"faixa": faixa, "inicio": float(ini), "dur": float(dur), "lufs_trecho": l, "ganho_catalogo": cat.get(faixa, 0.0), "ganhoDb_bloco": g})
    print(f"{faixa:45s} trecho {l:6.1f} LUFS · catálogo {cat.get(faixa, 0.0):+.1f} · bloco {g:+.1f} dB")
print(json.dumps(res, ensure_ascii=False))
