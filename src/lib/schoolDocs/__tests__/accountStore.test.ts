// R-19 fase b · Documentos para a escola na conta (migração 063).
// Leitura, gravação (só caminhos de fotos), apagar, conflito aparelho/conta,
// marcas no aparelho, gravação adiada e a ponte sem a 063.
import { describe, expect, it, vi, beforeEach } from "vitest";
vi.mock("@/lib/supabase", () => ({ supabase: {} }));
import {
  deleteAccountDocs, devicePending, docLabel, fetchAccountDocs, sanitizeForAccount, saveAccountDoc, tableMissing, whenLabel,
  type AccountDoc, type DocsClient,
} from "../accountStore";
import {
  clearFamilyDrafts, contentHash, deviceDocs, isResolved, markResolved, parseDraftKey, reportKey, saveReport, saveSheet, sheetKey,
  type DeviceDoc,
} from "../storage";
import { photoCandidates, photoPath, upgradePhotoRefs } from "../compose";
import { createAccountWriter } from "@/hooks/useSchoolDocStore";
import { EMPTY_SHEET, type ReportDraft } from "../types";

/** Cliente falso: regista as chamadas e devolve o que lhe pedirem. */
function fakeClient(result: { data?: unknown; error?: { code?: string } | null }) {
  const calls: { op: string; args: unknown[] }[] = [];
  const chain: Record<string, unknown> = {};
  const done = Promise.resolve({ data: result.data ?? null, error: result.error ?? null });
  for (const op of ["select", "in", "eq", "limit", "upsert", "delete", "single"]) {
    chain[op] = (...args: unknown[]) => { calls.push({ op, args }); return chain; };
  }
  chain.then = (res: (v: unknown) => unknown, rej: (e: unknown) => unknown) => done.then(res, rej);
  const client = { from: (t: string) => { calls.push({ op: "from", args: [t] }); return chain; } } as unknown as DocsClient;
  return { client, calls };
}

const C1 = "00000000-0000-4000-8000-0000000000c1";
const C2 = "00000000-0000-4000-8000-0000000000c2";
const FAM = "00000000-0000-4000-8000-0000000000fa";

describe("ponte sem a 063", () => {
  it("tabela em falta (PGRST205 ou 42P01): available false, sem erro", async () => {
    for (const code of ["PGRST205", "42P01"]) {
      const { client } = fakeClient({ error: { code } });
      await expect(fetchAccountDocs(client, [C1])).resolves.toEqual({ available: false, docs: [] });
    }
    expect(tableMissing({ code: "PGRST205" })).toBe(true);
    expect(tableMissing({ code: "42501" })).toBe(false);
  });

  it("outro erro (rede, permissões) segue para quem chama", async () => {
    const { client } = fakeClient({ error: { code: "500" } });
    await expect(fetchAccountDocs(client, [C1])).rejects.toEqual({ code: "500" });
  });

  it("sem crianças, só confirma se a tabela existe", async () => {
    const { client, calls } = fakeClient({ data: [] });
    await expect(fetchAccountDocs(client, [])).resolves.toEqual({ available: true, docs: [] });
    expect(calls.find((c) => c.op === "limit")).toBeTruthy();
  });
});

describe("leitura", () => {
  it("lê os documentos das crianças da família e transforma em referências", async () => {
    const { client, calls } = fakeClient({
      data: [
        { child_id: C1, kind: "ficha", period: "", data: { agrupamento: "AE Teste" }, updated_at: "2026-12-17T10:00:00Z" },
        { child_id: C1, kind: "relatorio", period: "2026-09-01:2026-12-19", data: null, updated_at: "2026-12-17T11:00:00Z" },
      ],
    });
    const r = await fetchAccountDocs(client, [C1, C2]);
    expect(r.available).toBe(true);
    expect(r.docs).toEqual([
      { ref: { childId: C1, kind: "ficha", period: "" }, data: { agrupamento: "AE Teste" }, updatedAt: "2026-12-17T10:00:00Z" },
      { ref: { childId: C1, kind: "relatorio", period: "2026-09-01:2026-12-19" }, data: {}, updatedAt: "2026-12-17T11:00:00Z" },
    ]);
    expect(calls).toContainEqual({ op: "from", args: ["school_documents"] });
    expect(calls).toContainEqual({ op: "in", args: ["child_id", [C1, C2]] });
  });
});

describe("gravação", () => {
  it("upsert por criança, tipo e período, com a família; devolve a data da base de dados", async () => {
    const { client, calls } = fakeClient({ data: { updated_at: "2026-12-17T12:00:00Z" } });
    const at = await saveAccountDoc(client, FAM, { childId: C1, kind: "projeto", period: "2026/2027" }, { anoLetivo: "2026/2027", texts: {} });
    expect(at).toBe("2026-12-17T12:00:00Z");
    const up = calls.find((c) => c.op === "upsert")!;
    expect(up.args[0]).toEqual({ family_id: FAM, child_id: C1, kind: "projeto", period: "2026/2027", data: { anoLetivo: "2026/2027", texts: {} } });
    expect(up.args[1]).toEqual({ onConflict: "child_id,kind,period" });
  });

  it("das fotos vão só caminhos: nunca endereços, imagens nem a data do aparelho", () => {
    const out = sanitizeForAccount({
      savedAt: "2026-12-17T09:00:00Z",
      selectedPhotos: ["fam/act/1-foto.jpg", "https://x.supabase.co/storage/v1/object/sign/activity-photos/fam/act/2.jpg?token=abc", "data:image/jpeg;base64,AAAA", "act1:0"],
      coverPhoto: "https://exemplo.invalid/capa.jpg",
      texts: { introducao: "Texto" },
    });
    expect(out).toEqual({ selectedPhotos: ["fam/act/1-foto.jpg", "act1:0"], coverPhoto: null, texts: { introducao: "Texto" } });
    expect(JSON.stringify(out)).not.toMatch(/https?:|data:|token=/);
  });

  it("erro na gravação segue para quem chama", async () => {
    const { client } = fakeClient({ error: { code: "42501" } });
    await expect(saveAccountDoc(client, FAM, { childId: C1, kind: "ficha", period: "" }, {})).rejects.toEqual({ code: "42501" });
  });

  it("'Apagar estes documentos' apaga só os da família", async () => {
    const { client, calls } = fakeClient({ data: null });
    await deleteAccountDocs(client, FAM);
    expect(calls).toContainEqual({ op: "delete", args: [] });
    expect(calls).toContainEqual({ op: "eq", args: ["family_id", FAM] });
  });
});

describe("fotos por caminho", () => {
  const signed = (p: string) => `https://x.supabase.co/storage/v1/object/sign/activity-photos/${encodeURIComponent(p).replace(/%2F/g, "/")}?token=abc`;

  it("o caminho sai do endereço assinado, sem o token", () => {
    expect(photoPath(signed("fam/act/uuid-a minha foto.jpg"))).toBe("fam/act/uuid-a minha foto.jpg");
    expect(photoPath("https://exemplo.invalid/foto.jpg")).toBeNull();
  });

  it("as escolhas antigas (<atividade>:<índice>) passam a caminho", () => {
    const acts = [{ id: "act1", title: "Leitura", description: "", activity_date: "2026-10-02", discipline: "language", photos: [signed("fam/act1/a.jpg"), signed("fam/act1/b.jpg")] }];
    const cands = photoCandidates(acts as never, "2026-09-01", "2026-12-19");
    expect(cands.map((c) => c.id)).toEqual(["fam/act1/a.jpg", "fam/act1/b.jpg"]);
    const up = upgradePhotoRefs({ selectedPhotos: ["act1:1"], coverPhoto: "act1:0" }, cands);
    expect(up).toEqual({ selectedPhotos: ["fam/act1/b.jpg"], coverPhoto: "fam/act1/a.jpg" });
    expect(upgradePhotoRefs(up!, cands)).toBeNull();
  });
});

describe("rascunhos do aparelho", () => {
  beforeEach(() => localStorage.clear());

  it("as chaves viram documentos; as marcas e formatos desconhecidos não", () => {
    expect(parseDraftKey(sheetKey(C1))).toEqual({ childId: C1, kind: "ficha", period: "" });
    expect(parseDraftKey(reportKey(C1, "2026-09-01", "2026-12-19"))).toEqual({ childId: C1, kind: "relatorio", period: "2026-09-01:2026-12-19" });
    expect(parseDraftKey(`nexseed:docs-escola:v1:projeto:${C1}:2026/2027`)).toEqual({ childId: C1, kind: "projeto", period: "2026/2027" });
    expect(parseDraftKey(`nexseed:docs-escola:v1:feito:${C1}:ficha:`)).toBeNull();
    expect(parseDraftKey("nexseed:outra:coisa")).toBeNull();
  });

  it("guardar no aparelho põe a data; os rascunhos antigos ficam sem data", () => {
    saveSheet(C1, { ...EMPTY_SHEET, agrupamento: "AE" });
    localStorage.setItem(sheetKey(C2), JSON.stringify({ ...EMPTY_SHEET, agrupamento: "Antigo" }));
    const docs = deviceDocs([C1, C2]);
    expect(docs.find((d) => d.ref.childId === C1)!.savedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(docs.find((d) => d.ref.childId === C2)!.savedAt).toBeNull();
    expect(whenLabel(null)).toMatch(/data desconhecida/);
  });

  it("a marca só vale enquanto o rascunho não muda, e sai com 'Apagar os rascunhos deste aparelho'", () => {
    saveSheet(C1, { ...EMPTY_SHEET, agrupamento: "AE" });
    const [d] = deviceDocs([C1]);
    expect(isResolved(d)).toBe(false);
    markResolved(d);
    expect(isResolved(deviceDocs([C1])[0])).toBe(true);
    saveSheet(C1, { ...EMPTY_SHEET, agrupamento: "AE mudado" });
    expect(isResolved(deviceDocs([C1])[0])).toBe(false);
    expect(clearFamilyDrafts([C1])).toBe(2); // o rascunho e a marca
    expect(localStorage.length).toBe(0);
  });

  it("o resumo do conteúdo ignora a ordem das chaves e a data do aparelho", () => {
    expect(contentHash({ a: 1, b: [1, { c: 2, d: 3 }] })).toBe(contentHash({ b: [1, { d: 3, c: 2 }], a: 1, savedAt: "x" }));
    expect(contentHash({ a: 1 })).not.toBe(contentHash({ a: 2 }));
  });
});

describe("conflito aparelho/conta", () => {
  const dev = (childId: string, data: Record<string, unknown>, savedAt: string | null = null): DeviceDoc =>
    ({ ref: { childId, kind: "ficha", period: "" }, data: savedAt ? { ...data, savedAt } : data, savedAt });
  const acc = (childId: string, data: Record<string, unknown>): AccountDoc =>
    ({ ref: { childId, kind: "ficha", period: "" }, data, updatedAt: "2026-12-18T10:00:00Z" });

  it("só no aparelho → oferecer guardar; nos dois, diferentes → escolher; iguais → nada a perguntar", () => {
    const p = devicePending(
      [dev(C1, { agrupamento: "A" }), dev(C2, { agrupamento: "B" }, "2026-12-17T09:00:00Z")],
      [acc(C2, { agrupamento: "B na conta" })],
      () => false,
    );
    expect(p.onlyDevice.map((d) => d.ref.childId)).toEqual([C1]);
    expect(p.conflicts.map((c) => [c.device.savedAt, c.account.updatedAt])).toEqual([["2026-12-17T09:00:00Z", "2026-12-18T10:00:00Z"]]);
    expect(p.same).toEqual([]);

    const igual = devicePending([dev(C1, { agrupamento: "A" }, "2026-12-17T09:00:00Z")], [acc(C1, { agrupamento: "A" })], () => false);
    expect(igual).toEqual({ onlyDevice: [], conflicts: [], same: [expect.anything()] });
  });

  it("o que o adulto já decidiu não volta a aparecer", () => {
    const p = devicePending([dev(C1, { agrupamento: "A" })], [acc(C1, { agrupamento: "outro" })], () => true);
    expect(p).toEqual({ onlyDevice: [], conflicts: [], same: [] });
  });

  it("fotos antigas no aparelho com endereços contam como iguais depois de limpas", () => {
    const d = dev(C1, { selectedPhotos: ["fam/a.jpg", "https://x/y.jpg"], coverPhoto: null });
    const p = devicePending([d], [acc(C1, { selectedPhotos: ["fam/a.jpg"], coverPhoto: null })], () => false);
    expect(p.same).toHaveLength(1);
  });

  it("nomes dos documentos para a caixa de escolha", () => {
    expect(docLabel({ childId: C1, kind: "relatorio", period: "2026-09-01:2026-12-19" }, "C1")).toBe("Relatório do período (1/9/2026 a 19/12/2026) · C1");
    expect(docLabel({ childId: C1, kind: "projeto", period: "2026/2027" }, "C1")).toBe("Projeto educativo 2026/2027 · C1");
  });
});

describe("gravação automática (adiada)", () => {
  beforeEach(() => vi.useFakeTimers());

  it("junta as alterações seguidas numa só gravação e diz 'Guardado'", async () => {
    const save = vi.fn().mockResolvedValue("2026-12-17T12:00:00Z");
    const statuses: string[] = [];
    const w = createAccountWriter({ save, onStatus: (s) => statuses.push(s), debounceMs: 1000 });
    const ref = { childId: C1, kind: "ficha" as const, period: "" };
    w.set(ref, { agrupamento: "A" });
    w.set(ref, { agrupamento: "AE" });
    w.set(ref, { agrupamento: "AE Teste" });
    expect(w.get(ref)).toEqual({ agrupamento: "AE Teste" }); // o ecrã vê logo
    expect(save).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1000);
    expect(save).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledWith(ref, { agrupamento: "AE Teste" });
    expect(statuses.at(-1)).toBe("saved");
    vi.useRealTimers();
  });

  it("se falhar, mostra o erro e tenta outra vez", async () => {
    const save = vi.fn().mockRejectedValueOnce(new Error("rede")).mockResolvedValue("2026-12-17T12:00:05Z");
    const statuses: string[] = [];
    const w = createAccountWriter({ save, onStatus: (s) => statuses.push(s), debounceMs: 100, retryMs: 500 });
    w.set({ childId: C1, kind: "ficha", period: "" }, { a: 1 });
    await vi.advanceTimersByTimeAsync(100);
    expect(statuses.at(-1)).toBe("error");
    await vi.advanceTimersByTimeAsync(500);
    expect(save).toHaveBeenCalledTimes(2);
    expect(statuses.at(-1)).toBe("saved");
    vi.useRealTimers();
  });

  it("ao sair, grava já o que está à espera; 'discard' esquece sem gravar", async () => {
    const save = vi.fn().mockResolvedValue("t");
    const w = createAccountWriter({ save, onStatus: () => {}, debounceMs: 10_000 });
    w.set({ childId: C1, kind: "ficha", period: "" }, { a: 1 });
    await w.flush();
    expect(save).toHaveBeenCalledTimes(1);
    w.set({ childId: C2, kind: "ficha", period: "" }, { a: 2 });
    w.discard();
    await vi.advanceTimersByTimeAsync(20_000);
    expect(save).toHaveBeenCalledTimes(1);
    expect(w.hasPending()).toBe(false);
    vi.useRealTimers();
  });
});

describe("relatório no aparelho continua como na fase a", () => {
  beforeEach(() => localStorage.clear());
  it("guarda e lê pela mesma chave, agora com a data", () => {
    const d = { periodLabel: "1.º período", startDate: "2026-09-01", endDate: "2026-12-19" } as ReportDraft;
    saveReport(C1, d);
    const raw = JSON.parse(localStorage.getItem(reportKey(C1, "2026-09-01", "2026-12-19"))!);
    expect(raw.periodLabel).toBe("1.º período");
    expect(typeof raw.savedAt).toBe("string");
  });
});
