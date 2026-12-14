import { useState } from "react";
import { Link } from "react-router-dom";
import { format, differenceInYears, parseISO, isValid } from "date-fns";
import { pt } from "date-fns/locale";
import { SCHOOL_YEARS, suggestPreSchoolYear } from "@/lib/planGenerator";
import { CalendarIcon, Plus, Pencil, Palette, BookOpen, Music, FlaskConical, Gamepad2, Loader2, GraduationCap, BarChart2, Trash2 } from "lucide-react";
import CurriculumCoverageReport from "@/components/CurriculumCoverageReport";
import { motion } from "framer-motion";
import AppLayout from "@/components/AppLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import ChildCurriculumView from "@/components/ChildCurriculumView";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import InterestPicker from "@/components/InterestPicker";
import SchoolYearScopeNotice from "@/components/SchoolYearScopeNotice";
import { cn } from "@/lib/utils";
import { useChildren } from "@/hooks/useChildren";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";
import InfoTip from "@/components/InfoTip";
import { useCurrentShell } from "@/contexts/shell";
import { childUpdate, dailyMinutesValue, deleteWarning, schoolYearOptions } from "@/lib/childProfile";
import { childDailyMinutes, DAILY_MINUTES_OPTIONS } from "@/lib/essentialPlan";
import type { Child } from "@/lib/types";

// Data de nascimento: escolher ano e mês diretamente em listas, em vez de
// recuar mês a mês (feedback F-03, T-07). Intervalo: crianças até 18 anos.
const CURRENT_YEAR = new Date().getFullYear();
const BIRTH_DATE_PICKER = {
  captionLayout: "dropdown-buttons" as const,
  fromYear: CURRENT_YEAR - 18,
  toYear: CURRENT_YEAR,
  locale: pt,
};
const BIRTH_DATE_DEFAULT_MONTH = new Date(CURRENT_YEAR - 6, 0, 1);

const interestIcons: Record<string, React.ReactNode> = {
  Arte: <Palette className="h-3 w-3" />,
  Leitura: <BookOpen className="h-3 w-3" />,
  Música: <Music className="h-3 w-3" />,
  Ciências: <FlaskConical className="h-3 w-3" />,
  Jogos: <Gamepad2 className="h-3 w-3" />,
};

const avatarColors = [
  "bg-primary/80",
  "bg-accent/80",
  "bg-nexseed-moss/80",
  "bg-nexseed-orange-light/80",
];

const emptyForm = {
  name: "",
  birthDate: undefined as Date | undefined,
  schoolYear: "",
  school: "",
  curriculum: "",
  manuals: "",
  interests: [] as string[],
  learningPreferences: "",
  learningPace: "",
  dailyMinutes: "" as string | undefined,
};

// P-04: "Quanto tempo de estudo por dia?" (opcional). Sem escolha, o plano fica como sempre.
function DailyMinutesField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="space-y-2">
      <Label htmlFor="daily-minutes">Quanto tempo de estudo por dia?</Label>
      <Select value={value || "none"} onValueChange={(v) => onChange(v === "none" ? "" : v)}>
        <SelectTrigger id="daily-minutes" aria-label="Quanto tempo de estudo por dia?"><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="none">Não escolher (o plano de sempre)</SelectItem>
          {DAILY_MINUTES_OPTIONS.map((o) => (
            <SelectItem key={o.value} value={String(o.value)}>{o.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>
      <p className="text-xs text-muted-foreground">
        O plano ajusta o número de atividades de cada dia a este tempo. Podem mudar quando quiserem.
      </p>
    </div>
  );
}

// I-45: no espaço Financinhas a página é mínima (nome, data de nascimento e
// ano escolar); o invólucro vem do AppLayout, por isso o conteúdo vive dentro dele
export default function Children() {
  return <AppLayout><ChildrenContent /></AppLayout>;
}

function ChildrenContent() {
  const fin = useCurrentShell() === "financinhas";
  const { children, isLoading, createChild, updateChild, deleteChild } = useChildren();
  const { family } = useAuth();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingChild, setEditingChild] = useState<Child | null>(null);
  const [curriculumChild, setCurriculumChild] = useState<Child | null>(null);
  const [reportChild, setReportChild] = useState<Child | null>(null);
  const [childToDelete, setChildToDelete] = useState<Child | null>(null);
  const [deleteConfirmName, setDeleteConfirmName] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editForm, setEditForm] = useState(emptyForm);

  const resetForm = () => setForm(emptyForm);
  // P-04: o tempo de estudo só aparece depois da migração 060 (a coluna vem com as crianças)
  const minutesAvailable = children.length === 0 || children.some((c) => "daily_minutes" in c);
  const minutesLater = (e: unknown) => e instanceof Error && e.message.startsWith("O tempo de estudo");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.birthDate || !form.schoolYear || !family) return;
    try {
      await createChild.mutateAsync({
        family_id: family.id,
        name: form.name,
        birth_date: format(form.birthDate, "yyyy-MM-dd"),
        school_year: form.schoolYear,
        school: form.school || null,
        curriculum: form.curriculum || null,
        manuals: form.manuals || null,
        interests: form.interests,
        learning_preferences: form.learningPreferences || null,
        learning_pace: form.learningPace || null,
        ...(minutesAvailable && !fin ? { daily_minutes: dailyMinutesValue(form.dailyMinutes) } : {}),
      });
    } catch (e) {
      toast({ title: "Não foi possível guardar tudo", description: e instanceof Error ? e.message : String(e), variant: "destructive" });
      if (!minutesLater(e)) return;
    }
    resetForm();
    setDialogOpen(false);
  };

  const openEdit = (child: Child) => {
    setEditingChild(child);
    setEditForm({
      name: child.name,
      birthDate: parseISO(child.birth_date),
      schoolYear: child.school_year,
      school: child.school ?? "",
      curriculum: child.curriculum ?? "",
      manuals: child.manuals ?? "",
      interests: child.interests ?? [],
      learningPreferences: child.learning_preferences ?? "",
      learningPace: child.learning_pace ?? "",
      dailyMinutes: minutesAvailable ? String(childDailyMinutes(child) ?? "") : undefined,
    });
    setEditDialogOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingChild || !editForm.name || !editForm.birthDate || !editForm.schoolYear) return;
    // No espaço Financinhas grava só os campos visíveis: os da NexSeed ficam como estão
    try {
      await updateChild.mutateAsync({ id: editingChild.id, ...childUpdate(editForm, fin ? "financinhas" : "nexseed") });
    } catch (e) {
      toast({ title: "Não foi possível guardar tudo", description: e instanceof Error ? e.message : String(e), variant: "destructive" });
      if (!minutesLater(e)) return;
    }
    setEditDialogOpen(false);
    setEditingChild(null);
  };

  const askDelete = (child: Child) => {
    setChildToDelete(child);
    setDeleteConfirmName("");
  };

  const handleDelete = async () => {
    if (!childToDelete) return;
    try {
      await deleteChild.mutateAsync(childToDelete.id);
      toast({ title: `Perfil de ${childToDelete.name} eliminado.` });
      setChildToDelete(null);
    } catch (e) {
      toast({
        title: "Erro ao eliminar",
        description: e instanceof Error ? e.message : String(e),
        variant: "destructive",
      });
    }
  };

  const getAge = (birthDate: string | null | undefined) => {
    if (!birthDate) return null;
    const d = parseISO(birthDate);
    return isValid(d) ? differenceInYears(new Date(), d) : null;
  };
  const getInitials = (name: string | null | undefined) =>
    name ? name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase() : "?";

  return (
    <>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-heading font-bold text-foreground">Crianças</h1>
            {fin ? (
              <p className="text-muted-foreground mt-1 flex items-center gap-1">
                As crianças da família.
                <InfoTip label="Crianças na Financinhas">
                  Aqui só precisam do nome, da data de nascimento e do ano escolar. Se a família também usa a NexSeed, o resto da ficha (currículo, manuais, interesses) continua guardado e aparece lá.
                </InfoTip>
              </p>
            ) : (
              <p className="text-muted-foreground mt-1">Gerir perfis e acompanhar cada criança.</p>
            )}
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2"><Plus className="h-4 w-4" /> Adicionar Criança</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="font-heading text-xl">Nova Criança</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4 mt-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Nome *</Label>
                  <Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nome completo" required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Data de nascimento *</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !form.birthDate && "text-muted-foreground")}>
                          <CalendarIcon className="h-4 w-4" />
                          {form.birthDate ? format(form.birthDate, "dd/MM/yyyy") : "Selecionar"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar mode="single" selected={form.birthDate} {...BIRTH_DATE_PICKER} defaultMonth={form.birthDate ?? BIRTH_DATE_DEFAULT_MONTH} onSelect={(d) => {
                            if (!d) { setForm({ ...form, birthDate: d }); return; }
                            const age = differenceInYears(new Date(), d);
                            const autoYear = age <= 6 && age >= 3 ? suggestPreSchoolYear(d) : form.schoolYear;
                            setForm({ ...form, birthDate: d, schoolYear: autoYear || form.schoolYear });
                          }} disabled={(date) => date > new Date()} initialFocus className="p-3 pointer-events-auto" />
                      </PopoverContent>
                    </Popover>
                  </div>
                  <div className="space-y-2">
                    <Label>Ano escolar *</Label>
                    <Select value={form.schoolYear} onValueChange={(v) => setForm({ ...form, schoolYear: v })}>
                      <SelectTrigger aria-label="Ano escolar"><SelectValue placeholder="Selecionar" /></SelectTrigger>
                      <SelectContent>
                        {SCHOOL_YEARS.map((y) => (
                          <SelectItem key={y} value={y}>{y}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                {!fin && <SchoolYearScopeNotice schoolYear={form.schoolYear} />}
{!fin && (<>
                <div className="space-y-2">
                  <Label>Escola / Agrupamento (opcional)</Label>
                  <Input value={form.school} onChange={(e) => setForm({ ...form, school: e.target.value })} placeholder="Nome da escola ou agrupamento" />
                </div>
                <div className="space-y-2">
                  <Label>Currículo</Label>
                  <Select value={form.curriculum} onValueChange={(v) => setForm({ ...form, curriculum: v })}>
                    <SelectTrigger aria-label="Currículo"><SelectValue placeholder="Selecionar currículo" /></SelectTrigger>
                    <SelectContent>
                      {["Nacional", "Nacional adaptado", "Internacional", "Waldorf", "Montessori", "Personalizado"].map((c) => (
                        <SelectItem key={c} value={c}>{c}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Manuais</Label>
                  <Textarea value={form.manuals} onChange={(e) => setForm({ ...form, manuals: e.target.value })} placeholder="Manuais utilizados (opcional)" rows={2} />
                </div>
                <div className="space-y-2">
                  <Label>Interesses</Label>
                  <InterestPicker value={form.interests} onChange={(tags) => setForm({ ...form, interests: tags })} />
                </div>
                <div className="space-y-2">
                  <Label>Preferências de aprendizagem</Label>
                  <Select value={form.learningPreferences} onValueChange={(v) => setForm({ ...form, learningPreferences: v })}>
                    <SelectTrigger aria-label="Preferências de aprendizagem"><SelectValue placeholder="Selecionar" /></SelectTrigger>
                    <SelectContent>
                      {["Visual", "Auditivo", "Cinestésico", "Visual e prático", "Misto"].map((p) => (
                        <SelectItem key={p} value={p}>{p}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Ritmo de aprendizagem</Label>
                  <Select value={form.learningPace} onValueChange={(v) => setForm({ ...form, learningPace: v })}>
                    <SelectTrigger aria-label="Ritmo de aprendizagem"><SelectValue placeholder="Selecionar" /></SelectTrigger>
                    <SelectContent>
                      {["Rápido", "Moderado", "Calmo", "Variável"].map((r) => (
                        <SelectItem key={r} value={r}>{r}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {minutesAvailable && (
                  <DailyMinutesField value={form.dailyMinutes ?? ""} onChange={(v) => setForm({ ...form, dailyMinutes: v })} />
                )}
</>)}
                <div className="flex justify-end gap-3 pt-2">
                  <Button type="button" variant="ghost" onClick={() => { resetForm(); setDialogOpen(false); }}>Cancelar</Button>
                  <Button type="submit" disabled={createChild.isPending}>
                    {createChild.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Criar Perfil"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center h-40">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {children.map((child, i) => (
              <motion.div key={child.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08, duration: 0.4 }}>
                <Card className="shadow-card hover:shadow-elevated transition-all duration-300 border-border/60 hover:-translate-y-0.5 overflow-hidden">
                  <CardContent className="p-0">
                    <div className={`h-2 ${avatarColors[i % avatarColors.length]}`} />
                    <div className="p-5 space-y-4">
                      <div className="flex items-center gap-3">
                        <div className={`h-12 w-12 rounded-full ${avatarColors[i % avatarColors.length]} flex items-center justify-center text-sm font-bold text-white shrink-0`}>
                          {getInitials(child.name)}
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-heading font-bold text-foreground truncate">{child.name}</h3>
                          <p className="text-sm text-muted-foreground">{getAge(child.birth_date) ?? "?"} anos · {child.school_year}</p>
                        </div>
                      </div>
                      {!fin && (child.interests ?? []).length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {(child.interests ?? []).map((interest) => (
                            <Badge key={interest} variant="secondary" className="gap-1 text-xs font-medium">
                              {interestIcons[interest] || null}{interest}
                            </Badge>
                          ))}
                        </div>
                      )}
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="flex-1 gap-2" onClick={() => openEdit(child)}>
                          <Pencil className="h-3.5 w-3.5" /> Editar
                        </Button>
                        {!fin && (<>
                        <Button variant="outline" size="sm" title="Currículo GC" onClick={() => setCurriculumChild(child)}>
                          <GraduationCap className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm" title="Relatório de cobertura" onClick={() => setReportChild(child)}>
                          <BarChart2 className="h-4 w-4" />
                        </Button>
                        </>)}
                        <Button
                          variant="outline"
                          size="sm"
                          title="Eliminar perfil"
                          aria-label={`Eliminar perfil de ${child.name}`}
                          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => askDelete(child)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Dialog de relatório de cobertura */}
      {!fin && <>
      <Dialog open={!!reportChild} onOpenChange={(o) => { if (!o) setReportChild(null); }}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl">
              Relatório GC — {reportChild?.name}
            </DialogTitle>
          </DialogHeader>
          {reportChild && <CurriculumCoverageReport child={reportChild} />}
          {reportChild && (
            <Link
              to={`/roteiro-anual/areas?crianca=${encodeURIComponent(reportChild.id)}`}
              className="text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              Ver no Rumo do ano › Áreas
            </Link>
          )}
        </DialogContent>
      </Dialog>

      {/* Dialog de currículo */}
      <Dialog open={!!curriculumChild} onOpenChange={(o) => { if (!o) setCurriculumChild(null); }}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl">
              Currículo — {curriculumChild?.name}
            </DialogTitle>
          </DialogHeader>
          {curriculumChild && <ChildCurriculumView child={curriculumChild} />}
        </DialogContent>
      </Dialog>
      </>}

      {/* Dialog de edição */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl">Editar Perfil</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEditSubmit} className="space-y-4 mt-2">
            <div className="space-y-2">
              <Label htmlFor="edit-name">Nome *</Label>
              <Input id="edit-name" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Data de nascimento *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !editForm.birthDate && "text-muted-foreground")}>
                      <CalendarIcon className="h-4 w-4" />
                      {editForm.birthDate ? format(editForm.birthDate, "dd/MM/yyyy") : "Selecionar"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar mode="single" selected={editForm.birthDate} {...BIRTH_DATE_PICKER} defaultMonth={editForm.birthDate ?? BIRTH_DATE_DEFAULT_MONTH} onSelect={(d) => {
                        if (!d) { setEditForm({ ...editForm, birthDate: d }); return; }
                        const age = differenceInYears(new Date(), d);
                        const autoYear = age <= 6 && age >= 3 ? suggestPreSchoolYear(d) : editForm.schoolYear;
                        setEditForm({ ...editForm, birthDate: d, schoolYear: autoYear || editForm.schoolYear });
                      }} disabled={(date) => date > new Date()} initialFocus className="p-3 pointer-events-auto" />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="space-y-2">
                <Label>Ano escolar *</Label>
                <Select value={editForm.schoolYear} onValueChange={(v) => setEditForm({ ...editForm, schoolYear: v })}>
                  <SelectTrigger aria-label="Ano escolar"><SelectValue placeholder="Selecionar" /></SelectTrigger>
                  <SelectContent>
                    {schoolYearOptions(editingChild?.school_year).map((y) => (
                      <SelectItem key={y} value={y}>{y}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            {!fin && <SchoolYearScopeNotice schoolYear={editForm.schoolYear} />}
{!fin && (<>
            <div className="space-y-2">
              <Label>Escola / Agrupamento (opcional)</Label>
              <Input value={editForm.school} onChange={(e) => setEditForm({ ...editForm, school: e.target.value })} placeholder="Nome da escola ou agrupamento" />
            </div>
            <div className="space-y-2">
              <Label>Currículo</Label>
              <Select value={editForm.curriculum} onValueChange={(v) => setEditForm({ ...editForm, curriculum: v })}>
                <SelectTrigger aria-label="Currículo"><SelectValue placeholder="Selecionar currículo" /></SelectTrigger>
                <SelectContent>
                  {["Nacional", "Nacional adaptado", "Internacional", "Waldorf", "Montessori", "Personalizado"].map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Manuais</Label>
              <Textarea value={editForm.manuals} onChange={(e) => setEditForm({ ...editForm, manuals: e.target.value })} placeholder="Manuais utilizados (opcional)" rows={2} />
            </div>
            <div className="space-y-2">
              <Label>Interesses</Label>
              <InterestPicker value={editForm.interests} onChange={(tags) => setEditForm({ ...editForm, interests: tags })} />
            </div>
            <div className="space-y-2">
              <Label>Preferências de aprendizagem</Label>
              <Select value={editForm.learningPreferences} onValueChange={(v) => setEditForm({ ...editForm, learningPreferences: v })}>
                <SelectTrigger aria-label="Preferências de aprendizagem"><SelectValue placeholder="Selecionar" /></SelectTrigger>
                <SelectContent>
                  {["Visual", "Auditivo", "Cinestésico", "Visual e prático", "Misto"].map((p) => (
                    <SelectItem key={p} value={p}>{p}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Ritmo de aprendizagem</Label>
              <Select value={editForm.learningPace} onValueChange={(v) => setEditForm({ ...editForm, learningPace: v })}>
                <SelectTrigger aria-label="Ritmo de aprendizagem"><SelectValue placeholder="Selecionar" /></SelectTrigger>
                <SelectContent>
                  {["Rápido", "Moderado", "Calmo", "Variável"].map((r) => (
                    <SelectItem key={r} value={r}>{r}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {editForm.dailyMinutes !== undefined && (
              <DailyMinutesField value={editForm.dailyMinutes} onChange={(v) => setEditForm({ ...editForm, dailyMinutes: v })} />
            )}
</>)}
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="ghost" onClick={() => setEditDialogOpen(false)}>Cancelar</Button>
              <Button type="submit" disabled={updateChild.isPending}>
                {updateChild.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Guardar"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Confirmação de eliminação */}
      <AlertDialog open={!!childToDelete} onOpenChange={(o) => { if (!o) setChildToDelete(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Eliminar o perfil de {childToDelete?.name}?</AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-2">
                {deleteWarning(fin ? "financinhas" : "nexseed").map((line) => <p key={line}>{line}</p>)}
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-2">
            <Label htmlFor="delete-confirm">
              Escreva <span className="font-semibold text-foreground">{childToDelete?.name}</span> para confirmar
            </Label>
            <Input
              id="delete-confirm"
              value={deleteConfirmName}
              onChange={(e) => setDeleteConfirmName(e.target.value)}
              placeholder={childToDelete?.name}
              autoComplete="off"
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => { e.preventDefault(); handleDelete(); }}
              disabled={deleteConfirmName.trim() !== childToDelete?.name.trim() || deleteChild.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteChild.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Eliminar perfil"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
