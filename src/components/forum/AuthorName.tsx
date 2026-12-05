// I-46 · Nome de quem escreveu. Tocar mostra a apresentação e as conversas
// dessa pessoa; nunca a família, as crianças ou o resto da conta.
import { useState } from "react";
import { Link } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useForumProfile } from "@/hooks/useForum";
import { MUNICIPALITY_BY_CODE } from "@/components/agenda/agendaUi";
import { SPACE_BY_ID } from "@/content/forum";
import { whenLabel, type ForumAuthor } from "@/lib/forum";

export function TeamBadge() {
  return (
    <span className="rounded border border-primary/30 bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary">
      Equipa NexSeed
    </span>
  );
}

export default function AuthorName({
  userId,
  author,
  left,
  isTeam,
}: {
  userId: string | null;
  author: ForumAuthor | null;
  left?: boolean;
  isTeam?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const { data, isLoading } = useForumProfile(open ? userId : null);

  if (left || !userId || !author) {
    return <span className="italic text-muted-foreground">Alguém que saiu da NexSeed</span>;
  }
  const place = author.municipality_code ? MUNICIPALITY_BY_CODE.get(author.municipality_code)?.name : null;

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 font-semibold text-foreground hover:underline">
        {author.display_name}
        {place && <span className="font-normal text-muted-foreground">· {place}</span>}
        {isTeam && <TeamBadge />}
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">{author.display_name} {isTeam && <TeamBadge />}</DialogTitle>
            <DialogDescription>{place ?? "Concelho não indicado"}</DialogDescription>
          </DialogHeader>
          {isLoading ? (
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          ) : (
            <div className="space-y-4 text-sm">
              <p className="whitespace-pre-wrap text-foreground">{data?.profile?.about || "Ainda sem apresentação."}</p>
              {!!data?.topics.length && (
                <div className="space-y-1.5">
                  <p className="font-semibold text-foreground">Conversas que abriu</p>
                  <ul className="space-y-1">
                    {data.topics.map((t) => (
                      <li key={t.id}>
                        <Link to={`/forum/conversa/${t.id}`} onClick={() => setOpen(false)} className="text-primary hover:underline">
                          {SPACE_BY_ID.get(t.space)?.emoji} {t.title}
                        </Link>
                        <span className="text-muted-foreground"> · {whenLabel(t.created_at)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
