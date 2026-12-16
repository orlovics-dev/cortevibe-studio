#!/usr/bin/env python3
"""Editron · aprovar.py (4.5.19) — a ÚNICA parada do vídeo animado: o plano de cenas, NA CONVERSA, sem código.

Pedido do titular (04/12/2026, teste no Antigravity): "É uma aprovação só e faz o vídeo… o plano de cena tem que ser na conversa
mesmo… Eu tive que responder 5 vezes para conseguir criar um vídeo." Desde a 4.5.19:

  1. PEDIR (o agente roda, na pasta do vídeo, com o PLANO-DE-CENAS.md conferido, as cenas já no código e a PRÉVIA desenhada:
     uma folha de 5 quadros espalhados pelo vídeo (5.0), o primeiro quadro, um do meio e o fecho, já com a legenda):
       python3 -I <skill>/scripts/aprovar.py pedir plano --previa work/previa/folha_previa.jpg
     Imprime o roteiro e o plano em TEXTO. O agente cola esse texto na conversa, manda a imagem da prévia (sem código), diz numa
     linha o que ainda vai baixar (se for o caso), pergunta "Posso renderizar assim?" e TERMINA A RESPOSTA ali (parada de verdade).
  2. ANOTAR (só depois que a pessoa respondeu no chat, com as palavras dela, exatamente como ela escreveu):
       python3 -I <skill>/scripts/aprovar.py plano "pode fazer"
     Passa só se o plano não mudou depois do pedido e se passaram pelo menos 20 s (a resposta é da pessoa, em outra mensagem).

Com o "ok", o agente renderiza o vídeo inteiro e entrega, sem outra pergunta. A folha de quadros continua como CONFERÊNCIA DO
AGENTE (ele olha e corrige sozinho), não como parada. Prévia, quadros soltos e folha podem ser desenhados antes da aprovação;
só o render completo exige o plano aprovado. Ajuste, só depois de entregue e se a pessoa pedir.
Se o plano mudar depois da aprovação, ela cai (os renders param). Caso 4.5.13 (o agente anotou as aprovações sozinho): por isso
o pedido e a anotação nunca ficam na mesma resposta; nunca anote sem a resposta da pessoa.
"""
import argparse, datetime, hashlib, json, os, re, secrets, shutil, subprocess, sys, tempfile, time

ETAPAS = {"plano": "o plano de cenas (PLANO-DE-CENAS.md)", "estilo": "a prévia do personagem e do estilo", "folha": "a folha dos planos (um quadro por plano, com a frase)",
          "previa": "a prévia de 5 s (2D)"}
PERGUNTAS = {"plano": "Esse é o plano de cenas do vídeo: cada linha é um plano, com o tempo, a frase, o cenário, o que aparece, o tipo de plano e a câmera. Aprova?",
             "estilo": "Essa é a prévia do vídeo (personagem, estilo e os primeiros segundos), feita a partir do plano de cenas aprovado. Aprova?",
             "folha": "Essa é a folha com um quadro de cada plano do vídeo, com a frase de cada um. Aprova para eu renderizar?",
             "previa": "Esse é o estilo e o ritmo do vídeo (prévia de 5 s). Aprova?"}
VERSAO = "5.0"
ESPERA_MIN = 20


def _pil_ou_reabrir():
    """com `python3 -I` o Python ignora os pacotes do usuário; se o Pillow só estiver lá, reabre o script sem o -I (com -E e -P)."""
    try:
        import PIL  # noqa: F401
    except ImportError:
        if sys.flags.isolated and not os.environ.get("EDITRON_SEM_I"):
            os.environ["EDITRON_SEM_I"] = "1"
            extra = ["-E", "-P"] if sys.version_info >= (3, 11) else ["-E"]
            os.execv(sys.executable, [sys.executable, *extra, *sys.argv])
        sys.exit("aprovar.py: falta o Pillow (pip install pillow, com autorização da pessoa).")


def ffmpeg():
    if sys.platform == "darwin" and os.path.exists("/opt/homebrew/opt/ffmpeg-full/bin/ffmpeg"):
        return "/opt/homebrew/opt/ffmpeg-full/bin/ffmpeg"
    return shutil.which("ffmpeg") or "ffmpeg"


def imagem_vazia(arq):
    """True se o arquivo (imagem ou vídeo) for quase preto ou de uma cor só."""
    r = subprocess.run([ffmpeg(), "-v", "error", "-i", arq, "-frames:v", "1", "-vf", "scale=180:320:flags=area", "-f", "rawvideo", "-pix_fmt", "gray", "-"], capture_output=True)
    b = r.stdout
    if not b:
        return None
    m = sum(b) / len(b)
    d = (sum((x - m) ** 2 for x in b[::3]) / len(b[::3])) ** 0.5
    return m < 18 or d < 6


def resumo(arq):
    h = hashlib.sha256()
    with open(arq, "rb") as f:
        for bloco in iter(lambda: f.read(1 << 20), b""):
            h.update(bloco)
    return h.hexdigest()


def fonte():
    aqui = os.path.dirname(os.path.abspath(__file__))
    for f in (os.path.join(aqui, "..", "biblioteca", "fontes", "Anton-Regular.ttf"),):
        if os.path.exists(f):
            return f
    return None


def carregar(caminho):
    return json.load(open(caminho, encoding="utf-8")) if os.path.exists(caminho) else {}


def gravar(caminho, dados):
    os.makedirs(os.path.dirname(caminho), exist_ok=True)
    json.dump(dados, open(caminho, "w", encoding="utf-8"), ensure_ascii=False, indent=1)


VALIDAS = ("pessoa", "codigo")  # "codigo" = aprovações feitas na 4.5.14–4.5.18, que continuam valendo


def plano_em_dia(pasta, dados=None):
    """(ok, motivo): o plano de cenas foi aprovado pela pessoa e a tabela não mudou depois. Se mudou, a aprovação cai."""
    import plano_cenas
    caminho = os.path.join(pasta, "work", "aprovacoes.json")
    dados = carregar(caminho) if dados is None else dados
    ap = dados.get("plano") or {}
    if ap.get("conferida") not in VALIDAS:
        return False, "o plano de cenas ainda não foi aprovado pela pessoa (etapa plano)"
    if ap.get("resumo_arquivo") != plano_cenas.resumo_plano(pasta):
        for e in ("plano", "estilo", "folha", "previa"):  # o plano mudou: cai a aprovação dele (e as antigas que vieram depois)
            dados.pop(e, None)
        gravar(caminho, dados)
        return False, "o PLANO-DE-CENAS.md mudou depois da aprovação: a aprovação do plano caiu"
    return True, ""


def detalhado(pasta):
    """modo detalhado (4.5.19, escolhido pela pessoa no primeiro vídeo animado): ela aprova cada etapa (roteiro, plano, prévia e
    folha). Lido do meu-perfil.md ("modo de aprovação: detalhado") na pasta do vídeo ou nas de cima. Sem a linha = modo rápido."""
    d = os.path.abspath(pasta)
    for _ in range(4):
        f = os.path.join(d, "meu-perfil.md")
        if os.path.exists(f):
            return bool(re.search(r"modo de aprova[cç][aã]o:\s*detalhado", open(f, encoding="utf-8").read(), re.I))
        d = os.path.dirname(d)
    return False


def texto_do_plano(pasta):
    """o roteiro e o plano em texto simples, para colar na conversa"""
    import plano_cenas
    planos, _ = plano_cenas.ler(pasta)
    linhas = []
    rot = os.path.join(pasta, "roteiro.txt")
    if os.path.exists(rot):
        r = open(rot, encoding="utf-8").read().strip()
        if r:
            linhas += ["**Roteiro (o que a voz fala):**", "", r, ""]
    linhas += [f"**Plano de cenas ({len(planos)} cenas):**", "", "| Nº | Tempo | Frase | O que aparece |", "|---|---|---|---|"]
    for p in planos:
        linhas.append(f"| {p['n']} | {p['tempo']} | {p['frase']} | {p['aparece']} |")
    return "\n".join(linhas)


def pedir(etapa, arquivo, pasta, previa=None):
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import plano_cenas
    if etapa != "plano":
        if not detalhado(pasta):
            print(f"aprovar.py: no modo rápido (o padrão) {ETAPAS[etapa]} NÃO é parada: é conferência sua. Olhe, corrija o que precisar e "
                  "siga para o vídeo sem perguntar. (Só no modo detalhado, pedido pela pessoa, ela aprova a prévia e a folha.)")
            return
        if not arquivo or not os.path.exists(os.path.join(pasta, arquivo)):
            sys.exit(f"aprovar.py: diga o arquivo mostrado (--arquivo) para {ETAPAS[etapa]}.")
        caminho = os.path.join(pasta, "work", "aprovacoes.json")
        dados = carregar(caminho)
        dados.setdefault("_pedidos", {})[etapa] = {"pedido_em": time.time(), "arquivo": arquivo}
        gravar(caminho, dados)
        print(f"MODO DETALHADO: mande à pessoa a imagem {arquivo}, pergunte \"{PERGUNTAS[etapa]}\" e TERMINE A RESPOSTA. "
              f"Com a resposta dela: aprovar.py {etapa} \"palavras dela\". Sem código.")
        return
    ok, falhas, avisos, res = plano_cenas.conferir(pasta)
    # a duração fora do alvo do modelo não é mais uma pergunta à parte: vai junto no plano, e o "ok" da pessoa vale para ela (4.5.19)
    dur_fora = [f for f in falhas if f.startswith("DURAÇÃO FORA DO ALVO")]
    falhas = [f for f in falhas if not f.startswith("DURAÇÃO FORA DO ALVO")]
    if falhas:
        sys.exit("aprovar.py: o plano ainda não passa na conferência (plano_cenas.py conferir). Corrija antes de mostrar:\n  - " + "\n  - ".join(falhas))
    total = None
    if dur_fora:
        m = re.search(r"vai ter ([\d.]+) s", dur_fora[0])
        total = float(m.group(1)) if m else None
    previa = previa or arquivo
    if not previa:
        for c in ("work/previa/folha_previa.jpg", "work/previa_folha.jpg", "work/folha_planos.jpg"):
            if os.path.exists(os.path.join(pasta, c)):
                previa = c
                break
    if (not previa or not os.path.exists(os.path.join(pasta, previa))) and detalhado(pasta):
        previa = None  # modo detalhado: o plano é aprovado sozinho; a prévia e a folha vêm depois, cada uma com a sua aprovação
    elif not previa or not os.path.exists(os.path.join(pasta, previa)):
        sys.exit("aprovar.py: falta a PRÉVIA para mostrar junto com o plano: uma folha de 5 quadros espalhados pelo vídeo (5.0) (o primeiro quadro, "
                 "um do meio e o fecho, com a legenda). Desenhe as cenas, gere a prévia do motor (ex.: node render_<motor>.mjs --previa) "
                 "e rode: aprovar.py pedir plano --previa <imagem>.")
    if previa and imagem_vazia(os.path.join(pasta, previa)):
        sys.exit(f"aprovar.py: {previa} está preta ou de uma cor só: gere a prévia de novo antes de mostrar.")
    caminho = os.path.join(pasta, "work", "aprovacoes.json")
    dados = carregar(caminho)
    dados.setdefault("_pedidos", {})["plano"] = {"previa": previa, "pedido_em": time.time(), "arquivo": "PLANO-DE-CENAS.md", "resumo_arquivo": plano_cenas.resumo_plano(pasta),
                                                 "duracao_fora": total}
    dados.pop("plano", None)  # pedido novo = aprovação antiga não vale mais
    gravar(caminho, dados)
    print("PARE AQUI E ESPERE A PESSOA (a única aprovação do vídeo).")
    if previa:
        print(f"1. Mande à pessoa a imagem {previa} (anexe; se o ambiente não anexar, dê o caminho) e cole na conversa, como está, o texto")
        print("   entre as linhas (sem código):")
    else:
        print("1. (Modo detalhado) Cole na conversa, como está, o texto entre as linhas (sem código):")
    print("-" * 60)
    print(texto_do_plano(pasta))
    if total:
        print(f"\n**Duração:** o vídeo vai ter {total:.0f} s (o padrão deste estilo é de 52 a 58 s). Se estiver bom assim, é só aprovar.")
    print("-" * 60)
    print("""2. Se ainda falta baixar alguma coisa para este modelo (ferramentas do motor, navegador do render), diga numa linha o que é e o
   tamanho: o "ok" da pessoa vale para isso também.
3. Pergunte: "Posso renderizar o vídeo assim? Se quiser trocar alguma frase ou cena, me diga qual." e TERMINE A SUA RESPOSTA AGORA.
4. Quando ela aprovar: python3 -I <skill>/scripts/aprovar.py plano "as palavras dela, exatamente como ela escreveu"
   e renderize o vídeo inteiro sem outra pergunta (a folha é conferência sua). Se ela pedir mudança: mude, gere a prévia de novo e peça de novo.""")


def anotar(etapa, resposta, pasta, arquivo=None):
    if etapa != "plano":
        caminho = os.path.join(pasta, "work", "aprovacoes.json")
        dados = carregar(caminho)
        ped = dados.get("_pedidos", {}).get(etapa)
        if not ped:
            print(f"aprovar.py: no modo rápido só o plano é aprovado pela pessoa; {ETAPAS[etapa]} é conferência sua. Nada anotado.")
            return
        if time.time() - ped["pedido_em"] < ESPERA_MIN:
            sys.exit("aprovar.py: o pedido acabou de ser feito. Termine a sua resposta e espere a pessoa.")
        dados[etapa] = {"quando": datetime.datetime.now().isoformat(timespec="seconds"), "resposta": resposta.strip(), "arquivo": ped["arquivo"],
                        "conferida": "pessoa", "versao": VERSAO}
        dados["_pedidos"].pop(etapa, None)
        gravar(caminho, dados)
        print(f"aprovação anotada (modo detalhado): {ETAPAS[etapa]}.")
        return
    caminho = os.path.join(pasta, "work", "aprovacoes.json")
    dados = carregar(caminho)
    ped = dados.get("_pedidos", {}).get("plano")
    if not ped:
        sys.exit("aprovar.py: não há pedido de aprovação aberto. Primeiro: aprovar.py pedir plano, cole o plano na conversa e ESPERE a resposta da pessoa.")
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import plano_cenas
    if plano_cenas.resumo_plano(pasta) != ped["resumo_arquivo"]:
        dados["_pedidos"].pop("plano", None); gravar(caminho, dados)
        sys.exit("aprovar.py: o PLANO-DE-CENAS.md mudou depois do pedido: a pessoa não viu esta versão. Rode o \"pedir plano\" de novo e mostre a nova.")
    passou = time.time() - ped["pedido_em"]
    if passou < ESPERA_MIN:
        sys.exit("aprovar.py: o pedido acabou de ser feito. A aprovação só vale com a resposta da pessoa no chat: termine a sua resposta e espere.")
    dados["plano"] = {"quando": datetime.datetime.now().isoformat(timespec="seconds"), "resposta": resposta.strip(), "arquivo": "PLANO-DE-CENAS.md",
                      "resumo_arquivo": ped["resumo_arquivo"], "espera_s": round(passou), "conferida": "pessoa", "versao": VERSAO}
    if ped.get("duracao_fora"):  # o "ok" vale também para a duração fora do alvo, que foi mostrada junto (4.5.19)
        os.makedirs(os.path.join(pasta, "work"), exist_ok=True)
        json.dump({"total": ped["duracao_fora"], "resposta": resposta.strip(), "quando": datetime.datetime.now().isoformat(timespec="seconds")},
                  open(os.path.join(pasta, "work", "duracao_aceita.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    dados["_pedidos"].pop("plano", None)
    gravar(caminho, dados)
    print("aprovação anotada: o plano de cenas e a prévia, em work/aprovacoes.json. Agora renderize o vídeo inteiro e entregue, sem outra pergunta.")


def valida(dados, etapa):
    """para o finalizar_cartoon.py e o mix.py: aprovação anotada pela pessoa (4.5.19) ou com o código (4.5.14–4.5.18)"""
    a = dados.get(etapa)
    return bool(a) and a.get("conferida") in VALIDAS


def main():
    if len(sys.argv) > 1 and sys.argv[1] == "pedir":
        ap = argparse.ArgumentParser(description="Pede a aprovação única: o roteiro e o plano em texto + a prévia (3 a 4 quadros) e PARA.")
        ap.add_argument("pedir"); ap.add_argument("etapa", choices=list(ETAPAS))
        ap.add_argument("--arquivo", default=None, help="(o mesmo que --previa)"); ap.add_argument("--previa", default=None, help="a folha de 5 quadros espalhados pelo vídeo (5.0), mostrada junto com o plano"); ap.add_argument("--pasta", default=".")
        a = ap.parse_args()
        return pedir(a.etapa, a.arquivo, a.pasta, a.previa)
    ap = argparse.ArgumentParser(description="Anota a aprovação do plano (só com a resposta da pessoa, em outra mensagem).")
    ap.add_argument("etapa", choices=list(ETAPAS))
    ap.add_argument("resposta", help="as palavras da pessoa ao aprovar, exatamente como ela escreveu")
    ap.add_argument("--arquivo", default=None, help="(opcional) o arquivo do pedido")
    ap.add_argument("--pasta", default=".")
    a = ap.parse_args()
    if len(a.resposta.strip()) < 2:
        sys.exit("aprovar.py: escreva as palavras da pessoa ao aprovar.")
    anotar(a.etapa, a.resposta, a.pasta, a.arquivo)


if __name__ == "__main__":
    main()
