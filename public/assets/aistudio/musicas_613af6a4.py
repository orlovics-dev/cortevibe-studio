#!/usr/bin/env python3
"""Editron · musicas.py — prepara a pasta de músicas de fundo dos Reels (2.8).

O nome de cada arquivo da pasta fonte descreve o momento do vídeo em que a música combina
(ex.: "parte misteriosa, curiosa, meio tensao.mp3"). O script:
  1. corta o silêncio do começo, normaliza todas para o mesmo volume (−16 LUFS, pico −1,5 dBTP) e grava MP3 128k (5.0: música por baixo da voz não perde nada audível e o pacote fica mais leve)
     com um nome curto sem acentos (slug);
  2. grava musicas.json com slug → descrição original, duração e climas, para escolher a música de cada bloco
     de assunto do vídeo.

Uso:
  python3 -I musicas.py --fonte "PASTA/COM/AS/MUSICAS" --saida <skill>/assets/musica \
                        [--ts <skill>/biblioteca/src/musica-catalogo.ts]
--ts regrava o catálogo da biblioteca (nomes válidos de `faixa`, duração e ganho de correção).
Rodar de novo depois de acrescentar músicas: só as novas são convertidas (as já prontas ficam).
"""
import argparse
import json
import os
import re
import subprocess
import sys
import unicodedata

CLIMAS = {
    "misterio": ["misterios", "curios", "tensao", "suspense"],
    "revelacao": ["revela", "momento bom", "virada"],
    "explicacao": ["explica", "falada", "curiosidade"],
    "forte": ["forte", "importante", "impacto"],
    "calma": ["calm", "tranquil", "relax", "leve"],
    "reflexao": ["reflex", "pensar", "quebra"],
    "esperanca": ["esperan", "inspira", "positiv"],
}


def slug(nome: str) -> str:
    base = os.path.splitext(nome)[0]
    base = unicodedata.normalize("NFKD", base).encode("ascii", "ignore").decode()
    palavras = [p for p in re.split(r"[^a-z0-9]+", base.lower()) if p]
    return "-".join(palavras[:6])


def climas(desc: str) -> list:
    d = unicodedata.normalize("NFKD", desc.lower()).encode("ascii", "ignore").decode()
    return [c for c, chaves in CLIMAS.items() if any(k in d for k in chaves)]


def lufs(arq: str) -> float:
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", arq, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True)
    m = re.findall(r"I:\s+(-?[\d.]+) LUFS", r.stderr)
    return float(m[-1]) if m else -16.0


def duracao(arq: str) -> float:
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", arq], capture_output=True, text=True)
    return round(float(r.stdout.strip() or 0), 2)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--fonte", required=True)
    ap.add_argument("--saida", required=True)
    ap.add_argument("--ts")
    a = ap.parse_args()
    os.makedirs(a.saida, exist_ok=True)
    cat_arq = os.path.join(a.saida, "musicas.json")
    cat = json.load(open(cat_arq, encoding="utf-8")) if os.path.exists(cat_arq) else {}
    novos = 0
    for nome in sorted(os.listdir(a.fonte)):
        if nome.startswith(".") or not re.search(r"\.(mp3|wav|m4a|aac|flac|ogg)$", nome, re.I):
            continue
        s = slug(nome)
        destino = os.path.join(a.saida, s + ".mp3")
        if not os.path.exists(destino):
            filtro = "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,loudnorm=I=-16:TP=-1.5:LRA=11"
            r = subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", os.path.join(a.fonte, nome), "-af", filtro, "-ar", "44100", "-ac", "2", "-b:a", "128k", destino])
            if r.returncode != 0:
                print(f"falhou: {nome}", file=sys.stderr)
                continue
            novos += 1
        desc = os.path.splitext(nome)[0]
        if s not in cat:
            # o loudnorm de uma passada deixa ±2 dB; o componente compensa com ganho_db
            cat[s] = {"descricao": desc, "dur": duracao(destino), "climas": climas(desc), "ganho_db": round(-16 - lufs(destino), 1), "original": nome}
    json.dump(dict(sorted(cat.items())), open(cat_arq, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"{len(cat)} músicas no catálogo ({novos} novas) → {cat_arq}")
    if a.ts:
        linhas = [f'  "{k}": {{ dur: {m["dur"]}, ganhoDb: {m["ganho_db"]}, descricao: {json.dumps(m["descricao"], ensure_ascii=False)} }},' for k, m in sorted(cat.items())]
        open(a.ts, "w", encoding="utf-8").write("// Gerado por scripts/musicas.py --ts — não editar à mão. A descrição é o nome original do arquivo:\n// ela diz em que momento do vídeo a música combina.\nexport const MUSICAS = {\n" + "\n".join(linhas) + "\n} as const;\nexport type FaixaMusica = keyof typeof MUSICAS;\n")
        print(f"catálogo da biblioteca → {a.ts}")
    for s, m in sorted(cat.items()):
        print(f"  {s:42s} {m['dur']:7.1f}s  {m['ganho_db']:+.1f} dB  {', '.join(m['climas'])}")


if __name__ == "__main__":
    main()
