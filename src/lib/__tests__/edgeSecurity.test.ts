// T-32: CORS das edge functions e validação do input da cobertura curricular.
import { describe, expect, it } from "vitest";
import { corsHeadersFor, isAllowedOrigin, withCors } from "../../../supabase/functions/_shared/cors";
import { MAX_COVERAGE_ITEMS, validateCoverageItems } from "../../../supabase/functions/_shared/coverageInput";

describe("CORS (T-32)", () => {
  it("aceita nexseed.pt, as pré-visualizações do projeto e o servidor local", () => {
    for (const o of ["https://nexseed.pt", "https://www.nexseed.pt", "https://next-seed-git-feat-x-gmsr44s-projects.vercel.app",
      "https://next-seed-abc123xyz-gmsr44s-projects.vercel.app", "http://localhost:8080"]) expect(isAllowedOrigin(o), o).toBe(true);
  });

  it("recusa outras origens, incluindo parecidas", () => {
    for (const o of ["https://evil.com", "https://nexseed.pt.evil.com", "http://nexseed.pt", "https://outro.vercel.app",
      "https://nextseed.vercel.app.evil.com", "https://next-seed-evil.vercel.app", "https://next-seed-x-outra-projects.vercel.app", "null", "", null]) expect(isAllowedOrigin(o), String(o)).toBe(false);
  });

  it("troca o * pela origem permitida e tira-o para as outras", async () => {
    const handler = withCors(() => new Response("ok", { headers: { "Access-Control-Allow-Origin": "*", "X-A": "1" } }));
    const ok = await handler(new Request("https://f", { headers: { Origin: "https://nexseed.pt" } }));
    expect(ok.headers.get("Access-Control-Allow-Origin")).toBe("https://nexseed.pt");
    expect(ok.headers.get("Vary")).toContain("Origin");
    expect(ok.headers.get("X-A")).toBe("1");
    const bad = await handler(new Request("https://f", { headers: { Origin: "https://evil.com" } }));
    expect(bad.headers.get("Access-Control-Allow-Origin")).toBeNull();
    const none = await handler(new Request("https://f"));
    expect(none.headers.get("Access-Control-Allow-Origin")).toBeNull();
    expect(await none.text()).toBe("ok");
  });

  it("corsHeadersFor não deixa passar o *", () => {
    expect(corsHeadersFor("https://evil.com", { "Access-Control-Allow-Origin": "*" }).get("Access-Control-Allow-Origin")).toBeNull();
  });
});

describe("validateCoverageItems (T-32)", () => {
  const item = { id: "0b8f5c1e-1111-4222-8333-444455556666", type: "activity", title: "Contar folhas", description: null,
    discipline: "matematica", child_id: null, school_year: "1º ano" };

  it("aceita itens bem formados", () => {
    expect(validateCoverageItems([item])).toHaveLength(1);
  });

  it("recusa listas vazias, grandes demais ou com ids e tipos inválidos", () => {
    expect(validateCoverageItems([])).toBeNull();
    expect(validateCoverageItems("x")).toBeNull();
    expect(validateCoverageItems(new Array(MAX_COVERAGE_ITEMS + 1).fill(item))).toBeNull();
    expect(validateCoverageItems([{ ...item, id: "1; drop table" }])).toBeNull();
    expect(validateCoverageItems([{ ...item, type: "family" }])).toBeNull();
    expect(validateCoverageItems([{ ...item, school_year: "" }])).toBeNull();
  });

  it("corta textos longos e ignora child_id inválido", () => {
    const [v] = validateCoverageItems([{ ...item, title: "a".repeat(5000), child_id: "x" }])!;
    expect(v.title).toHaveLength(200);
    expect(v.child_id).toBeNull();
  });
});
