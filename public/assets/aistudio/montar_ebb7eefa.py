#!/usr/bin/env python3
"""Editron · montar.py — monta a fala a partir dos trechos escolhidos.

Uso (padrão, com cortes cravados — rode cravar.py antes):
  python3 -I montar.py --regioes CRAVADO/regioes.json --saida PASTA [--fonte-nome IMG.MOV] [--correcoes correcoes.json]
Uso (sem cravar, só quando não houver audio16k.wav):
  python3 -I montar.py --regioes PASTA/regioes.json --saida PASTA --descartar 3,11,24
         [--fonte-nome IMG.MOV] [--margem-in 0.06] [--margem-out 0.08] [--correcoes correcoes.json]
         [--ajustes ajustes.json]

O agente decide QUAIS trechos descartar (tentativas abandonadas, retomadas) lendo regioes.txt;
o script faz o resto, sem o agente reescrever código:
  CORTES.csv       decisões (manter/descartar) com tempos de fonte e de montagem
  montagem.json    [{id, src:[ini,fim], mont:[ini,fim], texto, cravado?}]
  segments.ts      export SEGS para Remotion (o mesmo conteúdo)
  montagem16k.wav  áudio montado para retranscrever e conferir (se audio16k.wav existir)
correcoes.json (opcional): {"id": "texto corrigido"} — corrige só o texto (nomes, termos), nunca o áudio.
ajustes.json (opcional, gerado por reinicios.py): {"id": {"ini": s, "fim": s}} — muda onde o trecho começa/termina
(ex.: pular um falso começo interno). Rode reinicios.py SEMPRE antes de montar.
Trechos vindos do cravar.py já trazem margem, descartes e ajustes (ids novos): a margem padrão vira 0 e
--descartar/--ajustes são recusados, para não aplicar ids antigos em trechos novos. correcoes.json usa os ids de
CRAVADO/regioes.txt.
"""
import argparse, json, os, subprocess, sys


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--regioes", required=True)
    ap.add_argument("--saida", required=True)
    ap.add_argument("--descartar", default="")
    ap.add_argument("--fonte-nome", default="fonte")
    ap.add_argument("--margem-in", type=float)
    ap.add_argument("--margem-out", type=float)
    ap.add_argument("--correcoes")
    ap.add_argument("--ajustes")
    a = ap.parse_args()
    regs = json.load(open(a.regioes))
    cravado = bool(regs) and bool(regs[0].get("cravado"))
    if cravado and (a.descartar.strip() or a.ajustes):
        print("trechos cravados: descartes e ajustes já foram aplicados no cravar.py (com os ids da análise).")
        print("Para mudar um corte, edite o ajustes.json da análise e rode o cravar.py de novo.")
        return 2
    padrao = (0.0, 0.0) if cravado else (0.06, 0.08)
    a.margem_in = padrao[0] if a.margem_in is None else a.margem_in
    a.margem_out = padrao[1] if a.margem_out is None else a.margem_out
    fj = os.path.join(os.path.dirname(a.regioes), "fonte.json")
    dur = json.load(open(fj))["duracao_s"] if os.path.exists(fj) else float("inf")
    drop = {int(x) for x in a.descartar.split(",") if x.strip()}
    fix = {int(k): v for k, v in json.load(open(a.correcoes)).items()} if a.correcoes else {}
    adj = {int(k): v for k, v in json.load(open(a.ajustes)).items()} if a.ajustes else {}
    rows = ["id,arquivo_fonte,inicio_fonte_s,fim_fonte_s_exclusivo,decisao,motivo_ou_texto,velocidade,inicio_montagem_s,fim_montagem_s,escuta_revisada"]
    segs, acc = [], 0.0
    for r in regs:
        i = r["id"]
        s, e = adj.get(i, {}).get("ini", r["ini"]), adj.get(i, {}).get("fim", r["fim"])
        t = fix.get(i, r.get("texto", ""))
        if i in drop:
            rows.append(f'R{i:02d},{a.fonte_nome},{s:.3f},{e:.3f},descartar,"{t}",1.0,,,pendente')
            continue
        s0, s1 = max(0.0, s - a.margem_in), min(dur, e + a.margem_out)
        d = s1 - s0
        segs.append({"id": i, "src": [round(s0, 4), round(s1, 4)], "mont": [round(acc, 4), round(acc + d, 4)], "texto": t})
        if cravado:
            segs[-1]["cravado"] = True
        rows.append(f'R{i:02d},{a.fonte_nome},{s0:.3f},{s1:.3f},manter,"{t}",1.0,{acc:.3f},{acc + d:.3f},pendente')
        acc += d
    os.makedirs(a.saida, exist_ok=True)
    open(os.path.join(a.saida, "CORTES.csv"), "w").write("\n".join(rows) + "\n")
    json.dump(segs, open(os.path.join(a.saida, "montagem.json"), "w"), ensure_ascii=False, indent=1)
    with open(os.path.join(a.saida, "segments.ts"), "w") as fh:
        fh.write("// Gerado por scripts/montar.py — tempos em segundos (fonte e montagem).\n")
        fh.write("export const SEGS = " + json.dumps([{"id": x["id"], "src": x["src"], "mont": x["mont"], "text": x["texto"]} for x in segs], ensure_ascii=False, indent=1) + " as const;\n")
    wav = os.path.join(os.path.dirname(a.regioes), "audio16k.wav")
    if os.path.exists(wav) and segs:
        fc = "".join(f"[0:a]atrim={x['src'][0]}:{x['src'][1]},asetpts=PTS-STARTPTS,afade=t=in:d=0.008,afade=t=out:st={x['src'][1]-x['src'][0]-0.012:.3f}:d=0.012[a{k}];" for k, x in enumerate(segs))
        fc += "".join(f"[a{k}]" for k in range(len(segs))) + f"concat=n={len(segs)}:v=0:a=1[o]"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-filter_complex", fc, "-map", "[o]", os.path.join(a.saida, "montagem16k.wav")], check=True)
    print(f"{len(segs)} trechos mantidos, {len(drop)} descartados · montagem {acc:.2f}s · margem {a.margem_in:.2f}/{a.margem_out:.2f}"
          + (" (cravados)" if cravado else " (sem cravar: rode cravar.py para tirar os respiros)") + f" · arquivos em {a.saida}")


if __name__ == "__main__":
    sys.exit(main())
