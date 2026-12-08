// I-47 · Uma conversa: a mensagem inicial, a resposta que ajudou (se houver),
// as respostas por ordem de chegada (lista simples, sem respostas dentro de
// respostas) e a caixa para responder.
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Bell, BellOff, CheckCircle2, EyeOff, Flag, Heart, Loader2, Pencil, Pin, Quote, Trash2, X } from "lucide-react";
import AppLayout from "@/components/AppLayout";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import ChildNameWarning from "@/components/forum/ChildNameWarning";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useIsTeamAdmin } from "@/hooks/useIsTeamAdmin";
import { useForumAccess, useForumMutations, useForumTeamIds, useForumTopic, useMyFollows, useMyForumProfile } from "@/hooks/useForum";
import { FORUM_LIMITS, LEGAL_NOTE, REGION_LABEL, SPACE_BY_ID } from "@/content/forum";
import { forumErrorMessage, validatePost, validateTopic, whenLabel, type ForumPost } from "@/lib/forum";
import AuthorName from "@/components/forum/AuthorName";
import MessageBody from "@/components/forum/MessageBody";
import ReportDialog from "@/components/forum/ReportDialog";
import ForumProfileDialog from "@/components/forum/ForumProfileDialog";

type Target = { topic_id: string; post_id: string | null };

function HiddenNote({ reason }: { reason: string | null }) {
  return (
    <Alert className="border-destructive/40">
      <EyeOff className="h-4 w-4" />
      <AlertDescription>
        Esta mensagem está escondida{reason ? `: ${reason}` : "."} Só tu e a equipa a veem. Se a editares, a equipa volta a vê-la.
      </AlertDescription>
    </Alert>
  );
}

export default function ForumTopic() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const { canUse, isLoading: accessLoading } = useForumAccess();
  const { isAdmin } = useIsTeamAdmin();
  const { data, isLoading } = useForumTopic(id);
  const { data: profile } = useMyForumProfile();
  const { data: follows } = useMyFollows();
  const { data: teamIds } = useForumTeamIds();
  const m = useForumMutations();

  const [reply, setReply] = useState("");
  const [quoting, setQuoting] = useState<ForumPost | null>(null);
  const [editing, setEditing] = useState<string | null>(null); // "topic" ou id da resposta
  const [editTitle, setEditTitle] = useState("");
  const [editBody, setEditBody] = useState("");
  const [reportTarget, setReportTarget] = useState<Target | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Target | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);

  const topic = data?.topic ?? null;
  const posts = useMemo(() => data?.posts ?? [], [data]);
  const postById = useMemo(() => new Map(posts.map((p) => [p.id, p])), [posts]);
  const hasProfile = !!profile?.rules_accepted_at;
  const following = !!id && !!follows?.has(id);
  const isMine = !!topic && topic.author_id === user?.id;
  const isTeam = (uid: string | null) => !!uid && !!teamIds?.has(uid);

  const { markRead } = m;
  const topicId = topic?.id;
  const lastActivity = topic?.last_activity_at;
  useEffect(() => {
    if (topicId && following) markRead.mutate(topicId);
    // marca como lida ao abrir e quando chegam respostas
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topicId, lastActivity, following]);

  const thanksCount = (postId: string | null) => (data?.thanks ?? []).filter((t) => t.post_id === postId).length;
  const thankedByMe = (postId: string | null) => (data?.thanks ?? []).some((t) => t.post_id === postId && t.user_id === user?.id);

  const run = async (fn: () => Promise<unknown>, ok?: string) => {
    try {
      await fn();
      if (ok) toast({ title: ok });
    } catch (e) {
      toast({ title: forumErrorMessage(e), variant: "destructive" });
    }
  };

  if (accessLoading || isLoading) {
    return <AppLayout><Loader2 className="mx-auto mt-10 h-6 w-6 animate-spin text-muted-foreground" /></AppLayout>;
  }
  if (!canUse || !topic || !id) {
    return (
      <AppLayout>
        <div className="mx-auto max-w-2xl space-y-3">
          <Alert><AlertDescription>Esta conversa não existe ou já não está disponível.</AlertDescription></Alert>
          <Button variant="outline" onClick={() => navigate("/forum")}><ArrowLeft className="mr-1.5 h-4 w-4" />Voltar ao Fórum</Button>
        </div>
      </AppLayout>
    );
  }

  const space = SPACE_BY_ID.get(topic.space);
  const solved = topic.solved_post_id ? postById.get(topic.solved_post_id) : undefined;

  const startEdit = (key: string, body: string, title = "") => {
    setEditing(key);
    setEditBody(body);
    setEditTitle(title);
  };

  const saveEdit = async () => {
    if (editing === "topic") {
      const v = validateTopic(editTitle, editBody);
      if (!v.ok) return toast({ title: v.message, variant: "destructive" });
      await run(() => m.updateTopic.mutateAsync({ id, title: editTitle.trim(), body: editBody.trim() }), "Guardado");
    } else if (editing) {
      const v = validatePost(editBody);
      if (!v.ok) return toast({ title: v.message, variant: "destructive" });
      await run(() => m.updatePost.mutateAsync({ id: editing, body: editBody }), "Guardado");
    }
    setEditing(null);
  };

  const sendReply = async () => {
    const v = validatePost(reply);
    if (!v.ok) return toast({ title: v.message, variant: "destructive" });
    try {
      await m.createPost.mutateAsync({ topic_id: id, body: reply, quoted_post_id: quoting?.id ?? null });
      setReply("");
      setQuoting(null);
    } catch (e) {
      toast({ title: forumErrorMessage(e), variant: "destructive" });
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    if (deleteTarget.post_id) {
      await run(() => m.deletePost.mutateAsync(deleteTarget.post_id!), "Resposta apagada");
    } else {
      await run(() => m.deleteTopic.mutateAsync(id), "Conversa apagada");
      navigate(`/forum?espaco=${topic.space}`);
    }
    setDeleteTarget(null);
  };

  const editBox = (withTitle = false) => (
    <div className="space-y-2">
      {withTitle && <Input value={editTitle} maxLength={FORUM_LIMITS.title} onChange={(e) => setEditTitle(e.target.value)} />}
      <Textarea value={editBody} maxLength={FORUM_LIMITS.body} onChange={(e) => setEditBody(e.target.value)} rows={5} />
      <ChildNameWarning texts={[editBody]} onReplace={([b]) => setEditBody(b)} />
      <div className="flex gap-2">
        <Button size="sm" onClick={saveEdit}>Guardar</Button>
        <Button size="sm" variant="ghost" onClick={() => setEditing(null)}>Cancelar</Button>
      </div>
    </div>
  );

  const thanksButton = (postId: string | null, authorId: string | null) => {
    const mine = authorId === user?.id;
    const on = thankedByMe(postId);
    const n = thanksCount(postId);
    return (
      <Button
        size="sm"
        variant="ghost"
        className={`h-8 px-2 ${on ? "text-primary" : "text-muted-foreground"}`}
        disabled={mine || !hasProfile}
        title={mine ? "É tua" : on ? "Retirar o obrigado" : "Agradecer"}
        onClick={() => run(() => m.toggleThanks.mutateAsync({ topic_id: id, post_id: postId, on: !on }))}
      >
        <Heart className={`mr-1 h-4 w-4 ${on ? "fill-current" : ""}`} />Obrigada/o{n ? ` · ${n}` : ""}
      </Button>
    );
  };

  const postCard = (p: ForumPost, highlight = false) => {
    const mine = p.author_id === user?.id;
    const quoted = p.quoted_post_id ? postById.get(p.quoted_post_id) : undefined;
    return (
      <Card key={highlight ? `solved-${p.id}` : p.id} id={highlight ? undefined : `r-${p.id}`} className={highlight ? "border-emerald-500/50 bg-emerald-500/5" : "border-border/60"}>
        <CardContent className="space-y-2 p-4">
          {highlight && (
            <p className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />A resposta que ajudou
            </p>
          )}
          <div className="flex flex-wrap items-center gap-x-2 text-sm">
            <AuthorName userId={p.author_id} author={p.author} isTeam={isTeam(p.author_id)} />
            <span className="text-xs text-muted-foreground">{whenLabel(p.created_at)}{p.edited_at ? " · editado" : ""}</span>
          </div>
          {p.hidden && <HiddenNote reason={p.hidden_reason} />}
          {quoted && (
            <a href={`#r-${quoted.id}`} className="block border-l-2 border-border pl-3 text-xs text-muted-foreground hover:text-foreground">
              Em resposta a {quoted.author?.display_name ?? "alguém"}: «{quoted.body.slice(0, 140)}{quoted.body.length > 140 ? "…" : ""}»
            </a>
          )}
          {editing === p.id ? editBox() : <MessageBody text={p.body} />}
          {!highlight && (
            <div className="-ml-2 flex flex-wrap items-center gap-1">
              {thanksButton(p.id, p.author_id)}
              {hasProfile && (
                <Button size="sm" variant="ghost" className="h-8 px-2 text-muted-foreground" onClick={() => { setQuoting(p); document.getElementById("forum-reply")?.focus(); }}>
                  <Quote className="mr-1 h-4 w-4" />Citar
                </Button>
              )}
              {isMine && topic.is_question && !mine && (
                topic.solved_post_id === p.id ? (
                  <Button size="sm" variant="ghost" className="h-8 px-2 text-muted-foreground" onClick={() => run(() => m.updateTopic.mutateAsync({ id, solved_post_id: null }))}>
                    Desmarcar
                  </Button>
                ) : (
                  <Button size="sm" variant="ghost" className="h-8 px-2 text-emerald-700 dark:text-emerald-400" onClick={() => run(() => m.updateTopic.mutateAsync({ id, solved_post_id: p.id }), "Obrigado! Fica marcada para quem procurar o mesmo.")}>
                    <CheckCircle2 className="mr-1 h-4 w-4" />Isto ajudou-me
                  </Button>
                )
              )}
              {mine ? (
                <>
                  <Button size="sm" variant="ghost" className="h-8 px-2 text-muted-foreground" onClick={() => startEdit(p.id, p.body)}><Pencil className="mr-1 h-4 w-4" />Editar</Button>
                  <Button size="sm" variant="ghost" className="h-8 px-2 text-muted-foreground" onClick={() => setDeleteTarget({ topic_id: id, post_id: p.id })}><Trash2 className="mr-1 h-4 w-4" />Apagar</Button>
                </>
              ) : (
                <Button size="sm" variant="ghost" className="h-8 px-2 text-muted-foreground" onClick={() => setReportTarget({ topic_id: id, post_id: p.id })}><Flag className="mr-1 h-4 w-4" />Assinalar</Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <AppLayout>
      <div className="mx-auto max-w-3xl space-y-4">
        <Link to={`/forum?espaco=${topic.space}`} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" />{space?.emoji} {space?.label}
        </Link>

        <Card className="border-border/60">
          <CardContent className="space-y-3 p-5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              {topic.pinned && <span className="inline-flex items-center gap-1 text-primary"><Pin className="h-3 w-3" />Fixada</span>}
              {topic.region && <span>📍 {REGION_LABEL.get(topic.region)}</span>}
              {topic.is_question && (topic.solved_post_id
                ? <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400"><CheckCircle2 className="h-3 w-3" />Respondida</span>
                : <span>Pergunta</span>)}
            </div>
            {editing === "topic" ? editBox(true) : (
              <>
                <h1 className="font-heading text-2xl font-bold text-foreground">{topic.title}</h1>
                <div className="flex flex-wrap items-center gap-x-2 text-sm">
                  <AuthorName userId={topic.author_id} author={topic.author} left={topic.author_left} isTeam={isTeam(topic.author_id)} />
                  <span className="text-xs text-muted-foreground">{whenLabel(topic.created_at)}{topic.edited_at ? " · editado" : ""}</span>
                </div>
                {topic.hidden && <HiddenNote reason={topic.hidden_reason} />}
                {topic.author_left ? (
                  <p className="text-sm italic text-muted-foreground">Quem abriu esta conversa saiu da NexSeed. As respostas ficam, para quem procurar o mesmo.</p>
                ) : topic.body ? <MessageBody text={topic.body} /> : null}
              </>
            )}
            {topic.space === "lei-e-escola" && <p className="text-xs text-muted-foreground">{LEGAL_NOTE}</p>}
            <div className="-ml-2 flex flex-wrap items-center gap-1">
              {!topic.author_left && thanksButton(null, topic.author_id)}
              <Button size="sm" variant="ghost" className="h-8 px-2 text-muted-foreground" onClick={() => run(() => m.setFollow.mutateAsync({ topic_id: id, on: !following }), following ? "Deixaste de seguir" : "A seguir: avisamos no menu quando houver respostas")}>
                {following ? <><BellOff className="mr-1 h-4 w-4" />Deixar de seguir</> : <><Bell className="mr-1 h-4 w-4" />Seguir</>}
              </Button>
              {isMine ? (
                <>
                  <Button size="sm" variant="ghost" className="h-8 px-2 text-muted-foreground" onClick={() => startEdit("topic", topic.body, topic.title)}><Pencil className="mr-1 h-4 w-4" />Editar</Button>
                  <Button size="sm" variant="ghost" className="h-8 px-2 text-muted-foreground" onClick={() => setDeleteTarget({ topic_id: id, post_id: null })}><Trash2 className="mr-1 h-4 w-4" />Apagar</Button>
                </>
              ) : !topic.author_left && (
                <Button size="sm" variant="ghost" className="h-8 px-2 text-muted-foreground" onClick={() => setReportTarget({ topic_id: id, post_id: null })}><Flag className="mr-1 h-4 w-4" />Assinalar</Button>
              )}
              {isAdmin && (
                <Button size="sm" variant="ghost" className="h-8 px-2 text-muted-foreground" onClick={() => run(() => m.setPinned.mutateAsync({ id, pinned: !topic.pinned }), topic.pinned ? "Já não está fixada" : "Fixada no topo do espaço")}>
                  <Pin className="mr-1 h-4 w-4" />{topic.pinned ? "Desafixar" : "Fixar"}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {solved && postCard(solved, true)}

        <p className="text-sm font-semibold text-foreground">
          {posts.length === 0 ? "Ainda sem respostas" : posts.length === 1 ? "1 resposta" : `${posts.length} respostas`}
        </p>
        <div className="space-y-2">
          {posts.map((p) => postCard(p))}
        </div>

        <Card className="border-border/60">
          <CardContent className="space-y-2 p-4">
            {hasProfile ? (
              <>
                {quoting && (
                  <div className="flex items-start gap-2 rounded-md bg-muted/50 p-2 text-xs text-muted-foreground">
                    <span className="flex-1">A citar {quoting.author?.display_name ?? "alguém"}: «{quoting.body.slice(0, 100)}{quoting.body.length > 100 ? "…" : ""}»</span>
                    <button type="button" onClick={() => setQuoting(null)} aria-label="Deixar de citar"><X className="h-4 w-4" /></button>
                  </div>
                )}
                <Textarea
                  id="forum-reply"
                  value={reply}
                  maxLength={FORUM_LIMITS.body}
                  onChange={(e) => setReply(e.target.value)}
                  rows={4}
                  placeholder="Escreve a tua resposta. Sem nomes das crianças: a idade chega."
                />
                <ChildNameWarning texts={[reply]} onReplace={([r]) => setReply(r)} />
                <div className="flex justify-end">
                  <Button onClick={sendReply} disabled={m.createPost.isPending || !reply.trim()}>
                    {m.createPost.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Responder
                  </Button>
                </div>
              </>
            ) : (
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <p className="flex-1 text-sm text-muted-foreground">Para responder, escolhe como apareces e lê as regras.</p>
                <Button size="sm" onClick={() => setProfileOpen(true)}>Começar</Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <ReportDialog target={reportTarget} onClose={() => setReportTarget(null)} />
      <ForumProfileDialog open={profileOpen} onOpenChange={setProfileOpen} profile={profile ?? null} />
      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{deleteTarget?.post_id ? "Apagar esta resposta?" : "Apagar esta conversa?"}</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteTarget?.post_id ? "A resposta sai para sempre." : "A conversa sai para sempre, com todas as respostas."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>Apagar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppLayout>
  );
}
