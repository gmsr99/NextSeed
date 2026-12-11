import { describe, expect, it } from "vitest";
import { csvCell, toCsv } from "../crm/csv";

describe("exportação CSV do CRM (I-56)", () => {
  it("aspas, ponto e vírgula e quebras de linha", () => {
    expect(csvCell('Associação "Exemplo"; Lisboa')).toBe('"Associação ""Exemplo""; Lisboa"');
    expect(toCsv(["Nome", "Notas"], [["A", "linha 1\nlinha 2"]])).toBe('Nome;Notas\r\nA;"linha 1\nlinha 2"');
  });
  it("nunca deixa passar uma fórmula para o Excel", () => {
    expect(csvCell("=HYPERLINK(\"x\")")).toMatch(/^"?'=/);
    expect(csvCell("+351 900")).toBe("'+351 900");
    expect(csvCell("-")).toBe("'-");
  });
});
