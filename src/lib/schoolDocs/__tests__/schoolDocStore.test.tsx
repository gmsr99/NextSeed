// R-19 fase b · A ponte: sem a 063 a página guarda no aparelho como na fase a;
// com a 063 guarda na conta e não escreve no aparelho.
import { describe, expect, it, vi, beforeEach } from "vitest";
import { renderHook, waitFor, act } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";

const state: { mode: "sem063" | "com063"; upserts: unknown[] } = { mode: "sem063", upserts: [] };

vi.mock("@/lib/supabase", () => {
  const chain = (result: () => unknown) => {
    const c: Record<string, unknown> = {};
    for (const op of ["select", "in", "eq", "limit", "single", "delete"]) c[op] = () => c;
    c.upsert = (row: unknown) => { state.upserts.push(row); return c; };
    c.then = (res: (v: unknown) => unknown) => Promise.resolve(result()).then(res);
    return c;
  };
  return {
    supabase: {
      from: () => chain(() => state.mode === "sem063"
        ? { data: null, error: { code: "PGRST205" } }
        : state.upserts.length
          ? { data: { updated_at: "2026-12-18T10:00:00Z" }, error: null }
          : { data: [{ child_id: "c1", kind: "ficha", period: "", data: { agrupamento: "AE da conta" }, updated_at: "2026-12-17T10:00:00Z" }], error: null }),
    },
  };
});
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ family: { id: "fam-1" } }) }));

import { useSchoolDocStore } from "@/hooks/useSchoolDocStore";
import { EMPTY_SHEET } from "../types";
import { sheetKey } from "../storage";

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{children}</QueryClientProvider>
);
const IDS = ["c1"];

describe("ponte do R-19 fase b", () => {
  beforeEach(() => { localStorage.clear(); state.upserts = []; });

  it("sem a 063: guarda e lê no aparelho, exatamente como na fase a", async () => {
    state.mode = "sem063";
    const { result } = renderHook(() => useSchoolDocStore(IDS), { wrapper });
    await waitFor(() => expect(result.current.mode).toBe("device"));
    act(() => result.current.saveSheet("c1", { ...EMPTY_SHEET, agrupamento: "AE do aparelho" }));
    expect(JSON.parse(localStorage.getItem(sheetKey("c1"))!).agrupamento).toBe("AE do aparelho");
    expect(result.current.loadSheet("c1").agrupamento).toBe("AE do aparelho");
    expect(state.upserts).toEqual([]);
  });

  it("com a 063: lê da conta, grava na conta e não escreve no aparelho", async () => {
    state.mode = "com063";
    localStorage.setItem(sheetKey("c1"), JSON.stringify({ ...EMPTY_SHEET, agrupamento: "AE do aparelho" }));
    const { result } = renderHook(() => useSchoolDocStore(IDS), { wrapper });
    await waitFor(() => expect(result.current.mode).toBe("account"));
    // Nunca se sobrepõe sem perguntar: a conta mostra o que é da conta, o aparelho fica como estava
    expect(result.current.loadSheet("c1").agrupamento).toBe("AE da conta");
    act(() => result.current.saveSheet("c1", { ...EMPTY_SHEET, agrupamento: "AE novo" }));
    await waitFor(() => expect(state.upserts).toHaveLength(1), { timeout: 3000 });
    expect(state.upserts[0]).toMatchObject({ family_id: "fam-1", child_id: "c1", kind: "ficha", period: "", data: { agrupamento: "AE novo" } });
    await waitFor(() => expect(result.current.status).toBe("saved"));
    expect(JSON.parse(localStorage.getItem(sheetKey("c1"))!).agrupamento).toBe("AE do aparelho");
  });
});
