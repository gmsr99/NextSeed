// T-26: cada atividade fica no bloco da disciplina certa, seja qual for a
// ordem ou o número de objetos que a IA devolve.
import { describe, it, expect, vi, beforeEach } from "vitest";

type Reply = (lines: { id: string; disc: string; line: string }[], prompt: string) => unknown[];
let reply: Reply = () => [];
const prompts: string[] = [];
vi.mock("../supabase", () => ({
  supabase: {
    functions: {
      invoke: async (_name: string, { body }: { body: { prompt: string } }) => {
        prompts.push(body.prompt);
        const lines = body.prompt.split("\n")
          .map((line) => ({ line, m: line.match(/^\d+\. \[(B\d+)\] .*? \(([a-z_]+)\)/) }))
          .filter((x) => x.m)
          .map(({ line, m }) => ({ id: m![1], disc: m![2], line }));
        return { data: { text: JSON.stringify(reply(lines, body.prompt)) }, error: null };
      },
    },
  },
}));
const { generateWithGemini, getLastJoinReport, regenerateActivity } = await import("../geminiPlanner");
const { joinBySlot, fillMissing } = await import("../planJoin");
const { DEFAULT_ROUTINE } = await import("../familyRoutine");

const child = (id: string, name: string, school_year: string) =>
  ({ id, name, school_year, learning_preferences: null, learning_pace: null }) as never;

/** Atividade "certa": o título diz a disciplina do bloco (e o id). */
const act = (id: string, disc: string, extra: Record<string, unknown> = {}) => ({
  slot: id, discipline: disc, title: `T ${disc} ${id}`, description: `Objetivo: ${disc}.`, materials: ["papel"], portfolio: "", theme: "", ...extra,
});
const correct = (lines: { id: string; disc: string }[], _prompt?: string) => lines.map((l) => act(l.id, l.disc));

/** Cada atividade está no bloco da sua disciplina (o título traz a disciplina). */
function expectAllInPlace(items: { discipline: string; title: string; is_friday_world: boolean }[]) {
  const wrong = items.filter((i) => !i.is_friday_world && !i.title.includes(` ${i.discipline} B`));
  expect(wrong.map((i) => `${i.discipline} ← ${i.title}`)).toEqual([]);
}

beforeEach(() => { prompts.length = 0; reply = correct; });

describe("T-26 · junção da resposta da IA ao horário", () => {
  it("reproduz o plano de 7 dez: um objeto a mais no início não desloca as atividades", async () => {
    reply = (lines) => [{ title: "Como bebem as plantas?", description: "", materials: [], theme: "Como bebem as plantas?" }, ...correct(lines, "")];
    const items = await generateWithGemini([child("p", "Ana", "Pré-escolar"), child("a", "Rui", "3º ano")], {}, "");
    expectAllInPlace(items);
    expect(getLastJoinReport()).toMatchObject({ desconhecidas: 1, em_falta: 0 });
  });

  it("um objeto em falta a meio: os seguintes não mudam de bloco e só esse se pede outra vez", async () => {
    let call = 0;
    reply = (lines) => {
      call++;
      if (call === 1) return correct(lines, "").filter((a) => a.slot !== "B4");
      return [act("B4", lines.find((l) => l.id === "B4")!.disc)];
    };
    const items = await generateWithGemini([child("a", "Rui", "2º ano")], {}, "");
    expectAllInPlace(items);
    expect(prompts).toHaveLength(2);
    expect(prompts[1]).toMatch(/Devolve APENAS as atividades com estes ids \(1\).*: B4\.$/);
    expect(getLastJoinReport()).toMatchObject({ em_falta: 1, pedidas_de_novo: 1, em_falta_no_fim: 0 });
  });

  it("a resposta por outra ordem fica no sítio certo", async () => {
    reply = (lines) => correct(lines, "").reverse();
    expectAllInPlace(await generateWithGemini([child("a", "Rui", "1º ano")], {}, ""));
  });

  it("disciplina trocada (id de um bloco, conteúdo de outro): não entra e pede-se outra vez", async () => {
    let call = 0;
    reply = (lines) => {
      call++;
      const all = correct(lines, "");
      if (call === 1) return all.map((a) => (a.slot === "B2" ? act("B2", "language") : a)); // B2 é Matemática
      return [act("B2", "math")];
    };
    const items = await generateWithGemini([child("a", "Rui", "2º ano")], {}, "");
    expectAllInPlace(items);
    expect(getLastJoinReport()).toMatchObject({ disciplina_trocada: 1, pedidas_de_novo: 1, em_falta_no_fim: 0 });
  });

  it("se a 2.ª resposta também falha, o bloco fica com o nome da disciplina (nunca com a atividade de outro)", async () => {
    reply = (lines, prompt) => (prompt.includes("SÓ ESTAS") ? [] : correct(lines, "").filter((a) => a.slot !== "B1"));
    const items = await generateWithGemini([child("a", "Rui", "2º ano")], {}, "");
    const first = items.find((i) => i.day_of_week === 1 && i.sort_order === 0)!;
    expect(first.discipline).toBe("language");
    expect(first.title).toBe("Português");
    expectAllInPlace(items.filter((i) => i !== first));
  });

  it("pré-escolar sozinho (áreas OCEPE) e com irmão do 1.º ciclo", async () => {
    expectAllInPlace(await generateWithGemini([child("p", "Ana", "Pré-escolar (4 anos)")], {}, ""));
    expectAllInPlace(await generateWithGemini([child("p", "Ana", "Pré-escolar (5 anos)"), child("a", "Rui", "1º ano")], {}, ""));
  });

  it("três crianças, com um objeto a mais no fim", async () => {
    reply = (lines) => [...correct(lines, ""), act("B999", "math")];
    const items = await generateWithGemini([child("a", "A", "1º ano"), child("b", "B", "3º ano"), child("c", "C", "4º ano")], {}, "");
    expectAllInPlace(items);
    expect(new Set(items.map((i) => i.child_id))).toEqual(new Set(["a", "b", "c"]));
  });

  it("dias curtos, dia sem estudo e saídas (V-69)", async () => {
    const routine = { ...DEFAULT_ROUTINE, days: ["full", "short", "off", "full", "full"], outings: ["none", "none", "none", "afternoon", "day"] } as never;
    reply = (lines) => [{ theme: "Tema" }, ...correct(lines, "").reverse()];
    const items = await generateWithGemini([child("a", "Rui", "2º ano"), child("p", "Ana", "Pré-escolar")], {}, "Museu", "", {}, {}, {}, {}, [], routine);
    expect(items.some((i) => i.day_of_week === 3)).toBe(false);
    expect(items.some((i) => i.is_friday_world)).toBe(true);
    expectAllInPlace(items);
  });

  it("resposta antiga sem ids: só se junta pela posição com o número certo", async () => {
    reply = (lines) => lines.map((l) => ({ title: `T ${l.disc} ${l.id}`, description: "x", materials: [] }));
    expectAllInPlace(await generateWithGemini([child("a", "Rui", "2º ano")], {}, ""));
    expect(getLastJoinReport()).toMatchObject({ por_posicao: true, em_falta: 0 });

    // sem ids e com um a mais: não se adivinha, pede-se outra vez
    reply = (lines, prompt) => (prompt.includes("SÓ ESTAS")
      ? lines.filter((l) => prompt.includes(`${l.id},`) || prompt.includes(`${l.id}.`)).map((l) => act(l.id, l.disc))
      : [{ title: "a mais" }, ...lines.map((l) => ({ title: `T ${l.disc} ${l.id}`, description: "x", materials: [] }))]);
    expectAllInPlace(await generateWithGemini([child("a", "Rui", "2º ano")], {}, ""));
    expect(getLastJoinReport()).toMatchObject({ por_posicao: false, em_falta_no_fim: 0 });
  });

  it("regenerar uma atividade mantém o bloco e a disciplina", async () => {
    reply = () => ({ title: "Nova", description: "Objetivo: outra.", materials: [] }) as never;
    const item = { child_id: "a", day_of_week: 2, time_slot: "09:45-10:10", discipline: "math", title: "Velha", description: "x", materials: [], is_friday_world: false, sort_order: 0 };
    const patch = await regenerateActivity(child("a", "Rui", "2º ano"), item as never, []);
    expect(Object.keys(patch).sort()).toEqual(["description", "materials", "title"]);
    expect(prompts[0]).toContain("Matemática");
  });
});

describe("joinBySlot", () => {
  const slots = [{ discipline: "language" }, { discipline: "math" }, { discipline: "world_visit" }];
  it("aceita ids escritos de outras formas e a saída como world", () => {
    const { joined, report } = joinBySlot(slots, [
      { slot: "b1", discipline: "language" }, { slot: "[B2]", discipline: "math" }, { slot: "3", discipline: "world" },
    ]);
    expect(joined.every(Boolean)).toBe(true);
    expect(report.em_falta).toBe(0);
  });
  it("repetido fica o primeiro; chave desconhecida de disciplina não conta como troca", () => {
    const { joined, report } = joinBySlot(slots, [
      { slot: "B1", title: "1" }, { slot: "B1", title: "2" }, { slot: "B2", discipline: "matemática" },
    ]);
    expect(joined[0]?.title).toBe("1");
    expect(report).toMatchObject({ repetidas: 1, disciplina_trocada: 0, em_falta: 1 });
  });
  it("fillMissing não troca o que já estava certo", () => {
    const first = joinBySlot(slots, [{ slot: "B1", title: "certo" }]).joined;
    const { joined } = fillMissing(slots, first, [{ slot: "B1", title: "intruso" }, { slot: "B2", title: "dois" }, { slot: "B3", title: "três" }]);
    expect(joined.map((j) => j?.title)).toEqual(["certo", "dois", "três"]);
  });
});
