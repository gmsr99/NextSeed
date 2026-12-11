import { describe, expect, it } from "vitest";
import { proposeSignalsForNote, stems, type NoteSignal } from "../financinhas/noteSignals";

// I-23 · propor sinais a partir de uma nota livre. Dados fictícios (C1, C2).
const sig = (id: string, child: string, code: string, description: string, status = "pendente"): NoteSignal =>
  ({ id, child_id: child, skill_code: code, description, status });

const SINAIS = [
  sig("s1", "c1", "AD3", "Nomeia sozinho uma vontade que passou."),
  sig("s2", "c1", "GP2", "Separa dinheiro para o mealheiro da bicicleta e conta quanto falta."),
  sig("s3", "c2", "AD3", "Nomeia sozinha uma vontade que passou."),
  sig("s4", "c1", "RH1", "Agradece sem lhe pedirem.", "confirmado"),
];

describe("stems", () => {
  it("ignora acentos, maiúsculas, palavras curtas e palavras vazias", () => {
    const s = stems("Hoje a C1 já não quis o brinquedo: a VONTADE passou!");
    expect([...s.keys()]).toEqual(["brinq", "vonta", "passo"]);
  });
});

describe("proposeSignalsForNote", () => {
  it("propõe o sinal da mesma criança quando a nota o descreve", () => {
    const p = proposeSignalsForNote("Na loja lembrou-se que a vontade do carrinho já tinha passado.", "c1", SINAIS);
    expect(p.map((x) => x.signal.id)).toEqual(["s1"]);
    expect(p[0].porque).toEqual(["vontade", "passado"]);
  });

  it("nunca propõe sinais de outra criança nem já resolvidos", () => {
    expect(proposeSignalsForNote("A vontade passou sozinha.", "c2", SINAIS).map((x) => x.signal.id)).toEqual(["s3"]);
    expect(proposeSignalsForNote("Agradeceu sem pedirem, que bom.", "c1", SINAIS)).toEqual([]);
  });

  it("uma só palavra em comum, ou só palavras gerais de dinheiro, não chega", () => {
    expect(proposeSignalsForNote("Fizemos contas com dinheiro de brincar.", "c1", SINAIS)).toEqual([]);
  });

  it("o código da competência escrito na nota chega", () => {
    expect(proposeSignalsForNote("Vi o GP2 hoje!", "c1", SINAIS).map((x) => x.signal.id)).toEqual(["s2"]);
  });

  it("ordena por palavras em comum e limita o número de propostas", () => {
    const p = proposeSignalsForNote(
      "Pôs dinheiro no mealheiro para a bicicleta e contou quanto falta. A vontade do jogo passou.", "c1", SINAIS);
    expect(p.map((x) => x.signal.id)).toEqual(["s2", "s1"]);
    expect(proposeSignalsForNote("mealheiro bicicleta falta vontade passou", "c1", SINAIS, { max: 1 })).toHaveLength(1);
  });

  it("nota vazia ou sem sinais: nada", () => {
    expect(proposeSignalsForNote("   ", "c1", SINAIS)).toEqual([]);
    expect(proposeSignalsForNote("A vontade passou", "c1", [])).toEqual([]);
  });

  it("acentos e emoji não atrapalham", () => {
    expect(proposeSignalsForNote("🐷 Já não quer: a vontáde PASSOU", "c1", SINAIS).map((x) => x.signal.id)).toEqual(["s1"]);
  });
});
