import { describe, expect, it } from "vitest";
import { nexseedRecipients, receivesNexseed, spacesByUser, usesNexseed } from "../../../supabase/functions/_shared/spaces";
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

describe("lembrete de domingo: todos os adultos com a NexSeed (I-45, revisão)", () => {
  const fam = { email: "resp@exemplo.pt", user_id: "u-resp", financinhas_enabled: true };
  it("responsável só Financinhas, membro com a NexSeed → o membro recebe", () => {
    const by = spacesByUser([{ user_id: "u-resp", spaces: ["financinhas"] }, { user_id: "u-m", spaces: ["nexseed"] }]);
    expect(nexseedRecipients(fam, [{ user_id: "u-m", email: "membro@exemplo.pt" }], by)).toEqual({ to: ["membro@exemplo.pt"], anyEmail: true });
  });
  it("ninguém com a NexSeed → ninguém recebe, mas havia emails (motivo: só Financinhas)", () => {
    const by = spacesByUser([{ user_id: "u-resp", spaces: ["financinhas"] }, { user_id: "u-m", spaces: ["financinhas"] }]);
    expect(nexseedRecipients(fam, [{ user_id: "u-m", email: "membro@exemplo.pt" }], by)).toEqual({ to: [], anyEmail: true });
  });
  it("sem repetidos: o responsável também na lista de membros, ou o mesmo email em maiúsculas", () => {
    const by = spacesByUser([]);
    const r = nexseedRecipients(fam, [{ user_id: "u-resp", email: "RESP@exemplo.pt" }, { user_id: "u-m", email: "m@exemplo.pt" }], by);
    expect(r.to).toEqual(["resp@exemplo.pt", "m@exemplo.pt"]);
  });
  it("sem emails → anyEmail falso (motivo: sem email)", () => {
    expect(nexseedRecipients({ ...fam, email: null }, [{ user_id: "u-m", email: " " }], spacesByUser([]))).toEqual({ to: [], anyEmail: false });
  });
  it("família com a Financinhas desligada: quem escolheu só a Financinhas vê a NexSeed e recebe", () => {
    const by = spacesByUser([{ user_id: "u-resp", spaces: ["financinhas"] }]);
    expect(nexseedRecipients({ ...fam, financinhas_enabled: false }, [], by).to).toEqual(["resp@exemplo.pt"]);
  });
});

