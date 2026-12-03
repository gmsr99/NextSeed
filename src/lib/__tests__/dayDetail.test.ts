import { describe, it, expect } from "vitest";
import { activityDetail, modeLabel } from "../dayDetail";

describe("Ver o dia: atividade em detalhe (P-44)", () => {
  it("separa modo, objetivo, passos, explicação e portefólio", () => {
    const d = activityDetail(
      "Com o adulto: Objetivo: distinguir quando o g soa como j. Diz palavras e a criança separa-as em dois montes. Para explicar: antes de e e i, o g soa como j (gelado, girafa). | Portefólio: foto dos montes",
    );
    expect(modeLabel(d.mode)).toBe("Com o adulto");
    expect(d.objective).toBe("distinguir quando o g soa como j.");
    expect(d.steps).toBe("Diz palavras e a criança separa-as em dois montes.");
    expect(d.explain).toBe("antes de e e i, o g soa como j (gelado, girafa).");
    expect(d.portfolio).toBe("foto dos montes");
  });
  it("planos antigos, sem objetivo nem explicação, ficam só com os passos", () => {
    const d = activityDetail("Sozinho: contar os lápis do estojo.");
    expect(d).toMatchObject({ mode: "sozinho", objective: "", steps: "contar os lápis do estojo.", explain: "" });
  });
  it("leitura em episódios: texto, pergunta e conversa", () => {
    const d = activityDetail(JSON.stringify({ episode_text: "A Marta foi à quinta.", comprehension_question: "Onde foi?", discussion_prompt: "E tu?" }));
    expect(d.reading).toEqual({ text: "A Marta foi à quinta.", question: "Onde foi?", discussion: "E tu?" });
  });
  it("vazio não parte", () => {
    expect(activityDetail(null).steps).toBe("");
  });
});
