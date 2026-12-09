// I-55 · Barra lateral curta (computador): as cinco entradas, o Para ti e o
// menu do perfil. Sem grupos nem subtítulos.
import { Link, useLocation } from "react-router-dom";
import { HeartHandshake } from "lucide-react";
import NexSeedLogo from "@/components/NexSeedLogo";
import ProfileMenu from "@/components/nav/ProfileMenu";
import { MAIN_ICON } from "@/components/nav/navIcons";
import { useIsTeamAdmin } from "@/hooks/useIsTeamAdmin";
import { useForumAccess, useForumUnreadCount } from "@/hooks/useForum";
import { MAIN_NAV, activeMain, comunidadeUrl } from "@/lib/navV2";
import { canSeeParaTi } from "@/lib/paraTi";
import { cn } from "@/lib/utils";
import FamiliaBadge from "@/components/billing/FamiliaBadge";

export default function NavV2Sidebar() {
  const { pathname } = useLocation();
  const { isAdmin } = useIsTeamAdmin();
  const { canUse: forumOn } = useForumAccess();
  const unread = useForumUnreadCount();
  const active = activeMain(pathname);
  const paraTiActive = pathname === "/para-ti" || pathname.startsWith("/para-ti/");

  return (
    <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col gradient-sidebar text-sidebar-foreground md:flex">
      <div className="p-4 pb-3"><NexSeedLogo collapsed={false} /></div>
      <nav className="flex-1 space-y-1 px-3" aria-label="Navegação principal">
        {MAIN_NAV.map((e) => {
          const Icon = MAIN_ICON[e.id];
          const url = e.id === "comunidade" ? comunidadeUrl(forumOn) : e.url;
          const on = active === e.id;
          return (
            <Link
              key={e.id}
              to={url}
              title={e.hint}
              aria-current={on ? "page" : undefined}
              data-tour={`nav2-${e.id}`}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring",
                on ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
              )}
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span className="flex-1">{e.label}</span>
              {e.feature && <FamiliaBadge feature={e.feature} className="border-sidebar-foreground/30 text-sidebar-foreground/70" />}
              {e.id === "comunidade" && unread > 0 && (
                <span className="rounded-full bg-primary px-1.5 text-xs font-semibold text-primary-foreground" aria-label={`${unread} conversas com novidades`}>{unread}</span>
              )}
            </Link>
          );
        })}
        {canSeeParaTi(isAdmin) && (
          <div className="pt-4">
            <Link
              to="/para-ti"
              aria-current={paraTiActive ? "page" : undefined}
              data-tour="nav2-para-ti"
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring",
                paraTiActive ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60",
              )}
            >
              <HeartHandshake className="h-5 w-5 shrink-0" /> Para ti
            </Link>
          </div>
        )}
      </nav>
      <div className="p-3"><ProfileMenu /></div>
    </aside>
  );
}
