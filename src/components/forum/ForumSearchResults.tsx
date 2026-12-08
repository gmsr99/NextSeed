// I-47 fase B · Resultados da pesquisa no Fórum (título, espaço e o excerto
// com as palavras encontradas), com paginação.
import { Link } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SPACE_BY_ID } from "@/content/forum";
import { SEARCH_PAGE, useForumSearch } from "@/hooks/useForumSearch";
import { splitSnippet } from "@/lib/forum";

export default function ForumSearchResults({ query, page, onPage }: { query: string; page: number; onPage: (p: number) => void }) {
  const { data, isLoading, isError, isFetching } = useForumSearch(query, page);
  if (isLoading) return <Loader2 className="mx-auto h-6 w-6 animate-spin text-muted-foreground" />;
  if (isError) return <p className="text-sm text-destructive">Não foi possível pesquisar agora. Tenta outra vez daqui a pouco.</p>;
  const hits = data?.hits ?? [];
  const total = data?.total ?? 0;
  if (!hits.length) {
    return (
      <Card className="border-dashed"><CardContent className="p-6 text-center text-muted-foreground">
        Não encontrámos conversas sobre isso. Podes ser a primeira pessoa a perguntar.
      </CardContent></Card>
    );
  }
  const pages = Math.ceil(total / SEARCH_PAGE);
  return (
    <div className="space-y-2" aria-busy={isFetching}>
      <p className="text-sm text-muted-foreground">{total === 1 ? "1 conversa" : `${total} conversas`}</p>
      {hits.map((h) => (
        <Link key={h.topic_id} to={`/forum/conversa/${h.topic_id}`} className="block rounded-xl border border-border/60 bg-card p-4 hover:bg-muted/40" data-testid="forum-resultado">
          <p className="text-xs text-muted-foreground">{SPACE_BY_ID.get(h.space)?.emoji} {SPACE_BY_ID.get(h.space)?.label}{h.matched_in === "resposta" ? " · numa resposta" : ""}</p>
          <p className="font-semibold text-foreground">{h.title}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {splitSnippet(h.snippet).map((p, i) => (p.hit ? <mark key={i} className="rounded bg-primary/20 px-0.5 text-foreground">{p.text}</mark> : <span key={i}>{p.text}</span>))}
          </p>
        </Link>
      ))}
      {pages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2 text-sm">
          <Button size="sm" variant="outline" disabled={page === 0} onClick={() => onPage(page - 1)}>Anterior</Button>
          <span>Página {page + 1} de {pages}</span>
          <Button size="sm" variant="outline" disabled={page + 1 >= pages} onClick={() => onPage(page + 1)}>Seguinte</Button>
        </div>
      )}
    </div>
  );
}
