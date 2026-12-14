import { useState, useRef, useEffect, useMemo } from "react";
import { format } from "date-fns";
import { pt } from "date-fns/locale";
import { CalendarIcon, Upload, X, Save, CheckCircle2, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import AppLayout from "@/components/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import InfoTip from "@/components/InfoTip";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import { useChildren } from "@/hooks/useChildren";
import { useActivities } from "@/hooks/useActivities";
import QuickDayLog from "@/components/QuickDayLog";
import PlanActivityPicker, { type PickedPlanItem } from "@/components/PlanActivityPicker";
import { DISCIPLINE_LABELS } from "@/lib/planGenerator";
import { withObservations } from "@/lib/activityAreas";
import { saveSummary } from "@/lib/activityMulti";
import { disciplinesForChildren, planDisciplineForChild } from "@/lib/childDisciplines";
import { Checkbox } from "@/components/ui/checkbox";
import { useSpaces } from "@/contexts/SpacesContext";
import { useFinancinhas } from "@/hooks/useFinancinhas";
import { currentLevels } from "@/lib/financinhas/levels";
import { proposeSignalsForNote } from "@/lib/financinhas/noteSignals";
import NoteSignalsDialog, { type NoteSignalGroup } from "@/components/financinhas/NoteSignalsDialog";
import { track } from "@/lib/analytics";


const Activities = () => {
  const { children } = useChildren();
  const { createActivities } = useActivities();
  // I-23: ponte para a Financinhas (só quando a família a usa)
  const { financinhas: finOn } = useSpaces();
  const { data: finData, resolveSignal } = useFinancinhas();
  const [signalGroups, setSignalGroups] = useState<NoteSignalGroup[]>([]);
  const [signalDate, setSignalDate] = useState("");
  const [signalNote, setSignalNote] = useState("");

  // R-18: uma ou várias crianças (com uma só criança, escolhe-se como antes)
  const [childIds, setChildIds] = useState<string[]>([]);
  const [title, setTitle] = useState("");
  const [discipline, setDiscipline] = useState("");
  const [description, setDescription] = useState("");
  // V-22: outras áreas (R-04) e observações, quando a atividade vem do plano
  const [extraAreas, setExtraAreas] = useState<string[]>([]);
  const [observations, setObservations] = useState("");
  const [fromPlan, setFromPlan] = useState<string | null>(null);
  const [date, setDate] = useState<Date>(new Date());
  const [photoFiles, setPhotoFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [saved, setSaved] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isFormValid = childIds.length > 0 && title.trim() && date;
  const multi = children.length > 1;
  const allSelected = multi && children.every((c) => childIds.includes(c.id));
  const toggleChild = (id: string) =>
    setChildIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  const toggleAll = () => setChildIds(allSelected ? [] : children.map((c) => c.id));

  // P-49: as áreas oferecidas dependem da etapa das crianças escolhidas
  // (pré-escolar: as três das OCEPE). Sem nenhuma escolhida, as de todas.
  const DISCIPLINES = useMemo(() => {
    const chosen = children.filter((c) => childIds.includes(c.id));
    return disciplinesForChildren(chosen.length ? chosen : children).map((id) => ({ id, name: DISCIPLINE_LABELS[id] ?? id }));
  }, [children, childIds]);
  useEffect(() => {
    const ok = new Set(DISCIPLINES.map((d) => d.id));
    if (discipline && !ok.has(discipline)) setDiscipline("");
    setExtraAreas((prev) => (prev.every((d) => ok.has(d)) ? prev : prev.filter((d) => ok.has(d))));
  }, [DISCIPLINES, discipline]);

  const MAX_FILE_SIZE_MB = 10;
  const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (!files.length) return;

    const invalid = files.filter((f) => !f.type.startsWith("image/"));
    if (invalid.length) {
      toast({ title: "Ficheiro inválido", description: "Apenas imagens são permitidas.", variant: "destructive" });
      return;
    }

    const oversized = files.filter((f) => f.size > MAX_FILE_SIZE_BYTES);
    if (oversized.length) {
      toast({
        title: "Ficheiro demasiado grande",
        description: `Cada imagem deve ter no máximo ${MAX_FILE_SIZE_MB} MB. (${oversized.map((f) => f.name).join(", ")})`,
        variant: "destructive",
      });
      return;
    }

    setPhotoFiles((prev) => [...prev, ...files]);
    setPreviewUrls((prev) => [...prev, ...files.map((f) => URL.createObjectURL(f))]);
  };

  const removePhoto = (idx: number) => {
    URL.revokeObjectURL(previewUrls[idx]);
    setPhotoFiles((prev) => prev.filter((_, i) => i !== idx));
    setPreviewUrls((prev) => prev.filter((_, i) => i !== idx));
  };

  const pickFromPlan = (p: PickedPlanItem | null) => {
    if (!p) { setFromPlan(null); return; }
    setFromPlan(p.key);
    // R-18: a criança da atividade fica marcada; a família pode marcar outras
    setChildIds((prev) => (prev.includes(p.childId) ? prev : [...prev, p.childId]));
    setTitle(p.title);
    setDiscipline(planDisciplineForChild(p.discipline, children.find((c) => c.id === p.childId)) ?? "");
    setDescription(p.description);
    setDate(p.date);
  };

  const toggleExtra = (id: string) =>
    setExtraAreas((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const handleSave = async () => {
    if (!isFormValid) return;
    try {
      const results = await createActivities.mutateAsync({
        childIds,
        title: title.trim(),
        discipline: discipline || undefined,
        extra_disciplines: extraAreas.filter((d) => d !== discipline),
        description: withObservations(description, observations) || undefined,
        activity_date: format(date, "yyyy-MM-dd"),
        photoFiles,
      });
      const nameOf = (id: string) => children.find((c) => c.id === id)?.name ?? "uma criança";
      const summary = saveSummary(results, nameOf);
      if (!summary.allOk) {
        // Nada falha em silêncio: diz o que ficou e deixa marcadas só as que faltam
        toast({ title: summary.title, description: summary.description, variant: "destructive" });
        setChildIds(summary.failedIds);
        return;
      }
      const extrasMissing = results.some((r) => r.extrasSaved === false);
      // I-23: o registo parece descrever um sinal "o que observar"? Só propõe.
      if (finOn && finData.available && finData.signals.some((x) => x.status === "pendente")) {
        const note = [title, description, observations].join("\n");
        const groups = childIds.flatMap((cid) => {
          const proposals = proposeSignalsForNote(note, cid, finData.signals);
          if (!proposals.length) return [];
          const levels = currentLevels(finData.events.filter((e) => e.child_id === cid));
          return [{ childName: nameOf(cid), levels, proposals }];
        });
        if (groups.length) {
          setSignalDate(format(date, "yyyy-MM-dd"));
          setSignalNote(`Do Diário: ${title.trim()}`);
          setSignalGroups(groups);
          track("financinhas_note_signals_proposed", { count: groups.reduce((n, g) => n + g.proposals.length, 0) });
        }
      }
      setSaved(true);
      toast(extrasMissing
        ? { title: summary.title, description: "As outras áreas ficam disponíveis depois de uma atualização da base de dados; guardámos a principal." }
        : { title: summary.title });
      setChildIds([]);
      setTitle("");
      setDiscipline("");
      setDescription("");
      setExtraAreas([]);
      setObservations("");
      setFromPlan(null);
      setDate(new Date());
      previewUrls.forEach((u) => URL.revokeObjectURL(u));
      setPhotoFiles([]);
      setPreviewUrls([]);
      setTimeout(() => setSaved(false), 2000);
    } catch (e) {
      toast({
        title: "Erro ao guardar",
        description: e instanceof Error ? e.message : String(e),
        variant: "destructive",
      });
    }
  };

  return (
    <AppLayout>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Diário de Atividades</h1>
          <p className="text-muted-foreground mt-1">Regista o que fizeram hoje — atividades, momentos e aprendizagens do dia-a-dia.</p>
        </div>

        {/* R-10: registo de 2 minutos */}
        <QuickDayLog children={children} />

        {/* Form */}
        <Card className="border-border/60 shadow-card" data-tour="diario-form">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg font-heading">Nova Atividade</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            {/* V-22: escolher uma atividade do plano e só juntar a foto e as observações */}
            <PlanActivityPicker children={children} value={fromPlan} onPick={pickFromPlan} />

            {/* Criança + Data */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {multi ? (
                <fieldset className="space-y-2">
                  <legend className="text-sm font-medium leading-none mb-2">Crianças</legend>
                  <div className="flex flex-wrap gap-x-4 gap-y-2">
                    <label className="flex items-center gap-2 text-sm cursor-pointer">
                      <Checkbox checked={allSelected} onCheckedChange={toggleAll} />
                      Todas
                    </label>
                    {children.map((c) => (
                      <label key={c.id} className="flex items-center gap-2 text-sm cursor-pointer">
                        <Checkbox checked={childIds.includes(c.id)} onCheckedChange={() => toggleChild(c.id)} />
                        {c.name}
                      </label>
                    ))}
                  </div>
                </fieldset>
              ) : (
                <div className="space-y-2">
                  <Label>Criança</Label>
                  <Select value={childIds[0] ?? ""} onValueChange={(v) => setChildIds([v])}>
                    <SelectTrigger aria-label="Criança"><SelectValue placeholder="Selecionar criança" /></SelectTrigger>
                    <SelectContent>
                      {children.map((c) => (
                        <SelectItem key={c.id} value={c.id}>{c.name} — {c.school_year}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="space-y-2">
                <Label>Data</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" aria-label={`Data: ${format(date, "PPP", { locale: pt })}`} className={cn("w-full justify-start text-left font-normal")}>
                      <CalendarIcon className="mr-2 h-4 w-4" aria-hidden />
                      {format(date, "PPP", { locale: pt })}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar mode="single" selected={date} onSelect={(d) => d && setDate(d)} initialFocus className="p-3 pointer-events-auto" />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            {/* Título + Disciplina */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Título da Atividade</Label>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ex: Diário sobre dinossauros..."
                />
              </div>
              <div className="space-y-2">
                <Label>Área Curricular</Label>
                <Select value={discipline} onValueChange={setDiscipline}>
                  <SelectTrigger aria-label="Área Curricular"><SelectValue placeholder="Opcional" /></SelectTrigger>
                  <SelectContent>
                    {DISCIPLINES.map((d) => (
                      <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* R-04: outras áreas que a atividade também trabalhou */}
            <div className="space-y-2">
              <div className="flex items-center gap-1">
                <Label>Também trabalhou (opcional)</Label>
                <InfoTip label="Também trabalhou">
                  Uma receita pode ser Matemática e Português. Escolham as outras áreas que a atividade trabalhou e ela conta para todas.
                </InfoTip>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {DISCIPLINES.filter((d) => d.id !== discipline).map((d) => (
                  <button
                    key={d.id} type="button" onClick={() => toggleExtra(d.id)}
                    className={cn(
                      "rounded-full border px-3 py-1 text-xs transition-colors",
                      extraAreas.includes(d.id) ? "border-primary bg-primary/10 text-foreground" : "border-border/60 text-muted-foreground hover:bg-muted",
                    )}
                    aria-pressed={extraAreas.includes(d.id)}
                  >
                    {d.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Descrição */}
            <div className="space-y-2">
              <Label>Descrição</Label>
              <Textarea
                placeholder="Descreve brevemente o que foi feito…"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="min-h-[90px] resize-none"
              />
            </div>

            {/* V-22: observações da família (juntam-se à descrição) */}
            <div className="space-y-2">
              <Label>Observações (opcional)</Label>
              <Textarea
                placeholder="Como correu, o que disse, o que quer repetir…"
                value={observations}
                onChange={(e) => setObservations(e.target.value)}
                className="min-h-[70px] resize-none"
              />
            </div>

            {/* Fotos */}
            <div className="space-y-3" data-tour="diario-fotos">
              <Label>Fotos</Label>
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-primary/20 rounded-xl p-6 text-center cursor-pointer hover:border-primary/40 hover:bg-primary/5 transition-colors"
              >
                <Upload className="h-7 w-7 mx-auto text-primary/40 mb-2" />
                <p className="text-sm text-muted-foreground">Clica para adicionar fotos</p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handleFileChange}
              />
              <AnimatePresence>
                {previewUrls.length > 0 && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-wrap gap-2">
                    {previewUrls.map((url, i) => (
                      <motion.div
                        key={url}
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.8, opacity: 0 }}
                        className="relative group"
                      >
                        <img src={url} className="h-20 w-20 rounded-lg object-cover border border-border" />
                        <button
                          onClick={() => removePhoto(i)}
                          className="absolute -top-1.5 -right-1.5 bg-destructive text-destructive-foreground rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </motion.div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Botão */}
            <div className="pt-1" data-tour="diario-guardar">
              <Button
                onClick={handleSave}
                disabled={!isFormValid || createActivities.isPending || saved}
                size="lg"
                className="w-full sm:w-auto gap-2"
              >
                {createActivities.isPending ? (
                  <><Loader2 className="h-5 w-5 animate-spin" /> A guardar...</>
                ) : saved ? (
                  <><CheckCircle2 className="h-5 w-5" /> Guardado!</>
                ) : (
                  <><Save className="h-5 w-5" /> Guardar no Portfólio</>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
      {signalGroups.length > 0 && (
        <NoteSignalsDialog
          open
          onOpenChange={(o) => { if (!o) setSignalGroups([]); }}
          groups={signalGroups}
          busy={resolveSignal.isPending}
          onConfirm={async (signal) => {
            await resolveSignal.mutateAsync({ signal, confirm: true, date: signalDate, note: signalNote, via: "nota" });
          }}
        />
      )}
    </AppLayout>
  );
};

export default Activities;
