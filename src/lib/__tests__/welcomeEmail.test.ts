import { describe, expect, it } from "vitest";
import { welcomeEmail, welcomeKind } from "../../../supabase/functions/_shared/welcome";

describe("email de boas-vindas pelo que escolheram (I-45)", () => {
  it("escolha → tipo de email; sem escolha conta como NexSeed", () => {
    expect(welcomeKind(null)).toBe("nexseed");
    expect(welcomeKind([])).toBe("nexseed");
    expect(welcomeKind(["nexseed"])).toBe("nexseed");
    expect(welcomeKind(["financinhas"])).toBe("financinhas");
    expect(welcomeKind(["nexseed", "financinhas"])).toBe("ambas");
  });

  it("só Financinhas: não fala do ensino doméstico nem do plano semanal", () => {
    const { subject, html } = welcomeEmail("financinhas", "Família Teste", "https://x.pt");
    expect(subject).toContain("Financinhas");
    expect(html).toContain("https://x.pt/financinhas");
    expect(html).toContain("https://x.pt/ajuda/financinhas");
    expect(html).not.toMatch(/ensino doméstico|plano semanal|portfólio|Homeschooling/);
    expect(html).not.toContain("/onboarding");
  });

  it("NexSeed: o texto de sempre, sem a Financinhas", () => {
    const { subject, html } = welcomeEmail("nexseed", "Família Teste", "https://x.pt");
    expect(subject).toBe("Bem-vindos à NexSeed 🌱");
    expect(html).toContain("ensino doméstico");
    expect(html).toContain("https://x.pt/onboarding");
    expect(html).not.toContain("Financinhas");
  });

  it("as duas: NexSeed e um parágrafo da Financinhas", () => {
    const { html } = welcomeEmail("ambas", "Família Teste", "https://x.pt");
    expect(html).toContain("ensino doméstico");
    expect(html).toContain("escolheram também a <strong>Financinhas</strong>");
  });

  it("o nome da família é escapado e tem um valor por omissão", () => {
    expect(welcomeEmail("nexseed", "<b>x</b>", "https://x.pt").html).toContain("&lt;b&gt;x&lt;/b&gt;");
    expect(welcomeEmail("nexseed", "  ", "https://x.pt").html).toContain("a vossa família");
  });
});
