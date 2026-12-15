import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
const RR_FUTURE = { v7_startTransition: true, v7_relativeSplatPath: true };
vi.mock("@/lib/supabase", () => ({ supabase: {} })); // no CI não há variáveis VITE_
import { resolveEntitlements } from "@/hooks/useEntitlements";

// Faturação LIGADA só neste teste (nunca na produção): simula o hook.
const state = { billingEnabled: true, plan: "comunidade" as "comunidade" | "familia" };
vi.mock("@/hooks/useEntitlements", async (orig) => {
  const real = await orig<typeof import("@/hooks/useEntitlements")>();
  return {
    ...real,
    useEntitlements: () => ({
      loading: false, billingEnabled: state.billingEnabled, subscription: null, hasCustomer: false,
      ...real.resolveEntitlements({ billingEnabled: state.billingEnabled, plan: state.plan }),
    }),
  };
});
import FeatureGate from "../billing/FeatureGate";
import FamiliaBadge from "../billing/FamiliaBadge";

const renderIt = (ui: React.ReactNode) => render(<MemoryRouter future={RR_FUTURE}>{ui}</MemoryRouter>);

describe("FeatureGate e etiqueta Família com a faturação ligada (só no teste)", () => {
  beforeEach(() => { state.billingEnabled = true; state.plan = "comunidade"; });
  it("Comunidade: o portefólio mostra o convite em vez do conteúdo", () => {
    renderIt(<FeatureGate feature="portefolio"><p>conteúdo</p></FeatureGate>);
    expect(screen.queryByText("conteúdo")).toBeNull();
    expect(screen.getByText(/faz parte do plano Família/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ver os planos" })).toHaveAttribute("href", "/planos");
  });
  it("Comunidade: o Fórum, a Agenda e o Diário ficam abertos e sem etiqueta", () => {
    for (const f of ["forum", "agenda_comunidade", "agenda_familia", "diario", "exportar_dados"] as const) {
      const { unmount } = renderIt(<><FeatureGate feature={f}><p>{f}</p></FeatureGate><FamiliaBadge feature={f} /></>);
      expect(screen.getByText(f)).toBeInTheDocument();
      expect(screen.queryByText("Família")).toBeNull();
      unmount();
    }
  });
  it("etiqueta 'Família' só nas pagas e só a quem não as tem", () => {
    renderIt(<FamiliaBadge feature="relatorios" />);
    expect(screen.getByText("Família")).toBeInTheDocument();
  });
  it("Família (ou faturação desligada): tudo aberto, sem etiqueta", () => {
    state.plan = "familia";
    renderIt(<><FeatureGate feature="portefolio"><p>conteúdo</p></FeatureGate><FamiliaBadge feature="portefolio" /></>);
    expect(screen.getByText("conteúdo")).toBeInTheDocument();
    expect(screen.queryByText("Família")).toBeNull();
    state.billingEnabled = false; state.plan = "comunidade";
    expect(resolveEntitlements({ billingEnabled: false, plan: "comunidade" }).has("portefolio")).toBe(true);
  });
});
