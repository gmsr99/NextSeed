// I-55 · Separadores de um grupo (Registo, Ideias para a semana, Comunidade):
// as páginas de sempre, agora lado a lado, sem passar pelo menu.
import { Link, useLocation } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useForumAccess } from "@/hooks/useForum";
import { sectionFor, tabActive } from "@/lib/navV2";
import { cn } from "@/lib/utils";
import FamiliaBadge from "@/components/billing/FamiliaBadge";

export default function SectionTabs() {
  const { pathname } = useLocation();
  const { canUse: forumOn } = useForumAccess();
  const section = sectionFor(pathname, { forumOn });
  if (!section) return null;
  return (
    <div className="mb-5 space-y-2" data-testid="separadores">
      {section.back && (
        <Link to={section.back.url} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> {section.back.label}
        </Link>
      )}
      <nav aria-label={section.title} className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1">
        {section.tabs.map((t) => {
          const on = tabActive(pathname, t.url);
          return (
            <Link
              key={t.url}
              to={t.url}
              aria-current={on ? "page" : undefined}
              className={cn(
                "whitespace-nowrap rounded-full border px-4 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                on ? "border-primary bg-primary text-primary-foreground" : "border-border/60 hover:bg-muted",
              )}
            >
              {t.label}
              {t.feature && <FamiliaBadge feature={t.feature} className="ml-1.5" />}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
