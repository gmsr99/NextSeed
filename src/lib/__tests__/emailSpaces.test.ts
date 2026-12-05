import { describe, expect, it } from "vitest";
import { receivesNexseed, spacesByUser, usesNexseed } from "../../../supabase/functions/_shared/spaces";
import { resolveSpaces } from "../spaces";

describe("emails da NexSeed só para quem a usa (I-45 fase 4)", () => {
  it("sem escolha guardada: recebe, como antes", () => {
    expect(usesNexseed(null, true)).toBe(true);
    expect(usesNexseed([], false)).toBe(true);
  });
  it("só Financinhas: não recebe o plano nem o lembrete", () => {
    expect(usesNexseed(["financinhas"], true)).toBe(false);
  });
  it("só Financinhas numa família que a desligou: vê a NexSeed, por isso recebe", () => {
    expect(usesNexseed(["financinhas"], false)).toBe(true);
  });
  it("NexSeed ou as duas: recebe", () => {
    expect(usesNexseed(["nexseed"], true)).toBe(true);
    expect(usesNexseed(["nexseed", "financinhas"], true)).toBe(true);
  });
  it("é a mesma regra da app (resolveSpaces)", () => {
    const cases: [string[] | null, boolean][] = [
      [null, true], [null, false], [["nexseed"], true], [["financinhas"], true],
      [["financinhas"], false], [["nexseed", "financinhas"], false],
    ];
    for (const [spaces, fam] of cases) {
      expect(usesNexseed(spaces, fam)).toBe(resolveSpaces({ familyFinancinhas: fam, chosen: spaces }).nexseed);
    }
  });
  it("por adulto: perfis A a D da família de demonstração", () => {
    const byUser = spacesByUser([
      { user_id: "a", spaces: ["nexseed"] },
      { user_id: "c", spaces: ["financinhas"] },
      { user_id: "d", spaces: ["nexseed", "financinhas"] },
    ]);
    expect(receivesNexseed("a", byUser, true)).toBe(true);
    expect(receivesNexseed("b", byUser, true)).toBe(true); // sem linha
    expect(receivesNexseed("c", byUser, true)).toBe(false);
    expect(receivesNexseed("d", byUser, true)).toBe(true);
    expect(receivesNexseed(null, byUser, true)).toBe(true); // membro sem conta ligada
  });
});
