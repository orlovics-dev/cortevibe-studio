#!/usr/bin/env python3
"""Editron · palavras_base.py — o tempo de cada palavra falada na base (4.0; usado pelo Conteúdo Minimalista).

Uso (depois de base.py):
  python3 -I palavras_base.py --video public/projeto/base.mp4 --montagem PASTA/montagem-base.json --saida src/projeto/palavras.ts
         [--prompt "nomes, termos difíceis"] [--correcoes correcoes.json] [--modelo ggml-small.bin]

Transcreve cada trecho da base com tempo por palavra (whisper.cpp, DTW) e alinha ao texto da montagem (a grafia certa vem dela; o
tempo vem da transcrição). Palavra sem par ganha o tempo interpolado entre as vizinhas. Gera:
  export const PALAVRAS: { w: string; t: number }[]   → criarFala(PALAVRAS) no Conteúdo Minimalista
  export const FRASES: number[]                        → segundos em que cada frase começa (ApresentadorMin)
O DTW do whisper às vezes atrasa até ~0,3 s: confira as palavras grandes num still e corrija o tempo à mão se precisar.
"""
import argparse, difflib, json, os, re, subprocess, sys, tempfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from analisar import find_model, find_whisper  # noqa: E402

norm = lambda w: re.sub(r"[^\wà-ú]", "", w.lower())


def palavras_do_video(video, prompt, modelo, trechos):
    """transcreve cada trecho da base sozinho (com 0,25 s de folga dos lados): o DTW do whisper acerta mais o tempo das
    palavras em janela curta do que no vídeo inteiro"""
    whisper = find_whisper()
    model = find_model(modelo)
    if not whisper or not model:
        sys.exit("palavras_base.py: falta o whisper-cli ou o modelo ggml-small.bin (rode scripts/diagnostico.mjs)")
    tmp = tempfile.mkdtemp(prefix="editron-palavras-")
    wav = os.path.join(tmp, "base16k.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", video, "-vn", "-ac", "1", "-ar", "16000", wav], check=True)
    out, ruins = [], set()
    for k, (a, b) in enumerate(trechos):
        a0 = max(0.0, a - 0.25)
        f, base = os.path.join(tmp, f"t{k}.wav"), os.path.join(tmp, f"t{k}")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a0:.3f}", "-to", f"{b + 0.25:.3f}", "-i", wav, "-af", "apad=pad_dur=0.6", f], check=True)
        subprocess.run([whisper, "-m", model, "-l", "pt", "-f", f, "-ojf", "-of", base, "--dtw", "small", "-ml", "1", "-sow", "--prompt", prompt or ""], capture_output=True)
        try:
            d = json.load(open(base + ".json"))
        except (OSError, ValueError):
            ruins.add(k)
            continue
        pal = [[round(a0 + s["offsets"]["from"] / 1000, 3), s["text"].strip()] for s in d["transcription"] if s["text"].strip()]
        pal = [x for x in pal if a - 0.05 <= x[0] < b]
        # DTW degenerado (todas as palavras no mesmo instante ou espremidas): o trecho é distribuído pelo tamanho das palavras
        if len(pal) >= 4 and (len({x[0] for x in pal}) <= len(pal) / 3 or pal[-1][0] - pal[0][0] < 0.25 * (b - a)):
            ruins.add(k)
            continue
        out += pal
    return out, ruins


def alinhar(esperadas, ouvidas, limites):
    """esperadas: palavras certas (com o índice do trecho); ouvidas: [[t, palavra]]; limites: início de cada trecho.
    Par exato (ou troca de mesmo tamanho) leva o tempo ouvido; o resto é distribuído em linha entre os vizinhos conhecidos."""
    t = [None] * len(esperadas)
    sm = difflib.SequenceMatcher(None, [norm(w) for w, _ in esperadas], [norm(w) for _, w in ouvidas], autojunk=False)
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "equal" or (tag == "replace" and i2 - i1 == j2 - j1):
            for n in range(i2 - i1):
                t[i1 + n] = ouvidas[j1 + n][0]
        elif tag == "replace" and j2 > j1:
            t[i1] = ouvidas[j1][0]
    conhecidos = [i for i, x in enumerate(t) if x is not None]
    for i in range(len(t)):
        if t[i] is not None:
            continue
        ant = max((j for j in conhecidos if j < i), default=None)
        dep = min((j for j in conhecidos if j > i), default=None)
        if ant is not None and dep is not None:
            t[i] = t[ant] + (t[dep] - t[ant]) * (i - ant) / (dep - ant)
        elif ant is not None:
            t[i] = t[ant] + 0.25 * (i - ant)
        else:
            t[i] = limites[esperadas[i][1]] + 0.25 * i
    # nunca antes do começo do próprio trecho e sempre em ordem
    out, ult = [], 0.0
    for i, x in enumerate(t):
        x = max(round(x, 3), limites[esperadas[i][1]], ult)
        out.append(x)
        ult = x
    return out


def main():
    ap = argparse.ArgumentParser(description="tempo de cada palavra da base, com a grafia da montagem")
    ap.add_argument("--video", required=True)
    ap.add_argument("--montagem", required=True, help="montagem-base.json do base.py (\"mont\" e \"texto\" por trecho)")
    ap.add_argument("--saida", required=True)
    ap.add_argument("--prompt", default="")
    ap.add_argument("--correcoes", help='{"termo errado": "termo certo"} aplicado ao texto')
    ap.add_argument("--modelo")
    a = ap.parse_args()
    M = json.load(open(a.montagem))
    corr = json.load(open(a.correcoes)) if a.correcoes else {}
    esperadas, limites = [], []
    for k, s in enumerate(M):
        texto = s.get("texto", "")
        for errado, certo in corr.items():
            texto = texto.replace(errado, certo)
        limites.append((s.get("mont") or s.get("base") or [0])[0])
        esperadas += [(w, k) for w in texto.split()]
    if not esperadas:
        sys.exit("palavras_base.py: a montagem não tem texto")
    trechos = [tuple((s.get("mont") or s.get("base"))[:2]) for s in M]
    ouvidas, ruins = palavras_do_video(a.video, a.prompt, a.modelo, trechos)
    tempos = alinhar(esperadas, ouvidas, limites)
    for k in sorted(ruins):  # trecho sem tempo confiável: palavras distribuídas pelo número de letras dentro dele
        idx = [i for i, (_, kk) in enumerate(esperadas) if kk == k]
        if not idx:
            continue
        de, ate = trechos[k][0] + 0.05, max(trechos[k][0] + 0.1, trechos[k][1] - 0.15)
        pesos = [len(re.sub(r"\W", "", esperadas[i][0])) + 1 for i in idx]
        acc = 0
        for i, pw in zip(idx, pesos):
            tempos[i] = round(de + (ate - de) * acc / sum(pesos), 3)
            acc += pw
    if ruins:
        print(f"aviso: trechos {sorted(ruins)} sem tempo confiável no whisper — palavras distribuídas pelo tamanho; confira num still")
    palavras = [{"w": w, "t": t} for (w, _), t in zip(esperadas, tempos)]
    frases = sorted({round(tempos[i], 3) for i in range(len(esperadas)) if i == 0 or esperadas[i][1] != esperadas[i - 1][1] or re.search(r"[.?!:;,]$", esperadas[i - 1][0])})
    os.makedirs(os.path.dirname(os.path.abspath(a.saida)), exist_ok=True)
    with open(a.saida, "w") as fh:
        fh.write("// Palavras da base com o tempo em que são faladas (scripts/palavras_base.py: whisper DTW + texto da montagem).\n")
        fh.write("export const PALAVRAS: { w: string; t: number }[] = " + json.dumps(palavras, ensure_ascii=False) + ";\n")
        fh.write("/** segundos em que cada frase (ou oração) começa */\n")
        fh.write("export const FRASES: number[] = " + json.dumps(frases) + ";\n")
    print(f"{len(palavras)} palavras, {len(frases)} começos de frase → {a.saida}")


if __name__ == "__main__":
    main()
