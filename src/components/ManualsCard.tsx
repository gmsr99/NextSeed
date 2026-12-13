// Manuais de uma criança (I-01): a família escreve o índice e o Rumo do ano
// passa a seguir o manual nessa disciplina. Só títulos e páginas (INS-05).
import { manualsApply, PRESCHOOL_CONTENT_FIELDS } from "@/lib/childDisciplines";
import { useMemo, useState } from "react";
import { BookMarked, ListChecks, Pencil, Plus, Trash2 } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { gcLabel, GC_DISCIPLINE_LABELS } from "@/lib/gcConstants";
import {
  MANUAL_DISCIPLINES, topicGroup, applyCurrentPage, applyCurrentTopic, countGroups, currentPageOf, currentTopicOf, formatIndex,
  hasNextLesson, hasUsablePages, indexEntries, isNextLesson, lessonsPerWeek,
  applyDoneMarks, parseIndex, withNextLesson, type ManualEntry,
} from "@/lib/manualIndex";
import { useChildManuals, type ChildManual } from "@/hooks/useChildManuals";
import { formatWeekShort, isoDay, planningMonday, weeksFor } from "@/lib/annualPlan";
import { useFamilyCalendar } from "@/hooks/useFamilyCalendar";
import type { Child } from "@/lib/types";

/** P-48: as duas formas de seguir um livro, em linguagem de família. */
const MODE_OPTIONS = [
  {
    value: "index",
    title: "A NexSeed marca o ritmo",
    hint: "Escrevem o índice e a NexSeed reparte os temas (e as páginas) pelas semanas do ano. Cada semana sabem o que fazer.",
  },
  {
    value: "next",
    title: "Vocês marcam o ritmo",
    hint: "Fazem a lição seguinte do livro quando der. O plano diz \"lição seguinte\" e prepara o resto à volta. Com o índice (opcional), mostra também as lições previstas para a semana.",
  },
] as const;

const EXAMPLE = "Unidade 1 — Números até 100 ... 6\nUnidade 1 — Contar de 2 em 2 ... 10\nUnidade 1 — Maior, menor, igual ... 14\nUnidade 2 — Adição até 100 ... 24\nUnidade 2 — Subtração até 100 ... 30";

/** Onde vão neste manual, em texto curto para a lista. */
function progressLabel(all: ManualEntry[]): string {
  if (isNextLesson(all)) return "lição seguinte";
  const prefix = hasNextLesson(all) ? "lição seguinte · " : "";
  const entries = indexEntries(all);
  // Página só quando o índice reparte por páginas; senão, o tema (T-24)
  if (hasUsablePages(entries)) {
    const page = currentPageOf(entries);
    return page ? `${prefix}vão na página ${page}` : `${prefix}começa no 1.º tema`;
  }
  const topic = currentTopicOf(entries);
  if (topic !== null) return `${prefix}vão em "${entries[topic].title}"`;
  return `${prefix}começa no 1.º tema`;
}

/** P-53: as áreas e os domínios das OCEPE, como aparecem no Diário, no plano e no Rumo do ano › Áreas */
function PreschoolAreasList() {
  return (
    <ul aria-label="Áreas e domínios do pré-escolar" className="list-disc space-y-0.5 pl-5 text-foreground">
      {PRESCHOOL_CONTENT_FIELDS.map((f) => <li key={f.key}>{f.label}</li>)}
    </ul>
  );
}

export default function ManualsCard({ child }: { child: Child }) {
  // P-49: no pré-escolar não há rumo do ano nem manuais com efeito no plano
  const preschool = !manualsApply(child);
  const { manuals, available, isLoading, save, remove } = useChildManuals();
  const { toast } = useToast();
  const mine = manuals.filter((m) => m.child_id === child.id);

  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [discipline, setDiscipline] = useState<string>("");
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  // Como seguem o livro: "index" (a NexSeed reparte o índice) ou "next" (lição seguinte)
  const [mode, setMode] = useState<"index" | "next">("index");
  // Onde vão: "new" = ainda não começaram; "started" = já vão a meio
  const [progress, setProgress] = useState<"new" | "started">("new");
  // Já começaram: última página feita (índice com páginas) ou tema onde vão (sem páginas)
  const [pageText, setPageText] = useState("");
  const [topicIdx, setTopicIdx] = useState<string>("");
  // Como estava guardado, para não mexer na data quando nada mudou
  const [savedMarks, setSavedMarks] = useState<string>("");
  // O que a janela mostrava ao abrir: se nada disto mudar, as marcas guardadas
  // (também as do "Já demos", salteadas) ficam como estavam (T-24)
  const [openedForm, setOpenedForm] = useState<string>("");
  // Nota do Elton (29 nov): marcar, linha a linha, o que já deram. O rumo e o
  // plano semanal deixam de voltar a essas lições e repartem o que falta.
  const [marking, setMarking] = useState<ChildManual | null>(null);
  const [doneLines, setDoneLines] = useState<Set<number>>(new Set());

  const entries = useMemo(() => parseIndex(text), [text]);
  const paged = hasUsablePages(entries);
  const groups = countGroups(entries);
  const currentPage = /^\d{1,4}$/.test(pageText.trim()) ? Number(pageText.trim()) : null;
  const currentTopic = topicIdx !== "" && Number(topicIdx) < entries.length ? Number(topicIdx) : null;
  const lastPage = paged ? entries[entries.length - 1].page! : null;
  const pageOutOfRange = currentPage !== null && lastPage !== null && currentPage >= lastPage + 200;
  // Já começaram mas ainda não disseram onde vão: não deixa guardar
  const missingProgress = entries.length > 0 && progress === "started" && (paged ? !currentPage : currentTopic === null);
  const startWeek = formatWeekShort(planningMonday(new Date()));
  // Ritmo estimado da "lição seguinte": lições por dar a dividir pelas semanas que faltam
  const { calendar } = useFamilyCalendar();
  const weeksLeft = useMemo(() => {
    const from = planningMonday(new Date()).getTime();
    return weeksFor(new Date(), calendar).filter((w) => !w.isReview && w.monday.getTime() >= from - 12 * 3600 * 1000).length;
  }, [calendar]);
  const markedIndex = (): ManualEntry[] =>
    entries.length === 0 ? []
    : progress === "new" ? applyCurrentPage(entries, null)
    : paged ? applyCurrentPage(entries, currentPage)
    : applyCurrentTopic(entries, currentTopic);
  // Com "lição seguinte", o índice (se houver) continua a contar e a linha
  // marcadora vai no fim, com o tamanho da lição
  const pendingLessons = markedIndex().filter((e) => !e.done).length;
  const marked = (): ManualEntry[] =>
    mode === "next" ? withNextLesson(markedIndex()) : markedIndex();

  const openNew = () => {
    setEditingId(null);
    setDiscipline(MANUAL_DISCIPLINES.find((d) => !mine.some((m) => m.discipline === d)) ?? MANUAL_DISCIPLINES[0]);
    setTitle("");
    setText("");
    setMode("index");
    setPageText("");
    setTopicIdx("");
    setSavedMarks("");
    setOpenedForm("");
    setProgress("new");
    setOpen(true);
  };
  const openEdit = (m: ChildManual) => {
    setEditingId(m.id);
    setDiscipline(m.discipline);
    setTitle(m.title);
    const index = indexEntries(m.entries);
    setMode(hasNextLesson(m.entries) ? "next" : "index");
    setText(formatIndex(index));
    // Com páginas que servem para repartir, conta a página; senão, o tema (T-24:
    // num índice com páginas só em algumas linhas, a página escondia o tema)
    const byPage = hasUsablePages(index);
    const p = byPage ? currentPageOf(index) : null;
    const t = byPage ? null : currentTopicOf(index);
    const nextMode = hasNextLesson(m.entries) ? "next" : "index";
    const nextText = formatIndex(index);
    const nextPage = p ? String(p) : "";
    const nextTopic = t !== null ? String(t) : "";
    const nextProgress = p || t !== null ? "started" : "new";
    setPageText(nextPage);
    setTopicIdx(nextTopic);
    setProgress(nextProgress);
    setSavedMarks(JSON.stringify(m.entries));
    setOpenedForm(JSON.stringify([nextMode, nextText, nextProgress, nextPage, nextTopic]));
    setOpen(true);
  };

  const onSave = async () => {
    try {
      const previous = mine.find((m) => m.id === editingId);
      // Só mudaram o nome ou a disciplina: as marcas ficam exatamente como estavam
      const formSame = !!previous && openedForm === JSON.stringify([mode, text, progress, pageText, topicIdx]);
      const next = formSame ? previous!.entries : marked();
      // O que falta reparte-se a partir da semana que estão a preparar (ao fim de
      // semana, a seguinte). Se só mudou o nome, o rumo fica como estava.
      const unchanged = !!previous?.start_date && JSON.stringify(next) === savedMarks;
      const start_date = unchanged ? previous!.start_date! : isoDay(planningMonday(new Date()));
      await save.mutateAsync({ id: editingId, child_id: child.id, discipline, title: title.trim(), entries: next, start_date });
      setOpen(false);
      toast({
        title: "Manual guardado",
        description: unchanged ? "O rumo do ano continua como estava." : `O rumo continua daqui a partir da semana de ${startWeek}.`,
      });
    } catch (e) {
      const dup = (e as { code?: string } | null)?.code === "23505";
      toast({
        title: "Não foi possível guardar",
        description: dup
          ? "Um segundo manual na mesma disciplina fica disponível depois de uma atualização que já pedimos. Por agora, podem juntar os dois índices num só."
          : "Tenta outra vez daqui a pouco.",
        variant: "destructive",
      });
    }
  };

  const openMarking = (m: ChildManual) => {
    setMarking(m);
    setDoneLines(new Set(indexEntries(m.entries).flatMap((e, i) => (e.done ? [i] : []))));
  };
  const toggleLine = (i: number) => setDoneLines((prev) => {
    const next = new Set(prev);
    if (next.has(i)) next.delete(i); else next.add(i);
    return next;
  });
  // Unidade inteira: se já estão todos marcados, desmarca; senão marca todos
  const toggleGroup = (lines: number[]) => setDoneLines((prev) => {
    const next = new Set(prev);
    const all = lines.every((i) => next.has(i));
    for (const i of lines) if (all) next.delete(i); else next.add(i);
    return next;
  });
  const onSaveMarks = async () => {
    if (!marking) return;
    try {
      const index = applyDoneMarks(indexEntries(marking.entries), doneLines);
      const entries = hasNextLesson(marking.entries) ? withNextLesson(index) : index;
      const changed = JSON.stringify(entries) !== JSON.stringify(marking.entries);
      await save.mutateAsync({
        id: marking.id, child_id: child.id, discipline: marking.discipline, title: marking.title, entries,
        // O que falta reparte-se a partir da semana que estão a preparar
        start_date: changed || !marking.start_date ? isoDay(planningMonday(new Date())) : marking.start_date,
      });
      setMarking(null);
      toast({
        title: "Guardado",
        description: changed ? `O rumo continua com o que falta, a partir da semana de ${startWeek}.` : "Nada mudou.",
      });
    } catch {
      toast({ title: "Não foi possível guardar", description: "Tenta outra vez daqui a pouco.", variant: "destructive" });
    }
  };

  const onRemove = async (m: ChildManual) => {
    try {
      await remove.mutateAsync(m.id);
      toast({ title: "Manual retirado", description: "Esta disciplina volta a seguir o currículo." });
    } catch {
      toast({ title: "Não foi possível retirar", variant: "destructive" });
    }
  };

  if (isLoading) return null;

  return (
    <Card className="border-border/60">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 font-heading text-base">
          <BookMarked className="h-4 w-4 text-primary" /> Manuais, cursos e PDF de {child.name}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {!available ? (
          <p className="text-sm text-muted-foreground">
            Aqui vão poder escrever o índice dos manuais que usam, para o rumo do ano seguir o manual. Esta parte ainda
            está a ser ligada; por agora o rumo segue o currículo.
          </p>
        ) : preschool && mine.length === 0 ? (
          <div className="space-y-2 text-sm text-muted-foreground">
            <p>No pré-escolar, o plano de {child.name} segue estas áreas e domínios das Orientações Curriculares (OCEPE); os manuais com índice entram a partir do 1.º ano.</p>
            <PreschoolAreasList />
          </div>
        ) : (
          <>
            {preschool ? (
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>No pré-escolar, o plano de {child.name} segue estas áreas e domínios das Orientações Curriculares (OCEPE); os manuais entram a partir do 1.º ano. Os que já tinham guardado ficam aqui, para os poderem editar ou retirar.</p>
                <PreschoolAreasList />
              </div>
            ) : (
            <p className="text-sm text-muted-foreground">
              Se trabalham com um manual, um curso ou um PDF que compraram, escrevam ou colem aqui o índice. Nessa
              disciplina, o rumo do ano e o plano semanal passam a segui-lo, tema a tema. O ficheiro fica convosco: a
              NexSeed só precisa dos títulos e das páginas. Se são vocês a marcar o ritmo, lição a lição, basta o nome: escolham "Vocês marcam o ritmo".
            </p>
            )}
            {mine.length > 0 && (
              <ul className="divide-y divide-border/60 rounded-lg border border-border/60">
                {mine.map((m) => (
                  <li key={m.id} className="flex items-center gap-3 px-3 py-2">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">{m.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {gcLabel(m.discipline, child.school_year)}
                        {isNextLesson(m.entries) ? "" : ` · ${indexEntries(m.entries).length} ${indexEntries(m.entries).length === 1 ? "tema" : "temas"}`}
                        {` · ${progressLabel(m.entries)}`}
                      </p>
                    </div>
                    {!isNextLesson(m.entries) && (
                      <Button variant="ghost" size="sm" className="h-8 px-2 text-xs" onClick={() => openMarking(m)} aria-label={`Marcar o que já deram em ${m.title}`}>
                        <ListChecks className="mr-1 h-4 w-4" /> Já demos
                      </Button>
                    )}
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(m)} aria-label={`Editar ${m.title}`}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onRemove(m)} aria-label={`Retirar ${m.title}`}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
            {!preschool && (
            <Button variant="outline" size="sm" onClick={openNew}>
              <Plus className="mr-1.5 h-4 w-4" /> {mine.length > 0 ? "Adicionar outro" : "Adicionar manual"}
            </Button>
            )}
            {mine.length > 0 && (
              <p className="text-xs text-muted-foreground">
                Podem ter mais do que um na mesma disciplina, por exemplo o manual e o caderno de fichas.
                {mine.some((m) => progressLabel(m.entries) === "começa no 1.º tema")
                  ? " Se já vão mais à frente num que diz \"começa no 1.º tema\", toquem no lápis e digam onde vão: o rumo continua daí."
                  : ""}
              </p>
            )}
          </>
        )}
      </CardContent>

      <Dialog open={!!marking} onOpenChange={(o) => !o && setMarking(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>O que já deram · {marking?.title}</DialogTitle>
            <DialogDescription>
              Marquem as lições ou temas que já trabalharam, pela ordem que for. Não voltam ao plano semanal, e o que
              falta reparte-se pelas semanas que faltam.
            </DialogDescription>
          </DialogHeader>
          {marking && (
            <>
              <div className="flex flex-wrap gap-2 text-xs">
                <Button type="button" variant="outline" size="sm" onClick={() => setDoneLines(new Set(indexEntries(marking.entries).map((_, i) => i)))}>Marcar todos</Button>
                <Button type="button" variant="ghost" size="sm" onClick={() => setDoneLines(new Set())}>Limpar</Button>
                <span className="self-center text-muted-foreground">
                  {doneLines.size} de {indexEntries(marking.entries).length} já dados
                </span>
              </div>
              <ul className="space-y-1">
                {indexEntries(marking.entries).map((e, i, all) => {
                  // Temas da mesma unidade ficam juntos, com "toda" para marcar a unidade de uma vez
                  const { group, rest } = topicGroup(e.title);
                  const lines = group ? all.flatMap((x, j) => (topicGroup(x.title).group === group ? [j] : [])) : [];
                  const grouped = lines.length > 1;
                  const startsGroup = grouped && lines[0] === i;
                  return (
                    <li key={i}>
                      {startsGroup && (
                        <label className="mt-2 flex cursor-pointer items-center gap-2 rounded-md px-2 py-1 text-sm font-medium hover:bg-muted/50">
                          <Checkbox checked={lines.every((j) => doneLines.has(j))} onCheckedChange={() => toggleGroup(lines)} />
                          <span>{group} · toda</span>
                        </label>
                      )}
                      <label className={`flex cursor-pointer items-start gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-muted/50 ${grouped ? "ml-6" : ""}`}>
                        <Checkbox checked={doneLines.has(i)} onCheckedChange={() => toggleLine(i)} className="mt-0.5" />
                        <span className={doneLines.has(i) ? "text-muted-foreground line-through decoration-muted-foreground/40" : ""}>
                          {grouped ? rest : e.title}{e.page ? ` · p. ${e.page}` : ""}
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
          <DialogFooter className="flex-col gap-2 sm:flex-row">
            <Button variant="outline" onClick={() => setMarking(null)}>Cancelar</Button>
            <Button onClick={onSaveMarks} disabled={save.isPending}>{save.isPending ? "A guardar…" : "Guardar"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingId ? "Editar manual, curso ou PDF" : "Adicionar manual, curso ou PDF"}</DialogTitle>
            <DialogDescription>
              Só o índice: os títulos dos temas e, se quiserem, a página onde cada um começa. Podem copiá-lo do PDF e colar.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="manual-discipline">Disciplina</Label>
                <Select value={discipline} onValueChange={setDiscipline}>
                  <SelectTrigger id="manual-discipline"><SelectValue placeholder="Escolher" /></SelectTrigger>
                  <SelectContent>
                    {MANUAL_DISCIPLINES.map((d) => (
                      <SelectItem key={d} value={d}>{GC_DISCIPLINE_LABELS[d] ?? d}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="manual-title">Nome</Label>
                <Input id="manual-title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} placeholder="Ex: Matemática 2" />
              </div>
            </div>
            <div className="space-y-1.5">
              {/* P-48 (nota do Elton, 7 dez): a diferença é quem marca o ritmo. Os
                  valores guardados continuam "index" e "next". */}
              <p id="manual-mode-label" className="text-sm font-medium leading-none">Como seguem este livro?</p>
              <RadioGroup
                value={mode}
                onValueChange={(v) => setMode(v as typeof mode)}
                aria-labelledby="manual-mode-label"
                className="grid gap-2 sm:grid-cols-2"
              >
                {MODE_OPTIONS.map((o) => (
                  <label
                    key={o.value}
                    htmlFor={`manual-mode-${o.value}`}
                    className={`flex cursor-pointer items-start gap-2.5 rounded-lg border p-3 text-sm transition-colors ${
                      mode === o.value ? "border-primary bg-primary/5" : "border-border/60 hover:bg-muted/40"
                    }`}
                  >
                    <RadioGroupItem id={`manual-mode-${o.value}`} value={o.value} className="mt-0.5" aria-describedby={`manual-mode-${o.value}-hint`} />
                    <span>
                      <span className="font-medium text-foreground">{o.title}</span>
                      <span id={`manual-mode-${o.value}-hint`} className="mt-0.5 block text-xs text-muted-foreground">{o.hint}</span>
                    </span>
                  </label>
                ))}
              </RadioGroup>
              <p className="text-xs text-muted-foreground">Na dúvida, escolham a primeira.</p>
            </div>
            {mode === "next" && (
              <p className="text-xs text-muted-foreground" aria-live="polite">
                {entries.length === 0
                  ? "Sem índice, o plano diz só \"lição seguinte\". Com o índice (as lições pela ordem), a NexSeed estima um ritmo para chegarem ao fim do ano."
                  : `Faltam ${pendingLessons} ${pendingLessons === 1 ? "lição" : "lições"} em ${weeksLeft} ${weeksLeft === 1 ? "semana" : "semanas"}: cerca de ${lessonsPerWeek(pendingLessons, weeksLeft)} por semana, para começar. O ritmo acerta-se com o que marcarem como dado no fecho da semana.`}
              </p>
            )}
            {(

            <div className="space-y-1.5">
              <Label htmlFor="manual-index">{mode === "next" ? "Índice (opcional)" : "Índice"}</Label>
              <Textarea
                id="manual-index"
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={9}
                placeholder={EXAMPLE}
                className="font-mono text-xs"
              />
              <p className="text-xs text-muted-foreground">
                Colem o índice completo, desde o início, mesmo que já vão a meio: logo a seguir dizem onde vão. Uma
                linha por tema; se o manual tem unidades com vários temas, repitam a unidade no início de cada linha,
                como no exemplo. Com o número da página no fim, a NexSeed dá mais semanas aos temas maiores e diz que
                páginas trabalhar em cada semana.
              </p>
              <p className="text-xs font-medium text-foreground" aria-live="polite">
                {entries.length === 0
                  ? "Ainda sem temas."
                  : `${entries.length} ${entries.length === 1 ? "tema" : "temas"}${
                      groups > 1 && groups < entries.length ? `, em ${groups} unidades` : ""
                    }${
                      paged ? ", com páginas" : entries.some((e) => e.page) ? ". Faltam páginas em algumas linhas: reparte por igual" : ", sem páginas: reparte por igual"
                    }.`}
              </p>
            </div>
            )}
            {entries.length > 0 && (
              <div className="space-y-2 rounded-lg border border-border/60 p-3">
                <Label htmlFor="manual-progress">Onde vão neste manual?</Label>
                <Select value={progress} onValueChange={(v) => setProgress(v as typeof progress)}>
                  <SelectTrigger id="manual-progress"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="new">Ainda não começámos</SelectItem>
                    <SelectItem value="started">Já começámos</SelectItem>
                  </SelectContent>
                </Select>
                {progress === "started" && paged && (
                  <div className="space-y-1.5">
                    <Label htmlFor="manual-page">Última página que já fizeram</Label>
                    <Input
                      id="manual-page" inputMode="numeric" className="w-32" value={pageText}
                      onChange={(e) => setPageText(e.target.value.replace(/\D/g, "").slice(0, 4))}
                      placeholder="Ex: 39"
                    />
                    {pageOutOfRange && (
                      <p className="text-xs text-muted-foreground">Confirmem o número: é bem maior do que a última página do índice.</p>
                    )}
                  </div>
                )}
                {progress === "started" && !paged && (
                  <div className="space-y-1.5">
                    <Label htmlFor="manual-topic">Tema onde vão agora</Label>
                    <Select value={topicIdx} onValueChange={setTopicIdx}>
                      <SelectTrigger id="manual-topic"><SelectValue placeholder="Escolher o tema" /></SelectTrigger>
                      <SelectContent>
                        {entries.map((e, i) => (
                          <SelectItem key={i} value={String(i)}>{e.title}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                <p className="text-xs text-muted-foreground" aria-live="polite">
                  {progress === "new"
                    ? `O rumo começa no primeiro tema, na semana de ${startWeek}.`
                    : missingProgress
                      ? paged
                        ? "Escrevam a última página que já fizeram. Colem o índice completo: assim a NexSeed sabe o que já aprenderam."
                        : "Escolham o tema onde vão. Os anteriores ficam feitos e a NexSeed sabe o que já aprenderam."
                      : paged
                        ? `Até à página ${currentPage} fica feito. Na semana de ${startWeek} continuam na página ${currentPage! + 1}.`
                        : `Os temas antes deste ficam feitos. Na semana de ${startWeek} continuam em "${entries[currentTopic!].title}".`}
                </p>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
            <Button onClick={onSave} disabled={!discipline || !title.trim() || (mode === "index" && entries.length === 0) || missingProgress || save.isPending}>
              {save.isPending ? "A guardar…" : "Guardar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
