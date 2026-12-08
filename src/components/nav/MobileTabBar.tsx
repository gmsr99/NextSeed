// I-55 · Barra inferior (telemóvel): as cinco entradas, sempre à mão do polegar.
import { Link, useLocation } from "react-router-dom";
import { MAIN_ICON } from "@/components/nav/navIcons";
import { useForumAccess, useForumUnreadCount } from "@/hooks/useForum";
import { MAIN_NAV, activeMain, comunidadeUrl } from "@/lib/navV2";
import { cn } from "@/lib/utils";

export default function MobileTabBar() {
  const { pathname } = useLocation();
  const { canUse: forumOn } = useForumAccess();
  const unread = useForumUnreadCount();
  const active = activeMain(pathname);
  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 backdrop-blur-md md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <ul className="grid grid-cols-5">
        {MAIN_NAV.map((e) => {
          const Icon = MAIN_ICON[e.id];
          const on = active === e.id;
          return (
            <li key={e.id}>
              <Link
                to={e.id === "comunidade" ? comunidadeUrl(forumOn) : e.url}
                aria-current={on ? "page" : undefined}
                data-tour={`nav2m-${e.id}`}
                className={cn(
                  "relative flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                  on ? "text-primary" : "text-muted-foreground",
                )}
              >
                <Icon className={cn("h-5 w-5", on && "stroke-[2.5]")} />
                {e.label}
                {e.id === "comunidade" && unread > 0 && (
                  <span className="absolute right-[22%] top-2 h-2 w-2 rounded-full bg-primary" aria-label="Há novidades no Fórum" />
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
