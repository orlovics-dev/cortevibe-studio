#!/usr/bin/env python3
"""Editron · plano_cenas.py (4.5.15) — o PLANO DE CENAS do vídeo animado: um arquivo só, PLANO-DE-CENAS.md, na pasta do vídeo.

Vale para todos os modelos do cardápio (03, 04, Forte 01 e 05–08, silhueta 09, palito 10, 2D 02, Pincel 11, Impasto 12, Aquarela 13, Caneta 14, Tinta 15 e Xilogravura 16) e para os dois modos (normal e
econômico). No 11 (Pincel 1, 4.5.16) o formato é o mesmo, com três regras a mais: a coluna cenário começa com "lápis:" ou
"pastel:", a linha da virada tem a palavra "virada" (o pastel só entra dali em diante) e o plano 1 diz que o desenho já está
avançado ("já desenhado"); e o vídeo (voz + 2 s) fica entre 52 e 58 s, ou a pessoa decide antes (render_pincel.mjs --duracao-aceita). É a tabela que o modelo forte escreve e que a execução segue plano por plano, sem mudar cenas, cenários nem ordem.

Colunas: nº | início–fim | frase | cenário | o que aparece | tipo de plano | câmera

  python3 -I <skill>/scripts/plano_cenas.py montar  <pasta>   cria o PLANO-DE-CENAS.md com os cortes já marcados pela voz
                                                              (um plano a cada 2–3 s, cortando ~0,1 s antes da 1ª palavra
                                                              da frase) e a coluna "frase" preenchida; o resto é da direção.
                                                              --refazer reescreve um plano que já existe.
  python3 -I <skill>/scripts/plano_cenas.py conferir <pasta>  confere as regras de direção (4.5.15: também cena repetida, câmera
                                                              repetida, personagem parado e plano sem ação), conta planos e cenários e escreve o
                                                              resumo no alto do arquivo. Saída 0 = pode pedir a aprovação.
  python3 -I <skill>/scripts/plano_cenas.py folha <pasta>     a folha de quadros: um quadro do meio de cada plano (pelo
                                                              catalogo/quadro.mjs), com o nº, o tempo, a frase e o que o plano
                                                              pede embaixo, para conferir contra o plano -> work/folha_planos.jpg
  python3 -I <skill>/scripts/plano_cenas.py imagem <pasta>    a tabela em imagem (work/plano_cenas.png), que o aprovar.py usa

A aprovação do plano é a etapa "plano" do aprovar.py; se o arquivo mudar depois, a aprovação cai e os renders param.
"""
import json, math, os, re, subprocess, sys, unicodedata

ARQ = "PLANO-DE-CENAS.md"
AQUI = os.path.dirname(os.path.abspath(__file__))


def eh_pincel(pasta):
    """o vídeo é do 11 (Pincel 1)? pelo work/escolha.json do cardápio ou pelo motor na pasta (p5.brush)"""
    try:
        if json.load(open(os.path.join(pasta, "work", "escolha.json"), encoding="utf-8")).get("motor") == "pincel":
            return True
    except Exception:
        pass
    idx = os.path.join(pasta, "web", "index.html")
    return os.path.exists(idx) and "p5.brush" in open(idx, encoding="utf-8", errors="ignore").read()


def conferir_pincel(pasta, planos, dur):
    """4.5.16 · as regras próprias do Pincel 1 no plano"""
    falhas = []
    sem_tipo = [p["n"] for p in planos if not re.match(r"^(lapis|pastel)\b", sem(p["cenario"]))]
    if sem_tipo:
        falhas.append(f"{'plano' if len(sem_tipo) == 1 else 'planos'} {_lista(sem_tipo)}: no Pincel 1 a coluna cenário começa com \"lápis:\" ou \"pastel:\" "
                      "(ex.: \"lápis: palácio\"). Lápis no gancho e na história; pastel da virada ao fim.")
    vir = [k for k, p in enumerate(planos) if "virada" in sem(" ".join([p["cenario"], p["aparece"], p["camera"]]))]
    if not vir:
        falhas.append("falta marcar a VIRADA: escreva \"virada\" na linha em que o desenho a lápis ganha cor (o pastel entra dali em diante)")
    else:
        antes = [p["n"] for p in planos[:vir[0]] if sem(p["cenario"]).startswith("pastel")]
        if antes:
            falhas.append(f"{'plano' if len(antes) == 1 else 'planos'} {_lista(antes)}: pastel antes da virada (plano {planos[vir[0]]['n']}). A cor entra na virada, não antes: troque por lápis.")
    if planos and not re.search(r"\bja\b.{0,40}(desenhad|tracad|avancad|pront|inteir|complet)", sem(planos[0]["aparece"])):
        falhas.append("plano 1 (o primeiro quadro): o desenho tem de abrir JÁ AVANÇADO, com o personagem e o objeto principal na tela. Escreva isso "
                      "na linha (ex.: \"o rei já desenhado, segurando o anel, o lápis terminando a coroa\"). Proibido abrir com a tela quase vazia "
                      "ou com o lápis começando um traço.")
    if dur:
        total = dur + 2
        aceita = None
        try:
            aceita = json.load(open(os.path.join(pasta, "work", "duracao_aceita.json"), encoding="utf-8"))
        except Exception:
            pass
        if (total < 52 or total > 58) and not (aceita and abs(aceita.get("total", 0) - total) < 0.5):
            falhas.append(f"DURAÇÃO FORA DO ALVO: o vídeo vai ter {total:.1f} s (voz {dur:.1f} s + 2 s); o alvo do Pincel 1 é de 52 a 58 s. PARE e avise "
                          "a pessoa antes de seguir: " + ("dá para encurtar as pausas longas ou acelerar a voz em 5 a 8%" if total > 58 else "dá para regravar mais devagar, com pausas, ou seguir assim") +
                          ". Nunca corte texto sozinho. Se ela decidir seguir assim: node render_pincel.mjs --duracao-aceita \"palavras dela\" (na pasta do vídeo).")
    return falhas
TIPOS = {"geral": "geral", "aberto": "geral", "plano geral": "geral", "medio": "médio", "médio": "médio", "plano medio": "médio",
         "close": "close", "close no rosto": "close", "primeiro plano": "close", "detalhe": "detalhe", "objeto": "detalhe",
         "objeto em destaque": "detalhe", "diagrama": "diagrama", "mecanismo": "diagrama", "mapa": "diagrama"}
CAMERA_PARADA = {"parada", "parado", "fixa", "fixo", "nenhum", "nenhuma", "estatica", "estática", "-"}
VAZIO = ("paisagem vazia", "cenario vazio", "cenário vazio", "so o cenario", "só o cenário", "so a paisagem", "só a paisagem", "nada")
CAB = ["nº", "início–fim", "frase", "cenário", "o que aparece", "tipo de plano", "câmera"]


def sem(t):
    return "".join(c for c in unicodedata.normalize("NFD", str(t or "")) if unicodedata.category(c) != "Mn").lower().strip()


def ler_voz(pasta):
    w = os.path.join(pasta, "work", "words.json")
    p = os.path.join(pasta, "work", "phrases.json")
    palavras = []
    if os.path.exists(w):
        j = json.load(open(w, encoding="utf-8"))
        j = j if isinstance(j, list) else j.get("words", [])
        for x in j:
            palavras.append((x[0], float(x[1]), float(x[2])) if isinstance(x, list) else (x.get("w") or x.get("word") or x.get("text"), float(x.get("s", x.get("start"))), float(x.get("e", x.get("end")))))
    frases, dur = [], None
    if os.path.exists(p):
        j = json.load(open(p, encoding="utf-8"))
        frases = [(f["text"], float(f["s"]), float(f["e"])) for f in j.get("phrases", [])]
        dur = j.get("duration")
    if dur is None and palavras:
        dur = palavras[-1][2] + 0.3
    return palavras, frases, dur


def montar(pasta, refazer=False):
    destino = os.path.join(pasta, ARQ)
    if os.path.exists(destino) and not refazer:
        sys.exit(f"plano_cenas.py: {ARQ} já existe (use --refazer para começar de novo; a aprovação do plano cai).")
    palavras, frases, dur = ler_voz(pasta)
    if not frases:
        sys.exit("plano_cenas.py: falta o work/phrases.json (rode o tempos.py antes).")
    # 1) um trecho por frase; frase longa vira 2 ou 3 planos, cortados no começo de uma palavra
    blocos = []
    for i, (txt, s, e) in enumerate(frases):
        fim = frases[i + 1][1] if i + 1 < len(frases) else dur
        ws = [w for w in palavras if s - 0.05 <= w[1] < fim - 0.05] or [(txt, s, e)]
        d = fim - s
        k = 1  # a divisão das frases longas (nenhum plano acima de 3 s) é feita logo abaixo, no passo 1b
        if k == 1:
            blocos.append([s, " ".join(w[0] for w in ws)])
            continue
        alvo = [s + d * j / k for j in range(1, k)]
        cortes, usados = [], set()
        for a in alvo:
            cand = [(abs(w[1] - a), n) for n, w in enumerate(ws) if n > 0 and n not in usados and w[1] - s >= 1.2 and fim - w[1] >= 1.2]
            if cand:
                n = min(cand)[1]; usados.add(n); cortes.append(n)
        cortes = sorted(cortes)
        pedacos = [0] + cortes + [len(ws)]
        for a, b in zip(pedacos, pedacos[1:]):
            if a < b:
                blocos.append([ws[a][1], " ".join(w[0] for w in ws[a:b])])
    # 1b) nenhum trecho acima de 3 s: divide de novo, numa palavra perto do meio (cada parte com pelo menos 0,8 s)
    for _ in range(40):
        mudou = False
        for i, (s0, txt) in enumerate(blocos):
            fim = blocos[i + 1][0] if i + 1 < len(blocos) else dur
            if fim - s0 <= 3.0:
                continue
            ws = [w for w in palavras if s0 - 0.01 <= w[1] < fim - 0.01]
            meio = (s0 + fim) / 2
            LIGA = {"e", "de", "da", "do", "que", "a", "o", "as", "os", "um", "uma", "em", "no", "na", "com", "por", "para", "pra", "se", "mas"}
            nota = lambda n: abs(ws[n][1] - meio) - (0.6 if re.search(r"[,;:.!?]$", ws[n - 1][0]) else 0) + (0.5 if sem(ws[n - 1][0]) in LIGA else 0)
            cand = [(nota(n), n) for n, w in enumerate(ws) if n > 0 and w[1] - s0 >= 0.8 and fim - w[1] >= 0.8]  # corta depois de vírgula; nunca depois de "e", "de", "que"…
            if not cand:
                continue
            n = min(cand)[1]
            blocos[i:i + 1] = [[s0, " ".join(w[0] for w in ws[:n])], [ws[n][1], " ".join(w[0] for w in ws[n:])]]
            mudou = True
            break
        if not mudou:
            break
    # 2) trecho curto demais (< 1 s) junta com o seguinte (se a soma não passar de 3 s)
    juntos = []
    for b in blocos:
        prox = blocos[blocos.index(b) + 1][0] if blocos.index(b) + 1 < len(blocos) else dur
        if juntos and (b[0] - juntos[-1][0]) < 1.0 and prox - juntos[-1][0] <= 3.0:
            juntos[-1][1] += " " + b[1]
        else:
            juntos.append(b)
    # 2b) (4.5.18) o primeiro plano começa em 0: se ele ficar com menos de 1 s até o seguinte, junta com o seguinte (se couber em 3 s)
    while len(juntos) > 1:
        prox = juntos[2][0] if len(juntos) > 2 else dur
        if juntos[1][0] < 1.0 and prox <= 3.0:
            juntos[0][1] += " " + juntos[1][1]; del juntos[1]
        elif juntos[1][0] < 1.0:  # não cabe junto: refaz o corte entre os dois, numa palavra boa (depois de vírgula, nunca depois de "a", "de", "que"), com 1 s ou mais em cada lado
            ws = [w for w in palavras if -0.01 <= w[1] < prox - 0.01]
            LIGA = {"e", "de", "da", "do", "que", "a", "o", "as", "os", "um", "uma", "em", "no", "na", "com", "por", "para", "pra", "se", "mas"}
            meio = prox / 2
            cand = [(abs(w[1] - meio) - (0.8 if re.search(r"[,;:.!?]$", ws[n - 1][0]) else 0) + (1.0 if sem(ws[n - 1][0]) in LIGA else 0) + (0.7 if sem(w[0]) in {"de", "da", "do", "das", "dos"} else 0), n) for n, w in enumerate(ws) if n > 0 and w[1] >= 1.0 and prox - w[1] >= 1.0]
            if not cand:
                break
            k = min(cand)[1]
            juntos[0] = [juntos[0][0], " ".join(w[0] for w in ws[:k])]; juntos[1] = [ws[k][1], " ".join(w[0] for w in ws[k:])]
            break
        else:
            break
    # 3) o corte entra ~0,1 s antes da primeira palavra; o primeiro plano começa em 0 e o último vai até o fim da voz
    linhas = []
    for n, (s, txt) in enumerate(juntos):
        ini = 0.0 if n == 0 else max(round(s - 0.12, 2), linhas[-1][0] + 0.5)
        linhas.append([ini, txt])
    tabela = []
    for n, (ini, txt) in enumerate(linhas):
        fim = linhas[n + 1][0] if n + 1 < len(linhas) else round(dur, 2)
        tabela.append(f"| {n + 1} | {ini:.2f}–{fim:.2f} | {txt.replace('|', '/')} |  |  |  |  |")
    # 4.5.18: nos modelos que desenham por tempo (12 a 16) o vídeo tem voz + 2 s: a linha do fecho já vem pronta (câmera andando, sem fala)
    try:
        mot = json.load(open(os.path.join(pasta, "work", "escolha.json"), encoding="utf-8")).get("motor")
    except Exception:
        mot = None
    if mot in ("impasto", "aquarela", "caneta", "tinta", "xilogravura", "silhueta-viajante", "silhueta-forte", "pincel-2", "musical"):
        tabela.append(f"| {len(linhas) + 1} | {dur:.2f}–{dur + 2:.2f} | (fecho, sem fala) |  |  |  |  |")
    cab = f"""# Plano de cenas

Resumo: (rode `plano_cenas.py conferir`: ele escreve aqui quantos planos e quantos cenários)
Voz: {dur:.2f} s · Modo: (normal ou econômico, do meu-perfil.md)

## Direção (o que cada plano precisa ter)
- Um plano novo a cada 2–3 s (nunca acima de 3 s), cortando ~0,1 s antes da frase (os tempos abaixo já vêm assim; pode dividir um plano em dois).
- Cada frase ilustrada LITERALMENTE: o que a frase diz aparece na tela (frase abstrata: metáfora visual, close no rosto ou diagrama).
- Close no rosto na emoção e quando a frase fala com "você". Objeto importante em destaque (tipo "detalhe").
- Cenário novo a cada mudança de ato (do mito para a vida de hoje, de um lugar para outro), aberto com um plano geral.
- Nenhuma cena vazia: plano sem personagem só com o objeto ou a ação da frase. Poses e câmera variando de um plano para o outro.
- Gancho no 1º segundo: a AÇÃO já acontecendo e o objeto principal na tela. Fecho visual no último plano.
- Tipo de plano: geral, médio, close, detalhe ou diagrama. Câmera: aproxima, afasta, lateral, sobe, desce, segue (nunca parada).
__PINCEL__
## Gancho (3 ideias, a usada marcada)
1.
2.
3.

## Planos

| {' | '.join(CAB)} |
| --- | --- | --- | --- | --- | --- | --- |
"""
    extra = ("- PINCEL 1: na coluna cenário, \"lápis: <lugar>\" (gancho e história) ou \"pastel: <lugar>\" (da virada ao fim); a palavra \"virada\" na linha "
             "em que o lápis ganha cor (antes dela, só lápis); plano 1 com o desenho já avançado (\"já desenhado\"); vídeo (voz + 2 s) de 52 a 58 s.\n") if eh_pincel(pasta) else ""
    cab = cab.replace("__PINCEL__", extra)
    open(destino, "w", encoding="utf-8").write(cab + "\n".join(tabela) + "\n")
    print(f"{ARQ} criado: {len(tabela)} planos com os cortes da voz ({dur:.1f} s). Preencha cenário, o que aparece, tipo e câmera de cada um.")


def resumo_plano(pasta):
    """a "impressão digital" do plano: só as linhas da tabela (o resumo, o gancho e as notas podem mudar sem derrubar a aprovação)"""
    import hashlib
    caminho = os.path.join(pasta, ARQ)
    if not os.path.exists(caminho):
        return None
    linhas = [l.strip() for l in open(caminho, encoding="utf-8").read().splitlines() if re.match(r"^\|\s*\d+\s*\|", l.strip())]
    return hashlib.sha256("\n".join(linhas).encode("utf-8")).hexdigest()


def num(t):
    return float(str(t).replace(",", "."))


def ler(pasta):
    """devolve (planos, texto). Cada plano: dict com n, ini, fim, frase, cenario, aparece, tipo, camera"""
    caminho = os.path.join(pasta, ARQ)
    if not os.path.exists(caminho):
        return None, ""
    texto = open(caminho, encoding="utf-8").read()
    planos = []
    for linha in texto.splitlines():
        if not linha.strip().startswith("|"):
            continue
        c = [x.strip() for x in linha.strip().strip("|").split("|")]
        if len(c) < 7 or not re.match(r"^\d+$", c[0]):
            continue
        m = re.match(r"^\s*(\d+(?:[.,]\d+)?)\s*(?:–|—|-|a|até)\s*(\d+(?:[.,]\d+)?)\s*s?\s*$", c[1])
        planos.append({"n": int(c[0]), "ini": num(m.group(1)) if m else None, "fim": num(m.group(2)) if m else None, "tempo": c[1],
                       "frase": c[2], "cenario": c[3], "aparece": c[4], "tipo": TIPOS.get(sem(c[5]), c[5].strip()), "tipo_bruto": c[5], "camera": c[6]})
    return planos, texto


# ---------- 4.5.15: as quatro conferências de direção (cena repetida, câmera repetida, personagem parado, plano sem ação) ----------
LIGA = set("a o as os um uma uns umas de da do das dos e em no na nos nas com para pra pro por pelo pela ao aos que se seu sua seus suas "
           "ele ela eles elas mais mesmo mesma ja so muito outro outra la ali aqui sobre entre ate".split())
# o mesmo movimento de câmera: a primeira palavra-chave que aparece na coluna "câmera"
CAMERAS = ["aproxim", "afast", "recu", "avanc", "lateral", "pan", "sobe", "subindo", "desce", "descendo", "segue", "seguindo", "gir", "orbit",
           "zoom", "travelling", "inclin", "treme", "corre junto"]
PARADO = re.compile(r"\b(parad[oa]s?|estatic[oa]s?|imovel|imoveis|posando|em pe olhando|de pe olhando|so olhando|apenas olhando|olhando para a camera|"
                    r"olhando pra camera|olhando para camera|olha para a camera|olha pra camera|encarando a camera|olhando para frente|olhando pra frente|"
                    r"olhando para o nada|olhando o nada|sem fazer nada|em pe sem)\b")
EXPRESSAO = re.compile(r"\b(medo|raiva|furi|alivi|ri\b|rindo|riso|risad|sorri|chor|lagrim|triste|tristeza|alegr|feliz|felicidade|surpres|espant|"
                       r"susto|assust|arregal|suad|ofeg|apavor|pavor|desesper|preocup|tens[oa]|nervos|cansa|exaust|esforc|suor|suando|dor\b|sofr|determin|decidid|"
                       r"concentr|pensativ|serio|seria|franz|sobrancelha|olhos fechados|fecha os olhos|boquiabert|boca aberta|grit|orgulh|vergonh|culpa|"
                       r"saudade|esperanc|emocion|comovid|aflit|angusti|calm[oa]|sereno|serena|paz\b|desconfi|duvid|ironi|debochad|irritad|bravo|brava|"
                       r"amor|apaixon|ternura|encantad|maravilh|admirad|confus|perplex|ansios|ansiedade|choque|chocad|horroriz)")
# verbos de ação (as ações dos motores e as mais comuns), aceitos em qualquer forma: empurra, empurrando, empurrou…
# (palavra terminada em "=" vale só inteira: "cai=" pega "cai", mas não "caixa")
ACOES = ("empurr carreg corr anda andou ande caminh cai= caind caiu queda despenc apont ajoelh sent comemor pens alcanc golpe oferec "
         "sobe= sobem= subi sub desc abr abert fech segur entreg leva= levam= levou= levand levar= pux jog atir lanc arremess cav constru escrev le= lendo mostr toc ergu "
         "levant agach grit chor rindo ri= sorri acen abrac beij danc nad rem naveg salt pul escal trabalh cozinh lut fog fug persegu entra "
         "entrou sai= saind saem chega cheg partiu= vir gir rol desliz quebr explod brilh acend apag balanc ondul chov cresc aparec surg sum "
         "despont avanc recu voa voo voand dispar galop cavalg puxa bate bat chut soc agarr arrast derrub destr rasg cort pint plant colh "
         "dorm acord bebe beb come= comeu= comend telefon lig digit fal convers discut discurs ensin estud exib ameac atac defend proteg "
         "escond procur busc encontr acha achando desenh grav tir peg solt larg guard bota coloc pousa pousou derram ench esvazi afund "
         "flutu nasc morr enterr ilumin queim incend esper espia espiand observ examin tremul agit sacud estend apert cumpriment conta "
         "contand ouv escut assist mir dispara ganh perd venc pag compr vend troc rez ora= orand medit sonh imagin lembr cham avis vai= vao= foi= vem= vinha= volt deit estic congel rach conhec reconhec "
         "afast aproxim recu empin ajud salv voltam= passa= passam= passou= atravess cruz vir= vira= pisc treme mergulh "
         "naufrag afund boi rema= remand acolh carinh embal levam= traz= trouxe= puxam= empurram= fogem= correm= gesticul dobr inclin").split()
ACAO_RE = re.compile(r"\b(" + "|".join(a[:-1] + r"\b" if a.endswith("=") else a + r"\w*" for a in ACOES) + r")")
GERUNDIO = re.compile(r"\b\w{3,}(ando|endo|indo)\b")
GERUNDIO_PARADO = {"olhando", "parando", "estando", "ficando", "sendo", "tendo", "posando", "encarando", "querendo", "podendo", "devendo"}


def _palavras(t):
    return [w for w in re.findall(r"[a-z0-9]+", sem(t)) if w not in LIGA]


def _parecido(a, b):
    """parte das palavras (sem acento, sem maiúsculas, sem palavras de ligação) que as duas descrições têm em comum"""
    A, B = set(_palavras(a)), set(_palavras(b))
    if not A or not B:
        return 0.0
    return len(A & B) / max(len(A), len(B))


def _camera(c):
    k = sem(c)
    achadas = [(k.find(x), x) for x in CAMERAS if x in k]
    return min(achadas)[1] if achadas else k


def _tem_acao(t, olhar=True):
    k = sem(t)
    if ACAO_RE.search(k):
        return True
    for g in GERUNDIO.finditer(k):
        if g.group(0) not in GERUNDIO_PARADO:
            return True
    # "olhando para o mar" conta; "olhando para a câmera" ou "em pé olhando" não
    if re.search(r"\b(maos? n[ao]s?|ao vento|no vento|de um passo|da um passo|dao um passo|em disparada|em chamas|pegando fogo)\b", k):
        return True
    return olhar and bool(re.search(r"\bolh\w* (para|pra|pro|o|a|os|as|ao) (?!camera|frente|nada)\w+", k))


def _lista(nums):
    nums = [str(x) for x in nums]
    return nums[0] if len(nums) == 1 else ", ".join(nums[:-1]) + " e " + nums[-1]


def conferir_direcao(planos):
    """as quatro conferências da 4.5.15; devolve a lista de falhas (uma por problema), com os nºs dos planos e o que fazer"""
    falhas = []
    n = len(planos)
    # a) cena repetida: duas linhas seguidas quase iguais (80% ou mais das palavras); a mesma descrição em mais de 2 planos
    feitos = set()
    for i in range(n):
        if i in feitos or not planos[i]["aparece"]:
            continue
        grupo = [j for j in range(n) if planos[j]["aparece"] and _parecido(planos[i]["aparece"], planos[j]["aparece"]) >= 0.8]
        seguidos = [j for j in grupo if j + 1 in grupo or j - 1 in grupo]
        if len(grupo) > 2 or seguidos:
            feitos.update(grupo)
            nums = [planos[j]["n"] for j in grupo]
            falhas.append(f"planos {_lista(nums)}: a mesma cena se repete (\"{planos[i]['aparece'][:60]}\"). Cada plano tem de mostrar "
                          "uma coisa nova: deixe essa cena em um plano só e troque a ação, o ângulo ou o lugar nos outros.")
    # b) câmera repetida: o mesmo movimento em mais de 3 planos seguidos
    i = 0
    while i < n:
        k = _camera(planos[i]["camera"]) if planos[i]["camera"] else ""
        j = i
        while j + 1 < n and k and planos[j + 1]["camera"] and _camera(planos[j + 1]["camera"]) == k:
            j += 1
        if k and j - i + 1 > 3:
            falhas.append(f"planos {planos[i]['n']} a {planos[j]['n']}: a câmera faz o mesmo movimento (\"{planos[i]['camera'][:30]}\") em "
                          f"{j - i + 1} planos seguidos. No máximo 3 seguidos: alterne aproxima, afasta, lateral, sobe, desce e segue.")
        i = j + 1
    # c) personagem parado (fora do close) e close sem expressão
    # só nos planos de gente (geral e médio): no detalhe, "a pedra parada" é o objeto, não o personagem
    parados = [p["n"] for p in planos if p["aparece"] and p["tipo"] in ("geral", "médio") and PARADO.search(sem(p["aparece"]))]
    if parados:
        falhas.append(f"{'plano' if len(parados) == 1 else 'planos'} {_lista(parados)}: personagem parado (em pé, olhando, posando). "
                      "Dê uma ação a ele (empurra, corre, aponta, senta, ergue algo…) ou, se a frase pede só emoção, faça um close com a expressão.")
    # aceita a expressão ou um gesto (mão, punho, dedo, braço) ou uma ação ("reconhecendo a espada"); ajuste de 22/11 (Teseu e reel 41)
    sem_exp = [p["n"] for p in planos if p["aparece"] and p["tipo"] == "close" and not EXPRESSAO.search(sem(p["aparece"]))
               and not re.search(r"\b(mao|maos|punho|dedo|dedos|braco|bracos|labio|labios|mandibula)\b", sem(p["aparece"])) and not _tem_acao(p["aparece"], olhar=False)]
    if sem_exp:
        falhas.append(f"{'close do plano' if len(sem_exp) == 1 else 'closes dos planos'} {_lista(sem_exp)}: escreva a expressão do rosto "
                      "(medo, raiva, alívio, riso, choro, cansaço, surpresa…): o close existe para mostrar a emoção da frase. Se o close é de um objeto, "
                      "o tipo é detalhe.")
    # d) plano geral ou médio sem nenhum verbo de ação
    # exceção: o plano geral que abre um cenário novo pode só apresentar o lugar (ajuste de 22/11: o plano 4 do Sísifo aprovado,
    # "a montanha inteira, Sísifo pequeno no pé da encosta", reprovava)
    abre = {p["n"] for k, p in enumerate(planos) if p["tipo"] == "geral" and (k == 0 or sem(p["cenario"]) != sem(planos[k - 1]["cenario"]))}
    sem_acao = [p["n"] for p in planos if p["tipo"] in ("geral", "médio") and p["aparece"] and p["n"] not in abre
                and not _tem_acao(p["aparece"]) and not PARADO.search(sem(p["aparece"]))]
    # tolerância (ajuste de 22/11, reels 41 e 42 do titular): um plano de passagem sem verbo de vez em quando passa; reprova quando
    # vêm dois seguidos ou quando passam de 1 em cada 4 planos
    pos = {p["n"]: k for k, p in enumerate(planos)}
    seguidos = any(pos[b] - pos[a] == 1 for a, b in zip(sem_acao, sem_acao[1:]))
    if sem_acao and (seguidos or len(sem_acao) * 4 > n):
        falhas.append(f"{'plano' if len(sem_acao) == 1 else 'planos'} {_lista(sem_acao)} (geral ou médio): não acontece nada. Escreva a ação, "
                      "quem faz o quê (empurra a pedra, corre, cai, aponta, abre a porta…), ou algo se mexendo na cena (a onda quebra, o barco avança).")
    return falhas


def conferir(pasta, escrever=True, silencioso=False):
    planos, texto = ler(pasta)
    falhas, avisos = [], []
    if planos is None:
        return False, [f"falta o {ARQ} (rode: plano_cenas.py montar <pasta>)"], [], {}
    if not planos:
        return False, [f"o {ARQ} não tem a tabela de planos (| nº | início–fim | frase | cenário | o que aparece | tipo de plano | câmera |)"], [], {}
    _, _, dur = ler_voz(pasta)
    for p in planos:
        if p["ini"] is None:
            falhas.append(f"plano {p['n']}: tempo \"{p['tempo']}\" fora do formato início–fim (ex.: 0.00–2.40)")
        vaz = [nome for k, nome in (("frase", "frase"), ("cenario", "cenário"), ("aparece", "o que aparece"), ("tipo_bruto", "tipo"), ("camera", "câmera")) if not p[k]]
        if vaz:
            falhas.append(f"plano {p['n']}: falta {', '.join(vaz)}")
        if p["tipo_bruto"] and p["tipo"] not in ("geral", "médio", "close", "detalhe", "diagrama"):
            falhas.append(f"plano {p['n']}: tipo \"{p['tipo_bruto']}\" (use geral, médio, close, detalhe ou diagrama)")
        if p["camera"] and sem(p["camera"]) in CAMERA_PARADA:
            falhas.append(f"plano {p['n']}: câmera parada (a câmera sempre se mexe: aproxima, afasta, lateral, sobe, desce, segue)")
        if p["aparece"] and (any(v in sem(p["aparece"]) for v in VAZIO) or len(p["aparece"].split()) < 4):
            falhas.append(f"plano {p['n']}: \"o que aparece\" vazio ou curto demais (descreva o personagem, a ação e o objeto da frase)")
    ok_t = [p for p in planos if p["ini"] is not None]
    if ok_t:
        if ok_t[0]["ini"] > 0.05:
            falhas.append("o primeiro plano tem de começar em 0")
        for a, b in zip(ok_t, ok_t[1:]):
            if abs(b["ini"] - a["fim"]) > 0.06:
                falhas.append(f"planos {a['n']} e {b['n']}: buraco ou sobra entre {a['fim']:.2f} e {b['ini']:.2f}")
        if dur and ok_t[-1]["fim"] < dur - 0.3:
            falhas.append(f"o último plano termina em {ok_t[-1]['fim']:.2f} s, antes do fim da voz ({dur:.2f} s)")
        for p in ok_t:
            d = p["fim"] - p["ini"]
            if d > 3.05:
                falhas.append(f"plano {p['n']}: {d:.2f} s (no máximo 3 s: a conferência do vídeo reprova acima disso; divida em dois planos)")
    total = (ok_t[-1]["fim"] if ok_t else dur) or 0
    cen = []
    pincel = eh_pincel(pasta)
    for p in planos:
        k = sem(p["cenario"])
        if pincel:  # no Pincel 1 o "lápis:" / "pastel:" é a técnica, não o lugar
            k = re.sub(r"^(lapis|pastel)\s*:?\s*", "", k)
        if k and k not in cen:
            cen.append(k)
    tipos = [p["tipo"] for p in planos]
    media = total / len(planos) if planos else 0
    por_min = len(planos) / total * 60 if total else 0
    if total > 15 and por_min < 15:
        falhas.append(f"poucos planos: {por_min:.0f} por minuto (média de {media:.1f} s); o mínimo é 15 por minuto, o ideal 20–30")
    if total > 30 and len(cen) < 2:
        falhas.append(f"um cenário só ({cen[0] if cen else '?'}) num vídeo de {total:.0f} s: cenário novo a cada mudança de ato")
    if total > 20 and "close" not in tipos:
        falhas.append("nenhum close no rosto: ponha close na emoção e nas frases com \"você\"")
    seq = 1
    for i in range(1, len(planos)):
        seq = seq + 1 if tipos[i] and tipos[i] == tipos[i - 1] else 1
        if seq == 4:
            run = planos[i - 3:i + 1]
            if not all(p["ini"] is not None and p["fim"] - p["ini"] <= 1.6 for p in run):
                falhas.append(f"planos {run[0]['n']}–{run[-1]['n']}: 4 planos seguidos do mesmo tipo ({tipos[i]}); alterne geral, médio, close e detalhe")
    for p in planos:
        if re.search(r"\bvoc[eê]\b", sem(p["frase"])) and p["tipo"] not in ("close", "médio", "detalhe"):
            avisos.append(f"plano {p['n']}: a frase fala com \"você\" e o plano é {p['tipo']} (close ou médio costuma funcionar melhor)")
    if planos and planos[0]["tipo"] == "close" and re.search(r"\b(parad[oa]|em pe olhando|olhando para a camera|so olhando)\b", sem(planos[0]["aparece"])):
        falhas.append("o gancho (plano 1) tem o personagem parado: abra com a AÇÃO já acontecendo e o objeto principal na tela")
    falhas += conferir_direcao(planos)
    if eh_pincel(pasta):
        falhas += conferir_pincel(pasta, planos, dur)
    res = {"planos": len(planos), "cenarios": len(cen), "lista_cenarios": cen, "media_s": round(media, 2), "por_minuto": round(por_min, 1),
           "close": tipos.count("close"), "geral": tipos.count("geral"), "medio": tipos.count("médio"), "detalhe": tipos.count("detalhe"), "diagrama": tipos.count("diagrama")}
    if escrever:
        linha = (f"Resumo: {res['planos']} planos · {res['cenarios']} cenários ({', '.join(cen)}) · média {media:.1f} s por plano · "
                 f"{por_min:.0f} planos por minuto · tipos: geral {res['geral']}, médio {res['medio']}, close {res['close']}, detalhe {res['detalhe']}, diagrama {res['diagrama']}")
        novo = re.sub(r"^Resumo:.*$", linha, texto, count=1, flags=re.M)
        if novo != texto:
            open(os.path.join(pasta, ARQ), "w", encoding="utf-8").write(novo)
    return not falhas, falhas, avisos, res


def _pil():
    try:
        import PIL  # noqa: F401
    except ImportError:
        if sys.flags.isolated and not os.environ.get("EDITRON_SEM_I"):
            os.environ["EDITRON_SEM_I"] = "1"
            extra = ["-E", "-P"] if sys.version_info >= (3, 11) else ["-E"]
            os.execv(sys.executable, [sys.executable, *extra, *sys.argv])
        sys.exit("plano_cenas.py: falta o Pillow (pip install pillow, com autorização da pessoa).")
    from PIL import Image, ImageDraw, ImageFont
    return Image, ImageDraw, ImageFont


FONTES = ["/System/Library/Fonts/Supplemental/Arial.ttf", "/Library/Fonts/Arial.ttf", "/System/Library/Fonts/Helvetica.ttc",
          "C:/Windows/Fonts/segoeui.ttf", "C:/Windows/Fonts/arial.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
          os.path.join(AQUI, "..", "biblioteca", "fontes", "Anton-Regular.ttf")]


def _fonte(ImageFont, tam):
    """fonte com acento (a padrão do Pillow não tem): a do sistema (Arial/Segoe/DejaVu) ou a Anton do pacote"""
    for f in FONTES:
        if os.path.exists(f):
            try:
                return ImageFont.truetype(f, tam)
            except Exception:
                pass
    return ImageFont.load_default()


def _quebrar(d, txt, F, larg):
    linhas, cur = [], ""
    for w in str(txt).split():
        t = (cur + " " + w).strip()
        if d.textlength(t, font=F) <= larg:
            cur = t
        else:
            if cur:
                linhas.append(cur)
            cur = w
    if cur:
        linhas.append(cur)
    return linhas or [""]


def imagem(pasta, saida=None):
    """a tabela do plano em imagem, para a pessoa ver no celular e aprovar"""
    Image, ImageDraw, ImageFont = _pil()
    planos, _ = ler(pasta)
    ok, falhas, avisos, res = conferir(pasta, escrever=True, silencioso=True)
    saida = saida or os.path.join(pasta, "work", "plano_cenas.png")
    larg = [50, 150, 380, 180, 560, 120, 170]
    cabecas = ["Nº", "INÍCIO–FIM", "FRASE", "CENÁRIO", "O QUE APARECE", "TIPO", "CÂMERA"]
    W = sum(larg) + 40
    F, FB = _fonte(ImageFont, 21), _fonte(ImageFont, 23)
    tmp = Image.new("RGB", (10, 10)); d = ImageDraw.Draw(tmp)
    linhas = []
    for p in planos:
        cel = [str(p["n"]), p["tempo"], p["frase"], p["cenario"], p["aparece"], p["tipo"], p["camera"]]
        q = [_quebrar(d, c, F, w - 16) for c, w in zip(cel, larg)]
        linhas.append((q, max(len(x) for x in q) * 27 + 14))
    topo = 120
    H = topo + 44 + sum(h for _, h in linhas) + 20
    im = Image.new("RGB", (W, H), (250, 250, 247)); d = ImageDraw.Draw(im)
    d.text((20, 18), "PLANO DE CENAS", font=_fonte(ImageFont, 34), fill=(20, 20, 20))
    d.text((20, 66), f"{res['planos']} planos · {res['cenarios']} cenários · média {res['media_s']:.1f} s · {res['por_minuto']:.0f} por minuto", font=FB, fill=(70, 70, 70))
    x = 20
    for c, w in zip(cabecas, larg):
        d.text((x + 8, topo + 10), c, font=FB, fill=(20, 20, 20)); x += w
    y = topo + 44
    for i, (q, h) in enumerate(linhas):
        if i % 2 == 0:
            d.rectangle([20, y, W - 20, y + h], fill=(236, 236, 230))
        x = 20
        for col, w in zip(q, larg):
            for k, t in enumerate(col):
                d.text((x + 8, y + 7 + k * 27), t, font=F, fill=(25, 25, 25))
            x += w
        y += h
    os.makedirs(os.path.dirname(saida), exist_ok=True)
    im.save(saida)
    return saida


def node_cmd():
    return "node"


def folha(pasta):
    """um quadro do meio de cada plano, com o que o plano pede embaixo: a folha conferida contra o plano"""
    Image, ImageDraw, ImageFont = _pil()
    planos, _ = ler(pasta)
    if not planos:
        sys.exit(f"plano_cenas.py: falta o {ARQ}.")
    meios = [round((p["ini"] + p["fim"]) / 2, 2) for p in planos if p["ini"] is not None]
    q = os.path.join(AQUI, "..", "modulos", "catalogo", "quadro.mjs")
    args = [node_cmd(), q, pasta, "--saida", "work/folha/p"]
    for t in meios:
        args += ["--t", str(t)]
    r = subprocess.run(args, capture_output=True, text=True)
    print((r.stdout or "").strip())
    if r.returncode != 0:
        sys.exit("plano_cenas.py: o quadro.mjs falhou: " + (r.stdout + r.stderr).strip()[-400:])
    tw, th, rod = 270, 480, 150
    C = min(6, len(planos))
    L = math.ceil(len(planos) / C)
    im = Image.new("RGB", (C * (tw + 8) + 8, L * (th + rod + 34) + 8), (18, 18, 18)); d = ImageDraw.Draw(im)
    F, FB = _fonte(ImageFont, 15), _fonte(ImageFont, 18)
    for i, (p, t) in enumerate(zip(planos, meios)):
        x = 8 + (i % C) * (tw + 8); y = 8 + (i // C) * (th + rod + 34)
        arq = os.path.join(pasta, "work", "folha", f"p-{t:.2f}.png")
        rot = f"{p['n']} · {p['tempo']} · {p['tipo']} · {p['cenario']}"
        while d.textlength(rot, font=FB) > tw - 4 and len(rot) > 8:  # o rótulo cabe na largura do quadro (não invade o vizinho)
            rot = rot[:-2].rstrip() + "…" if not rot.endswith("…") else rot[:-2] + "…"
        d.text((x, y + 4), rot, font=FB, fill=(255, 214, 0))
        if os.path.exists(arq):
            im.paste(Image.open(arq).convert("RGB").resize((tw, th)), (x, y + 28))
        yy = y + 32 + th
        for k, t2 in enumerate((_quebrar(d, "“" + p["frase"] + "”", F, tw)[:2] + _quebrar(d, "pede: " + p["aparece"], F, tw)[:4])):
            d.text((x, yy + k * 19), t2, font=F, fill=(235, 235, 235) if k < 2 else (170, 200, 255))
    saida = os.path.join(pasta, "work", "folha_planos.jpg")
    im.save(saida, quality=88)
    print(f"folha: {saida} ({len(planos)} planos). Confira cada quadro contra a linha do plano antes de pedir a aprovação.")


def main():
    a = sys.argv[1:]
    if len(a) < 2 or a[0] not in ("montar", "conferir", "folha", "imagem"):
        sys.exit(__doc__)
    cmd, pasta = a[0], a[1]
    if cmd == "montar":
        return montar(pasta, "--refazer" in a)
    if cmd == "imagem":
        print(imagem(pasta)); return
    if cmd == "folha":
        return folha(pasta)
    ok, falhas, avisos, res = conferir(pasta)
    if res:
        print(f"{res['planos']} planos · {res['cenarios']} cenários ({', '.join(res['lista_cenarios'])}) · média {res['media_s']:.1f} s · "
              f"{res['por_minuto']:.0f} por minuto · geral {res['geral']}, médio {res['medio']}, close {res['close']}, detalhe {res['detalhe']}, diagrama {res['diagrama']}")
    for x in avisos:
        print("  aviso: " + x)
    if ok:
        print("PLANO OK: mostre o plano na conversa (aprovar.py pedir plano) e espere o ok da pessoa (a única aprovação do vídeo).")
        return
    print("PLANO REPROVADO: corrija e confira de novo (sem perguntar à pessoa):")
    for x in falhas:
        print("  - " + x)
    sys.exit(1)


if __name__ == "__main__":
    main()
