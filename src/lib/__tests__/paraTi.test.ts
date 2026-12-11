import { describe, it, expect } from "vitest";
import { PALAVRAS, PERCURSOS } from "@/content/para-ti";
import {
  palavraDaSemana, chaveDaSemana, findLeitura, leituraUrl, progresso, textoProgresso, canSeeParaTi, PARA_TI_REVISTO,
} from "@/lib/paraTi";

describe("Para ti · conteúdo", () => {
  it("ids de leituras únicos e todas as palavras ligam a leituras que existem", () => {
    const ids = PERCURSOS.flatMap((p) => p.leituras.map((l) => l.id));
    expect(new Set(ids).size).toBe(ids.length);
    // uma palavra revista só liga a leituras revistas; uma em rascunho, a qualquer uma (só a equipa a vê)
    for (const w of PALAVRAS) if (w.leitura) expect(findLeitura(w.leitura, w.estado === "rascunho"), `${w.id} → ${w.leitura}`).toBeDefined();
  });

  it("o mesmo tipo de palavra nunca aparece em duas semanas seguidas (também na volta)", () => {
    for (let i = 0; i < PALAVRAS.length; i++) {
      const next = PALAVRAS[(i + 1) % PALAVRAS.length];
      expect(PALAVRAS[i].tipo).not.toBe(next.tipo);
    }
  });

  it("'reconhecer' no máximo uma vez em cada três semanas", () => {
    const n = PALAVRAS.filter((w) => w.tipo === "reconhecer").length;
    expect(n).toBeLessThanOrEqual(Math.ceil(PALAVRAS.length / 3));
  });

  it("cada leitura tem a ideia, o 'se hoje não correu assim' e a frase; as que contam têm ferramenta e inspiração", () => {
    for (const p of PERCURSOS) for (const l of p.leituras) {
      expect(l.ideia && l.seNao.texto && l.frase).toBeTruthy();
      if (l.conta !== false) {
        expect(l.ferramenta?.length ?? 0).toBeGreaterThan(0);
        expect(l.ferramenta!.length).toBeLessThanOrEqual(3);
        expect(l.inspiracao).toBeTruthy();
      }
    }
  });
});

describe("Para ti · palavra da semana", () => {
  it("é a mesma de segunda a domingo e muda na segunda seguinte", () => {
    const seg = palavraDaSemana(new Date(2026, 11, 7));
    expect(palavraDaSemana(new Date(2026, 11, 13, 22))).toBe(seg);
    expect(palavraDaSemana(new Date(2026, 11, 14))).not.toBe(seg);
  });

  it("a primeira semana do ano letivo começa na primeira palavra e dá a volta (só as revistas rodam)", () => {
    const revistas = PALAVRAS.filter((w) => w.estado === "revisto");
    expect(palavraDaSemana(new Date(2026, 8, 7)).id).toBe(revistas[0].id);
    expect(palavraDaSemana(new Date(2026, 8, 7 + 7 * revistas.length)).id).toBe(revistas[0].id);
    // antes da âncora também funciona (sem índices negativos)
    expect(palavraDaSemana(new Date(2026, 7, 31)).id).toBe(revistas[revistas.length - 1].id);
  });

  it("a chave da semana é a segunda-feira", () => {
    expect(chaveDaSemana(new Date(2026, 11, 10))).toBe("2026-12-07");
  });
});

describe("Para ti · progresso e acesso", () => {
  it("'Quando é demais' não conta para o N de M", () => {
    const p = PERCURSOS.find((x) => x.id === "cuidar-de-ti")!;
    const all = new Set(p.leituras.map((l) => l.id));
    expect(progresso(p, all)).toEqual({ lidas: 5, total: 5 });
    expect(textoProgresso(progresso(p, new Set()))).toBe("Ainda não começado");
    expect(textoProgresso({ lidas: 1, total: 5 })).toBe("1 de 5 lidas");
    expect(textoProgresso({ lidas: 2, total: 6 })).toBe("2 de 6 lidas");
  });

  it("os links levam ao percurso certo", () => {
    expect(leituraUrl("dizer-o-que-ves")).toBe("/para-ti/os-dois-papeis/dizer-o-que-ves");
    expect(leituraUrl("nao-existe")).toBe("/para-ti");
  });

  it("enquanto não for revisto, só a equipa vê", () => {
    expect(canSeeParaTi(true)).toBe(true);
    expect(canSeeParaTi(false)).toBe(PARA_TI_REVISTO);
  });
});
