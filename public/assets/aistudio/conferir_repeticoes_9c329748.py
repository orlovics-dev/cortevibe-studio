#!/usr/bin/env python3
"""Editron · conferir_repeticoes.py — acha frase dita duas vezes que ficou NA BASE (tomada repetida), antes de animar.

Uso (depois de base.py e medir_respiros.py, na pasta do projeto):
  python3 -I conferir_repeticoes.py --video public/<projeto>/base.mp4 --montagem montagem/montagem-base.json
                                    [--regioes cravado/regioes.json] [--modelo ggml-small.bin] [--idioma pt]

Por que existe: quando a pessoa erra e recomeça ("a primeira coisa… a primeira coisa que você faz"), o whisper do trecho
inteiro costuma limpar a repetição. O texto da análise parece certo e o reinicios.py não acusa nada; o erro só aparece
quando se ouve a base. Este script retranscreve cada trecho DA BASE exatamente nos tempos dele, sem margem (palavra
a mais ali é áudio de verdade, nunca vizinho), e compara:
  1. o começo de um trecho com o fim do anterior (ouvido e texto): a mesma frase dos dois lados da emenda;
  2. a mesma sequência de 2+ palavras duas vezes dentro do trecho;
  3. dois trechos seguidos que começam igual (falso começo, ou anáfora de propósito: "Grava um vídeo curto… Grava um vídeo longo…");
  4. com --regioes (cravado/regioes.json): cada trecho que o cravar.py dividiu, com as duas partes ouvidas lado a lado.
Saída: repeticoes.txt ao lado da montagem (todo trecho: texto × ouvido) e, na tela, cada caso para OUVIR.
O script aponta; a decisão é de quem edita. Erro: corrija em ajustes.json ("ini"/"fim" da tomada abandonada) e rode
cravar.py → montar.py → base.py de novo. De propósito: anote no PLANO-DE-CENAS.
Requer ffmpeg e whisper-cli + modelo (mesmos de analisar.py).
"""
import argparse, json, os, re, shutil, subprocess, tempfile, unicodedata

COMMON_MODELS = [
    # pasta recomendada pelo Editron (ver references/02-preparacao.md); depois, locais usados por outras ferramentas
    os.path.expanduser("~/.cache/editron/ggml-small.bin"),
    "modelos/ggml-small.bin",
    "models/ggml-small.bin",
    os.path.expanduser("~/.cache/whisper/ggml-small.bin"),
    os.path.expanduser("~/.cache/hyperframes/whisper/models/ggml-small.bin"),
]
WHISPER_NAMES = ["whisper-cli", "whisper-cpp", "main"]


def find_whisper():
    for n in WHISPER_NAMES:
        p = shutil.which(n)
        if p and (n != "main" or "whisper" in os.path.dirname(p).lower()):
            return p
    return None


def find_model(arg):
    for p in [arg, os.environ.get("EDITRON_WHISPER_MODEL")] + COMMON_MODELS:
        if p and os.path.exists(p):
            return p
    return None


def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)


def palavras(t):
    return [w for w in (re.sub(r"\W", "", unicodedata.normalize("NFD", x.lower()).encode("ascii", "ignore").decode()) for x in t.split()) if w]


def peso(g):
    return sum(len(x) for x in g)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--video", required=True)
    ap.add_argument("--montagem", required=True)
    ap.add_argument("--regioes")
    ap.add_argument("--modelo")
    ap.add_argument("--idioma", default="pt")
    a = ap.parse_args()
    model, whisper = find_model(a.modelo), find_whisper()
    if not (model and whisper):
        raise SystemExit("precisa de whisper-cli e do modelo ggml-small.bin (diagnóstico: node scripts/diagnostico.mjs)")
    seg = json.load(open(a.montagem))
    origem = {}
    if a.regioes and os.path.exists(a.regioes):
        origem = {r["id"]: r.get("origem", r["id"]) for r in json.load(open(a.regioes))}
    tmp = tempfile.mkdtemp(prefix="editron-repet-")
    wav = os.path.join(tmp, "base.wav")
    r = run(["ffmpeg", "-v", "error", "-y", "-i", a.video, "-vn", "-ac", "1", "-ar", "16000", wav])
    if r.returncode != 0:
        raise SystemExit(r.stderr[-600:])
    ouvido = []
    for s in seg:
        i0, i1 = s.get("base", s.get("mont"))
        peca = os.path.join(tmp, "p.wav")
        run(["ffmpeg", "-v", "error", "-y", "-ss", f"{i0:.3f}", "-to", f"{i1:.3f}", "-i", wav, "-af", "adelay=300|300,apad=pad_dur=0.6", peca])
        t = run([whisper, "-m", model, "-f", peca, "-l", a.idioma, "-np", "-nt", "-bs", "5"]).stdout
        ouvido.append(" ".join(t.split()))
    shutil.rmtree(tmp, ignore_errors=True)

    casos = []
    for i, s in enumerate(seg):
        t0 = s.get("base", s.get("mont"))[0]
        o = palavras(ouvido[i])
        # 2. repetição dentro do trecho
        achou = False
        for n in (4, 3, 2):
            vistos = {}
            for j in range(len(o) - n + 1):
                g = tuple(o[j:j + n])
                if len(set(g)) == 1 or peso(g) < 6:
                    continue
                if g in vistos and j - vistos[g] >= n:
                    casos.append((t0, s["id"], f"dentro do trecho: \"{' '.join(g)}\" duas vezes — ouvido: \"{ouvido[i]}\""))
                    achou = True
                    break
                vistos.setdefault(g, j)
            if achou:
                break
        if i == 0:
            continue
        p = seg[i - 1]
        oa, ta, tb = palavras(ouvido[i - 1]), palavras(p.get("texto", "")), palavras(s.get("texto", ""))
        for n in (5, 4, 3, 2):
            # 1. a mesma frase dos dois lados da emenda (no que se ouve, ou o fim do texto anterior no começo do ouvido)
            if len(o) >= n and peso(o[:n]) >= 6 and ((len(oa) >= n and oa[-n:] == o[:n]) or (len(ta) >= n and ta[-n:] == o[:n] and tb[:n] != o[:n])):
                casos.append((t0, s["id"], f"emenda {p['id']}→{s['id']}: \"{' '.join(o[:n])}\" no fim de um e no começo do outro — ouvido: \"{ouvido[i]}\""))
                break
            # 3. os dois começam igual
            if n >= 3 and len(o) >= n and len(oa) >= n and oa[:n] == o[:n] and peso(o[:n]) >= 6:
                casos.append((t0, s["id"], f"emenda {p['id']}→{s['id']}: os dois começam com \"{' '.join(o[:n])}\" (falso começo ou de propósito?)"))
                break
    # 4. trechos que o cravar.py dividiu: OUVIR quando o começo da 2ª parte já está na 1ª (os outros vão só para o relatório)
    divididos = []
    for i in range(1, len(seg)):
        if origem and origem.get(seg[i]["id"]) is not None and origem.get(seg[i]["id"]) == origem.get(seg[i - 1]["id"]):
            divididos.append(seg[i]["id"])
            o1, o2 = palavras(ouvido[i - 1]), palavras(ouvido[i])
            pares1 = {tuple(o1[j:j + 2]) for j in range(len(o1) - 1)}
            if any(tuple(o2[j:j + 2]) in pares1 and peso(o2[j:j + 2]) >= 6 for j in range(min(3, len(o2) - 1))):
                casos.append((seg[i].get("base", seg[i].get("mont"))[0], seg[i]["id"], f"trecho dividido pelo cravar.py e a 2ª parte repete a 1ª: \"{ouvido[i - 1]}\" | \"{ouvido[i]}\""))

    rel = os.path.join(os.path.dirname(os.path.abspath(a.montagem)), "repeticoes.txt")
    with open(rel, "w") as f:
        for s, o in zip(seg, ouvido):
            marca = "  (2ª parte de um trecho dividido)" if s["id"] in divididos else ""
            f.write(f"{s['id']:03d} {s.get('base', s.get('mont'))[0]:7.2f}  TEXTO : {s.get('texto', '')}{marca}\n              OUVIDO: {o}\n")
    vistos = set()
    for t, k, msg in sorted(casos):
        if (k, msg) in vistos:
            continue
        vistos.add((k, msg))
        print(f"OUVIR  {int(t // 60)}:{t % 60:05.2f} (trecho {k}) — {msg}")
    print(f"{len(seg)} trechos retranscritos · {len(divididos)} dividido(s) pelo cravar.py (no relatório) · {len(vistos)} caso(s) para ouvir · relatório: {rel}")


if __name__ == "__main__":
    main()
