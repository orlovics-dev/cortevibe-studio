#!/usr/bin/env python3
"""Editron · base.py — gera a base da fala (base.mp4) a partir da montagem, com cada corte preso ao quadro.

Uso (depois de montar.py):
  python3 -I base.py --fonte VIDEO --montagem PASTA/montagem.json --saida public/projeto/base.mp4
         [--velocidade 1.0] [--fps 30]

--fonte: o proxy SDR da análise (proxy.mov/.mp4) quando a fonte for HDR (fonte.json diz "hdr": true); senão o
vídeo original. Fonte HDR direta é recusada (as cores sairiam lavadas).
Passos:
  1. intermediário com fps exato e áudio PCM 48 kHz (PASTA/intermediario-<fps>fps.mov, reaproveitado quando a
     montagem muda). Celular grava a ~29,97 fps variável: cortar direto dele faz a imagem atrasar em relação à
     voz depois de muitos cortes;
  2. cada trecho cortado no mesmo quadro no vídeo e na amostra correspondente no áudio (sem deriva);
  3. concatena; aplica a velocidade com o tom preservado (atempo), uma única vez;
  4. H.264 + AAC, com as cores marcadas como bt709.
Gera também PASTA/montagem-base.json (ao lado do montagem.json): os mesmos trechos com "mont" no tempo da base (velocidade já
aplicada). Use esse arquivo no legendas.py, no medir_respiros.py e nos tempos das cenas.
Requer ffmpeg/ffprobe (testado com 9.0.2; 7.0 ou mais nova recomendada).
"""
import argparse, json, os, re, subprocess, sys, tempfile


def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)


def ffmpeg_maior():
    m = re.search(r"ffmpeg version n?(\d+)", run(["ffmpeg", "-version"]).stdout)
    return int(m.group(1)) if m else 0


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--fonte", required=True)
    ap.add_argument("--montagem", required=True)
    ap.add_argument("--saida", required=True)
    ap.add_argument("--velocidade", type=float, default=1.0)
    ap.add_argument("--fps", type=int, default=30)
    a = ap.parse_args()
    FPS, VEL, SR = a.fps, a.velocidade, 48000
    if not (0.5 <= VEL <= 2.0):
        print("--velocidade entre 0,5 e 2,0")
        return 2
    cor = run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=color_transfer", "-of", "csv=p=0", a.fonte]).stdout
    # o iPhone grava dados extras (Dolby Vision) e o ffprobe devolve "arib-std-b67," com vírgula: comparar por pedaço
    if {"arib-std-b67", "smpte2084"} & {p.strip() for p in cor.replace("\n", ",").split(",")}:
        print("fonte HDR: use o proxy SDR que o analisar.py criou (proxy.mov/.mp4 na pasta da análise)")
        return 2
    segs = json.load(open(a.montagem))
    if not segs:
        print("montagem vazia")
        return 2

    pasta = os.path.dirname(os.path.abspath(a.montagem))
    inter = os.path.join(pasta, f"intermediario-{FPS}fps.mov")
    marca = inter + ".fonte"
    origem = f"{os.path.abspath(a.fonte)}|{os.path.getsize(a.fonte)}|{os.path.getmtime(a.fonte)}"
    if not (os.path.exists(inter) and os.path.exists(marca) and open(marca).read() == origem):
        print(f"intermediário {FPS} fps (uma vez por fonte)…")
        r = run(["ffmpeg", "-v", "error", "-y", "-i", a.fonte, "-map", "0:v:0", "-map", "0:a:0", "-vf", f"fps={FPS}", "-c:v", "libx264", "-preset", "veryfast",
                 "-crf", "14", "-pix_fmt", "yuv420p", "-c:a", "pcm_s16le", "-ar", str(SR), inter])
        if r.returncode:
            print(r.stderr[-800:])
            return 1
        open(marca, "w").write(origem)

    parts, ins, out, t = [], [], [], 0.0
    for n, s in enumerate(segs):
        A, B = round(s["src"][0] * FPS), round(s["src"][1] * FPS)
        if B <= A:
            continue
        d = (B - A) / FPS
        parts.append(f"[0:v]trim=start_frame={A}:end_frame={B},setpts=PTS-STARTPTS[v{n}];")
        parts.append(f"[0:a]atrim=start_sample={A * SR // FPS}:end_sample={B * SR // FPS},asetpts=PTS-STARTPTS,"
                     f"afade=t=in:d=0.004,afade=t=out:st={d - 0.004:.4f}:d=0.004[a{n}];")
        ins.append(f"[v{n}][a{n}]")
        item = dict(s)
        item["src"] = [round(A / FPS, 4), round(B / FPS, 4)]
        item["mont"] = [round(t, 4), round(t + d / VEL, 4)]
        out.append(item)
        t += d / VEL
    fc = "".join(parts) + "".join(ins) + f"concat=n={len(ins)}:v=1:a=1[vc][ac];"
    if abs(VEL - 1.0) > 1e-6:
        fc += f"[vc]setpts=(PTS-STARTPTS)/{VEL},fps={FPS}[vo];[ac]atempo={VEL},aresample={SR}[ao]"
    else:
        fc += f"[vc]fps={FPS}[vo];[ac]aresample={SR}[ao]"

    os.makedirs(os.path.dirname(os.path.abspath(a.saida)), exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        filtro = os.path.join(tmp, "filtro.txt")
        open(filtro, "w").write(fc)
        opcao = ["-/filter_complex", filtro] if ffmpeg_maior() >= 7 else ["-filter_complex_script", filtro]
        r = run(["ffmpeg", "-v", "error", "-y", "-i", inter] + opcao + ["-map", "[vo]", "-map", "[ao]", "-c:v", "libx264", "-preset", "medium",
                 "-crf", "15", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
                 "-c:a", "aac", "-b:a", "320k", "-movflags", "+faststart", a.saida])
    if r.returncode:
        print(r.stderr[-800:])
        return 1
    mb = os.path.join(pasta, "montagem-base.json")
    json.dump(out, open(mb, "w"), ensure_ascii=False, indent=1)
    print(f"base {a.saida} · {t:.2f} s · {len(out)} trechos · {VEL:g}× · tempos em {mb}")
    print(f"próximo: python3 -I medir_respiros.py --video {a.saida} --montagem {mb}")


if __name__ == "__main__":
    sys.exit(main())
