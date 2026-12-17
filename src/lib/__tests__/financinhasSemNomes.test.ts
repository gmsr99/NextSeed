// Relatório de segurança de 17 dez (M2): os nomes das crianças da família não
// seguem para a IA no interesse, na situação da semana nem no pedido do adulto.
import { describe, it, expect } from "vitest";
import { buildGenerationPrompt, withoutNames } from "../financinhas/generator";
import { planNextLesson } from "../financinhas/engine";

const names = ["Inês Sofia", "João"];

describe("withoutNames", () => {
  it("troca os nomes por \"a criança\", sem contar maiúsculas nem acentos", () => {
    expect(withoutNames("INES pediu um brinquedo", names)).toBe("a criança pediu um brinquedo");
    expect(withoutNames("quer juntar como o joao", names)).toBe("quer juntar como a criança");
    expect(withoutNames("a Sofia viu uma bicicleta", names)).toBe("a criança viu uma bicicleta");
  });

  it("nome completo conta como um só, e acerta a contração antes do nome", () => {
    expect(withoutNames("A Inês Sofia e o João discutiram", names)).toBe("a criança e a criança discutiram");
    expect(withoutNames("a bicicleta do João; deu ao João", names)).toBe("a bicicleta da criança; deu à criança");
  });

  it("não toca em palavras que só contêm o nome nem em nomes de fora da família", () => {
    expect(withoutNames("joaninhas e a Marta", names)).toBe("joaninhas e a Marta");
    expect(withoutNames("dinossauros", [])).toBe("dinossauros");
    expect(withoutNames("", names)).toBe("");
  });

  it("ignora as partículas do nome (de, da, dos, e)", () => {
    expect(withoutNames("a casa da avó e do Pedro", ["Maria da Luz", "Pedro"])).toBe("a casa da avó e da criança");
  });
});

describe("prompt da Financinhas sem nomes", () => {
  it("o interesse, a situação e o pedido saem sem os nomes da família", () => {
    const plan = planNextLesson({ today: "2026-12-17", tier: "7-8", stage: "ciclo", levels: {}, lessons: [] });
    const prompt = buildGenerationPrompt({
      plan, characterMode: "generico", familyNames: names,
      interest: "futebol com o João",
      situation: "A Inês pediu um brinquedo no supermercado",
      extra: "incluir a Ines Sofia",
    });
    expect(prompt).not.toMatch(/in[eê]s|sofia|jo[aã]o/i);
    expect(prompt).toContain("Universo (interesse atual da criança): futebol com a criança.");
    expect(prompt).toContain("a criança pediu um brinquedo no supermercado");
    expect(prompt).toContain("Pedido do adulto: incluir a criança");
  });
});
