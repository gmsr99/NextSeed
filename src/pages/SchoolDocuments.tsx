// R-19 · Documentos para a escola: relatório do período e projeto educativo.
// Fase a (13 dez 2026), aberta a todas as famílias a 16 dez (noite 10), com a
// regra de acesso dos Relatórios (lib/schoolDocs/access.ts). Sem IA e sem tabela nova: a app propõe
// o texto a partir dos registos (portefólio, Aprendizagens Essenciais, manuais,
// marcos, atividades fora de casa), a família reescreve, escolhe as fotos e
// descarrega o PDF. A ficha e os rascunhos ficam neste navegador.
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { AlertTriangle, FileDown, FileText, Image as ImageIcon, Loader2, RotateCcw, School, Smartphone, Sprout, Star, Trash2 } from "lucide-react";
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useChildren } from "@/hooks/useChildren";
import { useActivities } from "@/hooks/useActivities";
import { useChildMilestones } from "@/hooks/useChildMilestones";
import { useChildManuals } from "@/hooks/useChildManuals";
import { useExtracurricular } from "@/hooks/useExtracurricular";
import { useFamilyMethodologies } from "@/hooks/useMethodologies";
import { useIsTeamAdmin } from "@/hooks/useIsTeamAdmin";
import { useEntitlements } from "@/hooks/useEntitlements";
import { canUseSchoolDocs } from "@/lib/schoolDocs/access";
import { CONVERSION_TEXT } from "@/lib/billing/conversion";
import { supabase } from "@/lib/supabase";
import { YEAR_MAP } from "@/lib/gcConstants";
import { track } from "@/lib/analytics";
import {
  academicYearOf, areaEvidence, composeProject, composeReport, hasTodo, photoCandidates, type ContentIn, type ProgressIn,
} from "@/lib/schoolDocs/compose";
import {
  clearFamilyDrafts, clearProject, clearReport, loadProject, loadReport, loadSheet, saveProject, saveReport, saveSheet,
} from "@/lib/schoolDocs/storage";
import {
  PROJECT_SECTIONS, REPORT_AREAS, REPORT_TEXT_SECTIONS, type ProjectDraft, type ReportDraft, type SchoolSheet,
} from "@/lib/schoolDocs/types";

// ── Períodos ────────────────────────────────────────────────────────────────

function periodPresets(today: string) {
  const y = Number(today.slice(0, 4));
  const m = Number(today.slice(5, 7));
  const base = m >= 9 ? y : y - 1;
  return [
    { id: "p1", label: "1.º período", start: `${base}-09-01`, end: `${base}-12-19` },
    { id: "p2", label: "2.º período", start: `${base + 1}-01-05`, end: `${base + 1}-03-31` },
    { id: "p3", label: "3.º período", start: `${base + 1}-04-01`, end: `${base + 1}-06-30` },
    { id: "s1", label: "1.º semestre", start: `${base}-09-01`, end: `${base + 1}-01-31` },
    { id: "s2", label: "2.º semestre", start: `${base + 1}-02-01`, end: `${base + 1}-06-30` },
    { id: "ano", label: "Ano letivo", start: `${base}-09-01`, end: `${base + 1}-06-30` },
  ];
}

function defaultPreset(today: string) {
  const m = Number(today.slice(5, 7));
  return m >= 9 ? "p1" : m <= 3 ? "p2" : "p3";
}

// ── Fotos: URL assinada → data URL reduzida (PDF mais leve, sem CORS no render) ──

async function toDataUrl(url: string, max = 1400): Promise<string | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const bmp = await createImageBitmap(await res.blob());
    const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.82);
  } catch {
    return null;
  }
}

async function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function slug(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\w]+/g, "_").replace(/^_|_$/g, "");
}

// ── Componentes pequenos ────────────────────────────────────────────────────

function TextBlock({ label, hint, value, onChange, rows = 6 }: { label: string; hint?: string; value: string; onChange: (v: string) => void; rows?: number }) {
  const todo = hasTodo(value);
  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-2">
        <Label className="font-semibold">{label}</Label>
        {todo && <span className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded px-1.5">por completar</span>}
      </div>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      <Textarea value={value} onChange={(e) => onChange(e.target.value)} rows={rows} className="font-serif text-[15px] leading-relaxed" />
    </div>
  );
}

const SHEET_FIELDS: { key: keyof SchoolSheet; label: string; placeholder: string }[] = [
  { key: "studentFullName", label: "Nome completo do aluno", placeholder: "Como consta na matrícula" },
  { key: "agrupamento", label: "Agrupamento de escolas", placeholder: "Ex.: Agrupamento de Escolas de …" },
  { key: "escola", label: "Escola de matrícula", placeholder: "Ex.: Escola Básica de …" },
  { key: "turma", label: "Turma de referência", placeholder: "Ex.: 1.º A (se a escola indicou)" },
  { key: "professorTutor", label: "Professor(a)-tutor(a)", placeholder: "Se a escola já indicou" },
  { key: "responsavelNome", label: "Nome completo do responsável educativo", placeholder: "Quem assina o documento" },
  { key: "responsavelPapel", label: "Como assina", placeholder: "Ex.: Encarregada de Educação e responsável educativa" },
  { key: "localidade", label: "Localidade", placeholder: "Aparece junto à data, antes da assinatura" },
];

// ── Página ──────────────────────────────────────────────────────────────────

export default function SchoolDocuments() {
  const team = useIsTeamAdmin();
  const ent = useEntitlements();
  const { children, isLoading: childrenLoading } = useChildren();
  // Muda depois de apagar os rascunhos: volta a montar os separadores, já vazios
  const [draftsEpoch, setDraftsEpoch] = useState(0);
  const [childId, setChildId] = useState<string>("");
  useEffect(() => {
    if (!childId && children.length) setChildId(children[0].id);
  }, [children, childId]);
  const child = children.find((c) => c.id === childId) ?? null;

  if (team.isLoading || childrenLoading || (ent.billingEnabled && ent.loading)) {
    return <AppLayout><div className="p-10 flex justify-center"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div></AppLayout>;
  }
  if (!canUseSchoolDocs({ isTeam: team.isAdmin, billingEnabled: ent.billingEnabled, plan: ent.plan })) {
    const t = CONVERSION_TEXT.relatorios;
    return (
      <AppLayout>
        <div className="max-w-2xl mx-auto py-12 space-y-5" data-testid="docs-escola-convite">
          <h1 className="text-3xl font-heading font-bold flex items-center gap-2"><School className="h-7 w-7 text-primary" /> Documentos para a escola</h1>
          <p className="text-muted-foreground">O relatório do período e o projeto educativo, escritos a partir do que já registaram, prontos a rever e assinar.</p>
          <section className="rounded-2xl border border-primary/30 bg-primary/5 p-4 space-y-2" aria-labelledby="docs-convite-titulo">
            <div className="flex items-start gap-3">
              <Sprout className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <div className="space-y-2">
                <h2 id="docs-convite-titulo" className="font-semibold">{t.title}</h2>
                <p className="text-sm text-muted-foreground">{t.body}</p>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" asChild><Link to="/planos">Ver o plano Família</Link></Button>
                  <Button size="sm" variant="ghost" asChild><Link to="/activities">Voltar ao Diário</Link></Button>
                </div>
              </div>
            </div>
          </section>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end gap-4">
          <div className="flex-1">
            <h1 className="text-3xl font-heading font-bold text-foreground flex items-center gap-2">
              <School className="h-7 w-7 text-primary" /> Documentos para a escola
            </h1>
            <p className="text-muted-foreground mt-1">
              O relatório do período e o projeto educativo, escritos a partir do que já registaram. A app propõe o texto; vocês reveem e assinam.
            </p>
          </div>
          {children.length > 1 && (
            <Select value={childId} onValueChange={setChildId}>
              <SelectTrigger className="w-[200px]"><SelectValue placeholder="Criança" /></SelectTrigger>
              <SelectContent>{children.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
            </Select>
          )}
        </div>

        {!child ? (
          <p className="text-muted-foreground">Ainda não há crianças registadas.</p>
        ) : (
          <ChildDocs key={`${child.id}:${draftsEpoch}`} child={child} />
        )}

        <DeviceDrafts childIds={children.map((c) => c.id)} onCleared={() => setDraftsEpoch((n) => n + 1)} />
      </motion.div>
    </AppLayout>
  );
}

// R-19 (noite 10): os rascunhos ficam no aparelho; a família pode apagá-los aqui.
function DeviceDrafts({ childIds, onCleared }: { childIds: string[]; onCleared: () => void }) {
  const [confirm, setConfirm] = useState(false);
  const [done, setDone] = useState<number | null>(null);
  return (
    <section className="rounded-lg border bg-muted/30 p-4 space-y-3" aria-labelledby="rascunhos-aparelho" data-testid="rascunhos-aparelho">
      <div className="flex items-start gap-2">
        <Smartphone className="h-4 w-4 mt-0.5 shrink-0 text-muted-foreground" />
        <div className="text-sm space-y-1">
          <h2 id="rascunhos-aparelho" className="font-semibold">Os rascunhos ficam só neste aparelho e neste navegador.</h2>
          <p className="text-muted-foreground">A ficha e os textos não vão para a base de dados da NexSeed nem para ninguém. Noutro aparelho, começam do zero. Num computador partilhado, apaguem-nos quando acabarem.</p>
        </div>
      </div>
      {done !== null && !confirm && (
        <p className="text-sm text-emerald-700" role="status">{done === 0 ? "Não havia rascunhos neste aparelho." : "Os rascunhos deste aparelho foram apagados."}</p>
      )}
      {!confirm ? (
        <Button variant="outline" size="sm" className="gap-2" onClick={() => { setConfirm(true); setDone(null); }}>
          <Trash2 className="h-4 w-4" /> Apagar os rascunhos deste aparelho
        </Button>
      ) : (
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Confirmar">
          <span className="text-sm">Apagar a ficha e os rascunhos de todas as crianças, neste aparelho? Não dá para desfazer. Os registos da app não mudam.</span>
          <Button variant="outline" size="sm" onClick={() => setConfirm(false)}>Cancelar</Button>
          <Button variant="destructive" size="sm" onClick={() => { setDone(clearFamilyDrafts(childIds)); setConfirm(false); onCleared(); }}>Apagar</Button>
        </div>
      )}
    </section>
  );
}

type ChildRow = ReturnType<typeof useChildren>["children"][number];

function ChildDocs({ child }: { child: ChildRow }) {
  const [sheet, setSheetState] = useState<SchoolSheet>(() => loadSheet(child.id));
  const setSheet = (patch: Partial<SchoolSheet>) => {
    setSheetState((s) => {
      const next = { ...s, ...patch };
      saveSheet(child.id, next);
      return next;
    });
  };
  const sheetMissing = !sheet.agrupamento.trim() || !sheet.escola.trim() || !sheet.responsavelNome.trim();
  const [tab, setTab] = useState(sheetMissing ? "ficha" : "relatorio");

  return (
    <Tabs value={tab} onValueChange={setTab}>
      {/* No telemóvel os nomes partem em duas linhas, em vez de se sobreporem (noite 10) */}
      <TabsList className="grid grid-cols-3 w-full sm:w-auto h-auto">
        <TabsTrigger value="ficha" className="whitespace-normal leading-tight text-xs sm:text-sm py-1.5">Ficha da família</TabsTrigger>
        <TabsTrigger value="relatorio" className="whitespace-normal leading-tight text-xs sm:text-sm py-1.5">Relatório do período</TabsTrigger>
        <TabsTrigger value="projeto" className="whitespace-normal leading-tight text-xs sm:text-sm py-1.5">Projeto educativo</TabsTrigger>
      </TabsList>

      <TabsContent value="ficha" className="mt-4">
        <Card>
          <CardHeader><CardTitle className="text-lg">Ficha para os documentos de {child.name}</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">Preenche uma vez. Estes dados aparecem na capa e na assinatura dos dois documentos e ficam guardados só neste navegador.</p>
            <div className="grid sm:grid-cols-2 gap-4">
              {SHEET_FIELDS.map((f) => (
                <div key={f.key} className="space-y-1.5">
                  <Label htmlFor={`ficha-${f.key}`}>{f.label}</Label>
                  <Input id={`ficha-${f.key}`} value={sheet[f.key]} placeholder={f.placeholder} onChange={(e) => setSheet({ [f.key]: e.target.value })} />
                </div>
              ))}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ficha-fraseFinal">Frase de fecho (opcional)</Label>
              <Input id="ficha-fraseFinal" value={sheet.fraseFinal} placeholder="Uma frase vossa, que fecha o documento" onChange={(e) => setSheet({ fraseFinal: e.target.value })} />
            </div>
            <div className="flex justify-end"><Button onClick={() => setTab("relatorio")}>Continuar para o relatório</Button></div>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="relatorio" className="mt-4">
        <ReportTab child={child} sheet={sheet} sheetMissing={sheetMissing} goSheet={() => setTab("ficha")} />
      </TabsContent>

      <TabsContent value="projeto" className="mt-4">
        <ProjectTab child={child} sheet={sheet} sheetMissing={sheetMissing} goSheet={() => setTab("ficha")} />
      </TabsContent>
    </Tabs>
  );
}

function SheetWarning({ goSheet }: { goSheet: () => void }) {
  return (
    <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
      <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
      <span>Falta preencher o agrupamento, a escola ou o nome do responsável educativo. <button className="underline" onClick={goSheet}>Abrir a ficha</button></span>
    </div>
  );
}

// ── Dados partilhados ───────────────────────────────────────────────────────

function useChildSources(child: ChildRow) {
  const { activities, isLoading: actsLoading } = useActivities();
  const { milestones } = useChildMilestones(child.id);
  const { manuals } = useChildManuals();
  const { activities: extras } = useExtracurricular();
  const { data: famMeth = [] } = useFamilyMethodologies();
  const dbYear = YEAR_MAP[child.school_year] ?? null;

  const { data: contents = [] } = useQuery({
    queryKey: ["curriculum_contents", dbYear],
    enabled: !!dbYear,
    staleTime: Infinity,
    queryFn: async () => {
      const { data, error } = await supabase.from("curriculum_contents").select("*").eq("school_year", dbYear!).order("discipline").order("sort_order");
      if (error) throw error;
      return (data ?? []) as ContentIn[];
    },
  });
  const { data: progress = [] } = useQuery({
    queryKey: ["child_content_progress", child.id],
    queryFn: async () => {
      const { data, error } = await supabase.from("child_content_progress").select("content_id, status, taught_on, updated_at").eq("child_id", child.id);
      if (error) throw error;
      return (data ?? []) as ProgressIn[];
    },
  });

  return {
    loading: actsLoading,
    activities: activities.filter((a) => a.child_id === child.id || a.child_id === null),
    milestones,
    contents,
    progress,
    manuals: manuals.filter((m) => m.child_id === child.id),
    extras: extras.filter((e) => e.child_id === child.id || e.child_id === null),
    methodologies: famMeth.map((m) => m.methodology?.name).filter(Boolean) as string[],
  };
}

// ── Relatório ───────────────────────────────────────────────────────────────

function ReportTab({ child, sheet, sheetMissing, goSheet }: { child: ChildRow; sheet: SchoolSheet; sheetMissing: boolean; goSheet: () => void }) {
  const today = new Date().toISOString().slice(0, 10);
  const presets = useMemo(() => periodPresets(today), [today]);
  const [presetId, setPresetId] = useState(defaultPreset(today));
  const preset = presets.find((p) => p.id === presetId) ?? presets[0];
  const [periodLabel, setPeriodLabel] = useState(preset.label);
  const [start, setStart] = useState(preset.start);
  const [end, setEnd] = useState(preset.end);
  const src = useChildSources(child);
  const [draft, setDraftState] = useState<ReportDraft | null>(() => loadReport(child.id, preset.start, preset.end));
  const [exporting, setExporting] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const choosePreset = (id: string) => {
    const p = presets.find((x) => x.id === id)!;
    setPresetId(id);
    setPeriodLabel(p.label);
    setStart(p.start);
    setEnd(p.end);
    setDraftState(loadReport(child.id, p.start, p.end));
  };

  const setDraft = (fn: (d: ReportDraft) => ReportDraft) => {
    setDraftState((d) => {
      if (!d) return d;
      const next = fn(d);
      saveReport(child.id, next);
      return next;
    });
  };

  const compose = () => {
    const d = composeReport({ child, ...src, periodLabel, startDate: start, endDate: end }, sheet);
    saveReport(child.id, d);
    setDraftState(d);
    setConfirmReset(false);
  };

  const evidence = useMemo(
    () => areaEvidence({ contents: src.contents, progress: src.progress, manuals: src.manuals, startDate: draft?.startDate ?? start, endDate: draft?.endDate ?? end }),
    [src.contents, src.progress, src.manuals, draft?.startDate, draft?.endDate, start, end],
  );
  const candidates = useMemo(() => photoCandidates(src.activities, draft?.startDate ?? start, draft?.endDate ?? end), [src.activities, draft?.startDate, draft?.endDate, start, end]);

  const todoCount = draft
    ? [...Object.values(draft.texts), ...REPORT_AREAS.filter((a) => !draft.hiddenAreas.includes(a.key)).map((a) => draft.areas[a.key])].filter(hasTodo).length
    : 0;

  const exportPdf = async () => {
    if (!draft) return;
    setExporting(true);
    try {
      const chosen = draft.includePhotos ? candidates.filter((c) => draft.selectedPhotos.includes(c.id)) : [];
      const photos = (await Promise.all(chosen.map(async (c) => {
        const data = await toDataUrl(c.url);
        return data ? { src: data, caption: c.caption, area: c.area } : null;
      }))).filter(Boolean) as { src: string; caption: string; area: (typeof candidates)[number]["area"] }[];
      const coverCand = draft.includePhotos && draft.coverPhoto ? candidates.find((c) => c.id === draft.coverPhoto) : null;
      const coverSrc = coverCand ? await toDataUrl(coverCand.url, 1800) : null;
      const [{ pdf }, { default: SchoolReportPDF }] = await Promise.all([
        import("@react-pdf/renderer"),
        import("@/components/pdf/schoolDocs/SchoolReportPDF"),
      ]);
      const blob = await pdf(
        <SchoolReportPDF
          sheet={sheet}
          childName={child.name}
          birthDate={child.birth_date}
          schoolYear={child.school_year}
          draft={draft}
          evidence={evidence}
          photos={photos}
          coverSrc={coverSrc}
          today={today}
        />,
      ).toBlob();
      await download(blob, `Relatorio_${slug(draft.periodLabel)}_${slug(sheet.studentFullName || child.name)}.pdf`);
      // Só o tipo: o nome do período é texto livre da família
      track("report_generated", { period: "escola_relatorio" });
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-5">
      {sheetMissing && <SheetWarning goSheet={goSheet} />}

      <Card>
        <CardContent className="p-4 grid sm:grid-cols-4 gap-3 items-end">
          <div className="space-y-1.5">
            <Label>Período</Label>
            <Select value={presetId} onValueChange={choosePreset}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{presets.map((p) => <SelectItem key={p.id} value={p.id}>{p.label}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5"><Label>Nome no documento</Label><Input value={periodLabel} onChange={(e) => setPeriodLabel(e.target.value)} /></div>
          <div className="space-y-1.5"><Label>De</Label><Input type="date" value={start} onChange={(e) => setStart(e.target.value)} /></div>
          <div className="space-y-1.5"><Label>Até</Label><Input type="date" value={end} onChange={(e) => setEnd(e.target.value)} /></div>
          <div className="sm:col-span-4 flex flex-wrap gap-2 justify-end">
            {!draft && (
              <Button onClick={compose} disabled={src.loading} className="gap-2">
                {src.loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />} Preparar o rascunho
              </Button>
            )}
            {draft && !confirmReset && (
              <Button variant="outline" onClick={() => setConfirmReset(true)} className="gap-2"><RotateCcw className="h-4 w-4" /> Recomeçar a partir dos registos</Button>
            )}
            {draft && confirmReset && (
              <>
                <span className="text-sm text-muted-foreground self-center">Perdes o que escreveste neste relatório.</span>
                <Button variant="outline" onClick={() => setConfirmReset(false)}>Cancelar</Button>
                <Button variant="destructive" onClick={() => { clearReport(child.id, draft.startDate, draft.endDate); compose(); }}>Recomeçar</Button>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {draft && (
        <>
          <p className="text-sm text-muted-foreground">
            O texto entre [parênteses retos] é para vocês completarem. Tudo o resto vem das notas do portefólio e do registo das aprendizagens: reescrevam à vontade, o relatório é vosso. Guardamos cada alteração neste navegador.
          </p>

          <TextBlock label="Introdução" value={draft.texts.introducao} onChange={(v) => setDraft((d) => ({ ...d, texts: { ...d.texts, introducao: v } }))} rows={5} />

          {REPORT_AREAS.map(({ key, label }) => {
            const hidden = draft.hiddenAreas.includes(key);
            const ev = evidence[key];
            return (
              <Card key={key} className={hidden ? "opacity-60" : ""}>
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-heading font-bold text-lg">{label}</h3>
                    <label className="flex items-center gap-2 text-sm text-muted-foreground">
                      Incluir
                      <Switch checked={!hidden} onCheckedChange={(on) => setDraft((d) => ({ ...d, hiddenAreas: on ? d.hiddenAreas.filter((k) => k !== key) : [...d.hiddenAreas, key] }))} />
                    </label>
                  </div>
                  {!hidden && (
                    <>
                      <TextBlock label="Texto" hint="O que fez, como evoluiu, o que a entusiasmou e onde precisa de mais tempo." value={draft.areas[key]} onChange={(v) => setDraft((d) => ({ ...d, areas: { ...d.areas, [key]: v } }))} rows={8} />
                      {(ev.aprendizagens.length > 0 || ev.manuais.length > 0) && (
                        <div className="rounded-lg bg-emerald-50/60 border border-emerald-100 p-3 text-sm">
                          <p className="font-semibold text-emerald-800 mb-1">Vai no relatório como prova ({ev.aprendizagens.length} aprendizagens{ev.manuais.length ? `, ${ev.manuais.length} manual` : ""})</p>
                          <ul className="list-disc pl-5 space-y-0.5 text-muted-foreground">
                            {ev.aprendizagens.slice(0, 6).map((a, i) => <li key={i}>{a.text}{a.consolidated ? " (consolidado)" : ""}</li>)}
                            {ev.aprendizagens.length > 6 && <li>… e mais {ev.aprendizagens.length - 6}</li>}
                            {ev.manuais.map((m, i) => <li key={`m${i}`}>{m}</li>)}
                          </ul>
                        </div>
                      )}
                    </>
                  )}
                </CardContent>
              </Card>
            );
          })}

          {REPORT_TEXT_SECTIONS.filter((s) => s.key !== "introducao").map(({ key, label }) => (
            <TextBlock key={key} label={label} value={draft.texts[key]} onChange={(v) => setDraft((d) => ({ ...d, texts: { ...d.texts, [key]: v } }))} />
          ))}

          <Card>
            <CardContent className="p-4 space-y-3">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-heading font-bold text-lg flex items-center gap-2"><ImageIcon className="h-5 w-5" /> Fotografias</h3>
                  <p className="text-sm text-muted-foreground">Desligadas por defeito. Se as quiserem no relatório, escolham uma a uma. A estrela põe a foto na capa.</p>
                </div>
                <Switch aria-label="Incluir fotografias" checked={draft.includePhotos} onCheckedChange={(on) => setDraft((d) => ({ ...d, includePhotos: on }))} />
              </div>
              {draft.includePhotos && (
                candidates.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Não há fotos no portefólio neste período.</p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {candidates.map((c) => {
                      const on = draft.selectedPhotos.includes(c.id);
                      const cover = draft.coverPhoto === c.id;
                      return (
                        <div key={c.id} className={`relative rounded-lg overflow-hidden border-2 ${on ? "border-primary" : "border-transparent"}`}>
                          <button type="button" className="block w-full" onClick={() => setDraft((d) => ({ ...d, selectedPhotos: on ? d.selectedPhotos.filter((x) => x !== c.id) : [...d.selectedPhotos, c.id] }))}>
                            <img src={c.url} alt={c.caption} className={`h-28 w-full object-cover ${on ? "" : "opacity-60"}`} loading="lazy" />
                            <span className="block text-xs p-1 truncate text-left">{c.caption}</span>
                          </button>
                          <button
                            type="button"
                            title="Usar na capa"
                            className={`absolute top-1 right-1 rounded-full p-1 ${cover ? "bg-amber-400 text-white" : "bg-white/80 text-muted-foreground"}`}
                            onClick={() => setDraft((d) => ({ ...d, coverPhoto: cover ? null : c.id }))}
                          >
                            <Star className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )
              )}
            </CardContent>
          </Card>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-card p-4">
            <div className="text-sm">
              {todoCount > 0
                ? <span className="text-amber-800">Ainda há {todoCount} {todoCount === 1 ? "texto" : "textos"} com partes entre [parênteses retos] por completar.</span>
                : <span className="text-emerald-700">Tudo preenchido. Revejam uma última vez e descarreguem.</span>}
              <label className="flex items-center gap-2 mt-2 text-muted-foreground">
                <Switch checked={draft.showEvidence} onCheckedChange={(on) => setDraft((d) => ({ ...d, showEvidence: on }))} />
                Mostrar as Aprendizagens Essenciais e os manuais em cada área
              </label>
            </div>
            <Button variant="warmth" onClick={exportPdf} disabled={exporting} className="gap-2">
              {exporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileDown className="h-4 w-4" />} Descarregar o relatório (PDF)
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

// ── Projeto educativo ───────────────────────────────────────────────────────

function ProjectTab({ child, sheet, sheetMissing, goSheet }: { child: ChildRow; sheet: SchoolSheet; sheetMissing: boolean; goSheet: () => void }) {
  const today = new Date().toISOString().slice(0, 10);
  const [ano, setAno] = useState(academicYearOf(today));
  const src = useChildSources(child);
  const [draft, setDraftState] = useState<ProjectDraft | null>(() => loadProject(child.id, academicYearOf(today)));
  const [exporting, setExporting] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const setDraft = (fn: (d: ProjectDraft) => ProjectDraft) => {
    setDraftState((d) => {
      if (!d) return d;
      const next = fn(d);
      saveProject(child.id, next);
      return next;
    });
  };

  const compose = () => {
    const d = composeProject({ child, manuals: src.manuals, extras: src.extras, methodologies: src.methodologies, anoLetivo: ano }, sheet);
    saveProject(child.id, d);
    setDraftState(d);
    setConfirmReset(false);
  };

  const todoCount = draft ? Object.values(draft.texts).filter(hasTodo).length : 0;

  const exportPdf = async () => {
    if (!draft) return;
    setExporting(true);
    try {
      const [{ pdf }, { default: EducationalProjectPDF }] = await Promise.all([
        import("@react-pdf/renderer"),
        import("@/components/pdf/schoolDocs/EducationalProjectPDF"),
      ]);
      const blob = await pdf(
        <EducationalProjectPDF sheet={sheet} childName={child.name} birthDate={child.birth_date} schoolYear={child.school_year} draft={draft} today={today} />,
      ).toBlob();
      await download(blob, `Projeto_educativo_${slug(draft.anoLetivo)}_${slug(sheet.studentFullName || child.name)}.pdf`);
      track("report_generated", { period: "projeto_educativo" });
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-5">
      {sheetMissing && <SheetWarning goSheet={goSheet} />}
      <Card>
        <CardContent className="p-4 flex flex-wrap gap-3 items-end">
          <div className="space-y-1.5">
            <Label>Ano letivo</Label>
            <Input value={ano} onChange={(e) => { setAno(e.target.value); setDraftState(loadProject(child.id, e.target.value)); }} className="w-36" />
          </div>
          <p className="text-sm text-muted-foreground flex-1 min-w-[200px]">A escola pede-o com a matrícula. Segue o Decreto-Lei n.º 70/2021: currículo, Aprendizagens Essenciais e Cidadania e Desenvolvimento.</p>
          {!draft && <Button onClick={compose} className="gap-2"><FileText className="h-4 w-4" /> Preparar o rascunho</Button>}
          {draft && !confirmReset && <Button variant="outline" onClick={() => setConfirmReset(true)} className="gap-2"><RotateCcw className="h-4 w-4" /> Recomeçar</Button>}
          {draft && confirmReset && (
            <>
              <Button variant="outline" onClick={() => setConfirmReset(false)}>Cancelar</Button>
              <Button variant="destructive" onClick={() => { clearProject(child.id, draft.anoLetivo); compose(); }}>Recomeçar (perdes o que escreveste)</Button>
            </>
          )}
        </CardContent>
      </Card>

      {draft && (
        <>
          {PROJECT_SECTIONS.map(({ key, label }, i) => (
            <div key={key} className="space-y-3">
              <TextBlock label={`${i + 1}. ${label}`} value={draft.texts[key] ?? ""} onChange={(v) => setDraft((d) => ({ ...d, texts: { ...d.texts, [key]: v } }))} rows={key === "curriculo" ? 2 : 6} />
              {key === "curriculo" && (
                <Card>
                  <CardContent className="p-3 space-y-2">
                    {draft.curriculo.map((r, j) => (
                      <div key={j} className="grid sm:grid-cols-[180px_1fr_auto] gap-2 items-start">
                        <Input value={r.disciplina} onChange={(e) => setDraft((d) => ({ ...d, curriculo: d.curriculo.map((x, k) => k === j ? { ...x, disciplina: e.target.value } : x) }))} />
                        <Textarea rows={2} value={r.como} onChange={(e) => setDraft((d) => ({ ...d, curriculo: d.curriculo.map((x, k) => k === j ? { ...x, como: e.target.value } : x) }))} />
                        <Button variant="ghost" size="sm" onClick={() => setDraft((d) => ({ ...d, curriculo: d.curriculo.filter((_, k) => k !== j) }))}>Tirar</Button>
                      </div>
                    ))}
                    <Button variant="outline" size="sm" onClick={() => setDraft((d) => ({ ...d, curriculo: [...d.curriculo, { disciplina: "", como: "" }] }))}>Acrescentar linha</Button>
                  </CardContent>
                </Card>
              )}
            </div>
          ))}

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-card p-4">
            <div className="text-sm">
              {todoCount > 0
                ? <span className="text-amber-800">Ainda há {todoCount} {todoCount === 1 ? "secção" : "secções"} com partes entre [parênteses retos] por completar.</span>
                : <span className="text-emerald-700">Tudo preenchido.</span>}
            </div>
            <Button variant="warmth" onClick={exportPdf} disabled={exporting} className="gap-2">
              {exporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileDown className="h-4 w-4" />} Descarregar o projeto (PDF)
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
