#!/usr/bin/env python3
"""Editron · legendas.py — gera captions.ts (legenda comum padrão Editron) sem escrever código à mão.

Uso (a partir da montagem; com base.py, use o montagem-base.json, que já está no tempo da base):
  python3 -I legendas.py --montagem PASTA/montagem-base.json --saida src/projeto/captions.ts
         [--especiais 5,14,26] [--max-palavras 5] [--max-letras 26] [--correcoes correcoes.json]
Uso (a partir de uma SRT já sincronizada com o vídeo final):
  python3 -I legendas.py --srt arquivo.srt --saida src/projeto/captions.ts [--correcoes c.json]

--especiais: ids de trechos que viram momento-chave (texto 3D) — ficam fora da legenda comum.
correcoes.json: {"termo errado": "termo certo", ...} aplicado só ao texto.
Tempo por palavra = distribuição por peso de letras dentro do trecho (mais estável que
timestamps por palavra de reconhecedores locais).
Blocos de UMA linha: até 5 palavras e ~26 caracteres (cabe numa linha na legenda padrão), quebrando após
pontuação e sem terminar bloco em palavra de ligação ("de", "que", "com"...) nem separar pares ("Estados Unidos",
"Nova York", número + palavra como "10 anos", nome + sobrenome em PARES). Duas linhas = leitura demais.
Saída: export CAPTIONS: {from, to, text}[] em segundos da montagem.
"""
import argparse, json, re, sys


LIGA = {"a", "o", "as", "os", "e", "de", "do", "da", "dos", "das", "em", "no", "na", "nos", "nas", "um", "uma",
        "que", "com", "para", "pra", "por", "pelo", "pela", "se", "ao", "à", "seu", "sua", "seus", "suas", "meu", "minha", "te", "me",
        "mais", "muito", "num", "numa", "esse", "essa", "esses", "essas", "este", "esta", "algum", "alguma", "mas", "porque", "quando", "como",
        "ou", "nem", "sem", "pro", "pros", "aos", "às", "eu", "ele", "ela", "lhe", "aquele", "aquela"}


# pares que nunca se separam entre dois blocos (acrescente nomes do projeto, ex.: ("maria", "silva"))
PARES = {("estados", "unidos"), ("nova", "york"), ("nova", "iorque"), ("são", "paulo"), ("rio", "de"), ("de", "janeiro"),
         ("profissional", "liberal"), ("redes", "sociais"), ("top", "10"), ("top", "50"), ("top", "100")}


def _par(a, b):
    a, b = re.sub(r"\W", "", a.lower()), re.sub(r"\W", "", b.lower())
    return (a, b) in PARES or (a.isdigit() and b.isalpha()) or (b.isdigit() and a in {"anos", "top", "século", "nº", "número", "r"})


def _limpa(w):
    return re.sub(r"\W", "", w.lower())


def _custo(g, ultimo, maxw, maxc):
    texto = " ".join(g)
    if len(g) > maxw or (len(texto) > maxc and len(g) > 1):
        return 1e9
    c = 40 + 0.4 * (len(texto) - min(18, maxc - 6)) ** 2
    if not ultimo and _limpa(g[-1]) in LIGA:
        c += 5000  # nunca terminar em conectivo solto ("… liberdade e")
    if len(g) == 1 and not ultimo:
        c += 300  # palavra sozinha só no fim da frase
    return c


def chunks(words, maxw, maxc=26):
    """Corta por frase (pontuação) e, dentro dela, escolhe os cortes de menor custo: pedaços equilibrados,
    nunca terminando em conectivo nem separando pares."""
    frases, cur = [], []
    for w in words:
        cur.append(w)
        if re.search(r"[,.?!;:]$", w):
            frases.append(cur)
            cur = []
    if cur:
        frases.append(cur)
    out = []
    for f in frases:
        n = len(f)
        melhor, corte = [0.0] + [1e18] * n, [0] * (n + 1)
        for b in range(1, n + 1):
            for a in range(max(0, b - maxw), b):
                c = melhor[a] + _custo(f[a:b], b == n, maxw, maxc)
                if b < n and _par(f[b - 1], f[b]):
                    c += 5000
                if c < melhor[b]:
                    melhor[b], corte[b] = c, a
        partes, b = [], n
        while b > 0:
            partes.insert(0, f[corte[b]:b])
            b = corte[b]
        out += partes
    return out


def timed(text, a, b, maxw, maxc=26):
    words = text.split()
    if not words:
        return []
    groups = chunks(words, maxw, maxc)
    wt = [sum(len(x) + 1.5 for x in g) for g in groups]
    tot, acc, res = sum(wt), 0.0, []
    for g, w in zip(groups, wt):
        res.append({"from": round(a + (b - a) * acc / tot, 3), "to": round(a + (b - a) * (acc + w) / tot, 3), "text": " ".join(g)})
        acc += w
    return res


def parse_srt(path):
    ts = lambda x: int(x[:2]) * 3600 + int(x[3:5]) * 60 + int(x[6:8]) + int(x[9:12]) / 1000
    cues = []
    for block in open(path, encoding="utf-8").read().strip().split("\n\n"):
        l = block.strip().split("\n")
        if len(l) >= 3 and "-->" in l[1]:
            a, b = [x.strip() for x in l[1].split("-->")]
            cues.append((ts(a), ts(b), " ".join(l[2:])))
    return cues


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--montagem")
    ap.add_argument("--srt")
    ap.add_argument("--saida", required=True)
    ap.add_argument("--especiais", default="")
    ap.add_argument("--max-palavras", type=int, default=5)
    ap.add_argument("--max-letras", type=int, default=26)
    ap.add_argument("--correcoes")
    a = ap.parse_args()
    fix = json.load(open(a.correcoes)) if a.correcoes else {}
    def corr(t):
        for k, v in fix.items():
            t = re.sub(rf"(?<!\w){re.escape(k)}(?!\w)", v, t)
        return t
    caps = []
    if a.montagem:
        esp = {int(x) for x in a.especiais.split(",") if x.strip()}
        for s in json.load(open(a.montagem)):
            if s["id"] in esp:
                continue
            m_in, m_out = (0.0, 0.0) if s.get("cravado") else (0.06, 0.08)  # trecho cravado já começa e termina na voz
            caps += timed(corr(s.get("texto", s.get("text", ""))), s["mont"][0] + m_in, s["mont"][1] - m_out, a.max_palavras, a.max_letras)
    elif a.srt:
        for (x, y, t) in parse_srt(a.srt):
            caps += timed(corr(t), x, y, a.max_palavras, a.max_letras)
    else:
        sys.exit("informe --montagem ou --srt")
    with open(a.saida, "w", encoding="utf-8") as fh:
        fh.write("// Gerado por scripts/legendas.py — legenda comum padrão Editron (segundos da montagem).\n")
        fh.write("export const CAPTIONS: { from: number; to: number; text: string }[] = " + json.dumps(caps, ensure_ascii=False, indent=1) + ";\n")
    longos = sum(1 for c in caps if len(c["text"]) > a.max_letras + 4)
    print(f"{len(caps)} blocos de legenda → {a.saida}" + (f" · {longos} acima de {a.max_letras + 4} letras (a legenda reduz a fonte para caber)" if longos else ""))


if __name__ == "__main__":
    sys.exit(main())
