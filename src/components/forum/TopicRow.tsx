// I-47 · Uma linha da lista de conversas.
import { Link } from "react-router-dom";
import { CheckCircle2, EyeOff, HelpCircle, MessageCircle, Pin } from "lucide-react";
import { REGION_LABEL, SPACE_BY_ID } from "@/content/forum";
import { isUnanswered, whenLabel, type ForumTopic } from "@/lib/forum";
import { MUNICIPALITY_BY_CODE } from "@/components/agenda/agendaUi";

export default function TopicRow({
  topic,
  showSpace,
  news,
  isTeamAuthor,
}: {
  topic: ForumTopic;
  showSpace: boolean;
  news: boolean;
  isTeamAuthor: boolean;
}) {
  const space = SPACE_BY_ID.get(topic.space);
  const author = topic.author_left || !topic.author
    ? "Alguém que saiu da NexSeed"
    : `${topic.author.display_name}${isTeamAuthor ? " (equipa)" : ""}${topic.author.municipality_code ? ` · ${MUNICIPALITY_BY_CODE.get(topic.author.municipality_code)?.name ?? ""}` : ""}`;

  return (
    <Link
      to={`/forum/conversa/${topic.id}`}
      className={`block rounded-xl border p-4 transition-colors hover:bg-muted/40 ${news ? "border-primary/50 bg-primary/5" : "border-border/60"}`}
    >
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        {showSpace && space && <span>{space.emoji} {space.label}</span>}
        {topic.pinned && <span className="inline-flex items-center gap-1 text-primary"><Pin className="h-3 w-3" />Fixada</span>}
        {topic.region && <span>📍 {REGION_LABEL.get(topic.region)}</span>}
        {topic.hidden && <span className="inline-flex items-center gap-1 text-destructive"><EyeOff className="h-3 w-3" />Escondida</span>}
        {news && <span className="rounded-full bg-primary px-2 py-0.5 font-semibold text-primary-foreground">Respostas novas</span>}
      </div>
      <p className="mt-1 font-semibold text-foreground">{topic.title}</p>
      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
        <span>{author}</span>
        <span>{whenLabel(topic.last_activity_at)}</span>
        <span className="inline-flex items-center gap-1"><MessageCircle className="h-3 w-3" />{topic.reply_count}</span>
        {topic.is_question && (topic.solved_post_id ? (
          <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400"><CheckCircle2 className="h-3 w-3" />Respondida</span>
        ) : isUnanswered(topic) ? (
          <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400"><HelpCircle className="h-3 w-3" />Sem resposta ainda</span>
        ) : (
          <span className="inline-flex items-center gap-1"><HelpCircle className="h-3 w-3" />Pergunta</span>
        ))}
      </div>
    </Link>
  );
}
