// I-47 · Assinalar uma mensagem. "Tem dados de uma criança" esconde-a logo
// (gatilho da 049), até a equipa ver.
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { useForumMutations } from "@/hooks/useForum";
import { FORUM_LIMITS, REPORT_REASONS, type ReportReason } from "@/content/forum";
import { forumErrorMessage } from "@/lib/forum";

export default function ReportDialog({
  target,
  onClose,
}: {
  target: { topic_id: string; post_id: string | null } | null;
  onClose: () => void;
}) {
  const { report } = useForumMutations();
  const { toast } = useToast();
  const [reason, setReason] = useState<ReportReason | "">("");
  const [note, setNote] = useState("");

  useEffect(() => {
    if (target) {
      setReason("");
      setNote("");
    }
  }, [target]);

  const send = async () => {
    if (!target || !reason) return;
    try {
      await report.mutateAsync({ ...target, reason, note });
      toast({
        title: "Obrigado por avisares",
        description: reason === "crianca" ? "A mensagem ficou escondida até a equipa a ver." : "A equipa vai ver com calma.",
      });
      onClose();
    } catch (e) {
      toast({ title: forumErrorMessage(e), variant: "destructive" });
    }
  };

  return (
    <Dialog open={!!target} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Assinalar esta mensagem</DialogTitle>
          <DialogDescription>Só a equipa vê o teu aviso. Quem escreveu não sabe quem assinalou.</DialogDescription>
        </DialogHeader>
        <RadioGroup value={reason} onValueChange={(v) => setReason(v as ReportReason)} className="space-y-2">
          {REPORT_REASONS.map((r) => (
            <label key={r.id} className="flex items-start gap-2 text-sm">
              <RadioGroupItem value={r.id} className="mt-0.5" />
              <span>
                <span className="text-foreground">{r.label}</span>
                {r.hint && <span className="block text-xs text-muted-foreground">{r.hint}</span>}
              </span>
            </label>
          ))}
        </RadioGroup>
        <Textarea value={note} maxLength={FORUM_LIMITS.reportNote} onChange={(e) => setNote(e.target.value)} rows={2} placeholder="Queres dizer mais alguma coisa? (opcional)" />
        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button onClick={send} disabled={!reason || report.isPending}>
            {report.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Enviar aviso
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
