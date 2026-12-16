#!/usr/bin/env python3
"""Editron · rostos.py — mede o rosto do apresentador em cada trecho de corte da base (4.0).

Uso (depois de base.py):
  python3 -I rostos.py --video public/projeto/base.mp4 --montagem PASTA/montagem-base.json --saida src/projeto/rosto.ts
         [--quadros-por-segundo 4] [--nome ROSTO]

Gera a tabela [início, fim, centro x, centro y, olhos y, largura, topo] (px do vídeo, segundos da base), uma linha por
trecho, com a mediana dos quadros amostrados. É o formato de `rostoPorTrechos(...)` (estilo EDITRON, cartao.tsx) e de
`ApresentadorMin` (Conteúdo Minimalista). O quadro só muda nos cortes, onde a imagem já muda: não persegue gestos.

Limites presos ao quadro real do corte (4.5.11): com velocidade (1,2×) os cortes da base caem entre quadros, e a base
(setpts + fps) arredonda para baixo até a metade e para cima acima dela. A tabela antiga trazia o tempo exato e a troca
("t >= início") arredondava sempre para cima: em metade dos cortes saía 1 quadro da cena nova com o enquadramento da
anterior (um tranco, "reenquadra torto"). Agora cada limite vai para o meio do quadro anterior ao primeiro quadro
novo, e qualquer busca "t >= início" acerta o quadro.

Só no macOS (Vision da Apple, rostos-mac.swift ao lado deste script; precisa do swift das Command Line Tools:
xcode-select --install). Em outro sistema, o script avisa e você mede à mão: abra um still de cada trecho e anote
o centro do rosto e a linha dos olhos (references/04-reels.md).
"""
import argparse, json, math, os, platform, shutil, subprocess, sys, tempfile

AQUI = os.path.dirname(os.path.abspath(__file__))
CACHE = os.path.expanduser("~/.cache/editron")


def run(cmd, **kw):
    return subprocess.run(cmd, capture_output=True, text=True, **kw)


def ferramenta_mac():
    """compila o rostos-mac.swift uma vez (cache em ~/.cache/editron); se não der, roda pelo interpretador"""
    if platform.system() != "Darwin":
        return None
    fonte = os.path.join(AQUI, "rostos-mac.swift")
    binario = os.path.join(CACHE, "rostos-mac")
    if os.path.exists(binario) and os.path.getmtime(binario) >= os.path.getmtime(fonte):
        return [binario]
    if shutil.which("swiftc"):
        os.makedirs(CACHE, exist_ok=True)
        if run(["swiftc", "-O", fonte, "-o", binario]).returncode == 0:
            return [binario]
    if shutil.which("swift"):
        return ["swift", fonte]
    return None


def exigir_mac():
    cmd = ferramenta_mac()
    if cmd:
        return cmd
    if platform.system() != "Darwin":
        sys.exit("rostos.py: a medição automática usa o Vision e só roda no macOS. Meça à mão: um still por trecho, "
                 "centro do rosto e linha dos olhos (ver references/04-reels.md).")
    sys.exit("rostos.py: falta o swift. Instale as Command Line Tools com: xcode-select --install")


def detectar(pasta, cmd):
    """{arquivo.jpg: [(cx, cy, olhos, topo, largura), ...]} do maior rosto para o menor"""
    r = run(cmd + [pasta])
    if r.returncode != 0:
        sys.exit("rostos.py: o Vision falhou: " + r.stderr.strip()[:300])
    out = {}
    for linha in r.stdout.splitlines():
        nome, *rs = linha.split()
        out[nome] = [] if not rs or rs[0] == "-" else [tuple(float(v) for v in x.split(",")) for x in rs]
    return out


def extrair(video, de, ate, fps, pasta, prefixo, largura=None):
    """quadros de [de, ate) a `fps` por segundo, em JPG; `largura` reduz a imagem (as medidas voltam na escala dela)"""
    if ate - de < 0.4:
        # 4.5: trecho curtíssimo (um "s" final separado pelo cravar.py) não gera quadro com fps=4 e o ffmpeg sai com erro;
        # usa um quadro só, do meio do trecho
        vf1 = f"scale={largura}:-2" if largura else "null"
        run(["ffmpeg", "-v", "error", "-y", "-ss", f"{(de + ate) / 2:.3f}", "-i", video, "-frames:v", "1", "-vf", vf1, "-q:v", "3",
             os.path.join(pasta, f"{prefixo}_0001.jpg")], check=True)
        return
    vf = f"fps={fps}" + (f",scale={largura}:-2" if largura else "")
    run(["ffmpeg", "-v", "error", "-y", "-ss", f"{de:.3f}", "-t", f"{max(0.05, ate - de):.3f}", "-i", video, "-vf", vf, "-q:v", "3",
         os.path.join(pasta, f"{prefixo}_%04d.jpg")], check=True)


def mediana(v):
    s = sorted(v)
    return s[len(s) // 2]


def main():
    ap = argparse.ArgumentParser(description="mede o rosto em cada trecho de corte da base (Vision, macOS)")
    ap.add_argument("--video", required=True)
    ap.add_argument("--montagem", required=True, help="montagem-base.json do base.py (trechos com \"mont\")")
    ap.add_argument("--saida", required=True, help="arquivo .ts com a tabela")
    ap.add_argument("--quadros-por-segundo", type=float, default=4)
    ap.add_argument("--nome", default="ROSTO")
    ap.add_argument("--fps", type=float, default=30, help="quadros por segundo da base (o base.py usa 30)")
    a = ap.parse_args()
    cmd = exigir_mac()
    trechos = [s.get("mont") or s.get("base") for s in json.load(open(a.montagem))]
    if not trechos or any(t is None for t in trechos):
        sys.exit("rostos.py: a montagem precisa ter \"mont\" (tempo da base) em cada trecho — use o montagem-base.json do base.py")
    tmp = tempfile.mkdtemp(prefix="editron-rostos-")
    try:
        for k, (de, ate) in enumerate(trechos):
            extrair(a.video, de + 0.04, ate - 0.04, a.quadros_por_segundo, tmp, f"t{k:03d}")
        achados = detectar(tmp, cmd)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    # primeiro quadro novo de cada corte, como a base mostra (ver o cabeçalho), menos meio quadro
    corte = lambda t: max(0.0, round((math.ceil(t * a.fps - 0.5 - 1e-6) - 0.5) / a.fps, 4))
    tabela, vazios = [], []
    for k, (de, ate) in enumerate(trechos):
        rs = [v[0] for n, v in sorted(achados.items()) if n.startswith(f"t{k:03d}_") and v]
        if not rs:
            vazios.append(k)
            if tabela:
                tabela.append([corte(de), corte(ate)] + tabela[-1][2:])
            continue
        cx, cy, olhos, topo, larg = (round(mediana([r[i] for r in rs])) for i in range(5))
        tabela.append([corte(de), corte(ate), cx, cy, olhos, larg, topo])
    if vazios:
        print(f"aviso: sem rosto nos trechos {vazios} — usei o trecho anterior; confira num still")
    os.makedirs(os.path.dirname(os.path.abspath(a.saida)), exist_ok=True)
    with open(a.saida, "w") as fh:
        fh.write("// Rosto por trecho de corte (scripts/rostos.py, Vision): mediana dos quadros de cada trecho.\n")
        fh.write("// [início, fim, centro x, centro y, olhos y, largura do rosto, topo do rosto] em px do vídeo, segundos da base.\n")
        fh.write(f"export const {a.nome}: [number, number, number, number, number, number, number][] = " + json.dumps(tabela) + ";\n")
    print(f"{len(tabela)} trechos medidos → {a.saida}")


if __name__ == "__main__":
    main()
