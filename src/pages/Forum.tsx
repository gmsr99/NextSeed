// I-47 · Fórum: uma lista só, com os espaços como filtros (spec docs/specs/I-47_forum.md).
// Três níveis, nunca mais: lista → conversa → responder.
// Quem vê: a equipa sempre; as famílias quando a equipa abrir o Fórum (forum_config).
import { useMemo, useState, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { BookOpen, ChevronDown, ChevronUp, Loader2, MessagesSquare, Plus, Shield, UserRound } from "lucide-react";
import AppLayout from "@/components/AppLayout";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useIsTeamAdmin } from "@/hooks/useIsTeamAdmin";
import { useForumAccess, useForumReports, useForumTeamIds, useForumTopics, useMyFollows, useMyForumProfile } from "@/hooks/useForum";
import { canSeeDireitos } from "@/lib/direitosAccess";
import { FORUM_SPACES, LEGAL_NOTE, SPACE_BY_ID, isSpaceId } from "@/content/forum";
import { filterNear, filterTopics, hasNews, type ForumFilter } from "@/lib/forum";
import { DISTRICT_REGION, FORUM_REGIONS, type ForumRegionId } from "@/content/forum";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import MunicipalityPicker from "@/components/agenda/MunicipalityPicker";
import { MUNICIPALITY_BY_CODE } from "@/components/agenda/agendaUi";
import ForumSearchResults from "@/components/forum/ForumSearchResults";
import { useDebounced } from "@/hooks/useForumSearch";
import TopicRow from "@/components/forum/TopicRow";
import ForumRules from "@/components/forum/ForumRules";
import ForumProfileDialog from "@/components/forum/ForumProfileDialog";
import NewTopicDialog, { type NewTopicDraft } from "@/components/forum/NewTopicDialog";
import DireitosGuia from "@/components/forum/DireitosGuia";

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-sm transition-colors ${
        active ? "border-primary bg-primary text-primary-foreground" : "border-border/60 hover:bg-muted"
      }`}
    >
      {children}
    </button>
  );
}

export default function Forum() {
  const [params, setParams] = useSearchParams();
  const espaco = params.get("espaco");
  const filter: ForumFilter = isSpaceId(espaco) ? espaco : espaco === "por-responder" ? "por-responder" : "todas";
  const setFilter = (f: ForumFilter) => setParams(f === "todas" ? {} : { espaco: f }, { replace: true });
  // I-47 fase B: pesquisa (só neste ecrã; nada guardado) e filtro de Perto de nós
  const [search, setSearch] = useState("");
  const [searchPage, setSearchPage] = useState(0);
  const query = useDebounced(search, 350);
  const [nearRegion, setNearRegion] = useState<ForumRegionId | null>(null);
  const [nearMunicipality, setNearMunicipality] = useState<string | null>(null);

  const { canUse, isLoading: accessLoading } = useForumAccess();
  const { isAdmin } = useIsTeamAdmin();
  const { data: profile, isLoading: profileLoading } = useMyForumProfile();
  const { data: topics, isLoading } = useForumTopics();
  const { data: follows } = useMyFollows();
  const { data: teamIds } = useForumTeamIds();
  const { data: reports } = useForumReports(isAdmin);

  const [profileOpen, setProfileOpen] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [newOpen, setNewOpen] = useState(false);
  const [draft, setDraft] = useState<NewTopicDraft>({});
  const [guideOpen, setGuideOpen] = useState(params.get("guia") === "1");

  const hasProfile = !!profile?.rules_accepted_at;
  const list = useMemo(() => {
    const base = filterTopics(topics ?? [], filter);
    if (filter !== "perto") return base;
    const d = nearMunicipality ? MUNICIPALITY_BY_CODE.get(nearMunicipality)?.district : undefined;
    return filterNear(base, { region: nearRegion, municipality: nearMunicipality, regionOfMunicipality: d ? DISTRICT_REGION[d] ?? null : null });
  }, [topics, filter, nearRegion, nearMunicipality]);

  const openNew = (d: NewTopicDraft) => {
    if (!hasProfile) {
      setProfileOpen(true);
      return;
    }
    setDraft(d);
    setNewOpen(true);
  };

  if (accessLoading) {
    return (
      <AppLayout>
        <Loader2 className="mx-auto mt-10 h-6 w-6 animate-spin text-muted-foreground" />
      </AppLayout>
    );
  }

  if (!canUse) {
    return (
      <AppLayout>
        <Alert className="mx-auto max-w-2xl">
          <AlertTitle>Fórum: em breve</AlertTitle>
          <AlertDescription>
            Estamos a preparar um espaço para as famílias conversarem, tirarem dúvidas e combinarem encontros. Avisamos quando abrir.
          </AlertDescription>
        </Alert>
      </AppLayout>
    );
  }

  const space = filter !== "todas" && filter !== "por-responder" ? SPACE_BY_ID.get(filter) : null;
  const pendingReports = reports?.length ?? 0;

  return (
    <AppLayout>
      <div className="mx-auto max-w-3xl space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="flex items-center gap-2 font-heading text-3xl font-bold text-foreground">
              <MessagesSquare className="h-7 w-7 text-primary" /> Fórum
            </h1>
            <p className="mt-1 text-muted-foreground">Conversas entre famílias: perguntem, partilhem, combinem.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => openNew({ space: space?.id })}>
              <Plus className="mr-1.5 h-4 w-4" />Abrir conversa
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          <button type="button" className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground" onClick={() => setProfileOpen(true)} disabled={profileLoading}>
            <UserRound className="h-4 w-4" />{hasProfile ? `Apareces como ${profile?.display_name}` : "Escolher o meu nome"}
          </button>
          <button type="button" className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground" onClick={() => setRulesOpen(true)}>
            <BookOpen className="h-4 w-4" />Regras
          </button>
          {isAdmin && (
            <Link to="/forum/moderacao" className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground">
              <Shield className="h-4 w-4" />Moderação{pendingReports ? ` (${pendingReports})` : ""}
            </Link>
          )}
        </div>

        {!profileLoading && !hasProfile && (
          <Card className="border-primary/30 bg-primary/5">
            <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
              <p className="flex-1 text-sm text-foreground">Para participar, escolhe como apareces às outras famílias e lê as cinco regras. Demora um minuto.</p>
              <Button size="sm" onClick={() => setProfileOpen(true)}>Começar</Button>
            </CardContent>
          </Card>
        )}

        <Input
          type="search"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setSearchPage(0); }}
          placeholder="Procurar no Fórum (ex.: portefólio, manual, férias)"
          aria-label="Procurar no Fórum"
          maxLength={200}
        />

        {query.trim().length >= 2 ? (
          <ForumSearchResults query={query} page={searchPage} onPage={setSearchPage} />
        ) : (<>
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          <Chip active={filter === "todas"} onClick={() => setFilter("todas")}>Todas</Chip>
          {FORUM_SPACES.map((s) => (
            <Chip key={s.id} active={filter === s.id} onClick={() => setFilter(s.id)}>{s.emoji} {s.label}</Chip>
          ))}
          <Chip active={filter === "por-responder"} onClick={() => setFilter("por-responder")}>Por responder</Chip>
        </div>

        {space && <p className="text-sm text-muted-foreground">{space.hint}</p>}

        {filter === "perto" && (
          <div className="flex flex-col gap-2 sm:flex-row" data-testid="forum-perto-filtro">
            <Select value={nearRegion ?? "todas"} onValueChange={(v) => { setNearRegion(v === "todas" ? null : (v as ForumRegionId)); setNearMunicipality(null); }}>
              <SelectTrigger className="sm:w-56" aria-label="Região"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="todas">Todas as regiões</SelectItem>
                {FORUM_REGIONS.map((r) => <SelectItem key={r.id} value={r.id}>{r.label}</SelectItem>)}
              </SelectContent>
            </Select>
            <MunicipalityPicker value={nearMunicipality} onChange={setNearMunicipality} placeholder="Qualquer concelho" className="sm:w-64" />
            {(nearRegion || nearMunicipality) && (
              <Button variant="ghost" size="sm" onClick={() => { setNearRegion(null); setNearMunicipality(null); }}>Limpar</Button>
            )}
          </div>
        )}

        {filter === "lei-e-escola" && (
          <div className="space-y-3">
            <Alert>
              <AlertDescription>{LEGAL_NOTE}</AlertDescription>
            </Alert>
            {canSeeDireitos(isAdmin) ? (
              <Card className="border-border/60">
                <button type="button" onClick={() => setGuideOpen((o) => !o)} className="flex w-full items-center justify-between gap-2 p-4 text-left">
                  <span>
                    <span className="block font-heading text-lg font-semibold text-foreground">⚖️ Guia: Direitos e deveres</span>
                    <span className="text-sm text-muted-foreground">O essencial da lei, com o artigo ao lado, e modelos de requerimento para copiar.</span>
                  </span>
                  {guideOpen ? <ChevronUp className="h-5 w-5 shrink-0" /> : <ChevronDown className="h-5 w-5 shrink-0" />}
                </button>
                {guideOpen && (
                  <CardContent className="border-t pt-4">
                    <DireitosGuia
                      onDiscuss={(section, quote) =>
                        openNew({ space: "lei-e-escola", title: `${section}: `, body: `Sobre este ponto do guia:\n«${quote}»\n\n`, is_question: true })
                      }
                    />
                  </CardContent>
                )}
              </Card>
            ) : (
              <Card className="border-border/60">
                <CardContent className="p-4 text-sm">
                  <p className="font-semibold text-foreground">⚖️ Guia: Direitos e deveres</p>
                  <p className="text-muted-foreground">Em preparação, com revisão de um jurista. Até lá, perguntem aqui: alguém já passou pelo mesmo.</p>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {isLoading ? (
          <Loader2 className="mx-auto h-6 w-6 animate-spin text-muted-foreground" />
        ) : list.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="space-y-3 p-6 text-center">
              <p className="text-muted-foreground">
                {filter === "por-responder" ? "Não há perguntas à espera de resposta. Que bom." : "Ainda não há conversas aqui."}
              </p>
              {filter !== "por-responder" && (
                <Button variant="outline" onClick={() => openNew({ space: space?.id })}>Abrir a primeira</Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {list.map((t) => {
              const f = follows?.get(t.id);
              return (
                <TopicRow
                  key={t.id}
                  topic={t}
                  showSpace={filter === "todas" || filter === "por-responder"}
                  news={!!f && !f.muted && hasNews(t.last_activity_at, f.last_read_at)}
                  isTeamAuthor={!!t.author_id && !!teamIds?.has(t.author_id)}
                />
              );
            })}
          </div>
        )}
        </>)}
      </div>

      <ForumProfileDialog open={profileOpen} onOpenChange={setProfileOpen} profile={profile ?? null} />
      <NewTopicDialog open={newOpen} onOpenChange={setNewOpen} draft={draft} />
      <Dialog open={rulesOpen} onOpenChange={setRulesOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>As regras do Fórum</DialogTitle></DialogHeader>
          <ForumRules />
          <p className="text-xs text-muted-foreground">Se vires alguma coisa que não as segue, toca em "Assinalar". A equipa vê cada aviso.</p>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
