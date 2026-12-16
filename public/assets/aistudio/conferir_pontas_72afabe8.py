#!/usr/bin/env python3
"""Editron 5.0 · conferir_pontas.py — fala cortada nas PONTAS de cada trecho, pelo texto, e engasgo na emenda.

Por quê: a conferência de bordas (conferir_bordas.py) olha só o volume, e pontas fracas (o fim que cai de volume, a
consoante suave do começo) ficam abaixo do limiar dela. Num vídeo real, várias falas importantes saíram "cortando no meio".
Regra do padrão Reels gravado: NUNCA apertar as pontas (o eco/rabo da palavra fica); pausas de 0,1–0,3 s nas emendas
são aceitas; toda ponta suspeita é OUVIDA antes de liberar.

Como confere: para cada trecho da montagem, transcreve o som da FONTE exatamente nos limites do corte e com uma folga
(até 0,3 s de cada lado, sem passar da metade do caminho até o trecho vizinho). Se a primeira ou a última palavra mudar
com a folga E houver voz encostada no corte, do lado de fora (até 60 ms, acima de −39 dB), o corte pode estar em cima da
fala: OUVIR. (Calibrado num vídeo real: cortes em cima da fala tinham −30 a −36 dB fora da borda; os falsos alarmes, só o
transcritor variando, tinham silêncio ou cauda de sala, −41 a −66 dB.)
Também aponta o ENGASGO na emenda: a última palavra de um trecho igual à primeira do seguinte ("que | que tem"), que a
conferência de repetições não pega por ser uma palavra só.

  python3 -I conferir_pontas.py --montagem montagem/montagem.json --audio analise/audio16k.wav [--prompt "nomes"]
Rodar depois do montar.py e antes do base.py. Sai com 1 quando há casos para ouvir (linhas "OUVIR <id> …"), 0 quando
está tudo limpo. Para cada caso: ouvir a emenda; corte em cima da fala → abrir a ponta em analise/ajustes.json ("ini"/"fim"
pelo id da análise) e refazer cravar → montar; engasgo → tirar a palavra repetida no corte; de propósito → anotar no plano.
Requer ffmpeg e whisper-cli + modelo (os mesmos do analisar.py). numpy não é necessário.
"""
import argparse, array, json, math, os, re, shutil, subprocess, sys, tempfile, unicodedata, wave

COMMON_MODELS = [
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


def normal(s):
    s = unicodedata.normalize("NFD", s.lower()).encode("ascii", "ignore").decode()
    return [w for w in re.sub(r"[^a-z0-9 ]", " ", re.sub(r"\[[^\]]*\]|\([^)]*\)", " ", s)).split() if w]


def main():
    ap = argparse.ArgumentParser(description="fala cortada nas pontas dos trechos (pelo texto) e engasgo na emenda")
    ap.add_argument("--montagem", required=True, help="montagem.json (tempos da fonte em src)")
    ap.add_argument("--audio", required=True, help="analise/audio16k.wav (mono 16 kHz da fonte)")
    ap.add_argument("--modelo")
    ap.add_argument("--idioma", default="pt")
    ap.add_argument("--prompt", default="", help="nomes e termos do vídeo, para o transcritor")
    ap.add_argument("--folga", type=float, default=0.3)
    ap.add_argument("--voz-fora", type=float, default=-39.0, help="dB de voz fora do corte que confirma a suspeita")
    a = ap.parse_args()
    model, whisper = find_model(a.modelo), find_whisper()
    if not (model and whisper):
        sys.exit("precisa de whisper-cli e do modelo ggml-small.bin (diagnóstico: node scripts/diagnostico.mjs)")
    m = json.load(open(a.montagem, encoding="utf-8"))
    w = wave.open(a.audio)
    sr = w.getframerate()
    som = array.array("h")
    som.frombytes(w.readframes(w.getnframes()))

    def pico(t0, t1, jan=0.01):
        """maior nível (dB, janelas de 10 ms) entre t0 e t1"""
        v, t = [-99.0], max(0.0, t0)
        while t < t1 - 1e-9:
            s = som[int(t * sr):int((t + jan) * sr)]
            if len(s):
                v.append(20 * math.log10(math.sqrt(sum(x * x for x in s) / len(s)) / 32768 + 1e-9))
            t += jan
        return max(v)

    tmp = os.path.join(tempfile.mkdtemp(), "p.wav")

    def transcreve(t0, t1):
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t0:.3f}", "-t", f"{max(0.05, t1 - t0):.3f}", "-i", a.audio,
                        "-af", "apad=pad_dur=0.3", tmp], check=True)
        cmd = [whisper, "-m", model, "-l", a.idioma, "-f", tmp, "-np", "-nt"] + (["--prompt", a.prompt] if a.prompt else [])
        return subprocess.run(cmd, capture_output=True, text=True).stdout.strip()

    fontes = sorted((s["src"][0], s["src"][1]) for s in m)
    casos, textos = 0, []
    for s in m:
        ini, fim = s["src"]
        ant = max([b for (x, b) in fontes if b <= ini + 1e-6], default=None)
        prox = min([x for (x, b) in fontes if x >= fim - 1e-6 and (x, b) != (ini, fim)], default=None)
        fa = a.folga if ant is None else min(a.folga, max(0.0, (ini - ant) / 2))
        fb = a.folga if prox is None else min(a.folga, max(0.0, (prox - fim) / 2))
        exato = transcreve(ini, fim)
        folga = transcreve(max(0.0, ini - fa), fim + fb)
        ne, nf = normal(exato), normal(folga)
        textos.append((s, ne, exato))
        if not ne or not nf:
            continue
        lados = []
        if ne[0] != nf[0] and pico(ini - 0.06, ini) > a.voz_fora:
            lados.append(f"começo (voz fora {pico(ini - 0.06, ini):.0f} dB)")
        if ne[-1] != nf[-1] and pico(fim, fim + 0.06) > a.voz_fora:
            lados.append(f"fim (voz fora {pico(fim, fim + 0.06):.0f} dB)")
        if lados:
            casos += 1
            print(f"OUVIR {s['id']} [{ini:.2f}-{fim:.2f}] {'/'.join(lados)}: exato \"{exato}\" · com folga \"{folga}\"")
    for (s1, n1, t1), (s2, n2, t2) in zip(textos, textos[1:]):
        if n1 and n2 and n1[-1] == n2[0]:
            casos += 1
            print(f"OUVIR {s2['id']} engasgo na emenda {s1['id']}→{s2['id']}: \"…{t1[-40:]}\" | \"{t2[:40]}…\" (a mesma palavra dos dois lados)")
    print(f"{len(m)} trechos · {casos} para ouvir" if casos else f"{len(m)} trechos · pontas OK")
    sys.exit(1 if casos else 0)


if __name__ == "__main__":
    main()
