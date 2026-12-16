#!/usr/bin/env python3
"""Editron · reinicios.py — acha falsos começos DENTRO de um trecho ("E eu que... E eu que sou").

Uso (depois de analisar.py, antes de montar.py):
  python3 -I reinicios.py --regioes PASTA/regioes.json [--descartar 3,11] [--min-pausa 0.2]

Por que existe: quando a pessoa erra e recomeça com uma pausa curta, o trecho não é dividido e a
transcrição costuma juntar as duas tentativas numa frase só, que parece correta no regioes.txt.
O script mede as pausas internas de cada trecho mantido, transcreve o pedaço antes e o pedaço depois
de cada pausa e, se o depois recomeça com as mesmas palavras do antes, marca falso começo.

Saída:
  reinicios.txt   relatório legível (trecho, o que foi dito antes, onde recomeça)
  ajustes.json    {"id": {"ini": segundo}} — passe para montar.py --ajustes para começar no recomeço
Revise o relatório: o script sugere, a decisão continua sendo do agente.
Requer ffmpeg e whisper-cli + modelo (mesmos de analisar.py).
"""
import argparse, json, os, re, shutil, subprocess, sys, tempfile, unicodedata

COMMON_MODELS = [
    # pasta recomendada pelo Editron (ver references/02-preparacao.md); depois, locais usados por outras ferramentas
    os.path.expanduser("~/.cache/editron/ggml-small.bin"),
    "modelos/ggml-small.bin",
    "models/ggml-small.bin",
    os.path.expanduser("~/.cache/whisper/ggml-small.bin"),
    os.path.expanduser("~/.cache/hyperframes/whisper/models/ggml-small.bin"),
]
WHISPER_NAMES = ["whisper-cli", "whisper-cpp", "main"]  # nomes do executável do whisper.cpp conforme a instalação


def find_whisper():
    for n in WHISPER_NAMES:
        p = shutil.which(n)
        if p and (n != "main" or "whisper" in os.path.dirname(p).lower()):
            return p
    return None


def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)


def find_model(arg):
    for p in [arg, os.environ.get("EDITRON_WHISPER_MODEL")] + COMMON_MODELS:
        if p and os.path.exists(p):
            return p
    return None


def words(t):
    t = unicodedata.normalize("NFD", t.lower())
    t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    return re.findall(r"[a-z0-9]+", re.sub(r"\[[^\]]*\]|\([^)]*\)", " ", t))


def pauses(wav, a, b, limiar, min_pausa):
    r = run(["ffmpeg", "-ss", f"{a}", "-t", f"{b - a}", "-i", wav, "-af", f"silencedetect=n={limiar}dB:d={min_pausa}", "-f", "null", "-"])
    ts = re.findall(r"silence_(start|end): ([\d.]+)", r.stderr)
    out, cur = [], None
    for kind, val in ts:
        if kind == "start":
            cur = float(val)
        elif cur is not None:
            out.append((a + cur, a + float(val)))
            cur = None
    # junta pausas separadas por um estalo curto (< 60 ms): o recomeço é o fim da última
    merged = []
    for p in out:
        if merged and p[0] - merged[-1][1] < 0.06:
            merged[-1] = (merged[-1][0], p[1])
        else:
            merged.append(p)
    return merged


def transcribe(whisper, model, wav, a, b, lang, tmp):
    piece = os.path.join(tmp, "p.wav")
    run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a}", "-t", f"{max(0.1, b - a)}", "-i", wav, "-af", "apad=pad_dur=1", piece])
    r = run([whisper, "-m", model, "-f", piece, "-l", lang, "-np", "-nt"])
    return " ".join(r.stdout.split())


def restart(before, after):
    """o depois recomeça com as primeiras palavras do antes?"""
    wb, wa = words(before), words(after)
    if not wb or not wa or len(wb) > 8:
        return False
    k = min(2, len(wb))
    return wa[:k] == wb[:k]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--regioes", required=True)
    ap.add_argument("--descartar", default="")
    ap.add_argument("--audio", help="padrão: audio16k.wav ao lado de regioes.json")
    ap.add_argument("--modelo")
    ap.add_argument("--idioma", default="pt")
    ap.add_argument("--limiar", type=float, default=-38)
    ap.add_argument("--min-pausa", type=float, default=0.2)
    a = ap.parse_args()
    pasta = os.path.dirname(os.path.abspath(a.regioes))
    wav = a.audio or os.path.join(pasta, "audio16k.wav")
    model, whisper = find_model(a.modelo), find_whisper()
    if not (model and whisper and os.path.exists(wav)):
        print("precisa de whisper-cli, do modelo ggml-small.bin e de audio16k.wav (rode analisar.py antes; diagnóstico: node scripts/diagnostico.mjs)")
        return 2
    drop = {int(x) for x in a.descartar.split(",") if x.strip()}
    regs = [r for r in json.load(open(a.regioes)) if r["id"] not in drop]
    linhas, ajustes = [], {}
    with tempfile.TemporaryDirectory() as tmp:
        for r in regs:
            ini, fim = r["ini"], r["fim"]
            for p0, p1 in pauses(wav, ini, fim, a.limiar, a.min_pausa):
                if p0 < ini + 0.15 or p1 > fim - 0.3:
                    continue
                antes = transcribe(whisper, model, wav, ajustes.get(r["id"], {}).get("ini", ini), p0, a.idioma, tmp)
                depois = transcribe(whisper, model, wav, p1, fim, a.idioma, tmp)
                if restart(antes, depois):
                    # refina: um silêncio curto logo após a pausa (respiração, estalo) ainda não é o recomeço
                    for q0, q1 in pauses(wav, p1, min(fim, p1 + 0.5), a.limiar, 0.05):
                        if q0 - p1 < 0.06:
                            p1 = q1
                    ajustes[r["id"]] = {"ini": round(p1, 3)}
                    linhas.append(f'R{r["id"]:02d} falso começo {ini:.2f}–{p0:.2f} "{antes}" → recomeça em {p1:.2f} "{depois[:60]}"')
    open(os.path.join(pasta, "reinicios.txt"), "w").write("\n".join(linhas) + ("\n" if linhas else "nenhum falso começo interno\n"))
    json.dump({str(k): v for k, v in ajustes.items()}, open(os.path.join(pasta, "ajustes.json"), "w"), ensure_ascii=False, indent=1)
    print("\n".join(linhas) if linhas else "nenhum falso começo interno")
    print(f"{len(regs)} trechos verificados · {len(ajustes)} ajuste(s) em {os.path.join(pasta, 'ajustes.json')}")


if __name__ == "__main__":
    sys.exit(main())
