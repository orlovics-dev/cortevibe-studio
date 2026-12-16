#!/usr/bin/env python3
"""Conferência de bordas (Editron 4.5): a ponta de um corte não pode comer o fim ou o começo de uma palavra.

Roda DEPOIS do cravar.py e ANTES do montar.py. Para cada borda dos trechos cravados, mede no áudio da fonte quanto
som contínuo sobra do lado de fora (quadros de 10 ms, nível e agudos). Som colado do lado de fora = fala comida
("s", "f", "x", "t" finais, começo em vogal fraca, final que cai de volume).

  python3 -I conferir_bordas.py --cravado PASTA_CRAVADA [--aplicar] [--max 0.15] [--min 0.02]
  (padrão aprovado: --abaixo-fim 30 --abaixo-ini 29, já são os valores de fábrica; rodar sempre, com --aplicar)

- limiares pela própria voz (p90 dos quadros de fala): no fim, nível ou agudos a até 30 dB da voz; no começo, a até
  29 dB (mais rígido, para não levar a respiração). Valores aprovados em vídeos reais. O piso de ruído não serve: no iPhone ele é o silêncio digital do
  portão de ruído (≈ −84 dB) e até o eco da sala passaria por fala;
- corrida de som de --min a --max segundos que termina no piso: a borda abre até o fim da corrida (quadro inteiro);
- corrida maior que --max (respiração, palavra vizinha, final abandonado de propósito): só aponta, para ouvir;
- --aplicar grava o cravado/regioes.json aberto (cópia do anterior em regioes-antes-bordas.json) sem sobrepor o
  trecho vizinho da fonte. Sem --aplicar, só o relatório (BORDAS.txt).
"""
import argparse, array, json, math, os, shutil, wave

Q = 0.01  # quadro de medida


def curvas(caminho):
    w = wave.open(caminho)
    sr = w.getframerate()
    a = array.array("h")
    a.frombytes(w.readframes(w.getnframes()))
    n = int(len(a) / (sr * Q))
    passo = int(sr * Q)
    niv, agu = [], []
    for k in range(n):
        i0 = k * passo
        e = h = 0.0
        ant = a[i0 - 1] if i0 else a[0]
        for x in a[i0:i0 + passo]:
            e += x * x
            d = x - ant
            h += d * d
            ant = x
        niv.append(10 * math.log10(e / passo / 32768 ** 2 + 1e-12))
        agu.append(10 * math.log10(h / passo / 32768 ** 2 + 1e-12))
    return niv, agu


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--cravado", required=True)
    ap.add_argument("--aplicar", action="store_true")
    ap.add_argument("--max", type=float, default=0.15)
    ap.add_argument("--min", type=float, default=0.02)
    ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--abaixo-fim", type=float, default=30.0, help="dB abaixo da voz que ainda contam como fala no fim")
    ap.add_argument("--abaixo-ini", type=float, default=29.0, help="idem no começo")
    a = ap.parse_args()
    regs = json.load(open(os.path.join(a.cravado, "regioes.json")))
    niv, agu = curvas(os.path.join(a.cravado, "audio16k.wav"))
    n = len(niv)
    dentro = [k for r in regs for k in range(int(r["ini"] / Q), min(n, int(r["fim"] / Q)))]
    vn = sorted(niv[k] for k in dentro)[int(len(dentro) * .90)]
    va = sorted(agu[k] for k in dentro)[int(len(dentro) * .90)]

    def corrida(t, sentido):
        d = a.abaixo_ini if sentido < 0 else a.abaixo_fim
        som = lambda k: 0 <= k < n and (niv[k] > vn - d or agu[k] > va - d)
        # quadros de som contínuo a partir da borda, para fora (sentido -1 = antes do início, +1 = depois do fim)
        k = int(math.floor(t / Q)) - 1 if sentido < 0 else int(math.ceil(t / Q))
        c = 0
        while som(k) and c * Q <= 0.6:
            c += 1
            k += sentido
        return c * Q

    F = a.fps
    linhas = [f"conferir_bordas · voz {vn:.1f} dB (agudos {va:.1f}) · fala = até {a.abaixo_fim:.0f} dB abaixo no fim, {a.abaixo_ini:.0f} no começo · abre de {a.min:.2f} a {a.max:.2f} s"]
    novo = [dict(r) for r in regs]
    abertas = apontadas = 0
    for i, r in enumerate(regs):
        antes, depois = corrida(r["ini"], -1), corrida(r["fim"], +1)
        notas = []
        for nome, c, chave in (("começo", antes, "ini"), ("fim", depois, "fim")):
            if c < a.min:
                continue
            if c <= a.max:
                if chave == "ini":
                    alvo = math.floor((r["ini"] - c) * F + 1e-6) / F
                    lim = regs[i - 1]["fim"] if i and regs[i - 1]["fim"] <= r["ini"] else 0.0
                    alvo = max(alvo, lim)
                else:
                    alvo = math.ceil((r["fim"] + c) * F - 1e-6) / F
                    lim = regs[i + 1]["ini"] if i + 1 < len(regs) and regs[i + 1]["ini"] >= r["fim"] else 1e9
                    alvo = min(alvo, lim)
                novo[i][chave] = round(alvo, 4)
                notas.append(f"{nome}: {c * 1000:.0f} ms de som fora -> abre para {alvo:.3f}")
                abertas += 1
            else:
                notas.append(f"{nome}: {c * 1000:.0f} ms de som fora (longo: respiração, vizinha ou final abandonado?) -> OUVIR")
                apontadas += 1
        if notas:
            linhas.append(f"R{r['id']:02d} (origem R{r['origem']:02d}) [{r['ini']:.2f}-{r['fim']:.2f}] " + " | ".join(notas) + f"  | {r['texto']}")
    linhas.append(f"{abertas} borda(s) aberta(s) · {apontadas} para ouvir · {len(regs)} trechos")
    open(os.path.join(a.cravado, "BORDAS.txt"), "w").write("\n".join(linhas) + "\n")
    print("\n".join(linhas))
    if a.aplicar and abertas:
        dest = os.path.join(a.cravado, "regioes.json")
        shutil.copyfile(dest, os.path.join(a.cravado, "regioes-antes-bordas.json"))
        json.dump(novo, open(dest, "w"), ensure_ascii=False, indent=1)
        print(f"gravado: {dest} (anterior em regioes-antes-bordas.json)")


if __name__ == "__main__":
    main()
