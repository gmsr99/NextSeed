// I-56 · Importação do Sheet "NexSeed | Afiliados e parceiros" (CSV fictício
// com as mesmas colunas). A BD volta a validar (supabase/tests/190_crm.test.sql).
import { describe, expect, it } from "vitest";
import { decodeBytes, parseCsv, parseReach, parseSheet } from "../crm/importSheet";

const HEADER = "Nome,Segmento,Tipo,País,Canal principal,Ligação pública,Público,Alcance aproximado,Produto,Encaixe (1-3),Prioridade,Estado,Notas,Fonte";
const CSV = [
  HEADER,
  'Comunidade Exemplo,Norte,Comunidade de ensino doméstico,Portugal,Instagram,https://instagram.com/exemplo,"Ensino doméstico, afterschooling",12 000,NexSeed,3,a,Por contactar,Grupo ativo,Pesquisa',
  'Criadora Exemplo,—,criadora de conteúdo,Brasil,YouTube,—,mães que trabalham,~5k,Ambos,2,B,—,,—',
  'Banco Exemplo,Finanças,Marca,Portugal,Site,https://banco.exemplo.invalid,—,—,Financinhas,1,C,Não contactar,Produtos para crianças,Sheet',
  'Associação "Exemplo",,Associação,Espanha,Evento,,,muitos,Os dois,,,,"Nota com, vírgula",',
].join("\r\n");

describe("importação do Sheet (I-56)", () => {
  const parsed = parseSheet(CSV);

  it("lê as 4 linhas e não falta nenhuma coluna obrigatória", () => {
    expect(parsed.missing).toEqual([]);
    expect(parsed.rows).toHaveLength(4);
    expect(parsed.warnings).toEqual([]);
  });

  it("traduz os rótulos para as chaves e mostra o que mudou", () => {
    const { row, changes } = parsed.rows[0];
    expect(row).toMatchObject({ nome: "Comunidade Exemplo", tipo: "comunidade_ensino_domestico", pais: "PT", canal: "instagram",
      ligacao: "https://instagram.com/exemplo", publico: ["ensino_domestico", "afterschooling"], alcance: "12000", produto: "nexseed",
      encaixe: "3", prioridade: "A" });
    expect(row.notas).toBe("Segmento: Norte\nFonte: Pesquisa\nGrupo ativo");
    expect(changes).toContain('Tipo "Comunidade de ensino doméstico" → comunidade_ensino_domestico');
    expect(changes).toContain("Segmento vai para as notas");
    expect(changes).toContain("Fonte vai para as notas");
  });

  it('"—" e vazio contam como vazio; criadora de conteúdo → criadora_conteudo; Ambos → ambos', () => {
    const { row, changes } = parsed.rows[1];
    expect(row).toMatchObject({ tipo: "criadora_conteudo", pais: "BR", canal: "youtube", ligacao: null, alcance: "5000", produto: "ambos" });
    expect(row.publico).toEqual([]);
    expect(row.notas).toBe("Público: mães que trabalham");
    expect(changes).toContain("Público é texto livre: vai para as notas");
  });

  it('Estado "Não contactar" → nao_contactar com marca_financeira', () => {
    const { row } = parsed.rows[2];
    expect(row).toMatchObject({ tipo: "marca", nao_contactar: true, marca_financeira: true, publico: [], alcance: null });
  });

  it("aspas, vírgulas dentro de aspas, país fora da lista e valores que a BD vai recusar", () => {
    const { row } = parsed.rows[3];
    expect(row.nome).toBe('Associação "Exemplo"');
    expect(row.pais).toBe("outro");
    expect(row.canal).toBe("presencial");
    expect(row.produto).toBe("ambos");
    expect(row.alcance).toBe("muitos"); // fica como está: a BD diz "alcance não é um número"
    expect(row.notas).toBe("Nota com, vírgula");
  });

  it("cabeçalho por nome, em qualquer ordem, com colunas a mais", () => {
    const p = parseSheet("Notas;Nome;Coluna extra\nolá;Grupo Exemplo;x");
    expect(p.rows[0].row).toMatchObject({ nome: "Grupo Exemplo", notas: "olá" });
    expect(p.warnings[0]).toContain("Coluna extra");
  });

  it("sem a coluna Nome, recusa o ficheiro todo", () => {
    expect(parseSheet("Tipo,País\nGrupo,PT").missing).toEqual(["Nome"]);
  });

  it("BOM e Windows-1252 (Excel)", () => {
    expect(parseCsv("﻿Nome\nA")[0]).toEqual(["Nome"]);
    const win = new Uint8Array([0x4e, 0x6f, 0x6d, 0x65, 0x0a, 0x41, 0x73, 0x73, 0x6f, 0x63, 0x69, 0x61, 0xe7, 0xe3, 0x6f]); // "Nome\nAssociação" em cp1252
    const d = decodeBytes(win);
    expect(d.encoding).toBe("windows-1252");
    expect(d.text).toContain("Associação");
    expect(parseSheet(d.text, d.encoding).warnings[0]).toContain("Windows-1252");
  });

  it("alcance aproximado", () => {
    expect(parseReach("12.000")).toBe("12000");
    expect(parseReach("1,2 mil")).toBe("1200");
    expect(parseReach("3k")).toBe("3000");
    expect(parseReach("2 M")).toBe("2000000");
    expect(parseReach("cerca de mil")).toBe("cerca de mil");
  });
});
