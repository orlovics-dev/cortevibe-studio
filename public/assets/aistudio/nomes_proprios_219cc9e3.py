#!/usr/bin/env python3
"""Editron · nomes_proprios.py (4.5.14) — corrige na legenda os nomes próprios que a transcrição escreve errado.

Caso 4.5.13: a legenda saiu "Cisifu" no lugar de "Sísifo". Este módulo é usado pelo tempos.py (ao gravar o work/words.json) e
pelo finalizar_cartoon.py (antes de montar a legenda). Duas fontes de nomes:
  1. os nomes do ROTEIRO (palavra com maiúscula no meio da frase): a grafia do roteiro vale sempre;
  2. a lista de nomes conhecidos abaixo (mitos, filósofos, Bíblia, história), para quando a pessoa não mandou o roteiro.
A palavra ouvida vira o nome quando a "chave de som" das duas é igual (cisifu = Sísifo) ou, se ela veio com maiúscula,
muito parecida (Camu ~ Camus), e a
palavra ouvida não é uma palavra comum do português. Nada mais é trocado.

Uso solto, para conferir um words.json:
  python3 -I <skill>/scripts/nomes_proprios.py work/words.json [roteiro.txt] [--gravar]
"""
import difflib, json, re, sys, unicodedata

CONHECIDOS = """Sísifo Camus Albert Teseu Epicteto Sêneca Sócrates Platão Aristóteles Diógenes Heráclito Pitágoras Arquimedes Euclides
Zeus Hera Atena Apolo Ártemis Afrodite Hermes Hades Perséfone Poseidon Ares Dionísio Prometeu Pandora Hércules Héracles Aquiles
Ulisses Odisseu Penélope Ícaro Dédalo Minotauro Ariadne Medusa Perseu Narciso Eco Orfeu Eurídice Tântalo Atlas Cronos Midas
Cassandra Helena Troia Esparta Atenas Creta Ítaca Olimpo Tebas Édipo Antígona Jasão Medeia Hefesto Gaia Urano Titãs
Thor Odin Loki Freya Asgard Valhalla Utgard Ragnarok Fenrir Midgard
Jó Jesus Cristo Deus Moisés Abraão Isaque Jacó José Davi Golias Salomão Noé Adão Eva Caim Abel Elias Jonas Daniel Sansão Dalila
Pedro Paulo Judas Maria Madalena Lázaro Herodes Pilatos Nabucodonosor Babilônia Jerusalém Egito Faraó Israel Canaã Sodoma Gomorra
Marco Aurélio Nietzsche Schopenhauer Kant Descartes Spinoza Confúcio Buda Lao Tsé Maquiavel Voltaire Rousseau Kierkegaard
Napoleão César Cleópatra Alexandre Roma Cartago Aníbal Nero Calígula Augusto Constantino Galileu Newton Einstein Darwin Tesla Edison""".split()

# palavras comuns que NUNCA viram nome, mesmo parecidas (ex.: "assim" ~ "Sísifo" não chega perto, mas "eco"/"era"/"para" sim)
COMUNS = set("""a o e é as os um uma de da do das dos em no na nos nas com sem por para pra que se mas mais menos muito pouco
ele ela eles elas eu tu você vocês nós isso isto aquilo esse essa este esta seu sua meu minha era foi ser ter tem há vai vão
como quando onde porque porquê então depois antes sempre nunca todo toda todos todas nada tudo cada dia dias vida morte
pedra montanha monte morro cima baixo volta voltava rolava empurrar empurra empurrava castigo deuses deus homem mulher
cessar seria ares gaia roma eco atlas helena maria paulo pedro josé davi elias daniel jonas eva abel adão noé jacó""".split())
# os nomes que também são palavras comuns só entram quando o ROTEIRO escreve com maiúscula


def sem_acento(t):
    return "".join(c for c in unicodedata.normalize("NFD", t) if unicodedata.category(c) != "Mn")


def chave(w):
    """chave de som simples do português: Cisifu, Sizifo e Sísifo dão a mesma chave"""
    w = sem_acento(w.lower())
    w = re.sub(r"[^a-z]", "", w)
    w = re.sub(r"ph", "f", w); w = re.sub(r"th", "t", w); w = re.sub(r"ch", "x", w); w = re.sub(r"sh", "x", w)
    w = re.sub(r"c(?=[eiy])", "s", w); w = w.replace("ç", "s"); w = re.sub(r"z", "s", w); w = re.sub(r"ss", "s", w)
    w = re.sub(r"qu(?=[ei])", "k", w); w = re.sub(r"c", "k", w); w = w.replace("y", "i").replace("w", "u")
    w = re.sub(r"^h", "", w); w = re.sub(r"(?<=[^lnc])h", "", w)
    w = re.sub(r"s$", "", w) if len(w) > 4 else w
    w = re.sub(r"u$", "o", w); w = re.sub(r"e$", "i", w)
    w = re.sub(r"(.)\1+", r"\1", w)
    return w


def nomes_do_roteiro(roteiro):
    if not roteiro:
        return []
    achados, ini = [], True
    for p in roteiro.split():
        w = re.sub(r"[,.;:…\"“”()!?]+", "", p)
        if w and w[:1].isupper() and not ini and len(w) > 2:
            achados.append(w)
        ini = bool(re.search(r"[.!?…:]$", p.strip().rstrip("\"”'")))
    return achados


def corrigir(palavras, roteiro=None):
    """palavras: lista de {"w", "s", "e"}. Devolve (palavras, trocas). A pontuação da palavra ouvida é mantida."""
    do_roteiro = nomes_do_roteiro(roteiro)
    alvo = {}
    for n in CONHECIDOS:
        if n.lower() not in COMUNS:
            alvo.setdefault(chave(n), n)
    for n in do_roteiro:  # o roteiro manda: vale até para nome que é palavra comum ("Eco", "Atlas")
        alvo[chave(n)] = n
    chaves = list(alvo)
    trocas = []
    for p in palavras:
        bruto = p.get("w", "")
        m = re.match(r"^([\"“(]*)(.*?)([,.;:…\"”)!?]*)$", bruto)
        pre, w, pos = m.groups() if m else ("", bruto, "")
        if len(w) < 3 or not re.search(r"[A-Za-zÀ-ÿ]", w):
            continue
        if w.lower() in COMUNS and w not in do_roteiro:
            continue
        k = chave(w)
        certo = alvo.get(k)
        if not certo and len(k) >= 4 and w[:1].isupper():  # parecido (não igual) só vale para palavra com maiúscula: "perdeu" nunca vira "Perseu"
            perto = difflib.get_close_matches(k, chaves, n=1, cutoff=0.8)
            if perto and abs(len(perto[0]) - len(k)) <= 2 and perto[0][:1] == k[:1]:
                certo = alvo[perto[0]]
        if certo and certo != w:
            p["w"] = pre + certo + pos
            trocas.append((bruto, p["w"]))
    return palavras, trocas


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if not args:
        sys.exit(__doc__)
    pal = json.load(open(args[0], encoding="utf-8"))
    rot = open(args[1], encoding="utf-8").read() if len(args) > 1 else None
    pal, tr = corrigir(pal, rot)
    for a, b in tr:
        print(f"  {a} -> {b}")
    print(f"{len(tr)} nome(s) corrigido(s).")
    if "--gravar" in sys.argv and tr:
        json.dump(pal, open(args[0], "w", encoding="utf-8"), indent=1, ensure_ascii=False)
