import React from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

interface State {
  hasError: boolean;
  message: string;
}

export class FirebaseErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error: Error): State {
    let readable = "Ocorreu um erro inesperado ao sincronizar os dados da sua conta.";
    try {
      const parsed = JSON.parse(error.message) as { error?: string };
      if (parsed?.error?.includes("Quota exceeded")) {
        readable =
          "Limite diário gratuito do banco de dados atingido. A cota reinicia automaticamente amanhã.";
      } else if (parsed?.error?.includes("Missing or insufficient permissions")) {
        readable =
          "Permissão insuficiente para esta operação. Faça login novamente com sua conta autorizada.";
      }
    } catch {
      if (error.message) {
        readable = error.message;
      }
    }
    return { hasError: true, message: readable };
  }

  componentDidCatch(error: Error) {
    console.error("[FirebaseErrorBoundary]", error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0B0F17] text-slate-100 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#131926] border border-white/15 rounded-xl p-6 space-y-4 text-center">
            <div className="mx-auto w-12 h-12 rounded-xl bg-amber-400/15 border border-amber-400/40 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-amber-300" />
            </div>
            <h1 className="text-lg font-bold text-white">Algo precisa ser recarregado</h1>
            <p className="text-sm text-slate-300 leading-relaxed">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2.5 rounded-lg bg-sky-400 hover:bg-sky-300 text-slate-950 font-semibold text-sm inline-flex items-center gap-2 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Recarregar estúdio</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
