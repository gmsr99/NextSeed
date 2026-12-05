// I-46 · Moderação do Fórum: só a equipa (team_admins). A RLS e as funções da
// 048 garantem o mesmo no servidor. Inclui o interruptor que abre o Fórum às famílias.
import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { ArrowLeft, Check, EyeOff, Loader2 } from "lucide-react";
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { useIsTeamAdmin } from "@/hooks/useIsTeamAdmin";
import { useForumMutations, useForumOpen, useForumReports, type ForumReportRow } from "@/hooks/useForum";
import { REPORT_REASON_LABEL } from "@/content/forum";
import { whenLabel } from "@/lib/forum";

function ReportCard({ r }: { r: ForumReportRow }) {
  const { moderate } = useForumMutations();
  const { toast } = useToast();
  const [note, setNote] = useState("");
  const content = r.post ?? r.topic;
  const hidden = content?.hidden ?? false;

  const act = async (action: "manter" | "esconder") => {
    try {
      await moderate.mutateAsync({ reportId: r.id, action, note: note.trim() || null });
      toast({ title: action === "manter" ? "Mantida: volta a aparecer" : "Escondida" });
    } catch (e) {
      toast({ title: "Não foi possível guardar", description: (e as Error).message, variant: "destructive" });
    }
  };

  return (
    <Card className="border-border/60">
      <CardContent className="space-y-3 p-4 text-sm">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className={`rounded-full px-2 py-0.5 font-semibold ${r.reason === "crianca" ? "bg-destructive/15 text-destructive" : "bg-muted text-foreground"}`}>
            {REPORT_REASON_LABEL.get(r.reason) ?? r.reason}
          </span>
          <span>{r.post_id ? "Resposta" : "Conversa"} · {whenLabel(r.created_at)}</span>
          {hidden && <span className="inline-flex items-center gap-1 text-destructive"><EyeOff className="h-3 w-3" />Escondida agora</span>}
        </div>
        {r.topic && <p className="font-semibold text-foreground">{r.topic.title}</p>}
        <p className="whitespace-pre-wrap rounded-md bg-muted/40 p-3 text-foreground">{content?.body || "(sem texto)"}</p>
        {r.note && <p className="text-muted-foreground">Nota de quem avisou: {r.note}</p>}
        <Link to={`/forum/conversa/${r.topic_id}`} className="text-primary hover:underline">Ver na conversa</Link>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <Button size="sm" onClick={() => act("manter")} disabled={moderate.isPending}>
            <Check className="mr-1 h-4 w-4" />Manter
          </Button>
          <Input value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} placeholder="Motivo para esconder (quem escreveu vê)" className="h-9 sm:flex-1" />
          <Button size="sm" variant="outline" onClick={() => act("esconder")} disabled={moderate.isPending}>
            <EyeOff className="mr-1 h-4 w-4" />Esconder
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function ForumModeracao() {
  const { isAdmin, isLoading } = useIsTeamAdmin();
  const { data: reports, isLoading: loadingReports } = useForumReports(isAdmin);
  const { data: aberto } = useForumOpen();
  const { setOpen } = useForumMutations();
  const { toast } = useToast();
  const [confirm, setConfirm] = useState<boolean | null>(null);

  if (isLoading) return <AppLayout><Loader2 className="mx-auto mt-10 h-6 w-6 animate-spin text-muted-foreground" /></AppLayout>;
  if (!isAdmin) return <Navigate to="/forum" replace />;

  const apply = async () => {
    if (confirm === null) return;
    try {
      await setOpen.mutateAsync(confirm);
      toast({ title: confirm ? "O Fórum está aberto a todas as famílias" : "O Fórum voltou a ser só da equipa" });
    } catch (e) {
      toast({ title: "Não foi possível mudar", description: (e as Error).message, variant: "destructive" });
    }
    setConfirm(null);
  };

  return (
    <AppLayout>
      <div className="mx-auto max-w-3xl space-y-5">
        <Link to="/forum" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" />Fórum
        </Link>
        <h1 className="font-heading text-3xl font-bold text-foreground">Moderação do Fórum</h1>

        <Card className="border-border/60">
          <CardHeader className="pb-2"><CardTitle className="text-lg">Quem vê o Fórum</CardTitle></CardHeader>
          <CardContent className="flex items-center justify-between gap-3 text-sm">
            <p className="text-muted-foreground">
              {aberto ? "Aberto: todas as famílias com conta veem e participam." : "Fechado: só a equipa vê. As famílias veem \"Fórum: em breve\"."}
            </p>
            <Switch checked={!!aberto} onCheckedChange={(v) => setConfirm(v)} aria-label="Fórum aberto às famílias" />
          </CardContent>
        </Card>

        <div className="space-y-1 text-sm text-muted-foreground">
          <p>Para cada aviso: segue as regras e fortalece relações entre famílias? Então <strong>Manter</strong>. Se não, <strong>Esconder</strong> com um motivo curto.</p>
          <p>Avisos de "dados de uma criança" já estão escondidos: ver primeiro, em 24 horas.</p>
        </div>

        {loadingReports ? (
          <Loader2 className="mx-auto h-6 w-6 animate-spin text-muted-foreground" />
        ) : !reports?.length ? (
          <Card className="border-dashed"><CardContent className="p-6 text-center text-muted-foreground">Sem avisos por ver.</CardContent></Card>
        ) : (
          <div className="space-y-3">
            {[...reports].sort((a, b) => Number(b.reason === "crianca") - Number(a.reason === "crianca")).map((r) => <ReportCard key={r.id} r={r} />)}
          </div>
        )}
      </div>

      <AlertDialog open={confirm !== null} onOpenChange={(o) => !o && setConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{confirm ? "Abrir o Fórum a todas as famílias?" : "Fechar o Fórum às famílias?"}</AlertDialogTitle>
            <AlertDialogDescription>
              {confirm
                ? "Antes de abrir ao público: Política de Privacidade e Termos com o Fórum (revisão jurídica) e as conversas iniciais publicadas."
                : "As famílias deixam de ver o Fórum (veem \"em breve\"). Nada é apagado."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={apply}>{confirm ? "Abrir" : "Fechar"}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppLayout>
  );
}
