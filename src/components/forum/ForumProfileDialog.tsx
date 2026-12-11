// I-47 · O nome na comunidade: como cada adulto aparece no Fórum.
// Na primeira vez, junta as regras e o "Li e aceito"; sem isso não se publica.
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useForumMutations } from "@/hooks/useForum";
import { MUNICIPALITIES } from "@/components/agenda/agendaUi";
import { FORUM_LIMITS } from "@/content/forum";
import { forumErrorMessage, validateDisplayName, type ForumProfile } from "@/lib/forum";
import ForumRules from "./ForumRules";

const NONE = "__none__";

export default function ForumProfileDialog({
  open,
  onOpenChange,
  profile,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  profile: ForumProfile | null;
}) {
  const firstTime = !profile?.rules_accepted_at;
  const { saveProfile } = useForumMutations();
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [municipality, setMunicipality] = useState<string>(NONE);
  const [about, setAbout] = useState("");
  const [accepted, setAccepted] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName(profile?.display_name ?? "");
    setMunicipality(profile?.municipality_code ?? NONE);
    setAbout(profile?.about ?? "");
    setAccepted(!firstTime);
  }, [open, profile, firstTime]);

  const check = validateDisplayName(name);

  const save = async () => {
    if (!check.ok) {
      toast({ title: check.message, variant: "destructive" });
      return;
    }
    try {
      await saveProfile.mutateAsync({
        display_name: name,
        municipality_code: municipality === NONE ? null : municipality,
        about,
        acceptRules: firstTime,
      });
      toast({ title: firstTime ? "Boas-vindas ao Fórum" : "Guardado" });
      onOpenChange(false);
    } catch (e) {
      toast({ title: forumErrorMessage(e), variant: "destructive" });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{firstTime ? "Antes de entrar no Fórum" : "O teu nome no Fórum"}</DialogTitle>
          <DialogDescription>
            É assim que as outras famílias te veem no Fórum. Mais nada da tua conta é visível: nem as crianças, nem o plano, nem o portefólio.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="forum-name">Nome</Label>
            <Input id="forum-name" value={name} maxLength={FORUM_LIMITS.name} onChange={(e) => setName(e.target.value)} placeholder="O teu primeiro nome, por exemplo" />
          </div>
          <div className="space-y-1.5">
            <Label>Concelho (opcional)</Label>
            <Select value={municipality} onValueChange={setMunicipality}>
              <SelectTrigger aria-label="Concelho (opcional)"><SelectValue placeholder="Prefiro não dizer" /></SelectTrigger>
              <SelectContent className="max-h-72">
                <SelectItem value={NONE}>Prefiro não dizer</SelectItem>
                {MUNICIPALITIES.map((m) => <SelectItem key={m.code} value={m.code}>{m.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">Ajuda quem está perto a encontrar-vos.</p>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="forum-about">Apresentação curta (opcional)</Label>
            <Textarea
              id="forum-about"
              value={about}
              maxLength={FORUM_LIMITS.about}
              onChange={(e) => setAbout(e.target.value)}
              placeholder="Ex.: dois filhos (5 e 8), seguimos Charlotte Mason, adoramos saídas à natureza."
              rows={3}
            />
            <p className="text-xs text-muted-foreground">Sem nomes das crianças: a idade chega. {about.length}/{FORUM_LIMITS.about}</p>
          </div>

          {firstTime && (
            <div className="space-y-3 rounded-lg border border-border/60 bg-muted/30 p-3">
              <p className="text-sm font-semibold text-foreground">As regras do Fórum</p>
              <ForumRules />
              <label className="flex items-start gap-2 text-sm">
                <Checkbox checked={accepted} onCheckedChange={(v) => setAccepted(v === true)} className="mt-0.5" />
                <span>Li e aceito as regras.</span>
              </label>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>Agora não</Button>
          <Button onClick={save} disabled={saveProfile.isPending || !check.ok || (firstTime && !accepted)}>
            {saveProfile.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {firstTime ? "Entrar no Fórum" : "Guardar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
