#!/usr/bin/env python3
"""Editron · cravar.py — prende cada trecho na fala real: cortes cravados, sem respiro e sem cortar palavra.

Uso (depois de reinicios.py, antes de montar.py):
  python3 -I cravar.py --regioes PASTA/regioes.json --saida PASTA_CRAVADA --descartar 3,11,24
         [--ajustes PASTA/ajustes.json] [--pausa 0.22] [--margem-in 0.01] [--margem-out 0.01] [--fps 30]

Por que existe: o tempo da transcrição costuma começar 0,1–0,3 s antes da fala e terminar depois dela. Cortar por
ele deixa respiro (silêncio, ar puxado, estalo de boca) em toda junção. Aqui cada borda vai para a voz, medida no
envelope de energia do audio16k.wav (blocos de 5 ms):
  - início: no ataque da 1ª sílaba (voz por pelo menos 20 ms; estalo de boca não conta), voltando até 0,12 s para
    pegar consoante suave ("f", "s", "v") sem levar a respiração junto;
  - fim: na cauda da última sílaba, até 0,15 s, enquanto o som estiver a até 24 dB do pico do trecho (o eco da sala
    fica de fora);
  - pausa interna de --pausa segundos ou mais vira corte (o trecho se divide em partes);
  - início arredondado para o quadro de antes e fim para o quadro de depois (grade de --fps): nunca se perde som.

ajustes.json (o mesmo que o reinicios.py gera; ids da análise): {"id": {"ini": s, "fim": s, "fim_max": s}}.
"ini"/"fim" mudam a janela do trecho (pular falso começo, tirar final abandonado); "fim_max" é um teto duro do
fim, para o sopro de ar ou "hã" logo depois da última palavra que a regra da cauda deixou passar.

Gera em PASTA_CRAVADA (use esta pasta no lugar da análise daqui em diante):
  regioes.json / regioes.txt   trechos cravados, já na grade de quadros (id novo; "origem" = id da análise)
  fonte.json, audio16k.wav     cópias da análise (o montar.py usa as duas)
  CRAVAR.txt                   relatório por trecho: quanto saiu do começo, do fim e das pausas internas + avisos
Descartes e ajustes ficam aplicados aqui: no montar.py não se repete --descartar nem --ajustes (os ids mudaram).
Quando um trecho se divide, o texto dele é repartido entre as partes (a transcrição de cada parte, quando o
whisper está instalado, só diz onde dividir) e a linha sai marcada "conferir texto".
Aviso "em som" = o corte caiu com voz ainda alta: ouvir; se cortou palavra, corrija em ajustes.json.
Aviso "trecho fraco" = o trecho está bem abaixo da fala do resto do vídeo (música, ruído, sussurro): os limiares
relativos não funcionam nele; ouvir e decidir (descartar ou ajustar à mão). Fonte já editada (com música e efeitos)
não passa pelo cravar.py: preserve os cortes dela (referência 03).
Requer só Python 3.8+ (ffmpeg e whisper, se houver, apenas para dividir o texto). numpy não é necessário.
"""
import argparse, array, json, math, os, re, shutil, subprocess, sys, tempfile, unicodedata, wave

COMMON_MODELS = [
    # pasta recomendada pelo Editron (ver references/02-preparacao.md); depois, locais usados por outras ferramentas
    os.path.expanduser("~/.cache/editron/ggml-small.bin"),
    "modelos/ggml-small.bin",
    "models/ggml-small.bin",
    os.path.expanduser("~/.cache/whisper/ggml-small.bin"),
    os.path.expanduser("~/.cache/hyperframes/whisper/models/ggml-small.bin"),
]
WHISPER_NAMES = ["whisper-cli", "whisper-cpp", "main"]  # nomes do executável do whisper.cpp conforme a instalação
H = 0.005  # bloco do envelope (s)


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


def norm(w):
    w = unicodedata.normalize("NFD", w.lower())
    return re.sub(r"[^a-z0-9]", "", "".join(c for c in w if unicodedata.category(c) != "Mn"))


def envelope(wav):
    w = wave.open(wav)
    if w.getsampwidth() != 2 or w.getnchannels() != 1:
        raise SystemExit("audio16k.wav precisa ser mono 16 bits (o que o analisar.py gera)")
    sr = w.getframerate()
    x = array.array("h", w.readframes(w.getnframes()))
    if sys.byteorder == "big":
        x.byteswap()
    hop = int(sr * H)
    n = len(x) // hop
    e = []
    for k in range(n):
        s = sum(v * v for v in x[k * hop:(k + 1) * hop])
        e.append(10 * math.log10(s / hop / 32768 ** 2 + 1e-12))
    return e


def cravar_trecho(e, ini, fim, piso, pausa):
    """devolve (partes [[ini, fim], ...] em segundos, nota). Limiares relativos ao pico (p95) do próprio trecho."""
    n = len(e)
    idx = lambda t: max(0, min(n - 1, int(round(t / H))))
    v = sorted(e[idx(ini):idx(fim)]) or [-90.0]
    L = v[int(len(v) * .95)] if len(v) > 1 else v[0]
    alto, b_ini, b_fim = max(piso + 12, L - 22), max(piso + 10, L - 33), max(piso + 8, L - 24)  # piso: ruído da sala não vira voz
    a, b = idx(ini - 0.12), idx(fim + 0.12)
    # voz por >= 20 ms, medida em janelas de 10 ms: a voz grave alterna forte/fraco a cada 5 ms (um período) e a
    # palavra fraca ("tá") nunca tinha 4 passos seguidos acima do limiar; estalo de boca (< 15 ms) continua de fora
    m10 = lambda j: 10 * math.log10((10 ** (e[j] / 10) + 10 ** (e[min(j + 1, n - 1)] / 10)) / 2)
    on = [k for k in range(a, b) if all(m10(j) > alto for j in range(k, min(k + 4, b)))]
    on = sorted({j for k in on for j in range(k, min(k + 4, b))})
    # a média de 10 ms puxa o ataque 5 ms para trás: borda de bloco só fica se tiver energia própria
    on = [j for i, j in enumerate(on) if e[j] > b_ini or (0 < i < len(on) - 1 and on[i - 1] == j - 1 and on[i + 1] == j + 1)]
    if not on:
        return [[ini, fim]], L, "sem voz acima do limiar: mantido como estava"
    blocos = [[on[0], on[0]]]
    for k in on[1:]:
        if (k - blocos[-1][1]) * H >= 0.10:
            blocos.append([k, k])
        else:
            blocos[-1][1] = k
    partes = []
    for bi, (s0, s1) in enumerate(blocos):
        j = s0  # consoante suave antes do ataque, sem passar do silêncio que separa a respiração
        while j - 1 >= a and e[j - 1] > b_ini and (s0 - (j - 1)) * H <= 0.12:
            j -= 1
        lim = blocos[bi + 1][0] if bi + 1 < len(blocos) else b
        m = s1  # cauda ("s", vogal caindo)
        while m + 1 < lim and e[m + 1] > b_fim and (m + 1 - s1) * H <= 0.15:
            m += 1
        partes.append([j * H, (m + 1) * H])
    junt = [partes[0]]
    for p in partes[1:]:  # pausa real (cauda -> ataque) curta não corta
        if p[0] - junt[-1][1] < pausa:
            junt[-1][1] = p[1]
        else:
            junt.append(p)
    return junt, L, ""


def transcrever(whisper, model, wav, a, b, lang, tmp):
    piece = os.path.join(tmp, "p.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a}", "-t", f"{max(0.1, b - a)}", "-i", wav, "-af", "apad=pad_dur=1", piece], capture_output=True)
    r = subprocess.run([whisper, "-m", model, "-f", piece, "-l", lang, "-np", "-nt"], capture_output=True, text=True)
    return " ".join(r.stdout.split())


def repartir(texto, pedacos, ouvido):
    """divide as palavras do texto entre as partes. ouvido = transcrição de cada parte (ou None): o número de
    palavras de cada uma diz onde cortar, e a última palavra ouvida acerta o ponto exato quando bate com o texto."""
    ws = texto.split()
    if len(pedacos) < 2 or len(ws) < len(pedacos):
        return [texto] + [""] * (len(pedacos) - 1)
    durs = [b - a for a, b in pedacos]
    out, ini = [], 0
    for k in range(len(pedacos) - 1):
        resto = len(pedacos) - 1 - k  # partes que ainda precisam de pelo menos uma palavra
        if ouvido:
            alvo = ini + len(ouvido[k].split())
            ultima = norm(ouvido[k].split()[-1]) if ouvido[k].split() else ""
        else:
            alvo = ini + round((len(ws) - ini) * durs[k] / sum(durs[k:]))
            ultima = ""
        cands = range(ini + 1, len(ws) - resto + 1)
        corte = min(cands, key=lambda c: abs(c - alvo) - (1.5 if ultima and norm(ws[c - 1]) == ultima else 0))
        out.append(" ".join(ws[ini:corte]))
        ini = corte
    out.append(" ".join(ws[ini:]))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--regioes", required=True)
    ap.add_argument("--saida", required=True)
    ap.add_argument("--descartar", default="")
    ap.add_argument("--ajustes")
    ap.add_argument("--pausa", type=float, default=0.22)
    ap.add_argument("--margem-in", type=float, default=0.01)
    ap.add_argument("--margem-out", type=float, default=0.01)
    ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--modelo")
    ap.add_argument("--idioma", default="pt")
    a = ap.parse_args()
    pasta = os.path.dirname(os.path.abspath(a.regioes))
    wav = os.path.join(pasta, "audio16k.wav")
    if not os.path.exists(wav):
        print("falta audio16k.wav ao lado de regioes.json (rode analisar.py antes)")
        return 2
    if os.path.abspath(a.saida) == pasta:
        print("--saida precisa ser outra pasta (ex.: projeto/cravado), para não sobrescrever a análise")
        return 2
    regs = json.load(open(a.regioes))
    if regs and "origem" in regs[0]:
        print("estes trechos já foram cravados; rode o cravar.py sobre o regioes.json da análise")
        return 2
    drop = {int(x) for x in a.descartar.split(",") if x.strip()}
    adj = {int(k): v for k, v in json.load(open(a.ajustes)).items()} if a.ajustes else {}
    fj = os.path.join(pasta, "fonte.json")
    e = envelope(wav)
    n, FPS = len(e), a.fps
    dur = json.load(open(fj)).get("duracao_s", n * H) if os.path.exists(fj) else n * H
    # ruído da sala: p3, não p10 — em fonte já em jump cut quase não há silêncio e o p10 cai dentro da fala,
    # subindo os limiares e cortando palavra fraca ("tá") e o estouro de consoante ("t" de "tira"); música contínua continua no p3
    piso = sorted(e)[int(n * .03)]
    janelas = [v for r in regs if r["id"] not in drop for v in e[int(r["ini"] / H):int(r["fim"] / H)]]
    ref = sorted(janelas)[int(len(janelas) * .90)] if janelas else 0.0  # nível da fala no vídeo todo
    whisper, model = find_whisper(), find_model(a.modelo)
    usa_whisper = bool(whisper and model and shutil.which("ffmpeg"))

    segs, linhas, avisos_tot, fim_ant = [], [], 0, 0
    with tempfile.TemporaryDirectory() as tmp:
        for r in regs:
            i = r["id"]
            if i in drop:
                continue
            aj = adj.get(i, {})
            ini0, fim0 = aj.get("ini", r["ini"]), aj.get("fim", r["fim"])
            partes, L, nota = cravar_trecho(e, ini0, fim0, piso, a.pausa)
            if "fim_max" in aj:
                partes[-1][1] = min(partes[-1][1], aj["fim_max"])
            avisos = [nota] if nota else []
            if L < ref - 7:
                avisos.append(f"trecho fraco ({L - ref:+.0f} dB da fala do vídeo): pode não ser fala (música, ruído, sussurro); ouvir")
            for p in partes:
                for borda, k in (("início", int(round(p[0] / H)) - 1), ("fim", int(round(p[1] / H)))):
                    if 0 <= k < n and e[k] > L - 24:
                        avisos.append(f"{borda} em som ({e[k] - L:+.0f} dB do pico): ouvir")
            pedacos = []
            for p in partes:  # grade de quadros: início para o quadro de antes, fim para o de depois
                A = max(0, math.floor((p[0] - a.margem_in) * FPS + 1e-6))
                B = min(math.floor(dur * FPS), math.ceil((p[1] + a.margem_out) * FPS - 1e-6))
                A = max(A, fim_ant)  # sem sobreposição com o trecho anterior
                if B > A:
                    pedacos.append((A, B))
                    fim_ant = B
            if not pedacos:
                linhas.append(f"R{i:02d} sem som depois de cravar: ficou de fora (conferir)  | {r.get('texto', '')}")
                avisos_tot += 1
                continue
            secs = [(A / FPS, B / FPS) for A, B in pedacos]
            textos = [r.get("texto", "")]
            if len(secs) > 1:
                ouvido = [transcrever(whisper, model, wav, s0, s1, a.idioma, tmp) for s0, s1 in secs] if usa_whisper else None
                textos = repartir(r.get("texto", ""), secs, ouvido)
                avisos.append("dividido em %d partes: conferir texto" % len(secs) + ("" if usa_whisper else " (dividido pela duração, sem whisper)"))
            for k, ((s0, s1), t) in enumerate(zip(secs, textos)):
                seg = {"id": len(segs), "origem": i, "ini": round(s0, 4), "fim": round(s1, 4), "texto": t, "cravado": True}
                if len(secs) > 1:
                    seg["parte"] = k + 1
                segs.append(seg)
            tira_ini, tira_fim = secs[0][0] - ini0, fim0 - secs[-1][1]
            internas = sum(secs[k + 1][0] - secs[k][1] for k in range(len(secs) - 1))
            avisos_tot += 1 if avisos else 0
            linhas.append(f"R{i:02d} [{ini0:7.2f}-{fim0:7.2f}] -> {len(secs)} parte(s) · começo {tira_ini:+.2f} s · fim {-tira_fim:+.2f} s"
                          f" · pausas internas tiradas {internas:.2f} s" + (" · AVISO: " + "; ".join(avisos) if avisos else "") + f"  | {r.get('texto', '')}")

    os.makedirs(a.saida, exist_ok=True)
    json.dump(segs, open(os.path.join(a.saida, "regioes.json"), "w"), ensure_ascii=False, indent=1)
    with open(os.path.join(a.saida, "regioes.txt"), "w") as fh:
        for s in segs:
            parte = f" (parte {s['parte']})" if "parte" in s else ""
            fh.write(f"R{s['id']:02d} [{s['ini']:7.2f}-{s['fim']:7.2f}] origem R{s['origem']:02d}{parte} {s['texto']}\n")
    for nome in ("fonte.json", "audio16k.wav"):
        if os.path.exists(os.path.join(pasta, nome)):
            shutil.copyfile(os.path.join(pasta, nome), os.path.join(a.saida, nome))
    total = sum(s["fim"] - s["ini"] for s in segs)
    cab = (f"cravar.py · margem {a.margem_in:.3f}/{a.margem_out:.3f} s · pausa interna >= {a.pausa:.2f} s · grade {FPS} fps · "
           f"{len(regs) - len(drop & {r['id'] for r in regs})} trechos mantidos -> {len(segs)} cravados · fala montada {total:.2f} s (1,0×)")
    open(os.path.join(a.saida, "CRAVAR.txt"), "w").write(cab + "\n" + "\n".join(linhas) + "\n")
    print(cab)
    print(f"{avisos_tot} trecho(s) com aviso · leia {os.path.join(a.saida, 'CRAVAR.txt')} · próximo: montar.py --regioes {os.path.join(a.saida, 'regioes.json')}")


if __name__ == "__main__":
    sys.exit(main())
