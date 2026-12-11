import { describe, expect, it } from "vitest";
import { ETIQUETAS, PALAVRAS, PERCURSOS, type Leitura, type Palavra } from "@/content/para-ti";
import { chaveDaSemana, findLeitura, leiturasPorEtiqueta, palavraDaSemana, percursosVisiveis, progresso } from "@/lib/paraTi";

// Ids publicados antes do I-54: os vistos "lida" estão guardados na BD por
// estes ids (migração 048). Nunca podem desaparecer nem mudar.
const IDS_LEITURAS_PUBLICADAS = [
  "uma-so-coisa", "o-teu-tempo", "a-carga-que-nao-se-ve", "dizer-nao-sem-culpa", "pedir-ajuda", "quando-e-demais",
  "dizer-o-que-ves", "o-que-sentes", "pedir-em-vez-de-mandar", "ligacao-antes-da-correcao", "ritual-do-estudo", "elogiar-o-esforco",
];
const IDS_PALAVRAS = ["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8"];
const PROIBIDAS = ["épico", "incrível", "devem", "coaching", "streak"];

const todas = (): Leitura[] => PERCURSOS.flatMap((p) => p.leituras);
const textoDe = (l: Leitura) => [l.titulo, l.ideia, l.porque, ...(l.ferramenta ?? []), l.experimenta ?? "", l.seNao.titulo ?? "", l.seNao.texto, l.frase, l.inspiracao ?? "", ...(l.sinais ?? []), l.nota ?? ""].join(" ");
const frases = (n: string) => n.split(/(?<=[.!?…])\s+/).filter((x) => x.trim()).length;

describe("Para ti · os ids guardados na BD continuam válidos", () => {
  it("todas as leituras publicadas existem com o mesmo id e continuam revistas", () => {
    for (const id of IDS_LEITURAS_PUBLICADAS) {
      const f = findLeitura(id);
      expect(f, id).toBeDefined();
      expect(f!.leitura.estado).toBe("revisto");
    }
    // e as que já existiam continuam no mesmo percurso (o endereço não muda)
    expect(findLeitura("dizer-o-que-ves")!.percurso.id).toBe("os-dois-papeis");
    expect(findLeitura("quando-e-demais")!.percurso.id).toBe("cuidar-de-ti");
  });
  it("as palavras s1 a s8 existem", () => {
    expect(PALAVRAS.map((p) => p.id)).toEqual(expect.arrayContaining(IDS_PALAVRAS));
  });
  it("ids únicos em todo o conteúdo", () => {
    const ids = todas().map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(PERCURSOS.map((p) => p.id)).size).toBe(PERCURSOS.length);
    expect(new Set(PALAVRAS.map((p) => p.id)).size).toBe(PALAVRAS.length);
  });
});

describe("Para ti · modelo de leitura", () => {
  it("cada leitura tem todos os campos fixos (as de apoio, os seus)", () => {
    for (const l of todas()) {
      expect(l.titulo, l.id).toBeTruthy();
      expect(l.seNao.texto, l.id).toBeTruthy();
      expect(l.frase, l.id).toBeTruthy();
      expect(l.etiquetas.length, l.id).toBeGreaterThan(0);
      if (l.tipo === "apoio") {
        expect(l.apoio?.length, l.id).toBeGreaterThan(0);
        expect(l.conta, l.id).toBe(false);
        continue;
      }
      expect(frases(l.ideia), `${l.id}: a ideia`).toBeGreaterThanOrEqual(1);
      expect(frases(l.ideia), `${l.id}: a ideia`).toBeLessThanOrEqual(3);
      expect(frases(l.porque), `${l.id}: porque ajuda`).toBeLessThanOrEqual(3);
      expect(l.porque, l.id).toBeTruthy();
      expect(l.ferramenta?.length ?? 0, `${l.id}: a ferramenta`).toBeGreaterThan(0);
      expect(l.ferramenta!.length, `${l.id}: no máximo 3 passos`).toBeLessThanOrEqual(3);
      expect(l.experimenta, `${l.id}: experimenta esta semana`).toBeTruthy();
      expect(l.inspiracao, `${l.id}: inspiração`).toMatch(/,/); // autor, obra
    }
  });
  it("etiquetas só da lista: comunicação, conflitos, tempo, autonomia, emoções, limites, comunidade", () => {
    for (const l of todas()) for (const e of l.etiquetas) expect(ETIQUETAS, `${l.id}: ${e}`).toContain(e);
  });
  it("sem palavras proibidas (épico, incrível, devem, coaching, streak)", () => {
    const textos = [
      ...todas().map((l) => [l.id, textoDe(l)]),
      ...PALAVRAS.map((p) => [p.id, p.texto.join(" ")]),
      ...PERCURSOS.map((p) => [p.id, `${p.titulo} ${p.tensao}`]),
    ];
    for (const [id, t] of textos) {
      for (const w of PROIBIDAS) expect(new RegExp(`(^|[^\\p{L}])${w}([^\\p{L}]|$)`, "iu").test(t), `${id}: "${w}"`).toBe(false);
    }
  });
  it("o teste das palavras proibidas apanha-as mesmo com maiúsculas", () => {
    expect(new RegExp(`(^|[^\\p{L}])devem([^\\p{L}]|$)`, "iu").test("Os pais Devem saber")).toBe(true);
    expect(new RegExp(`(^|[^\\p{L}])devem([^\\p{L}]|$)`, "iu").test("devemos")).toBe(false);
  });
});

describe("Para ti · revisto e rascunho", () => {
  it("as famílias não veem os percursos em rascunho; a equipa vê-os", () => {
    const fam = percursosVisiveis(false).map((p) => p.id);
    const eq = percursosVisiveis(true).map((p) => p.id);
    expect(fam).toEqual(["cuidar-de-ti", "os-dois-papeis"]);
    for (const id of ["rotina-sem-rigidez", "o-olhar-dos-outros", "quando-a-crianca-nao-quer", "irmaos-de-idades-diferentes", "tempo-para-o-casal-e-para-ti"]) {
      expect(eq).toContain(id);
      expect(fam).not.toContain(id);
    }
  });
  it("lote 2 (noite 4): as leituras dos 5 percursos novos e as palavras s9 a s24 estão em rascunho", () => {
    for (const p of PERCURSOS.filter((x) => x.estado === "rascunho")) {
      expect(p.leituras.length, p.id).toBeGreaterThanOrEqual(5);
      expect(p.leituras.length, p.id).toBeLessThanOrEqual(6);
      for (const l of p.leituras) expect(l.estado, l.id).toBe("rascunho");
    }
    const lote2 = PALAVRAS.filter((w) => Number(w.id.slice(1)) >= 9);
    expect(lote2).toHaveLength(16);
    for (const w of lote2) expect(w.estado, w.id).toBe("rascunho");
    // de 14 dez 2026 a 29 mar 2027, uma por semana
    expect(lote2.map((w) => w.semana)[0]).toBe("2026-12-14");
    expect(lote2.map((w) => w.semana).at(-1)).toBe("2027-03-29");
  });
  it("lote 2: sem linhas de apoio nem contactos (decisão do Elton, 5 dez)", () => {
    const novas = PERCURSOS.filter((x) => x.estado === "rascunho").flatMap((p) => p.leituras);
    const textos = [...novas.map(textoDe), ...PALAVRAS.filter((w) => w.estado === "rascunho").map((w) => w.texto.join(" "))];
    for (const t of textos) {
      expect(t).not.toMatch(/SNS ?24|\b112\b|linha de (apoio|ajuda)|\b\d{3} ?\d{3} ?\d{3}\b/i);
    }
    for (const l of novas) expect(l.apoio, l.id).toBeUndefined();
  });
  it("os percursos novos têm título e descrição", () => {
    for (const p of PERCURSOS.filter((x) => x.estado === "rascunho")) {
      expect(p.titulo && p.tensao).toBeTruthy();
    }
  });
  it("Caixa de ferramentas: leituras revistas de todos os percursos, sem a página de apoio", () => {
    const com = leiturasPorEtiqueta("comunicação");
    expect(com.length).toBeGreaterThan(1);
    expect(new Set(com.map((x) => x.percurso.id)).size).toBeGreaterThan(1);
    expect(com.every((x) => x.leitura.estado === "revisto")).toBe(true);
    expect(leiturasPorEtiqueta("emoções").some((x) => x.leitura.tipo === "apoio")).toBe(false);
  });
  it("o progresso conta só o que a pessoa vê", () => {
    const p = percursosVisiveis(false).find((x) => x.id === "cuidar-de-ti")!;
    expect(progresso(p, new Set()).total).toBe(5);
  });
});

describe("Para ti · calendário das palavras (2027 inteiro)", () => {
  const mondays2027: Date[] = [];
  for (let d = new Date(2027, 0, 4); d.getFullYear() === 2027; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7)) mondays2027.push(d);

  it("todas as semanas de 2027 têm uma palavra revista, a mesma de segunda a domingo", () => {
    expect(mondays2027).toHaveLength(52);
    for (const seg of mondays2027) {
      const p = palavraDaSemana(seg);
      expect(p.estado).toBe("revisto");
      const dom = new Date(seg.getFullYear(), seg.getMonth(), seg.getDate() + 6, 22);
      expect(palavraDaSemana(dom).id).toBe(p.id);
    }
  });
  it("sem palavra marcada, repete as publicadas pela ordem, a começar pela mais antiga", () => {
    const ordem = mondays2027.slice(0, 16).map((d) => palavraDaSemana(d).id);
    // ciclo de 8 (s1…s8), sem saltos
    for (let i = 8; i < ordem.length; i++) expect(ordem[i]).toBe(ordem[i - 8]);
    expect(new Set(ordem.slice(0, 8)).size).toBe(8);
  });
  it("uma palavra revista marcada para uma semana aparece nessa semana; em rascunho, só a equipa a vê", () => {
    const seg = new Date(2027, 5, 7); // semana sem palavra marcada
    const base: Palavra = { id: "t1", estado: "revisto", semana: chaveDaSemana(seg), tipo: "ideia", texto: ["Teste."] };
    expect(palavraDaSemana(seg, [...PALAVRAS, base]).id).toBe("t1");
    const rasc = { ...base, estado: "rascunho" as const };
    expect(palavraDaSemana(seg, [...PALAVRAS, rasc]).id).not.toBe("t1");
    expect(palavraDaSemana(seg, [...PALAVRAS, rasc]).estado).toBe("revisto");
    expect(palavraDaSemana(seg, [...PALAVRAS, rasc], true).id).toBe("t1");
  });
  it("as palavras atuais saem nas mesmas semanas de antes (rotação desde 7 set 2026)", () => {
    expect(palavraDaSemana(new Date(2026, 11, 7)).id).toBe(IDS_PALAVRAS[(13 % 8)]);
  });
  it("cada semana marcada é uma segunda-feira", () => {
    for (const p of PALAVRAS) {
      const [y, m, d] = p.semana.split("-").map(Number);
      expect(new Date(y, m - 1, d).getDay(), p.id).toBe(1);
    }
  });
});
