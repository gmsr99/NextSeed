// I-52 · "Ver na Google Calendar": endereço privado da agenda da família,
// para a Google Calendar, a Apple ou o Outlook. Um só sentido. Só a equipa vê
// enquanto app_config.calendar_sync_open = false. Em Agenda e em Definições.
import { useState } from "react";
import { format, parseISO } from "date-fns";
import { pt } from "date-fns/locale";
import { CalendarSync, Check, Copy, ExternalLink, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import InfoTip from "@/components/InfoTip";
import FeatureGate from "@/components/billing/FeatureGate";
import { useIsTeamAdmin } from "@/hooks/useIsTeamAdmin";
import { useCalendarFeed } from "@/hooks/useCalendarFeed";
import { canSeeCalendarSync, feedUrls } from "@/lib/calendarFeed";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const GENERIC = "Não foi possível guardar. Tenta outra vez daqui a pouco.";

export default function CalendarSyncCard({ className = "" }: { className?: string }) {
  const team = useIsTeamAdmin();
  const { data, create, update, revoke } = useCalendarFeed();
  const [token, setToken] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [askNames, setAskNames] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // opções antes de criar
  const [studyDays, setStudyDays] = useState(false);
  const [names, setNames] = useState(false);

  if (!data?.available || team.isLoading || !canSeeCalendarSync(data.open, team.isAdmin)) return null;

  const feed = data.feed;
  const urls = token ? feedUrls(SUPABASE_URL, token) : null;
  const showNames = feed ? feed.show_child_names : names;
  const includeStudy = feed ? feed.include_study_days : studyDays;
  const busy = create.isPending || update.isPending || revoke.isPending;

  const run = async (fn: () => Promise<unknown>) => {
    setError(null);
    try { await fn(); } catch { setError(typeof navigator !== "undefined" && navigator.onLine === false ? "Sem ligação à internet. Tenta quando voltar a rede." : GENERIC); }
  };
  const makeAddress = () => run(async () => {
    const t = await create.mutateAsync({ include_study_days: includeStudy, show_child_names: showNames });
    setToken(t);
    setCopied(false);
  });
  const setOption = (k: "include_study_days" | "show_child_names", v: boolean) => {
    if (!feed) { if (k === "include_study_days") setStudyDays(v); else setNames(v); return; }
    run(() => update.mutateAsync({ [k]: v }));
  };
  const copy = async () => {
    if (!urls) return;
    try { await navigator.clipboard.writeText(urls.https); setCopied(true); } catch { setCopied(false); }
  };

  return (
    <FeatureGate feature="agenda_sync_google" fallback={null}>
      <section className={`rounded-2xl border bg-card p-5 space-y-4 ${className}`} aria-labelledby="google-agenda" data-testid="agenda-google">
        <div className="flex items-center gap-2">
          <CalendarSync className="h-5 w-5 text-muted-foreground" />
          <h2 id="google-agenda" className="text-lg font-semibold">Ver na Google Calendar</h2>
          <InfoTip label="Ver na Google Calendar">
            Funciona também no calendário do iPhone e no Outlook. É só num sentido: o que mudarem lá não volta para a NexSeed. O endereço é privado: quem o tiver vê a vossa agenda, por isso não o partilhem.
          </InfoTip>
        </div>
        {!data.open && (
          <p className="rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">Só a equipa vê isto, para testar.</p>
        )}
        <p className="text-sm text-muted-foreground">
          Vejam a agenda da NexSeed no calendário que já usam: eventos da família, pausas, extracurriculares e os eventos da comunidade a que se juntaram. Os títulos aparecem tal como estão na agenda.
        </p>

        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <label htmlFor="feed-estudo" className="text-sm">Incluir os dias de estudo</label>
            <Switch id="feed-estudo" checked={includeStudy} disabled={busy} onCheckedChange={(v) => setOption("include_study_days", v)} />
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-1 text-sm">
              <label htmlFor="feed-nomes">Mostrar os nomes das crianças</label>
              <InfoTip label="Nomes das crianças">
                Desligado, cada criança aparece só pela inicial (por exemplo "C. · Natação"). Ligado, aparece o primeiro nome, e o nome passa a estar também na vossa conta Google.
              </InfoTip>
            </span>
            <Switch
              id="feed-nomes"
              checked={showNames}
              disabled={busy}
              onCheckedChange={(v) => (v ? setAskNames(true) : setOption("show_child_names", false))}
            />
          </div>
        </div>

        {urls ? (
          <div className="space-y-2">
            <label htmlFor="feed-endereco" className="text-sm font-medium">O vosso endereço (só se mostra agora)</label>
            <div className="flex flex-col sm:flex-row gap-2">
              <Input id="feed-endereco" readOnly value={urls.https} onFocus={(e) => e.currentTarget.select()} className="font-mono text-xs" />
              <Button variant="outline" onClick={copy}>
                {copied ? <Check className="h-4 w-4 mr-2" /> : <Copy className="h-4 w-4 mr-2" />}{copied ? "Copiado" : "Copiar"}
              </Button>
            </div>
            <Button asChild>
              <a href={urls.google} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-4 w-4 mr-2" /> Abrir na Google Calendar
              </a>
            </Button>
            <p className="text-xs text-muted-foreground">A Google atualiza de algumas em algumas horas. No iPhone: Definições › Calendário › Contas › Adicionar conta › Outra › Adicionar calendário subscrito, e colar o endereço.</p>
          </div>
        ) : feed ? (
          <p className="text-sm">
            Ligado desde {format(parseISO(feed.created_at), "d 'de' MMMM", { locale: pt })}
            {feed.last_access_at ? `; o calendário leu a agenda pela última vez a ${format(parseISO(feed.last_access_at), "d 'de' MMMM, HH:mm", { locale: pt })}` : "; o calendário ainda não leu a agenda"}.
            {" "}Por segurança, o endereço só se mostra quando é criado. Se o perderam, criem um novo: o anterior deixa de funcionar.
          </p>
        ) : null}

        <div className="flex flex-col sm:flex-row gap-2">
          <Button variant={feed ? "outline" : "default"} onClick={makeAddress} disabled={busy}>
            {create.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            {feed ? "Criar endereço novo" : "Criar endereço"}
          </Button>
          {feed && (
            <Button variant="ghost" onClick={() => run(async () => { await revoke.mutateAsync(); setToken(null); })} disabled={busy}>
              Desligar
            </Button>
          )}
        </div>
        {error && <p className="text-sm text-destructive" role="alert">{error}</p>}

        <AlertDialog open={askNames} onOpenChange={setAskNames}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Mostrar os nomes das crianças?</AlertDialogTitle>
              <AlertDialogDescription>
                Os nomes das crianças passam a aparecer nos eventos e ficam também guardados na vossa conta Google (ou no calendário que usarem). Podem voltar a desligar quando quiserem; a Google atualiza de algumas em algumas horas.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Manter só as iniciais</AlertDialogCancel>
              <AlertDialogAction onClick={() => setOption("show_child_names", true)}>Mostrar os nomes</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </section>
    </FeatureGate>
  );
}
