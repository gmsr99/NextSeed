import { describe, expect, it } from "vitest";
import { MANUAL_SECTIONS, sectionsFor } from "@/content/manual";

const slugs = (nexseed: boolean, financinhas: boolean) =>
  sectionsFor(MANUAL_SECTIONS, { nexseed, financinhas }).map((s) => s.slug);

describe("manual separado por espaço (I-45 fase 5)", () => {
  it("só NexSeed: sem Financinhas, com as secções comuns", () => {
    const s = slugs(true, false);
    expect(s).not.toContain("financinhas");
    expect(s).toEqual(expect.arrayContaining(["planeador", "o-que-vejo", "familia"]));
  });
  it("só Financinhas: só a Financinhas e o que é comum", () => {
    expect(slugs(false, true)).toEqual(["financinhas", "o-que-vejo", "familia"]);
  });
  it("as duas: tudo", () => {
    expect(slugs(true, true)).toHaveLength(MANUAL_SECTIONS.length);
  });
  it("a entrada 'Como escolher o que vejo na app' existe e é comum", () => {
    const e = MANUAL_SECTIONS.find((s) => s.slug === "o-que-vejo");
    expect(e?.title).toBe("Como escolher o que vejo na app");
    expect(e?.space).toBe("comum");
  });
});
