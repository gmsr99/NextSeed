// I-47 fase B · Linha discreta no Início: "N conversas com respostas novas no
// Fórum". Só aparece com o Fórum aberto ou para a equipa (forum_unread_count
// devolve 0 caso contrário) e só quando há novidades.
import { Link } from "react-router-dom";
import { ArrowRight, MessagesSquare } from "lucide-react";
import { useForumUnreadCount } from "@/hooks/useForum";
import { forumNewsText } from "@/lib/forum";


export default function ForumNewsCard() {
  const n = useForumUnreadCount();
  if (!n) return null;
  return (
    <Link
      to="/forum"
      data-testid="forum-novidades"
      className="flex items-center gap-2 rounded-2xl border border-border/60 bg-card px-4 py-3 text-sm text-foreground hover:bg-muted/40"
    >
      <MessagesSquare className="h-4 w-4 text-primary" />
      <span className="flex-1">{forumNewsText(n)}</span>
      <ArrowRight className="h-4 w-4 text-muted-foreground" />
    </Link>
  );
}
