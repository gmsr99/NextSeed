import { describe, it, expect } from "vitest";
import { distinctMissions, nextStep, stepAfterCompleting, stepFor, PATH_STEPS } from "../missionPath";

const done = (...ids: string[]) => ids.map((missionId) => ({ missionId }));

describe("caminho das Missões do Mundo", () => {
  it("começa em Explorador do Espaço", () => {
    expect(stepFor(0).id).toBe("explorer");
    expect(nextStep(0)?.id).toBe("guardian");
  });

  it("conta missões diferentes; repetir não sobe", () => {
    expect(distinctMissions(done("a", "a", "a"))).toBe(1);
    expect(stepFor(distinctMissions(done("a", "a", "a"))).id).toBe("explorer");
    expect(stepFor(distinctMissions(done("a", "b"))).id).toBe("guardian");
  });

  it("anuncia o título novo só quando uma missão nova o atinge", () => {
    expect(stepAfterCompleting(done("a"), "b")?.id).toBe("guardian");
    expect(stepAfterCompleting(done("a"), "a")).toBeNull();
    expect(stepAfterCompleting(done("a", "b"), "c")).toBeNull();
    expect(stepAfterCompleting(done("a", "b", "c"), "d")?.id).toBe("caretaker");
  });

  it("o último título não tem seguinte", () => {
    const last = PATH_STEPS[PATH_STEPS.length - 1];
    expect(stepFor(last.minMissions + 5).id).toBe(last.id);
    expect(nextStep(last.minMissions)).toBeNull();
  });

  it("ignora conclusões sem missão do catálogo", () => {
    expect(distinctMissions(done("", "a"))).toBe(1);
  });
});
