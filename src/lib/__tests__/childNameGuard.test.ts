import { describe, expect, it } from "vitest";
import { ageLabel, ageOn, findChildNames, replaceChildNames, CHILD_NAME_WARNING } from "../childNameGuard";

const TODAY = new Date(2026, 11, 9);
const kids = [
  { name: "Inês Exemplo", birth_date: "2019-03-01" }, // 7
  { name: "Duarte", birth_date: "2022-12-20" },       // 3 (faz 4 a 20 dez)
  { name: "Lu", birth_date: "2020-01-01" },           // nome curto: não se procura
  { name: "Tomé", birth_date: null },
];

describe("aviso do nome da criança no Fórum", () => {
  it("encontra o primeiro nome, sem ligar a maiúsculas nem a acentos", () => {
    expect(findChildNames("Hoje a ines não quis estudar", kids).map((k) => k.name)).toEqual(["Inês Exemplo"]);
    expect(findChildNames("O DUARTE e a Inês brincaram", kids)).toHaveLength(2);
  });
  it("só palavras inteiras (Inesperado não é Inês; Duartes também não)", () => {
    expect(findChildNames("Foi inesperado", kids)).toEqual([]);
    expect(findChildNames("Os Duartes da rua", kids)).toEqual([]);
  });
  it("nomes com menos de 3 letras não se procuram (lu, luz)", () => {
    expect(findChildNames("A Lu foi à luz", kids)).toEqual([]);
  });
  it("com pontuação, apóstrofos e emoji à volta", () => {
    expect(findChildNames("(Inês!) 🎨 e o Tomé, d'ali", kids)).toHaveLength(2);
  });
  it("família sem crianças, ou texto vazio: nada", () => {
    expect(findChildNames("Inês", [])).toEqual([]);
    expect(findChildNames("", kids)).toEqual([]);
  });
  it("troca o nome pela idade, mantendo o resto do texto", () => {
    expect(replaceChildNames("A Inês (e o duarte) leram 📚.", kids, TODAY)).toBe("A criança de 7 anos (e a criança de 3 anos) leram 📚.");
    expect(replaceChildNames("O Tomé dormiu", kids, TODAY)).toBe("A criança dormiu");
    expect(replaceChildNames("Inesperado", kids, TODAY)).toBe("Inesperado");
    expect(replaceChildNames("Ontem, Inês leu", kids, TODAY)).toBe("Ontem, a criança de 7 anos leu");
    expect(replaceChildNames("Falei com a Inês", kids, TODAY)).toBe("Falei com a criança de 7 anos");
  });
  it("idade: o aniversário conta no próprio dia", () => {
    expect(ageOn("2022-12-09", TODAY)).toBe(4);
    expect(ageOn("2022-12-10", TODAY)).toBe(3);
    expect(ageOn(null, TODAY)).toBeNull();
    expect(ageLabel(1)).toBe("a criança de 1 ano");
  });
  it("o texto do aviso é o pedido", () => {
    expect(CHILD_NAME_WARNING).toBe("Escreveste o nome de uma criança. Queres trocar pela idade?");
  });
});
