// T-33 · Apoio aos testes de conteúdo no browser real (servido pelo Vite em
// /e2e/situacoes/harness.tsx). Usa os módulos verdadeiros da app: a
// compressão das fotos e os PDFs. Só dados fictícios.
import { createElement } from "react";
import { pdf } from "@react-pdf/renderer";
import { compressImage, readBytes } from "@/lib/imageCompression";
import { generateWeeklyPlan } from "@/lib/planGenerator";
import { normalizeRoutine } from "@/lib/familyRoutine";
import WeekSheetPDF from "@/components/pdf/WeekSheetPDF";
import TrimesterReportPDF from "@/components/pdf/TrimesterReportPDF";
import PortfolioPDF from "@/components/pdf/PortfolioPDF";
import type { Child } from "@/lib/types";

const has = (b: Uint8Array, s: string) => new TextDecoder("latin1").decode(b).includes(s);

/** Uma foto grande (largura × altura) em JPEG, com um bloco EXIF com GPS logo a seguir ao início */
async function bigJpegWithExif(w: number, h: number): Promise<File> {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const ctx = c.getContext("2d")!;
  for (let i = 0; i < 400; i++) { ctx.fillStyle = `hsl(${(i * 37) % 360} 70% 50%)`; ctx.fillRect((i * 97) % w, (i * 53) % h, 300, 200); }
  const blob: Blob = await new Promise((r) => c.toBlob((b) => r(b!), "image/jpeg", 0.95));
  const jpg = await readBytes(blob);
  const payload = new TextEncoder().encode("Exif\0\0GPSLatitude 38.7 GPSLongitude -9.1");
  const len = payload.length + 2;
  const app1 = new Uint8Array([0xff, 0xe1, len >> 8, len & 0xff, ...payload]);
  const out = new Uint8Array(jpg.length + app1.length);
  out.set(jpg.subarray(0, 2), 0); out.set(app1, 2); out.set(jpg.subarray(2), 2 + app1.length);
  return new File([out], "IMG_0001.jpg", { type: "image/jpeg" });
}

async function photo(w: number, h: number) {
  const src = await bigJpegWithExif(w, h);
  const out = await compressImage(src);
  const bytes = await readBytes(out);
  const bmp = await createImageBitmap(out);
  return { before: src.size, after: out.size, type: out.type, width: bmp.width, height: bmp.height, exif: has(bytes, "Exif"), gps: has(bytes, "GPSLatitude") };
}

async function heic() {
  // bytes que o browser não sabe descodificar (como uma foto HEIC fora do Safari)
  const f = new File([new Uint8Array([0, 0, 0, 24, 0x66, 0x74, 0x79, 0x70, 0x68, 0x65, 0x69, 0x63, 1, 2, 3, 4])], "IMG_0002.HEIC", { type: "image/heic" });
  const out = await compressImage(f);
  return { ok: true, name: out.name, size: out.size };
}

function pages(bytes: Uint8Array): number {
  return (new TextDecoder("latin1").decode(bytes).match(/\/Type\s*\/Page(?![s\w])/g) ?? []).length;
}

async function weekSheet(years: string[], names?: string[]) {
  const kids = years.map((y, i) => ({ id: `c${i}`, family_id: "f", name: names?.[i] ?? `C${i + 1}`, birth_date: "2018-01-01", school_year: y, created_at: "" })) as Child[];
  const routine = normalizeRoutine(["full", "full", "full", "full", "full"], true);
  const items = generateWeeklyPlan(kids, Object.fromEntries(kids.map((k) => [k.id, ["dinossauros 🦕", "vulcões"]])), "Museu", "", routine)
    .map((it) => ({ ...it, child_id: it.child_id }));
  const blob = await pdf(createElement(WeekSheetPDF, { children: kids, planItems: items, weekStart: new Date(2026, 11, 14), familyName: "Família Exemplo" }) as never).toBlob();
  return pages(await readBytes(blob));
}

const LONG = "Objetivo: contar até 50 em grupos de 10. Como fazer: apanhem folhas no jardim, façam montes de 10 e contem as dezenas em voz alta. Para explicar: dez unidades fazem uma dezena. Portefólio: fotografia dos montes com a etiqueta. ".repeat(2);

/** R-07: relatório do trimestre com N atividades, completo ou compacto → número de páginas */
async function report(n: number, compact: boolean) {
  const child = { id: "c1", family_id: "f", name: "C1", birth_date: "2018-01-01", school_year: "2º ano", created_at: "" } as Child;
  const activities = Array.from({ length: n }, (_, i) => ({
    id: `a${i}`, family_id: "f", child_id: "c1", title: `Atividade ${i + 1} · acentuação e emoji 🌱`, description: LONG,
    activity_date: `2026-10-${String((i % 28) + 1).padStart(2, "0")}`, discipline: ["language", "math", "world"][i % 3], photos: [],
  }));
  const blob = await pdf(createElement(TrimesterReportPDF, { child, familyName: "Família Exemplo", activities, trimesterLabel: "1.º período",
    startDate: "2026-09-14", endDate: "2026-12-18", compact } as never) as never).toBlob();
  return pages(await readBytes(blob));
}

/** R-07: portefólio com N registos, completo ou compacto → número de páginas */
async function portfolio(n: number, compact: boolean) {
  const kids = [{ id: "c1", family_id: "f", name: "C1", birth_date: "2018-01-01", school_year: "2º ano", created_at: "" }] as Child[];
  const entries = Array.from({ length: n }, (_, i) => ({
    kind: "activity", id: `e${i}`, family_id: "f", child_id: "c1", title: `Registo ${i + 1}`, description: LONG,
    activity_date: `2026-10-${String((i % 28) + 1).padStart(2, "0")}`, date: `2026-10-${String((i % 28) + 1).padStart(2, "0")}`,
    discipline: "math", photos: [], coverage: [{ objective: "Contar até 100" }],
  }));
  const blob = await pdf(createElement(PortfolioPDF, { entries, children: kids, childId: "c1", familyName: "Família Exemplo", compact } as never) as never).toBlob();
  return pages(await readBytes(blob));
}

(window as unknown as { __situacoes: unknown }).__situacoes = { photo, heic, weekSheet, report, portfolio };
export {};
