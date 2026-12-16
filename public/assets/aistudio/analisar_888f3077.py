#!/usr/bin/env python3
"""Editron · analisar.py — diagnóstico da fonte + proxy SDR + pausas + transcrição por trecho.

Uso:
  python3 -I analisar.py --fonte VIDEO --saida PASTA [--modelo ggml-small.bin] [--idioma pt]
                         [--limiar -35] [--min-pausa 0.35] [--prompt "nomes, marcas"]

Gera em PASTA (nada é impresso além de um resumo curto — economia de contexto):
  fonte.json        dados técnicos (duração, resolução, fps, HDR, rotação)
  proxy.mov|.mp4    só se a fonte for HDR (HLG/PQ): cópia SDR bt709 para o motor
  audio16k.wav      áudio mono 16 kHz para análise
  regioes.json      trechos de fala [{id, ini, fim, texto}] (fim exclusivo, segundos da fonte)
  regioes.txt       a mesma lista, uma linha por trecho (para leitura rápida)

Requer: ffmpeg/ffprobe. Transcrição: whisper-cli (whisper.cpp) + modelo multilíngue (opcional).
Sem transcritor, regioes.json sai sem texto e o agente transcreve por outro meio autorizado.
"""
import argparse, json, os, re, shutil, subprocess, sys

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


def run(cmd, **kw):
    return subprocess.run(cmd, capture_output=True, text=True, **kw)


def probe(path):
    r = run(["ffprobe", "-v", "error", "-print_format", "json", "-show_format", "-show_streams", path])
    d = json.loads(r.stdout)
    v = next((s for s in d["streams"] if s.get("codec_type") == "video"), {})
    rot = 0
    for sd in v.get("side_data_list", []) or []:
        if "rotation" in sd:
            rot = int(sd["rotation"])
    w, h = v.get("width"), v.get("height")
    if abs(rot) == 90 and w and h:
        w, h = h, w
    fps = v.get("avg_frame_rate", "0/1")
    try:
        n, dd = fps.split("/")
        fps = round(float(n) / float(dd), 3)
    except Exception:
        fps = None
    trc = v.get("color_transfer", "")
    return {
        "arquivo": os.path.basename(path),
        "duracao_s": round(float(d["format"]["duration"]), 3),
        "largura": w,
        "altura": h,
        "fps": fps,
        "codec": v.get("codec_name"),
        "transferencia": trc,
        "hdr": trc in ("arib-std-b67", "smpte2084"),
        "rotacao": rot,
    }


def make_proxy(src, out_dir):
    filters = run(["ffmpeg", "-hide_banner", "-filters"]).stdout
    if " zscale " in filters:
        out = os.path.join(out_dir, "proxy.mp4")
        vf = "zscale=t=linear:npl=203,format=gbrpf32le,zscale=p=bt709,tonemap=mobius:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p,scale='if(gte(iw,ih),min(1920,iw),-2)':'if(gte(iw,ih),-2,min(1920,ih))'"  # lado maior ≤ 1920 (vertical ou horizontal)
        r = run(["ffmpeg", "-v", "error", "-y", "-i", src, "-vf", vf, "-c:v", "libx264", "-crf", "16", "-preset", "fast", "-c:a", "aac", "-b:a", "256k", out])
        return out if r.returncode == 0 else None
    if shutil.which("avconvert"):  # macOS: conversão HDR→SDR da própria Apple
        out = os.path.join(out_dir, "proxy.mov")
        r = run(["avconvert", "--preset", "Preset1920x1080", "--source", src, "--output", out, "--replace"])  # o preset limita o lado maior a 1920 e respeita a orientação
        return out if r.returncode == 0 else None
    return None


def silences(wav, limiar, min_pausa):
    r = run(["ffmpeg", "-i", wav, "-af", f"silencedetect=n={limiar}dB:d={min_pausa}", "-f", "null", "-"])
    ts = re.findall(r"silence_(start|end): ([\d.]+)", r.stderr)
    pairs, cur = [], None
    for kind, val in ts:
        if kind == "start":
            cur = float(val)
        elif cur is not None:
            pairs.append((cur, float(val)))
            cur = None
    if cur is not None:
        pairs.append((cur, None))
    return pairs


def find_model(arg):
    for p in [arg, os.environ.get("EDITRON_WHISPER_MODEL")] + COMMON_MODELS:
        if p and os.path.exists(p):
            return p
    return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--fonte", required=True)
    ap.add_argument("--saida", required=True)
    ap.add_argument("--modelo")
    ap.add_argument("--idioma", default="pt")
    ap.add_argument("--limiar", type=float, default=-35)
    ap.add_argument("--min-pausa", type=float, default=0.35)
    ap.add_argument("--prompt", default="")
    a = ap.parse_args()
    os.makedirs(a.saida, exist_ok=True)

    info = probe(a.fonte)
    if info["hdr"]:
        px = make_proxy(a.fonte, a.saida)
        info["proxy_sdr"] = os.path.basename(px) if px else None
    json.dump(info, open(os.path.join(a.saida, "fonte.json"), "w"), ensure_ascii=False, indent=1)

    wav = os.path.join(a.saida, "audio16k.wav")
    run(["ffmpeg", "-v", "error", "-y", "-i", a.fonte, "-vn", "-ar", "16000", "-ac", "1", wav], check=True)

    sil = silences(wav, a.limiar, a.min_pausa)
    dur = info["duracao_s"]
    regs, prev = [], 0.0
    for s, e in sil:
        if s - prev > 0.15:
            regs.append([prev, s])
        prev = e if e is not None else dur
    if dur - prev > 0.15:
        regs.append([prev, dur])

    model = find_model(a.modelo)
    whisper = find_whisper()
    tmp = os.path.join(a.saida, "_trecho.wav")
    out = []
    for i, (s, e) in enumerate(regs):
        texto = ""
        if model and whisper:
            run(["ffmpeg", "-v", "error", "-y", "-ss", f"{max(0, s - 0.15):.3f}", "-to", f"{e + 0.15:.3f}", "-i", wav, "-af", "apad=pad_dur=0.4", tmp])
            cmd = [whisper, "-m", model, "-f", tmp, "-l", a.idioma, "-np", "-nt"]
            if a.prompt:
                cmd += ["--prompt", a.prompt]
            texto = " ".join(run(cmd).stdout.split())
        out.append({"id": i, "ini": round(s, 3), "fim": round(e, 3), "texto": texto})
    if os.path.exists(tmp):
        os.remove(tmp)
    json.dump(out, open(os.path.join(a.saida, "regioes.json"), "w"), ensure_ascii=False, indent=1)
    with open(os.path.join(a.saida, "regioes.txt"), "w") as fh:
        for r in out:
            fh.write(f"R{r['id']:02d} [{r['ini']:7.2f}-{r['fim']:7.2f}] {r['texto']}\n")

    falado = sum(r["fim"] - r["ini"] for r in out)
    print(f"fonte {info['arquivo']}: {dur:.2f}s {info['largura']}x{info['altura']} {info['fps']}fps HDR={info['hdr']} rot={info['rotacao']}")
    if info["hdr"]:
        print(f"proxy SDR: {info.get('proxy_sdr') or 'NÃO GERADO (sem zscale/avconvert)'}")
    print(f"{len(out)} trechos de fala, {falado:.1f}s falados, {len(sil)} pausas >= {a.min_pausa}s · transcrição: {'sim' if model and whisper else 'não — falta ' + ('whisper-cli' if not whisper else 'o modelo ggml-small.bin') + ' (ver references/02-preparacao.md, passo Transcrição, ou rode scripts/diagnostico.mjs)'}")
    print(f"leia: {os.path.join(a.saida, 'regioes.txt')}")


if __name__ == "__main__":
    sys.exit(main())
