import { describe, expect, it } from "vitest";
import { helpSlugFor } from "../helpRoutes";
import { MANUAL_SECTIONS } from "@/content/manual";

describe("ajuda por espaço (I-45, revisão)", () => {
  it("no invólucro da Financinhas nunca leva a Como começar", () => {
    for (const p of ["/children", "/settings", "/financinhas", "/agenda/triagem", "/admin/feedback", "/ajuda", "/children/"]) {
      expect(helpSlugFor(p, "financinhas")).not.toBe("comecar");
    }
    expect(helpSlugFor("/children", "financinhas")).toBe("familia");
    expect(helpSlugFor("/settings", "financinhas")).toBe("familia");
    expect(helpSlugFor("/agenda/triagem", "financinhas")).toBe("financinhas");
  });
  it("no invólucro da NexSeed fica como estava", () => {
    expect(helpSlugFor("/children", "nexseed")).toBe("comecar");
    expect(helpSlugFor("/weekly-planner", "nexseed")).toBe("planeador");
    expect(helpSlugFor("/admin/feedback", "nexseed")).toBeUndefined();
  });
  it("as secções usadas existem e não são da NexSeed", () => {
    for (const slug of ["familia", "financinhas"]) {
      const sec = MANUAL_SECTIONS.find((s) => s.slug === slug);
      expect(sec).toBeDefined();
      expect(sec?.space).not.toBe("nexseed");
    }
  });
});
