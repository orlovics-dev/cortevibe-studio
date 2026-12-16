#!/usr/bin/env python3
"""Editron · podcast.py — Corte de Podcast (4.0): episódio horizontal → cortes verticais de 1 a 1,5 min.

Regras, ordem e conferências: references/23-corte-podcast.md. Cada corte fica numa pasta com um corte.json (modelo em
templates/corte-podcast.json); os comandos rodam de dentro dessa pasta ou recebem o caminho do corte.json.

  1. preparar  EPISODIO PASTA_ANALISE [--prompt "nomes"] [--grupos 8]
       áudio 16 kHz, transcrição do episódio inteiro e as câmeras agrupadas (folhas cameras/grupo-N.jpg para dar nome)
  2. cameras   PASTA_ANALISE --nomes "0=Ana,1=Bruno,2=Ana,3=geral,4=?"   ("?" = grupo misturado: herda o vizinho)
       quem aparece em cada trecho (quem.json) e o roteiro com a fala (roteiro.txt) → base da lista de cortes
  3. curva     AUDIO de ate [de ate ...]      curva de som em texto (10 ms por caractere) para achar sílabas e vales
     espectro  AUDIO de ate [de ate ...]      chiado das consoantes (s, ch, explosão do t): onde a palavra começa/termina
     testar    CORTE.json '[["nome", de, ate], ...]'   transcreve cada janela sozinha
  4. montar    CORTE.json [--sem-ouvir]
       refino (pausas internas ≥ 0,25 s viram corte), base numa passada só, medição das emendas e das pontas e
       a transcrição de cada EMENDA (fim de um pedaço + começo do seguinte)
  5. rostos    CORTE.json                     rastro do rosto a 10 quadros/s (Vision, macOS)
  6. dados     CORTE.json                     legendas, destaques em duas fontes, câmera virtual → dados-<id>.ts
  7. piscadas  VIDEO.mp4 [de-até ...]         quadro com enquadramento errado (duas trocas de imagem seguidas)

O whisper completa palavra cortada e às vezes inventa palavra no começo de janela curta: a ponta se decide pela curva
e pelo chiado; o whisper confirma o texto da emenda. Requer ffmpeg e whisper.cpp (whisper-cli + ggml-small.bin).
"""
import argparse, array, difflib, json, math, os, platform, re, shutil, struct, subprocess, sys, tempfile, wave

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
from analisar import find_model, find_whisper  # noqa: E402
import rostos as R  # noqa: E402

FPS = 30
CORES = {"branco": "#FFFFFF", "amarelo": "#FFE039"}


def run(cmd, **kw):
    return subprocess.run(cmd, capture_output=True, text=True, **kw)


def run_bin(cmd):
    """saída binária (áudio PCM, quadros crus)"""
    return subprocess.run(cmd, capture_output=True).stdout


def whisper_e_modelo():
    w, m = find_whisper(), find_model(os.environ.get("EDITRON_WHISPER_MODEL"))
    if not w or not m:
        sys.exit("podcast.py: falta o whisper-cli ou o modelo ggml-small.bin (rode scripts/diagnostico.mjs)")
    return w, m


# ── áudio: nível em dB por janela ─────────────────────────────────────────────────────────────────
class Audio:
    def __init__(self, caminho):
        self.w = wave.open(caminho)
        self.sr = self.w.getframerate()

    def janela(self, t, dur=0.010):
        self.w.setpos(max(0, int(t * self.sr)))
        b = self.w.readframes(int(dur * self.sr))
        return struct.unpack(f"<{len(b) // 2}h", b)

    def db(self, t, dur=0.010):
        x = self.janela(t, dur)
        return 10 * math.log10(sum(v * v for v in x) / max(1, len(x)) / 32768 ** 2 + 1e-12)

    def serie(self, a, b, passo=0.005):
        n = int(round((b - a) / passo))
        return [(a + i * passo, self.db(a + i * passo)) for i in range(n)]

    def limiar(self, a, b):
        """régua do medir_respiros: voz = acima de max(piso + 10, fala − 20) dB, medida no trecho [a, b]"""
        vals = sorted(self.db(a + i * 0.01) for i in range(int((b - a) / 0.01)))
        fala, piso = vals[int(len(vals) * 0.9)], vals[int(len(vals) * 0.05)]
        return max(piso + 10, fala - 20)


# ── corte.json ───────────────────────────────────────────────────────────────────────────────────
class Corte:
    def __init__(self, caminho):
        self.arq = os.path.abspath(caminho)
        self.pasta = os.path.dirname(self.arq)
        c = json.load(open(self.arq))
        self.c = c
        rel = lambda p: p if os.path.isabs(p) else os.path.normpath(os.path.join(self.pasta, p))
        self.episodio = c["episodio"]
        self.analise = rel(c.get("analise", "../analise"))
        self.projeto = rel(c.get("projeto", "../../.."))
        self.id = c["id"]
        self.audio = os.path.join(self.analise, "audio16k.wav")
        self.base_static = f"podcast/{self.id}-base.mp4"
        self.base = os.path.join(self.projeto, "public", self.base_static)
        self.dados = os.path.join(self.projeto, c.get("pasta_src", "src/podcast"), f"dados-{self.id}.ts")
        self.constante = c.get("constante", re.sub(r"\W", "", self.id).upper())
        self.prompt = c.get("prompt", "")
        for p, o in ((self.episodio, "o episódio"), (self.audio, "o áudio da análise (rode preparar)")):
            if not os.path.exists(p):
                sys.exit(f"podcast.py: não achei {o}: {p}")

    def f(self, nome):
        return os.path.join(self.pasta, nome)

    def pecas(self):
        out, t = [], 0.0
        for p in self.c["pecas"]:
            out.append({"de": p["de"], "ate": p["ate"], "inicio": round(t, 3), "fala": p.get("fala", ""), "texto": p["texto"], "tipo": p.get("tipo", "")})
            t += p["ate"] - p["de"]
        return out


# ── 1. preparar ─────────────────────────────────────────────────────────────────────────────────
def kmeans(vetores, k, voltas=15, tentativas=2, semente=7):
    """k-means sem numpy: início k-means++ (semente fixa, resultado repetível), ajuste numa amostra de até 4000 quadros,
    a tentativa de menor erro vence; depois cada quadro vai para o centro mais perto"""
    import random
    rng = random.Random(semente)
    d2 = lambda a, b: sum((x - y) * (x - y) for x, y in zip(a, b))
    amostra = vetores[::max(1, len(vetores) // 4000)]
    melhor = None
    for _ in range(tentativas):
        centros = [list(rng.choice(amostra))]
        dist = [d2(v, centros[0]) for v in amostra]
        while len(centros) < k:
            alvo, acc = rng.random() * sum(dist), 0.0
            for v, d in zip(amostra, dist):
                acc += d
                if acc >= alvo:
                    break
            centros.append(list(v))
            dist = [min(x, d2(w, v)) for x, w in zip(dist, amostra)]
        for _ in range(voltas):
            rot = [min(range(k), key=lambda j: d2(v, centros[j])) for v in amostra]
            novos = []
            for j in range(k):
                membros = [v for v, r in zip(amostra, rot) if r == j]
                novos.append([sum(c) / len(membros) for c in zip(*membros)] if membros else centros[j])
            if novos == centros:
                break
            centros = novos
        erro = sum(min(d2(v, c) for c in centros) for v in amostra)
        if melhor is None or erro < melhor[0]:
            melhor = (erro, centros)
    centros = melhor[1]
    return [min(range(k), key=lambda j: d2(v, centros[j])) for v in vetores]


def cmd_preparar(a):
    os.makedirs(a.pasta, exist_ok=True)
    wav = os.path.join(a.pasta, "audio16k.wav")
    if not os.path.exists(wav):
        run(["ffmpeg", "-v", "error", "-y", "-i", a.episodio, "-vn", "-ac", "1", "-ar", "16000", wav], check=True)
    print("áudio:", wav)
    trans = os.path.join(a.pasta, "transcricao")
    if not os.path.exists(trans + ".json"):
        w, m = whisper_e_modelo()
        print("transcrevendo o episódio inteiro (pode levar vários minutos)…")
        r = run([w, "-m", m, "-l", "pt", "-f", wav, "-oj", "-osrt", "-of", trans, "--prompt", a.prompt])
        if r.returncode != 0:
            sys.exit("podcast.py: o whisper falhou: " + r.stderr[-400:])
    print("transcrição:", trans + ".srt")
    # câmeras: um quadro a cada 0,4 s reduzido a 12×7 (cor média de cada região) → grupos parecidos
    raw = run_bin(["ffmpeg", "-v", "error", "-i", a.episodio, "-an", "-vf", "fps=2.5,scale=12:7:flags=area", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"])
    tam = 12 * 7 * 3
    vetores = [list(raw[i:i + tam]) for i in range(0, len(raw) - tam + 1, tam)]
    rot = kmeans(vetores, a.grupos)
    ts = [round(i * 0.4, 1) for i in range(len(vetores))]
    json.dump({"t": ts, "L": rot}, open(os.path.join(a.pasta, "grupos.json"), "w"))
    pasta_cam = os.path.join(a.pasta, "cameras")
    os.makedirs(pasta_cam, exist_ok=True)
    print(f"{len(vetores)} quadros-chave em {a.grupos} grupos — dê um nome a cada grupo olhando as folhas:")
    for g in sorted(range(a.grupos), key=lambda j: -rot.count(j)):
        idx = [i for i, r in enumerate(rot) if r == g]
        if not idx:
            continue
        amostra = [idx[int(j * (len(idx) - 1) / 5)] for j in range(6)]
        tmp = tempfile.mkdtemp(prefix="editron-cam-")
        for n, i in enumerate(amostra):
            run(["ffmpeg", "-v", "error", "-y", "-ss", f"{ts[i]:.1f}", "-i", a.episodio, "-frames:v", "1", "-vf", "scale=320:-2", os.path.join(tmp, f"q{n}.jpg")])
        folha = os.path.join(pasta_cam, f"grupo-{g}.jpg")
        run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(tmp, "q%d.jpg"), "-vf", "tile=6x1", "-frames:v", "1", folha])
        shutil.rmtree(tmp, ignore_errors=True)
        pequeno = "  (pequeno: costuma ser gesto ou transição — dê o nome de quem aparece nele)" if len(idx) < 0.02 * len(rot) else ""
        print(f"  grupo {g}: {len(idx) * 0.4 / 60:5.1f} min  → {folha}{pequeno}")
    print('depois: podcast.py cameras PASTA --nomes "0=Nome,1=Nome,..." (vários grupos podem ter o mesmo nome; "geral" para plano aberto; "?" para grupo misturado)')


def cmd_cameras(a):
    g = json.load(open(os.path.join(a.pasta, "grupos.json")))
    nomes = dict((int(k), v) for k, v in (x.split("=", 1) for x in a.nomes.split(",")))
    quem = [nomes.get(r, f"grupo{r}") for r in g["L"]]
    for i in range(len(quem)):  # "?" = grupo misturado (troca de câmera): herda a pessoa do quadro anterior
        if quem[i] == "?":
            quem[i] = next((quem[j] for j in range(i - 1, -1, -1) if quem[j] != "?"), next((q for q in quem if q != "?"), "?"))
    for i in range(1, len(quem) - 1):  # troca isolada de 1 quadro-chave vira a vizinha
        if quem[i - 1] == quem[i + 1] != quem[i]:
            quem[i] = quem[i - 1]
    segs = []
    for t, q in zip(g["t"], quem):
        if segs and segs[-1][2] == q:
            segs[-1][1] = round(t + 0.4, 1)
        else:
            segs.append([t, round(t + 0.4, 1), q])
    json.dump(segs, open(os.path.join(a.pasta, "quem.json"), "w"))
    tot = {}
    for x, y, q in segs:
        tot[q] = tot.get(q, 0) + (y - x)
    print("na tela:", ", ".join(f"{q} {v / 60:.1f} min" for q, v in sorted(tot.items(), key=lambda kv: -kv[1])))
    d = json.load(open(os.path.join(a.pasta, "transcricao.json")))
    def na_tela(x, y):
        o = {}
        for s0, s1, q in segs:
            sob = min(y, s1) - max(x, s0)
            if sob > 0:
                o[q] = o.get(q, 0) + sob
        return max(o, key=o.get) if o else "?"
    with open(os.path.join(a.pasta, "roteiro.txt"), "w") as fh:
        for s in d["transcription"]:
            x, y = s["offsets"]["from"] / 1000, s["offsets"]["to"] / 1000
            fh.write(f"[{int(x // 60):02d}:{int(x % 60):02d}] {na_tela(x, y)}: {s['text'].strip()}\n")
    print("roteiro:", os.path.join(a.pasta, "roteiro.txt"), "(quem está NA TELA em cada fala; a câmera pode mostrar quem escuta)")


# ── 3. curva, espectro e testar ─────────────────────────────────────────────────────────────────
def cmd_curva(a):
    au = Audio(a.audio)
    v = a.tempos
    for de, ate in zip(v[::2], v[1::2]):
        n = int(round((ate - de) / 0.01))
        s = "".join("#" if d > -25 else "+" if d > -32 else "." if d > -40 else " " for d in (au.db(de + i * 0.01) for i in range(n)))
        for i in range(0, n, 100):
            print(f"{de + i * 0.01:9.2f} |{s[i:i + 100]}|")
        print()
    print("legenda: # acima de −25 dB · + −25 a −32 · . −32 a −40 · espaço abaixo de −40 (silêncio)")


def cmd_espectro(a):
    au = Audio(a.audio)
    v = a.tempos
    for de, ate in zip(v[::2], v[1::2]):
        out, t = [], de
        while t < ate:
            x = au.janela(t)
            e = sum(q * q for q in x) / len(x)
            d = [x[i] - x[i - 1] for i in range(1, len(x))]
            ed = sum(q * q for q in d) / len(d)
            z = sum(1 for i in range(1, len(x)) if (x[i] >= 0) != (x[i - 1] >= 0)) / len(x) * au.sr / 2
            out.append(f"{t:.2f} {10 * math.log10(e / 32768 ** 2 + 1e-12):4.0f} {z:5.0f} {10 * math.log10(ed / (e + 1e-9)):6.1f}{' CH' if z > 1500 and e > 1e5 else ''}")
            t += 0.02
        for i in range(0, len(out), 3):
            print("   |   ".join(out[i:i + 3]))
        print()
    print("colunas: tempo · nível (dB) · cruzamentos por zero (Hz) · agudos (dB) · CH = chiado (s, ch, x, explosão do t)")


def transcrever_janela(audio, a, b, prompt, saida, w, m):
    run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a:.3f}", "-t", f"{b - a:.3f}", "-i", audio, "-af", "adelay=300|300,apad=pad_dur=0.6", saida + ".wav"], check=True)
    run([w, "-m", m, "-l", "pt", "-f", saida + ".wav", "-otxt", "-of", saida, "-nt", "--prompt", prompt])
    return open(saida + ".txt").read().strip()


def cmd_testar(a):
    c = Corte(a.corte)
    w, m = whisper_e_modelo()
    os.makedirs(c.f("teste"), exist_ok=True)
    for k, (nome, de, ate) in enumerate(json.loads(a.janelas)):
        print(f"{nome:8s} {de:.2f}–{ate:.2f} | {transcrever_janela(c.audio, de, ate, c.prompt, c.f(f'teste/t{k:02d}'), w, m)}")


# ── 4. montar ──────────────────────────────────────────────────────────────────────────────────
def refinar(c, au, M):
    """pausas internas ≥ 0,25 s viram corte; 2ª passada deixa até 0,08 s depois da voz e 0,05 s antes; pontas travadas
    (vieram da curva) ou ajustadas pelo nível; `fixos` do corte.json por último"""
    a0, b0 = min(p["de"] for p in M) - 2, max(p["ate"] for p in M) + 2
    LIM = c.c.get("limiar") if c.c.get("limiar") is not None else au.limiar(a0, b0)
    LIM2, H, J = LIM - 4, 0.005, 0.010
    voz = lambda d: d > LIM2
    pico = lambda a, b: max(d for _, d in au.serie(a, b))
    def vale(a, b):
        return min(au.serie(a, b), key=lambda x: x[1])
    def inicio(s):
        if not voz(au.db(s)):
            for t, d in au.serie(s, s + 0.15):
                if voz(d) and voz(au.db(t + H)) and voz(au.db(t + 2 * H)):
                    return round(t - 0.03, 3)
            return s
        ref = pico(s, s + 0.15) - 18
        for t, d in reversed(au.serie(s - 0.10, s)):
            if d < ref or not voz(d):
                return round(t, 3)
        return round(vale(s - 0.04, s + 0.03)[0], 3)
    def fim(e):
        if not voz(au.db(e - J)):
            for t, d in reversed(au.serie(e - 0.25, e)):
                if voz(d) and voz(au.db(t - H)):
                    return round(t + J + 0.05, 3)
            return e
        ref = pico(e - 0.15, e) - 18
        for t, d in au.serie(e - J, e + 0.12):
            if d < ref or not voz(d):
                return round(t + J, 3)
        return round(vale(e - 0.03, e + 0.04)[0] + J, 3)
    travar = c.c.get("travar", True)
    trava = set(range(len(M))) if travar is True else set(travar or [])
    out = []
    for k, p in enumerate(M):
        a = p["de"] if k in trava else inicio(p["de"])
        b = p["ate"] if k in trava else fim(p["ate"])
        s = au.serie(a, b)
        cortes, i = [], 0
        while i < len(s):
            if s[i][1] <= LIM:
                j = i
                while j < len(s) and s[j][1] <= LIM:
                    j += 1
                if (j - i) * H >= 0.25 and i > 0 and j < len(s):
                    cortes.append((s[i][0] + 0.07, s[j][0] - 0.04))
                i = j
            else:
                i += 1
        pts = [a] + [x for cc in cortes for x in cc] + [b]
        for n in range(len(pts) // 2):
            out.append({"de": round(pts[2 * n], 3), "ate": round(pts[2 * n + 1], 3), "pedaco": k, "sub": n, "fala": p["fala"], "tipo": p["tipo"] if n == 0 else "",
                        "texto": p["texto"] if n == 0 else "", "texto_pedaco": p["texto"]})
    for x in out:
        s = au.serie(x["de"], x["ate"])
        fi = next((t for t, d in s if d > LIM), None)
        ff = next((t for t, d in reversed(s) if d > LIM), None)
        if fi is not None and fi - x["de"] > 0.05:
            x["de"] = round(fi - 0.05, 3)
        if ff is not None and x["ate"] - (ff + J) > 0.08:
            x["ate"] = round(ff + J + 0.08, 3)
    for n, (de, ate) in (c.c.get("fixos") or {}).items():
        if de is not None:
            out[int(n)]["de"] = de
        if ate is not None:
            out[int(n)]["ate"] = ate
    return out, LIM


def fazer_base(c, R_):
    os.makedirs(os.path.dirname(c.base), exist_ok=True)
    args, filtros, total = ["ffmpeg", "-v", "error", "-y"], [], 0
    for k, p in enumerate(R_):
        qa, qb = round(p["de"] * FPS), round(p["ate"] * FPS)
        n = qb - qa
        a, d = qa / FPS, n / FPS
        p["de_q"], p["ate_q"], p["inicio"], p["quadros"] = round(a, 4), round(qb / FPS, 4), round(total / FPS, 4), n
        total += n
        args += ["-ss", f"{a:.4f}", "-t", f"{d + 0.5:.4f}", "-i", c.episodio]
        filtros.append(f"[{k}:v]fps={FPS},trim=start_frame=0:end_frame={n},setpts=PTS-STARTPTS[v{k}]")
        filtros.append(f"[{k}:a]aresample=48000,atrim=0:{d:.4f},asetpts=PTS-STARTPTS,afade=t=in:d=0.012,afade=t=out:st={max(0, d - 0.012):.4f}:d=0.012[a{k}]")
    filtros.append("".join(f"[v{k}][a{k}]" for k in range(len(R_))) + f"concat=n={len(R_)}:v=1:a=1[v][a]")
    script = c.f("filtro-base.txt")
    open(script, "w").write(";".join(filtros))
    args += ["-/filter_complex", script, "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "fast", "-crf", "13", "-pix_fmt", "yuv420p",
             "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-ac", "2", "-movflags", "+faststart", c.base]
    r = run(args)
    if r.returncode != 0:
        sys.exit("podcast.py: o ffmpeg falhou na base: " + r.stderr[-600:])
    return total


def medir_emendas(c, R_):
    pcm = run_bin(["ffmpeg", "-v", "error", "-i", c.base, "-vn", "-ac", "1", "-ar", "16000", "-f", "s16le", "-"])
    x = array.array("h", pcm)
    hop, P = 160, 0.01
    n = len(x) // hop
    db = [10 * math.log10(sum(v * v for v in x[k * hop:(k + 1) * hop]) / hop / 32768 ** 2 + 1e-12) for k in range(n)]
    o = sorted(db)
    lim = max(o[int(n * .05)] + 10, o[int(n * .9)] - 20)
    voz = [v > lim for v in db]
    juncoes = []
    for k, m in enumerate(R_):
        v = voz[round(m["inicio"] / P):round((m["inicio"] + m["quadros"] / FPS) / P)]
        m["_cab"] = next((i for i, s in enumerate(v) if s), len(v)) * P
        m["_cau"] = next((i for i, s in enumerate(reversed(v)) if s), len(v)) * P
    for k in range(1, len(R_)):
        if abs(R_[k - 1]["ate_q"] - R_[k]["de_q"]) > 0.001:
            juncoes.append((k, R_[k - 1]["_cau"] + R_[k]["_cab"]))
    for m in R_:
        m.pop("_cab"), m.pop("_cau")
    return juncoes


def pontas_suspeitas(au, R_):
    """ponta boa: o som já caiu ≥ 12 dB do pico da sílaba vizinha; menos que isso = a palavra pode estar cortada"""
    J = 0.010
    pico = lambda a, b: max(au.db(a + i * 0.005) for i in range(max(1, int((b - a) / 0.005))))
    out = []
    for n, x in enumerate(R_):
        cont_ant = n > 0 and abs(R_[n - 1]["ate"] - x["de"]) < 0.002
        cont_seg = n + 1 < len(R_) and abs(x["ate"] - R_[n + 1]["de"]) < 0.002
        qi = pico(x["de"], x["de"] + 0.25) - au.db(x["de"])
        qf = pico(x["ate"] - 0.25, x["ate"]) - au.db(x["ate"] - J)
        m = []
        if qi < 12 and not cont_ant:
            m.append(f"INÍCIO queda {qi:.0f} dB")
        if qf < 12 and not cont_seg:
            m.append(f"FIM queda {qf:.0f} dB")
        if m:
            out.append(f"{n:02d} {x['de']:.2f}–{x['ate']:.2f} {' · '.join(m)} | {(x['texto'] or '…' + x['texto_pedaco'][-35:])[:60]}")
    return out


def ouvir_emendas(c, R_):
    w, m = whisper_e_modelo()
    os.makedirs(c.f("emendas"), exist_ok=True)
    for n in range(len(R_) - 1):
        a, b = R_[n], R_[n + 1]
        if abs(a["ate"] - b["de"]) < 0.002:
            continue
        da, db_ = min(1.6, a["ate"] - a["de"]), min(1.6, b["ate"] - b["de"])
        f = c.f(f"emendas/e{n:02d}")
        run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a['ate'] - da:.3f}", "-t", f"{da:.3f}", "-i", c.audio, "-ss", f"{b['de']:.3f}", "-t", f"{db_:.3f}", "-i", c.audio,
             "-filter_complex", f"[0:a]afade=t=out:st={da - 0.012:.3f}:d=0.012[x];[1:a]afade=t=in:d=0.012[y];[x][y]concat=n=2:v=0:a=1,adelay=300|300,apad=pad_dur=0.6", f + ".wav"], check=True)
        run([w, "-m", m, "-l", "pt", "-f", f + ".wav", "-otxt", "-of", f, "-nt", "--prompt", c.prompt])
        fim_a = (a["texto"] or a["texto_pedaco"]).split()[-6:]
        ini_b = (b["texto"] or b["texto_pedaco"]).split()[:6]
        print(f"  {n:02d}→{n + 1:02d} | {open(f + '.txt').read().strip()}\n         (…{' '.join(fim_a)} ‖ {' '.join(ini_b)}…)")


def cmd_montar(a):
    c = Corte(a.corte)
    au = Audio(c.audio)
    M = c.pecas()
    json.dump(M, open(c.f("montagem.json"), "w"), ensure_ascii=False, indent=1)
    R_, LIM = refinar(c, au, M)
    total = fazer_base(c, R_)
    json.dump(R_, open(c.f("montagem-refinada.json"), "w"), ensure_ascii=False, indent=1)
    print(f"{len(M)} pedaços → {len(R_)} subpedaços (limiar {LIM:.1f} dB) · base {total} quadros = {total / FPS:.3f} s → {c.base}")
    j = medir_emendas(c, R_)
    pior = max(j, key=lambda x: x[1]) if j else None
    print(f"emendas: {len(j)}" + (f" · maior silêncio {pior[1]:.2f} s (antes do subpedaço {pior[0]})" if pior else "") + " · meta ≤ 0,12 s")
    for k, s in j:
        if s > 0.12:
            print(f"  subpedaço {k:02d}: {s:.2f} s de silêncio na emenda")
    ps = pontas_suspeitas(au, R_)
    print(f"pontas para conferir na curva ({len(ps)}): fala corrida é normal; palavra cortada, não")
    for p in ps:
        print("  " + p)
    if not a.sem_ouvir:
        print("emendas pelo ouvido (palavra a mais ou vizinha grudada?):")
        ouvir_emendas(c, R_)


# ── 5. rostos ──────────────────────────────────────────────────────────────────────────────────
def cmd_rostos(a):
    c = Corte(a.corte)
    M = json.load(open(c.f("montagem.json")))
    fixo = c.c.get("rosto_fixo")
    if fixo:  # sem Vision: [cx, olhos, largura] por pessoa (medido à mão num still), constante no pedaço
        saida = [{"pedaco": k, "trocas": [], "rosto": [fixo[p["fala"]]] * max(1, round((p["ate"] - p["de"]) * 10))} for k, p in enumerate(M)]
        json.dump(saida, open(c.f("rastro.json"), "w"))
        print(f"rosto fixo por pessoa em {len(M)} pedaços → rastro.json")
        return
    cmd = R.exigir_mac()
    largura = 960
    escala = None
    tmp = tempfile.mkdtemp(prefix="editron-rastro-")
    try:
        for k, p in enumerate(M):
            R.extrair(c.episodio, p["de"], p["ate"], 10, tmp, f"p{k:03d}", largura)
        achados = R.detectar(tmp, cmd)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    larg_fonte = int(run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width", "-of", "csv=p=0", c.episodio]).stdout.strip() or 1920)
    escala = larg_fonte / largura
    mediana = lambda v: sorted(v)[len(v) // 2]
    saida, vazios = [], 0
    for k, p in enumerate(M):
        nomes = sorted(n for n in achados if n.startswith(f"p{k:03d}_"))
        bruto = []
        for n in nomes:
            rs = achados[n]
            if rs:
                cx, cy, olhos, topo, larg = rs[0]
                bruto.append((cx * escala, olhos * escala, larg * escala))
            else:
                vazios += 1
                bruto.append(bruto[-1] if bruto else None)
        if not bruto or all(x is None for x in bruto):
            bruto = [(larg_fonte / 2, 1080 * 0.4, 300)]
        prim = next(x for x in bruto if x)
        bruto = [x or prim for x in bruto]
        cortes = [0] + [i for i in range(1, len(bruto)) if abs(bruto[i - 1][0] - bruto[i][0]) > 140 or abs(bruto[i - 1][2] - bruto[i][2]) / bruto[i - 1][2] > 0.3] + [len(bruto)]
        liso = []
        for x, y in zip(cortes, cortes[1:]):
            tr = bruto[x:y]
            med = [tuple(mediana([t[cc] for t in tr[max(0, i - 3):i + 4]]) for cc in range(3)) for i in range(len(tr))]
            for i in range(len(med)):
                jj = med[max(0, i - 4):i + 5]
                liso.append([round(sum(t[cc] for t in jj) / len(jj), 1) for cc in range(3)])
        saida.append({"pedaco": k, "trocas": [x / 10 for x in cortes[1:-1]], "rosto": liso})
        print(f"{k:02d} {p['fala']:8s} {len(liso):3d} quadros · trocas de câmera em {[round(x / 10, 1) for x in cortes[1:-1]]}")
    json.dump(saida, open(c.f("rastro.json"), "w"))
    print(f"rastro.json pronto ({vazios} quadros sem rosto, preenchidos pelo vizinho)")


# ── 6. dados ───────────────────────────────────────────────────────────────────────────────────
CONECT = set("e de da do das dos que o a os as um uma em no na nos nas com pra para por se mas porque só essa esse ela ele é".split())
RUIM_NO_FIM = CONECT | {"não", "nunca", "mais", "muito", "tá", "tô"}
norm = lambda w: re.sub(r"[^\wà-ú]", "", w.lower())


def cmd_dados(a):
    c = Corte(a.corte)
    M = json.load(open(c.f("montagem.json")))
    SUB = json.load(open(c.f("montagem-refinada.json")))
    if "inicio" not in SUB[0]:
        sys.exit("podcast.py: rode montar antes (a montagem refinada ainda não tem os tempos da base)")
    RA = json.load(open(c.f("rastro.json")))
    w, m = whisper_e_modelo()
    for k, p in enumerate(M):
        p["inicio"] = min(x["inicio"] for x in SUB if x["pedaco"] == k)
    FIM_BASE = SUB[-1]["inicio"] + SUB[-1]["quadros"] / FPS
    # 4.5: o tempo das palavras vem de cada pedaço transcrito sozinho, como no palavras_base.py (o DTW do whisper acerta mais
    # em janela curta; com o corte inteiro de uma vez, a legenda saía adiantada ou atrasada). Se falhar, volta ao corte inteiro.
    B = []
    try:
        from palavras_base import palavras_do_video
        trechos = [(p["inicio"], M[k + 1]["inicio"] if k + 1 < len(M) else FIM_BASE) for k, p in enumerate(M)]
        B = [[round(t, 2), wd] for t, wd in palavras_do_video(c.base, c.prompt, os.environ.get("EDITRON_WHISPER_MODEL"), trechos)[0]]
    except Exception as e:  # noqa: BLE001
        print(f"podcast.py: transcrição por pedaço falhou ({e}); usando o corte inteiro")
    if len(B) < 0.5 * sum(len(p["texto"].split()) for p in M):
        tmp = tempfile.mkdtemp(prefix="editron-dados-")
        run(["ffmpeg", "-v", "error", "-y", "-i", c.base, "-vn", "-ac", "1", "-ar", "16000", os.path.join(tmp, "b.wav")], check=True)
        run([w, "-m", m, "-l", "pt", "-f", os.path.join(tmp, "b.wav"), "-ojf", "-of", os.path.join(tmp, "b"), "--dtw", "small", "-ml", "1", "-sow", "--prompt", c.prompt])
        B = [[round(s["offsets"]["from"] / 1000, 2), s["text"].strip()] for s in json.load(open(os.path.join(tmp, "b.json")))["transcription"] if s["text"].strip()]
        shutil.rmtree(tmp, ignore_errors=True)
    json.dump(B, open(c.f("base-palavras.json"), "w"), ensure_ascii=False)
    # palavras esperadas (texto do corte.json) com o tempo da base retranscrita (DTW), alinhadas por difflib
    esp = [{"w": wd, "k": k} for k, p in enumerate(M) for wd in p["texto"].split()]
    sm = difflib.SequenceMatcher(None, [norm(x["w"]) for x in esp], [norm(x[1]) for x in B], autojunk=False)
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag in ("equal", "replace") and j2 > j1:
            for n in range(i2 - i1):
                esp[i1 + n]["t"] = B[j1 + min(n, j2 - j1 - 1)][0]
    for i, x in enumerate(esp):
        if "t" not in x:
            ant = next((esp[j]["t"] for j in range(i - 1, -1, -1) if "t" in esp[j]), M[x["k"]]["inicio"])
            dep = next((esp[j]["t"] for j in range(i + 1, len(esp)) if "t" in esp[j]), ant + 0.4)
            x["t"] = round((ant + dep) / 2, 2)
            x["est"] = True
    for x in esp:
        x["t"] = max(x["t"], M[x["k"]]["inicio"])

    def achar(frase, depois=0.0):
        ws = [norm(wd) for wd in frase.split()]
        for i in range(len(esp) - len(ws) + 1):
            if esp[i]["t"] >= depois - 0.01 and [norm(esp[i + n]["w"]) for n in range(len(ws))] == ws:
                return i
        sys.exit(f"podcast.py: destaque não achado na fala: {frase!r}")
    # destaques em duas fontes: um bloco de 2–3 linhas por vez, na altura da legenda
    destaques, ocupado = [], []
    for d in c.c.get("destaques", []):
        i0 = achar(d["frase"], d.get("depois", 0.0))
        i1 = i0 + len(d["frase"].split()) - 1
        de = max(0, esp[i0]["t"] - 0.06)
        ate = esp[i1 + 1]["t"] - 0.04 if i1 + 1 < len(esp) else FIM_BASE
        ls = []
        for e, txt, chave, cor in d["linhas"]:
            j = next((j for j in range(i0, i1 + 1) if norm(esp[j]["w"]) == norm(chave)), None)
            if j is None:
                sys.exit(f"podcast.py: a palavra-chave {chave!r} não está na frase {d['frase']!r}")
            ls.append({"e": e, "p": [{"w": wd, "t": round(esp[j]["t"] + 0.03 * q, 2)} for q, wd in enumerate(txt.split())], "cor": CORES.get(cor, cor)})
        destaques.append({"de": round(de, 2), "ate": round(ate, 2), "linhas": ls})
        ocupado.append((i0, i1))
    # legenda Poppins: blocos de até 5 palavras (até 28 letras) fora dos destaques; quebra em pontuação; sem conectivo no fim,
    # sem separar número da palavra seguinte nem nome e sobrenome
    livre = [i for i in range(len(esp)) if not any(x <= i <= y for x, y in ocupado) and norm(esp[i]["w"]) != "né"]
    corridas = []
    for i in livre:
        if corridas and (i == corridas[-1][-1] + 1 or (i == corridas[-1][-1] + 2 and norm(esp[i - 1]["w"]) == "né")):
            corridas[-1].append(i)
        else:
            corridas.append([i])

    def oracoes(r):
        out, cur = [], []
        for i in r:
            cur.append(i)
            if esp[i]["w"].rstrip('"')[-1:] in ".?!:;,":
                out.append(cur)
                cur = []
        if cur:
            out.append(cur)
        j = 0
        while j < len(out) - 1:
            o = out[j]
            if len(o) <= 2 and esp[out[j + 1][0]]["t"] - esp[o[0]]["t"] < 0.5 and esp[o[-1]]["w"].rstrip('"')[-1:] not in ".?!":
                out[j:j + 2] = [o + out[j + 1]]
            else:
                j += 1
        return out

    def composicoes(L, n):
        if n == 1:
            if 1 <= L <= 5:
                yield [L]
            return
        for x in range(1, min(5, L - n + 1) + 1):
            for resto in composicoes(L - x, n - 1):
                yield [x] + resto

    def nota(o, comp):
        pts, i, alvo = 0.0, 0, len(o) / len(comp)
        for cc in comp:
            parte = o[i:i + cc]
            ult = norm(esp[parte[-1]]["w"])
            i += cc
            if i < len(o):
                if ult in RUIM_NO_FIM:
                    pts += 10
                if re.fullmatch(r"\d+", ult):
                    pts += 25
                if esp[parte[-1]]["w"][:1].isupper() and esp[o[i]]["w"][:1].isupper():
                    pts += 20
            if cc == 1:
                pts += 6
            letras = len(" ".join(esp[j]["w"] for j in parte))
            pts += 15 if letras > 28 else 1 if letras > 24 else 0
            pts += abs(cc - alvo)
        return pts

    def partes(o):
        longa = len(" ".join(esp[j]["w"] for j in o)) > 28
        if len(o) <= 5 and not longa:
            return [o]
        n0 = max(-(-len(o) // 5), 2 if longa else 1)
        melhor = None
        for n in (n0, n0 + 1):
            for comp in composicoes(len(o), n):
                v = nota(o, comp) + 2 * (n - n0)
                if melhor is None or v < melhor[0]:
                    melhor = (v, comp)
        res, i = [], 0
        for cc in melhor[1]:
            res.append(o[i:i + cc])
            i += cc
        return res

    legendas = []
    for bl in [pt for r in corridas for o in oracoes(r) for pt in partes(o)]:
        legendas.append({"de": round(esp[bl[0]]["t"] - 0.05, 2), "texto": " ".join(esp[j]["w"] for j in bl).strip('"').replace('"', ""), "_ult": esp[bl[-1]]["t"]})
    for n, L in enumerate(legendas):
        # 4.5: a legenda fica pelo menos até 0,6 s depois da última palavra dela (antes saía com 3 s fixos e a fala ficava sem texto)
        L["ate"] = round(min(legendas[n + 1]["de"] if n + 1 < len(legendas) else 999, max(L["de"] + 3.0, L.pop("_ult") + 0.6), FIM_BASE), 2)
    for L in legendas:
        for D in destaques:
            if L["de"] < D["de"] < L["ate"]:
                L["ate"] = D["de"]
    # câmera virtual quadro a quadro: o rosto vem do rastro; a suavização atravessa as emendas da mesma câmera e só
    # salta quando a câmera do episódio troca (imagem muda de vez, salto > 140 px ou rosto 30% maior/menor)
    N = sum(x["quadros"] for x in SUB)
    bruto = []
    for x in SUB:
        orig, r = M[x["pedaco"]], RA[x["pedaco"]]
        ros = r["rosto"]
        for q in range(x["quadros"]):
            pos = (x["de_q"] + q / FPS - orig["de"]) * 10
            i0 = min(len(ros) - 1, max(0, int(pos)))
            i1 = min(len(ros) - 1, i0 + 1)
            f = 0 if any(i0 < tc * 10 <= i1 for tc in r["trocas"]) else min(1, max(0, pos - i0))
            bruto.append([ros[i0][cc] + (ros[i1][cc] - ros[i0][cc]) * f for cc in range(3)])
    sc = [float(v) for v in re.findall(r"scene_score=([\d.]+)", run(
        ["ffmpeg", "-v", "error", "-i", c.base, "-an", "-vf", "scale=192:108,select='gte(scene,0)',metadata=print:key=lavfi.scene_score:file=-", "-f", "null", "-"]).stdout)]
    trocas_img = [0] + [f for f in range(1, min(N, len(sc))) if sc[f] > 0.3] + [N]
    longe = lambda u, v: abs(u[0] - v[0]) > 140 or abs(u[2] - v[2]) / v[2] > 0.3
    for x, y in zip(trocas_img, trocas_img[1:]):  # rastro a 10/s: perto da troca de imagem, o rosto da câmera anterior vaza
        if y - x > 10:
            ra, rb = bruto[x + 4], bruto[y - 5]
            for f in range(x, x + 4):
                if longe(bruto[f], ra):
                    bruto[f] = ra
            for f in range(y - 4, y):
                if longe(bruto[f], rb):
                    bruto[f] = rb
    cam = [0]
    for f in range(1, N):
        cam.append(cam[-1] + (longe(bruto[f], bruto[f - 1]) or (f < len(sc) and sc[f] > 0.3)))
    G = [math.exp(-0.5 * (d / 6) ** 2) for d in range(-15, 16)]
    camera = []
    for f in range(N):
        viz = [(G[d + 15], bruto[f + d]) for d in range(-15, 16) if 0 <= f + d < N and cam[f + d] == cam[f]]
        peso = sum(g for g, _ in viz)
        camera.append([round(sum(g * v[cc] for g, v in viz) / peso, 1) for cc in range(2)])
    # plano de até 3 quadros (a câmera troca bem na emenda) e troca até 12 quadros depois do hook (escondida no clarão):
    # esses quadros mostram o plano vizinho
    congelar = {}
    for x, y in zip(trocas_img, trocas_img[1:]):
        if y - x <= 3:
            for f in range(x, y):
                congelar[f] = y if x == 0 else x - 1
    hq = round(M[1]["inicio"] * FPS) if len(M) > 1 else 0
    prox = next((f for f in trocas_img if hq < f < N), None)
    if hq and prox is not None and prox - hq <= 12:
        for f in range(hq, prox):
            congelar[f] = prox
    for f, alvo in congelar.items():
        camera[f] = camera[alvo]
    dur = round(N / FPS, 3)
    try:
        conferir_legenda(c.f("conferencia-legenda.txt"), esp, B, legendas, destaques)
    except Exception as e:  # noqa: BLE001
        print(f"podcast.py: a conferência da legenda não rodou ({e}); conferir à mão nos stills")
    lib = os.path.join(c.projeto, "src", "editron-lib", "corte-podcast", "CortePodcast")
    imp = os.path.relpath(lib, os.path.dirname(c.dados)).replace(os.sep, "/")
    imp = imp if imp.startswith(".") else "./" + imp
    os.makedirs(os.path.dirname(c.dados), exist_ok=True)
    corpo = {"base": c.base_static, "duracao": dur, "hookFim": M[1]["inicio"] if len(M) > 1 else 0, "pecas": [{"inicio": x["inicio"], "quadros": x["quadros"], "fala": x["fala"]} for x in SUB],
             "camera": camera, "congelar": congelar, "legendas": legendas, "destaques": destaques}
    with open(c.dados, "w") as fh:
        fh.write(f"// Corte de Podcast · {c.id} — gerado por scripts/podcast.py dados (não editar à mão: mude o corte.json e rode de novo).\n")
        fh.write(f'import type {{ DadosCorte }} from "{imp}";\n\nexport const {c.constante}: DadosCorte = ' + json.dumps(corpo, ensure_ascii=False) + ";\n")
    print(f"{len(legendas)} legendas, {len(destaques)} destaques, {cam[-1]} trocas de câmera, {len(congelar)} quadros trocados, {dur} s, hook até {corpo['hookFim']} s → {c.dados}")
    for L in legendas:
        print(f"  {L['de']:6.2f}–{L['ate']:6.2f} {L['texto']}")


PREENCHE = {"né", "eh", "ah", "hum", "hã", "uh", "ahn", "hmm"}


def conferir_legenda(arquivo, esp, B, legendas, destaques):
    """4.5: conferência da legenda ANTES do render (references/23, passo 8). Lista, com o tempo na base:
    palavra falada que não está no texto do corte.json (fica sem legenda), palavra com tempo estimado (sincronia a conferir),
    palavra sem texto na tela, legenda acima de 28 letras e linha de destaque longa (risco de encostar na borda)."""
    av = []
    sm = difflib.SequenceMatcher(None, [norm(x["w"]) for x in esp], [norm(x[1]) for x in B], autojunk=False)
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag in ("insert", "replace") and j2 - j1 > i2 - i1:
            for j in range(j1 + (i2 - i1), j2):
                if norm(B[j][1]) and norm(B[j][1]) not in PREENCHE:
                    av.append((B[j][0], f'falado sem legenda: "{B[j][1]}" (não está no texto do corte.json: cortar do áudio ou acrescentar no texto)'))
    for x in esp:
        if x.get("est"):
            av.append((x["t"], f'tempo estimado: "{x["w"]}" (não achado na transcrição): conferir a sincronia num still'))
    blocos = [(L["de"], L["ate"]) for L in legendas] + [(D["de"], D["ate"]) for D in destaques]
    for x in esp:
        if norm(x["w"]) not in PREENCHE and not any(de - 0.02 <= x["t"] <= ate + 0.02 for de, ate in blocos):
            av.append((x["t"], f'palavra sem texto na tela: "{x["w"]}"'))
    for L in legendas:
        if len(L["texto"]) > 28:
            av.append((L["de"], f'legenda com {len(L["texto"])} letras (máximo 28): "{L["texto"]}"'))
    for D in destaques:
        for ln in D["linhas"]:
            txt = " ".join(p["w"] for p in ln["p"])
            if len(txt) > 18:
                av.append((D["de"], f'linha de destaque com {len(txt)} letras: "{txt}" (conferir num still se não encosta na borda)'))
    av.sort(key=lambda a: a[0])
    txt = "\n".join(f"{t:6.2f} s  {m}" for t, m in av)
    with open(arquivo, "w", encoding="utf-8") as fh:
        fh.write("Conferência da legenda (podcast.py dados). Resolver cada linha ANTES do render.\n\n" + (txt or "nada a conferir") + "\n")
    print(f"conferência da legenda: {len(av)} ponto(s) para conferir antes do render → {arquivo}" if av else "conferência da legenda: nada a conferir")
    for t, m in av[:20]:
        print(f"  {t:6.2f} s  {m}")
    return av


# ── 7. piscadas ────────────────────────────────────────────────────────────────────────────────
def cmd_piscadas(a):
    W, H = 54, 96
    ign = [tuple(int(v) for v in x.split("-")) for x in a.ignorar]
    raw = run_bin(["ffmpeg", "-v", "error", "-i", a.video, "-an", "-vf", f"scale={W}:{H},format=gray", "-f", "rawvideo", "-"])
    n = len(raw) // (W * H)
    Q = [raw[i * W * H:(i + 1) * W * H] for i in range(n)]
    d = [0.0] + [sum(abs(x - y) for x, y in zip(Q[i], Q[i - 1])) / (W * H) for i in range(1, n)]
    pisca = [f for f in range(1, n - 1) if d[f] >= 12 and d[f + 1] >= 20 and not any(x <= f <= y for x, y in ign)]
    print(f"{n} quadros · {sum(1 for v in d if v >= 12)} trocas de imagem · {len(pisca)} piscadas")
    for f in pisca:
        print(f"  quadro {f} ({f / FPS:.2f} s): troca {d[f]:.1f} e logo outra {d[f + 1]:.1f} — olhe os quadros: gesto rápido não é defeito")


def main():
    ap = argparse.ArgumentParser(description="Corte de Podcast do Editron (references/23-corte-podcast.md)")
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("preparar"); p.add_argument("episodio"); p.add_argument("pasta"); p.add_argument("--prompt", default=""); p.add_argument("--grupos", type=int, default=8)
    p = sub.add_parser("cameras"); p.add_argument("pasta"); p.add_argument("--nomes", required=True)
    for nome in ("curva", "espectro"):
        p = sub.add_parser(nome); p.add_argument("audio"); p.add_argument("tempos", type=float, nargs="+")
    p = sub.add_parser("testar"); p.add_argument("corte"); p.add_argument("janelas")
    p = sub.add_parser("montar"); p.add_argument("corte", nargs="?", default="corte.json"); p.add_argument("--sem-ouvir", action="store_true")
    p = sub.add_parser("rostos"); p.add_argument("corte", nargs="?", default="corte.json")
    p = sub.add_parser("dados"); p.add_argument("corte", nargs="?", default="corte.json")
    p = sub.add_parser("piscadas"); p.add_argument("video"); p.add_argument("ignorar", nargs="*")
    a = ap.parse_args()
    {"preparar": cmd_preparar, "cameras": cmd_cameras, "curva": cmd_curva, "espectro": cmd_espectro, "testar": cmd_testar,
     "montar": cmd_montar, "rostos": cmd_rostos, "dados": cmd_dados, "piscadas": cmd_piscadas}[a.cmd](a)


if __name__ == "__main__":
    main()
