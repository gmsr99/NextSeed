/** Mapa rota → secção do Manual, usado pelo botão "?" do header (AppLayout)
 * e pelo menu de ajuda flutuante (HelpMenu). */
export const HELP_BY_ROUTE: Record<string, string> = {
  "/": "comecar",
  "/weekly-planner": "planeador",
  "/children": "comecar",
  "/metodologias": "metodologias",
  "/activities": "diario-portfolio",
  "/portfolio": "diario-portfolio",
  "/reports": "relatorios",
  "/roteiro-anual": "roteiro-anual",
  "/roteiro-anual/calendario": "roteiro-anual",
  "/roteiro-anual/areas": "roteiro-anual",
  "/world-missions": "missoes-recompensas",
  "/semana-da-crianca": "planeador",
  "/financinhas": "financinhas",
  "/settings": "familia",
  "/forum": "forum",
};

/**
 * I-45 (revisão de 5 dez): no invólucro da Financinhas, as páginas comuns
 * ligam à secção da Financinhas ou à secção comum certa, nunca a "Como
 * começar" da NexSeed. O que não estiver aqui abre a secção da Financinhas.
 */
export const FIN_HELP_BY_ROUTE: Record<string, string> = {
  "/financinhas": "financinhas",
  "/children": "familia",
  "/settings": "familia",
};

export function helpSlugFor(pathname: string, shell: "nexseed" | "financinhas"): string | undefined {
  const p = pathname.replace(/\/+$/, "") || "/";
  if (shell === "financinhas") return FIN_HELP_BY_ROUTE[p] ?? "financinhas";
  return HELP_BY_ROUTE[p];
}

