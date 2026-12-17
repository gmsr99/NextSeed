// R-19 fase b · Onde a página dos documentos para a escola guarda.
// Sem a migração 063: no aparelho (localStorage), exatamente como na fase a.
// Com a 063: na conta (school_documents), com gravação automática 1 s depois
// da última alteração e o estado "A guardar…" / "Guardado". Com a conta, a
// página deixa de escrever no aparelho.
// Nada disto vai ao Gemini nem a nenhuma edge function.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import {
  deleteAccountDocs, fetchAccountDocs, saveAccountDoc, tableMissing, type AccountDoc,
} from "@/lib/schoolDocs/accountStore";
import * as device from "@/lib/schoolDocs/storage";
import { refKey, reportPeriod, type DocRef } from "@/lib/schoolDocs/storage";
import { EMPTY_SHEET, type ProjectDraft, type ReportDraft, type SchoolSheet } from "@/lib/schoolDocs/types";

export type SaveStatus = "idle" | "saving" | "saved" | "error";

export interface SchoolDocStore {
  /** loading: ainda a ver se a 063 existe; device: só no aparelho; account: na conta. */
  mode: "loading" | "device" | "account";
  loadSheet(childId: string): SchoolSheet;
  saveSheet(childId: string, s: SchoolSheet): void;
  loadReport(childId: string, start: string, end: string): ReportDraft | null;
  saveReport(childId: string, d: ReportDraft): void;
  clearReport(childId: string, start: string, end: string): void;
  loadProject(childId: string, ano: string): ProjectDraft | null;
  saveProject(childId: string, d: ProjectDraft): void;
  clearProject(childId: string, ano: string): void;
  status: SaveStatus;
  lastSavedAt: string | null;
  /** Os documentos da conta, como estão agora (para comparar com o aparelho). */
  accountDocs: AccountDoc[];
  /** Grava já um documento na conta (passar um rascunho do aparelho). */
  saveNow(ref: DocRef, data: Record<string, unknown>): Promise<void>;
  /** "Apagar estes documentos": todos os da família, na conta. */
  deleteAll(): Promise<void>;
}

const DEBOUNCE_MS = 1000;
const RETRY_MS = 5000;

/** Cache e gravação adiada, sem React (testável). */
export function createAccountWriter(opts: {
  save: (ref: DocRef, data: Record<string, unknown>) => Promise<string>;
  onStatus: (s: SaveStatus, at?: string) => void;
  debounceMs?: number;
  retryMs?: number;
}) {
  const debounce = opts.debounceMs ?? DEBOUNCE_MS;
  const retry = opts.retryMs ?? RETRY_MS;
  const cache = new Map<string, AccountDoc>();
  const pending = new Map<string, { ref: DocRef; data: Record<string, unknown> }>();
  const timers = new Map<string, ReturnType<typeof setTimeout>>();
  let inFlight = 0;

  const run = async (key: string) => {
    timers.delete(key);
    const job = pending.get(key);
    if (!job) return;
    pending.delete(key);
    inFlight++;
    opts.onStatus("saving");
    try {
      const at = await opts.save(job.ref, job.data);
      const cur = cache.get(key);
      if (cur) cache.set(key, { ...cur, updatedAt: at });
      inFlight--;
      if (!pending.size && !inFlight) opts.onStatus("saved", at);
    } catch {
      inFlight--;
      // Volta para a fila, a não ser que já haja uma versão mais nova à espera
      if (!pending.has(key)) pending.set(key, job);
      opts.onStatus("error");
      schedule(key, retry);
    }
  };

  const schedule = (key: string, ms: number) => {
    const t = timers.get(key);
    if (t) clearTimeout(t);
    timers.set(key, setTimeout(() => void run(key), ms));
  };

  return {
    cache,
    reset(docs: AccountDoc[]) {
      cache.clear();
      for (const d of docs) cache.set(refKey(d.ref), d);
    },
    get(ref: DocRef): Record<string, unknown> | null {
      return cache.get(refKey(ref))?.data ?? null;
    },
    set(ref: DocRef, data: Record<string, unknown>) {
      const key = refKey(ref);
      const prev = cache.get(key);
      cache.set(key, { ref, data, updatedAt: prev?.updatedAt ?? new Date().toISOString() });
      pending.set(key, { ref, data });
      opts.onStatus("saving");
      schedule(key, debounce);
    },
    /** Grava já o que está à espera (ao sair da página ou do separador). */
    async flush() {
      const keys = [...pending.keys()];
      for (const k of keys) {
        const t = timers.get(k);
        if (t) clearTimeout(t);
      }
      await Promise.all(keys.map((k) => run(k)));
    },
    hasPending: () => pending.size > 0 || inFlight > 0,
    dispose() {
      for (const t of timers.values()) clearTimeout(t);
      timers.clear();
    },
    /** Esquece o que estava à espera, sem gravar (antes de apagar tudo). */
    discard() {
      for (const t of timers.values()) clearTimeout(t);
      timers.clear();
      pending.clear();
    },
  };
}

export function useSchoolDocStore(childIds: string[]): SchoolDocStore {
  const { family } = useAuth();
  const qc = useQueryClient();
  const ids = useMemo(() => [...childIds].sort(), [childIds]);
  const key = useMemo(() => ["school-documents", family?.id, ids.join(",")], [family?.id, ids]);
  const [status, setStatus] = useState<SaveStatus>("idle");
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [, setTick] = useState(0);

  const { data, isLoading, isError } = useQuery({
    queryKey: key,
    enabled: !!family,
    // Lê da conta ao abrir a página; durante a edição, quem manda é o que está no ecrã
    staleTime: Infinity,
    gcTime: 0,
    refetchOnWindowFocus: false,
    retry: (n, err) => !tableMissing(err as { code?: string }) && n < 2,
    queryFn: () => fetchAccountDocs(supabase, ids),
  });

  const familyIdRef = useRef<string | null>(null);
  familyIdRef.current = family?.id ?? null;
  const writerRef = useRef<ReturnType<typeof createAccountWriter> | null>(null);
  if (!writerRef.current) {
    writerRef.current = createAccountWriter({
      save: (ref, d) => {
        const fid = familyIdRef.current;
        if (!fid) return Promise.reject(new Error("Sem família"));
        return saveAccountDoc(supabase, fid, ref, d);
      },
      onStatus: (s, at) => {
        setStatus(s);
        if (at) setLastSavedAt(at);
      },
    });
  }
  const writer = writerRef.current;

  // A cache enche-se uma vez por leitura da conta
  const loadedFor = useRef<unknown>(null);
  if (data?.available && loadedFor.current !== data) {
    writer.reset(data.docs);
    loadedFor.current = data;
  }

  // Ao sair do separador ou da página, grava o que estiver à espera
  useEffect(() => {
    const onHide = () => { if (document.visibilityState === "hidden") void writer.flush(); };
    const onUnload = () => { void writer.flush(); };
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", onUnload);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", onUnload);
      void writer.flush().finally(() => writer.dispose());
    };
  }, [writer]);

  const mode: SchoolDocStore["mode"] = !family || isLoading ? "loading" : data?.available && !isError ? "account" : "device";

  const saveNow = useCallback(async (ref: DocRef, d: Record<string, unknown>) => {
    if (!family) throw new Error("Sem família");
    const at = await saveAccountDoc(supabase, family.id, ref, d);
    writer.cache.set(refKey(ref), { ref, data: d, updatedAt: at });
    setLastSavedAt(at);
    setStatus("saved");
    setTick((n) => n + 1);
  }, [family, writer]);

  const deleteAll = useCallback(async () => {
    if (!family) throw new Error("Sem família");
    writer.discard(); // nada fica à espera para voltar a aparecer depois de apagar
    await deleteAccountDocs(supabase, family.id);
    writer.reset([]);
    setStatus("idle");
    setTick((n) => n + 1);
    // A conta ficou vazia: não é preciso voltar a ler (e a página não pisca)
    qc.setQueryData(key, { available: true, docs: [] });
  }, [family, writer, qc, key]);

  if (mode !== "account") {
    return {
      mode,
      loadSheet: device.loadSheet,
      saveSheet: device.saveSheet,
      loadReport: device.loadReport,
      saveReport: device.saveReport,
      clearReport: device.clearReport,
      loadProject: device.loadProject,
      saveProject: device.saveProject,
      clearProject: device.clearProject,
      status: "idle",
      lastSavedAt: null,
      accountDocs: [],
      saveNow,
      deleteAll,
    };
  }

  const sheetRef = (childId: string): DocRef => ({ childId, kind: "ficha", period: "" });
  const reportRef = (childId: string, start: string, end: string): DocRef => ({ childId, kind: "relatorio", period: reportPeriod(start, end) });
  const projectRef = (childId: string, ano: string): DocRef => ({ childId, kind: "projeto", period: ano });
  const plain = (v: object) => v as unknown as Record<string, unknown>;

  return {
    mode,
    loadSheet: (childId) => ({ ...EMPTY_SHEET, ...((writer.get(sheetRef(childId)) ?? {}) as Partial<SchoolSheet>) }),
    saveSheet: (childId, s) => writer.set(sheetRef(childId), plain(s)),
    loadReport: (childId, start, end) => writer.get(reportRef(childId, start, end)) as ReportDraft | null,
    saveReport: (childId, d) => writer.set(reportRef(childId, d.startDate, d.endDate), plain(d)),
    // Recomeçar: o rascunho novo substitui este na gravação seguinte
    clearReport: () => {},
    loadProject: (childId, ano) => writer.get(projectRef(childId, ano)) as ProjectDraft | null,
    saveProject: (childId, d) => writer.set(projectRef(childId, d.anoLetivo), plain(d)),
    clearProject: () => {},
    status,
    lastSavedAt,
    accountDocs: [...writer.cache.values()],
    saveNow,
    deleteAll,
  };
}
