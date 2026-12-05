// I-47 · Abrir uma conversa: espaço, título, texto, "É uma pergunta" e, em
// "Perto de nós", a região.
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useForumMutations } from "@/hooks/useForum";
import { FORUM_LIMITS, FORUM_REGIONS, FORUM_SPACES, SPACE_BY_ID, isSpaceId, type ForumRegionId, type ForumSpaceId } from "@/content/forum";
import { forumErrorMessage, validateTopic } from "@/lib/forum";

export interface NewTopicDraft {
  space?: ForumSpaceId;
  title?: string;
  body?: string;
  is_question?: boolean;
}

export default function NewTopicDialog({
  open,
  onOpenChange,
  draft,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  draft: NewTopicDraft;
}) {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { createTopic } = useForumMutations();
  const [space, setSpace] = useState<ForumSpaceId>("estudo");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [isQuestion, setIsQuestion] = useState(true);
  const [region, setRegion] = useState<ForumRegionId | "">("");

  useEffect(() => {
    if (!open) return;
    setSpace(draft.space ?? "estudo");
    setTitle(draft.title ?? "");
    setBody(draft.body ?? "");
    setIsQuestion(draft.is_question ?? draft.space !== "apresentacoes");
    setRegion("");
  }, [open, draft]);

  const check = validateTopic(title, body);

  const submit = async () => {
    if (!check.ok) {
      toast({ title: check.message, variant: "destructive" });
      return;
    }
    try {
      const id = await createTopic.mutateAsync({ space, title, body, is_question: isQuestion, region: region || null });
      onOpenChange(false);
      navigate(`/forum/conversa/${id}`);
    } catch (e) {
      toast({ title: forumErrorMessage(e), variant: "destructive" });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Abrir uma conversa</DialogTitle>
          <DialogDescription>As crianças não têm nome aqui: falem delas pela idade.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>Espaço</Label>
            <Select value={space} onValueChange={(v) => isSpaceId(v) && setSpace(v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {FORUM_SPACES.map((s) => <SelectItem key={s.id} value={s.id}>{s.emoji} {s.label}</SelectItem>)}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">{SPACE_BY_ID.get(space)?.hint}</p>
          </div>
          {space === "perto" && (
            <div className="space-y-1.5">
              <Label>Região</Label>
              <Select value={region} onValueChange={(v) => setRegion(v as ForumRegionId)}>
                <SelectTrigger><SelectValue placeholder="Onde?" /></SelectTrigger>
                <SelectContent>
                  {FORUM_REGIONS.map((r) => <SelectItem key={r.id} value={r.id}>{r.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="topic-title">Título</Label>
            <Input id="topic-title" value={title} maxLength={FORUM_LIMITS.title} onChange={(e) => setTitle(e.target.value)} placeholder={SPACE_BY_ID.get(space)?.example} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="topic-body">Texto</Label>
            <Textarea id="topic-body" value={body} maxLength={FORUM_LIMITS.body} onChange={(e) => setBody(e.target.value)} rows={6} placeholder="Conta um pouco mais. O que já experimentaram? O que gostavam de saber?" />
          </div>
          <label className="flex items-center justify-between gap-3 rounded-lg border border-border/60 p-3 text-sm">
            <span>
              <span className="font-semibold text-foreground">É uma pergunta</span>
              <span className="block text-xs text-muted-foreground">Podes marcar depois a resposta que te ajudou.</span>
            </span>
            <Switch checked={isQuestion} onCheckedChange={setIsQuestion} />
          </label>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button onClick={submit} disabled={createTopic.isPending || !check.ok}>
            {createTopic.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Publicar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
