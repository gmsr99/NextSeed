// P-04: "sem escolha = plano igual ao de hoje". As referências em
// __snapshots__/p04/ foram gravadas a 14 dez 2026 com o gerador de antes do
// P-04 (commit d41595b), para várias famílias e semanas. Sem minutos
// escolhidos e sem verão, o plano sem IA e o pedido à IA têm de sair iguais.
import { describe, it, expect, vi } from "vitest";

let prompts: string[] = [];
vi.mock("../supabase", () => ({
  supabase: {
    functions: {
      invoke: async (_name: string, { body }: { body: { prompt: string } }) => {
        prompts.push(body.prompt);
        const lines = body.prompt.split("\n").filter((l) => /^\d+\. \[B\d+\]/.test(l));
        return {
          data: {
            text: JSON.stringify(lines.map((l, i) => ({
              slot: l.match(/\[(B\d+)\]/)![1],
              discipline: l.match(/\((\w+)\)/)?.[1],
              title: `Atividade ${i}`,
              description: "Fazer isto.",
              materials: ["papel"],
              portfolio: "",
              theme: "",
            }))),
          },
          error: null,
        };
      },
    },
  },
}));
const { generateWithGemini } = await import("../geminiPlanner");
const { generateWeeklyPlan } = await import("../planGenerator");
const { normalizeRoutine } = await import("../familyRoutine");

const child = (id: string, name: string, school_year: string) =>
  ({ id, name, school_year, learning_preferences: null, learning_pace: null, interests: [] }) as never;

const FAMILIES = {
  primario: [child("c1", "C1", "2º ano")],
  pre: [child("c2", "C2", "Pré-escolar 5/6 anos")],
  dois: [child("c1", "C1", "2º ano"), child("c2", "C2", "Pré-escolar 5/6 anos")],
};
const ROUTINES = {
  sempre: null,
  sexta_curta: normalizeRoutine(["full", "full", "full", "full", "short"], false),
  livre_e_ver_mundo: normalizeRoutine(["full", { m: "full", o: "morning" }, "free", { m: "short", o: "none" }, { m: "full", o: "day" }], false),
  sem_quarta_tarde_fora: normalizeRoutine(["full", "full", "off", { m: "full", o: "afternoon" }, "full"], false),
};

describe("P-04 · sem escolha, o plano fica igual ao de antes", () => {
  for (const [fam, children] of Object.entries(FAMILIES)) {
    for (const [rt, routine] of Object.entries(ROUTINES)) {
      it(`plano sem IA · ${fam} · ${rt}`, async () => {
        const items = generateWeeklyPlan(children, { c1: ["vulcões"], c2: ["animais"] }, "Museu", "dinossauros", routine);
        await expect(JSON.stringify(items, null, 1)).toMatchFileSnapshot(`./__snapshots__/p04/sem-ia_${fam}_${rt}.json`);
      });
      it(`pedido à IA · ${fam} · ${rt}`, async () => {
        prompts = [];
        const items = await generateWithGemini(children, { c1: ["vulcões"], c2: ["animais"] }, "Museu", "dinossauros", {}, {}, {}, {}, [], routine, "2027-01-04");
        await expect(prompts.join("\n\n=====\n\n")).toMatchFileSnapshot(`./__snapshots__/p04/pedido_${fam}_${rt}.txt`);
        await expect(JSON.stringify(items.map((i) => [i.child_id, i.day_of_week, i.time_slot, i.discipline, i.title]), null, 0))
          .toMatchFileSnapshot(`./__snapshots__/p04/blocos_${fam}_${rt}.json`);
      });
    }
  }
});
