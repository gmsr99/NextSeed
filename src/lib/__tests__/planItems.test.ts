import { describe, expect, it } from "vitest";
import { firstPlanWithItems, planItemCount } from "../planItems";

// T-31 · versões vazias não escondem o plano da semana
describe("planItems", () => {
  it("conta as atividades embebidas", () => {
    expect(planItemCount({ weekly_plan_items: [{ count: 43 }] })).toBe(43);
    expect(planItemCount({ weekly_plan_items: [] })).toBe(0);
    expect(planItemCount({})).toBe(0);
  });
  it("salta a versão mais recente se estiver vazia", () => {
    const plans = [
      { id: "nova-vazia", weekly_plan_items: [{ count: 0 }] },
      { id: "anterior", weekly_plan_items: [{ count: 43 }] },
    ];
    expect(firstPlanWithItems(plans)?.id).toBe("anterior");
    expect(firstPlanWithItems([{ id: "x", weekly_plan_items: [{ count: 0 }] }])).toBeNull();
    expect(firstPlanWithItems(null)).toBeNull();
  });
});
