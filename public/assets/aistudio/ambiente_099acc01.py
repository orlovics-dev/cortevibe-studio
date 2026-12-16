#!/usr/bin/env python3
"""Editron · ambiente.py (4.5.15) — descobre em que ferramenta o EDITRON está rodando (Claude Code ou Codex) e diz que modelo usar.

Não tenta descobrir o modelo exato (nenhuma das duas ferramentas expõe isso com segurança): só a plataforma.

Uso (de qualquer pasta):
  python3 -I <skill>/scripts/ambiente.py                      -> plataforma: claude | codex | gemini | desconhecido (+ os sinais achados)
  python3 -I <skill>/scripts/ambiente.py --aviso normal        -> a frase para o modo normal ("use <forte> em esforço <x>, em <onde>")
  python3 -I <skill>/scripts/ambiente.py --aviso plano         -> dica de uma linha, junto com o plano (4.5.19: sem parar nem esperar)
  python3 -I <skill>/scripts/ambiente.py --aviso execucao --pasta <nome>  -> modo econômico, plano aprovado (trocar para o leve
                                                                 e continuar numa conversa nova)
  python3 -I <skill>/scripts/ambiente.py --aviso conversa --pasta <nome>  -> (4.5.19: não usar no meio do vídeo; só se a pessoa perguntar como gastar menos)
  --plataforma claude|codex   força a plataforma (quando a pessoa confirmou ou corrigiu)
  --json                      saída em JSON

Sinais (variáveis de ambiente que a ferramenta põe nos comandos que roda; conferidos em 22/11/2026):
  Claude Code (macOS e Windows): CLAUDECODE=1 (documentado), CLAUDE_CODE_ENTRYPOINT (cli, claude-desktop, claude-vscode, sdk-…),
    AI_AGENT começando com "claude-code". Testado no app do Mac (CLAUDECODE=1, CLAUDE_CODE_ENTRYPOINT=claude-desktop).
  Codex (CLI e app do ChatGPT, macOS e Windows): CODEX_THREAD_ID e CODEX_TOOL_CALL_ID (postos em cada comando), CODEX_SANDBOX
    (seatbelt no macOS), CODEX_SANDBOX_NETWORK_DISABLED, CODEX_CI, CODEX_MANAGED_BY_NPM. Nomes tirados do binário do Codex do
    app do ChatGPT (macOS); no Windows o Codex usa os mesmos nomes (não testado aqui).
  Gemini CLI: GEMINI_CLI=1.
Os nomes são os mesmos no macOS e no Windows (são variáveis de ambiente, não caminhos). Com sinais das duas (uma ferramenta aberta
dentro da outra herda as variáveis da de fora; ex.: o Codex rodado de dentro do Claude Code), vale a ferramenta mais próxima na árvore
de processos. Sem nenhum sinal, ou sem dar para decidir, a resposta é "desconhecido" e o agente PERGUNTA à pessoa.
"""
import json, os, platform, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
MODELOS = os.path.join(AQUI, "..", "config", "modelos.json")

SINAIS = {
    "claude": ["CLAUDECODE", "CLAUDE_CODE_ENTRYPOINT", "CLAUDE_CODE_SESSION_ID"],
    "codex": ["CODEX_THREAD_ID", "CODEX_TOOL_CALL_ID", "CODEX_SANDBOX", "CODEX_SANDBOX_NETWORK_DISABLED", "CODEX_CI", "CODEX_MANAGED_BY_NPM"],
    "gemini": ["GEMINI_CLI"],
}


def detectar(env=None):
    env = os.environ if env is None else env
    achados = {p: [v for v in vs if env.get(v)] for p, vs in SINAIS.items()}
    ag = env.get("AI_AGENT", "").lower()
    if ag.startswith("claude"):
        achados["claude"].append("AI_AGENT")
    elif ag.startswith("codex"):
        achados["codex"].append("AI_AGENT")
    com = [p for p, a in achados.items() if a]
    plataforma = com[0] if len(com) == 1 else "desconhecido"
    if len(com) > 1:  # uma ferramenta aberta dentro da outra herda as variáveis da de fora: vale a mais próxima na árvore de processos
        plataforma = pela_arvore(com) or "desconhecido"
    return plataforma, {p: a for p, a in achados.items() if a}


def pela_arvore(candidatas):
    """sobe a árvore de processos (macOS/Linux com ps; Windows com o PowerShell) e devolve a primeira ferramenta achada"""
    import subprocess
    pid = os.getpid()
    for _ in range(25):
        try:
            if sys.platform == "win32":
                r = subprocess.run(["powershell", "-NoProfile", "-Command",
                                    f"$p=Get-CimInstance Win32_Process -Filter 'ProcessId={pid}'; \"$($p.ParentProcessId) $($p.Name) $($p.CommandLine)\""],
                                   capture_output=True, text=True, timeout=10).stdout.strip()
            else:
                r = subprocess.run(["ps", "-o", "ppid=,command=", "-p", str(pid)], capture_output=True, text=True, timeout=5).stdout.strip()
        except Exception:
            return None
        if not r:
            return None
        ppid, _, cmd = r.partition(" ")
        nome = cmd.lower()
        for p in candidatas:
            chaves = {"claude": ["claude"], "codex": ["codex"], "gemini": ["gemini"]}[p]
            if any(k in os.path.basename(nome.split(" ")[0]) or f"/{k}" in nome.split(" ")[0] for k in chaves):
                return p
        try:
            pid = int(ppid)
        except ValueError:
            return None
        if pid <= 1:
            return None
    return None


def modelos():
    return json.load(open(MODELOS, encoding="utf-8"))


def aviso(tipo, plataforma, pasta=None):
    M = modelos()
    if plataforma not in ("claude", "codex"):
        return ("Não consegui ver se você está no Claude Code ou no Codex. Em qual dos dois você está? "
                "(Assim eu digo o nome certo do modelo e onde trocar.)")
    m = M[plataforma]
    f, l, onde = m["forte"], m["leve"], m["onde_trocar"]
    if tipo == "normal":
        return f"No modo normal, use o {f['modelo']} em esforço {f['esforco']}. Para trocar: {onde}. Se já estiver nele, é só seguir."
    nova = f"abra uma conversa nova nesta mesma pasta e escreva: continua o vídeo da pasta {pasta or '<nome>'}."
    if tipo == "plano":
        # 4.5.19: só uma dica numa linha, junto com o plano; não é parada (a pessoa não precisa responder)
        return (f"Dica para os próximos vídeos: o plano de cenas sai melhor no {f['modelo']} em esforço {f['esforco']} ({onde}).")
    if tipo == "execucao":
        return (f"Plano aprovado. Agora troque para o {l['modelo']} em esforço {l['esforco']}. Para trocar: {onde}. Depois, para gastar menos do seu limite, {nova} "
                "Lá eu sigo o plano, cena por cena.")
    if tipo == "conversa":
        return f"Plano aprovado. Para gastar menos do seu limite, {nova} Se preferir seguir aqui mesmo, é só me dizer."
    raise SystemExit("ambiente.py: --aviso normal | plano | execucao | conversa [--pasta <nome>]")


def main():
    a = sys.argv[1:]
    forcada = a[a.index("--plataforma") + 1] if "--plataforma" in a else None
    plataforma, achados = detectar()
    if forcada:
        plataforma = forcada
    sistema = {"Darwin": "macOS", "Windows": "Windows", "Linux": "Linux"}.get(platform.system(), platform.system())
    if "--aviso" in a:
        print(aviso(a[a.index("--aviso") + 1], plataforma, a[a.index("--pasta") + 1] if "--pasta" in a else None))
        return
    if "--json" in a:
        print(json.dumps({"plataforma": plataforma, "sinais": achados, "sistema": sistema}, ensure_ascii=False))
        return
    nomes = {"claude": "Claude Code", "codex": "Codex", "gemini": "Gemini CLI"}
    print(f"plataforma: {plataforma}" + (f" ({nomes[plataforma]})" if plataforma in nomes else ""))
    print(f"sistema: {sistema}")
    print("sinais: " + (", ".join(f"{p}: {', '.join(v)}" for p, v in achados.items()) or "nenhum"))
    if plataforma == "desconhecido":
        print("Pergunte à pessoa: \"Você está no Claude Code ou no Codex?\" e grave a resposta no meu-perfil.md (plataforma:).")


if __name__ == "__main__":
    main()
