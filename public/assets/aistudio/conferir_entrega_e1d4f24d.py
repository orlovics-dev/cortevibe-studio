#!/usr/bin/env python3
"""Editron · conferir_entrega.py (4.5.11) — confere o MP4 final ANTES da entrega. Reprova o vídeo vazio.

Rodado obrigatoriamente pelo finalizar_cartoon.py (Cartoon 3D, Modelo Forte e estilos) e pelo mix.py (2D). Também pode
ser rodado à mão em qualquer vídeo:
  python3 -I <skill>/scripts/conferir_entrega.py <video.mp4> [--voz voz.mp3] [--sem-legenda] [--sem-audio]

REPROVA (código de saída 3, motivo em português) se:
  1. não houver faixa de áudio, ou o áudio estiver mudo;
  2. a duração do vídeo diferir da voz em mais de 0,5 s (só com --voz);
  3. mais de 10% dos quadros amostrados (1 por segundo) estiverem quase pretos ou quase de uma cor só;
  4. houver trecho congelado (imagem idêntica) por mais de 3 s;
  5. a legenda estiver ligada e a legenda amarela não aparecer em nenhum quadro amostrado;
  6. (5.0) a legenda mudar de altura: mais de 6 px de diferença em 2 ou mais quadros seguidos (medida a 2 quadros/s).
Sempre grava <video>_folha.jpg com 12 quadros do vídeo inteiro, para o agente OLHAR antes de entregar.
Reprovado: o arquivo é renomeado para <video>_REPROVADO.mp4 (para não ser entregue por engano), e o agente volta para a
etapa que falhou. Nunca entregar vídeo reprovado nem dizer que está pronto.
"""
import argparse, os, re, shutil, subprocess, sys

# limites (mudar só com teste): brilho médio 0–255 e desvio padrão do brilho no quadro
PRETO_BRILHO, UMA_COR_DESVIO, MAX_RUINS, CONGELADO_S, TOLERANCIA_S = 18, 6.0, 0.10, 3.0, 0.5
W, H = 180, 320  # tamanho da amostra (vertical); no horizontal, invertido


def achar(nome):
    for c in [os.environ.get("EDITRON_" + nome.upper())] + ([f"/opt/homebrew/opt/ffmpeg-full/bin/{nome}"] if sys.platform == "darwin" else []):
        if c and os.path.exists(c):
            return c
    return shutil.which(nome) or nome


FF, FP = achar("ffmpeg"), achar("ffprobe")


def sh(cmd, **kw):
    return subprocess.run(cmd, capture_output=True, **kw)


def duracao(p):
    r = sh([FP, "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], text=True).stdout.strip()
    try:
        return float(r)
    except ValueError:
        return 0.0


def amostras(video, larg, alt, rgb):
    """1 quadro por segundo, reduzido, em bytes crus (cinza ou RGB)."""
    fmt, bpp = ("rgb24", 3) if rgb else ("gray", 1)
    r = sh([FF, "-v", "error", "-i", video, "-vf", f"fps=1,scale={larg}:{alt}:flags=area", "-f", "rawvideo", "-pix_fmt", fmt, "-"])
    t = larg * alt * bpp
    return [r.stdout[i:i + t] for i in range(0, len(r.stdout) - t + 1, t)]


def media_desvio(buf):
    n = len(buf)
    s = sum(buf)
    m = s / n
    v = sum((x - m) ** 2 for x in buf[::3]) / len(buf[::3])  # desvio numa sub-amostra (rápido e suficiente)
    return m, v ** 0.5


def tem_legenda(buf, larg, alt):
    """Legenda do Editron (amarela #FFE039, ou branca no tema feminino, com contorno escuro): pixels de letra vizinhos de pixels
    escuros, na faixa de 18% a 80% da altura. Basta um quadro com legenda para passar."""
    amarelos = 0
    y0, y1 = int(alt * 0.18), int(alt * 0.80)
    for y in range(y0, y1):
        base = y * larg * 3
        for x in range(1, larg - 1):
            i = base + x * 3
            r, g, b = buf[i], buf[i + 1], buf[i + 2]
            amarelo = r > 200 and g > 170 and b < 120 and r - b > 110
            branco = r > 228 and g > 228 and b > 228  # 5.0: legenda branca do tema feminino (Reels gravado), também com contorno escuro
            if amarelo or branco:
                j = i + 3 * 2 if x + 2 < larg else i - 6
                k = i - 3 * 2 if x - 2 >= 0 else i + 6
                if min(buf[j] + buf[j + 1] + buf[j + 2], buf[k] + buf[k + 1] + buf[k + 2]) < 180:
                    amarelos += 1
    return amarelos >= 25


ALTURA_PX, LEG_FPS = 6.0, 2  # 5.0: a legenda nunca muda de altura (variação máxima, em px do vídeo)


def alturas_legenda(video, lw, lh):
    """5.0: mede a altura da legenda amarela (o meio entre a borda de cima das minúsculas e a linha de base, que não muda com acento ou perna de letra)
    em 2 quadros por segundo. Pixel de legenda = amarelo com contorno escuro a 3 px (o FFmpeg faz a máscara; o Python só soma
    as linhas). Devolve [(segundo, y em px do vídeo)] dos quadros com legenda."""
    ah = 960 if lh >= lw else 540
    esc = lh / ah
    am = "gt(r(X,Y),200)*gt(g(X,Y),165)*lt(b(X,Y),125)*gt(r(X,Y)-b(X,Y),105)"
    eh = lambda x: f"lt(r({x},Y)+g({x},Y)+b({x},Y),300)"
    ev = lambda y: f"lt(r(X,{y})+g(X,{y})+b(X,{y}),300)"
    mascara = f"{am}*({eh('X+4')}+{eh('X-4')}+{ev('Y+4')}+{ev('Y-4')})"
    filtro = (f"fps={LEG_FPS},scale=-2:{ah}:flags=area,format=rgb24,geq=r='255*gt({mascara},0)':g='0':b='0',"
              f"crop=iw*0.8:ih:iw*0.1:0,format=gray,scale=1:{ah}:flags=area")
    r = sh([FF, "-v", "error", "-i", video, "-vf", filtro, "-f", "rawvideo", "-pix_fmt", "gray", "-"])
    buf, out = r.stdout, []
    y0, y1 = int(ah * 0.15), int(ah * 0.85)
    for k in range(len(buf) // ah):
        col = buf[k * ah:(k + 1) * ah]
        pico = max(col[y0:y1]) if y1 > y0 else 0
        if pico < 3:  # menos de ~1% da linha com letra amarela contornada: sem legenda neste quadro
            continue
        if sum(col[y0:y1]) < 30:  # linha fraca (entrando, saindo ou muito curta): não mede
            continue
        # a máscara pega as bordas das letras: a borda de cima das minúsculas e a linha de base são os dois picos da linha.
        # O meio entre eles não muda com acento, maiúscula ou perna de letra (p, g, q).
        p1 = max(range(y0, y1), key=lambda y: col[y])
        viz = [y for y in range(max(y0, p1 - int(36 / esc)), min(y1, p1 + int(36 / esc) + 1)) if abs(y - p1) >= int(10 / esc)]
        if not viz:
            continue
        p2 = max(viz, key=lambda y: col[y])
        if col[p2] < 0.3 * col[p1]:
            continue
        out.append((k / LEG_FPS, esc * ((p1 + p2) / 2 + 0.5)))
    return out


def conferir_altura(medidas):
    """Erro se a legenda muda de altura: mais de ALTURA_PX em relação à altura mais comum."""
    if len(medidas) < 3:
        return None, []
    ys = sorted(y for _, y in medidas)
    base = ys[len(ys) // 2]
    fora = [(t, y) for t, y in medidas if ALTURA_PX < abs(y - base) < 400]
    # um quadro isolado fora (entrada/saída da linha, transição) não conta: só 2 ou mais quadros seguidos
    seguidos, ant = [], None
    for t, y in fora:
        if ant is not None and abs(t - ant[0] - 1 / LEG_FPS) < 1e-6:
            seguidos += [ant, (t, y)] if not seguidos or seguidos[-1] != ant else [(t, y)]
        ant = (t, y)
    return base, seguidos


def conferir(video, voz=None, legenda=True, audio=True, congelado=True, audio_minimo=-45.0):
    """Devolve (erros, avisos, folha). Erros = reprovado."""
    erros, avisos = [], []
    if not os.path.exists(video):
        return [f"o vídeo {video} não existe"], avisos, None
    tipos = sh([FP, "-v", "error", "-show_entries", "stream=codec_type,width,height", "-of", "csv=p=0", video], text=True).stdout.split()
    wh = next((t.split(",")[1:3] for t in tipos if t.startswith("video")), None)
    if not wh:
        return ["o arquivo não tem imagem (nenhuma faixa de vídeo)"], avisos, None
    lw, lh = int(wh[0]), int(wh[1])
    larg, alt = (W, H) if lh >= lw else (H, W)
    D = duracao(video)
    # 1 e 2: áudio e duração
    if audio:
        if not any(t.startswith("audio") for t in tipos):
            erros.append("o vídeo saiu SEM faixa de áudio (a voz não entrou). Volte para a finalização.")
        else:
            vol = re.findall(r"mean_volume: (-?[\d.]+) dB", sh([FF, "-hide_banner", "-i", video, "-vn", "-af", "volumedetect", "-f", "null", "-"], text=True).stderr)
            if not vol or float(vol[-1]) < audio_minimo:
                erros.append(f"o áudio está mudo ou quase (volume médio {vol[-1] if vol else '?'} dB). Volte para a finalização e confira a voz.")
    if voz:
        Dv = duracao(voz)
        if Dv and abs(D - Dv) > TOLERANCIA_S:
            erros.append(f"a duração do vídeo ({D:.2f} s) difere da voz ({Dv:.2f} s) em {abs(D - Dv):.2f} s (o limite é 0,5 s). "
                         "Volte para o plano de cenas: o total de quadros tem de ser a duração da voz.")
    # 3: quadros vazios (quase pretos ou quase de uma cor só)
    cinza = amostras(video, larg, alt, False)
    if not cinza:
        erros.append("não consegui ler nenhum quadro do vídeo (arquivo corrompido?). Volte para o render.")
    else:
        ruins = []
        for s, buf in enumerate(cinza):
            m, d = media_desvio(buf)
            if m < PRETO_BRILHO or d < UMA_COR_DESVIO:
                ruins.append(f"{s}s ({'quase preto' if m < PRETO_BRILHO else 'uma cor só'})")
        if len(ruins) > MAX_RUINS * len(cinza):
            erros.append(f"{len(ruins)} de {len(cinza)} quadros amostrados estão vazios (quase pretos ou de uma cor só): {', '.join(ruins[:8])}"
                         f"{'…' if len(ruins) > 8 else ''}. O vídeo está sem cenas. Volte para o render das cenas (quadro do estilo, folha e render); "
                         "se o render sai preto, o navegador não está desenhando (veja a referência 17).")
        elif ruins:
            avisos.append(f"quadros vazios isolados: {', '.join(ruins)} (abaixo de 10%, olhe na folha)")
    # 4: congelado
    fz = "" if not congelado else sh([FF, "-hide_banner", "-i", video, "-vf", f"freezedetect=n=0.001:d={CONGELADO_S}", "-an", "-f", "null", "-"], text=True).stderr
    inicios = re.findall(r"freeze_start: ([\d.]+)", fz)
    if inicios:
        erros.append(f"imagem congelada por mais de {CONGELADO_S:g} s a partir de {', '.join(f'{float(x):.1f} s' for x in inicios[:5])}. "
                     "Volte para o render: falta cena ou movimento nesse trecho.")
    # 5: legenda
    if legenda and cinza:
        cores = amostras(video, larg, alt, True)
        if not any(tem_legenda(b, larg, alt) for b in cores):
            erros.append("a legenda está ligada, mas não aparece em nenhum quadro amostrado. Volte para a finalização (legenda) e confira o work/words.json.")
        else:
            base, desvios = conferir_altura(alturas_legenda(video, lw, lh))
            if desvios:
                vistos = sorted({round(t, 1): y for t, y in desvios}.items())
                erros.append(f"a legenda muda de altura (a altura dela é y≈{base:.0f}; a regra é uma posição só, variação até {ALTURA_PX:g} px): "
                             + ", ".join(f"{t:.1f} s em y≈{y:.0f}" for t, y in vistos[:8]) + ("…" if len(vistos) > 8 else "")
                             + ". Volte para a finalização: a legenda fica numa altura só, ancorada no centro da linha; quem sai da faixa é o personagem.")
            elif base is not None:
                avisos.append(f"altura da legenda: y≈{base:.0f} no vídeo inteiro (OK)")
    # folha de 12 quadros
    folha = os.path.splitext(video)[0] + "_folha.jpg"
    passo = max(D / 12.0, 0.04)
    grade = f"fps=1/{passo:.4f},scale={'240:-1' if lh >= lw else '400:-1'},tile={'6x2' if lh >= lw else '4x3'}"
    sh([FF, "-v", "error", "-y", "-i", video, "-vf", grade, "-frames:v", "1", "-q:v", "3", folha])
    return erros, avisos, (folha if os.path.exists(folha) else None)


def reprovar(video, erros):
    """Tira o arquivo do caminho de entrega e explica o motivo."""
    novo = os.path.splitext(video)[0] + "_REPROVADO.mp4"
    try:
        os.replace(video, novo)
    except OSError:
        novo = video
    print("\nCONFERÊNCIA DA ENTREGA: REPROVADO. NÃO ENTREGAR este vídeo nem dizer que está pronto.")
    for e in erros:
        print(f"- {e}")
    print(f"O arquivo foi renomeado para {os.path.basename(novo)}. Explique à pessoa o problema em português simples, volte para a etapa "
          "indicada e corrija. Se não conseguir resolver, pare e peça ajuda: contato@editronpro.com (com um print do erro, o sistema e a etapa).")
    return novo


def main():
    ap = argparse.ArgumentParser(description="Confere o MP4 final antes da entrega (reprova vídeo vazio, mudo, congelado ou sem legenda).")
    ap.add_argument("video")
    ap.add_argument("--voz", default=None, help="a voz usada: a duração do vídeo tem de bater (até 0,5 s)")
    ap.add_argument("--sem-legenda", action="store_true", help="só quando a legenda foi desligada a pedido da pessoa")
    ap.add_argument("--sem-audio", action="store_true", help="só para vídeo mudo de propósito (carrossel)")
    ap.add_argument("--sem-congelado", action="store_true", help="não confere imagem parada (formatos do Remotion com pausas de propósito)")
    ap.add_argument("--sem-renomear", action="store_true", help="5.0: só relata (usado pelo diretor.mjs, que dá o veredito); sem isto, o vídeo reprovado vira _REPROVADO.mp4")
    ap.add_argument("--audio-minimo", type=float, default=-45.0, help="volume médio mínimo em dB (padrão −45; o render de teste da instalação, só com efeitos suaves e sem voz, usa −60)")
    a = ap.parse_args()
    erros, avisos, folha = conferir(os.path.abspath(a.video), a.voz, not a.sem_legenda, not a.sem_audio, not a.sem_congelado, a.audio_minimo)
    for x in avisos:
        print("aviso: " + x)
    if folha:
        print(f"folha de 12 quadros: {folha} (OLHE antes de entregar: cenas, personagens e legenda)")
    if erros:
        if a.sem_renomear:
            print("CONFERÊNCIA DA ENTREGA: REPROVADO")
            for e in erros:
                print(f"- {e}")
        else:
            reprovar(os.path.abspath(a.video), erros)
        sys.exit(3)
    print("CONFERÊNCIA DA ENTREGA: OK (imagem com cenas" + ("" if a.sem_congelado else ", sem congelar") + ("" if a.sem_audio else ", áudio com som") +
          (", duração certa" if a.voz else "") + ("" if a.sem_legenda else ", legenda presente") + ")")


if __name__ == "__main__":
    main()
