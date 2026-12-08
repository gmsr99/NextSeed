// I-55 · Menu do perfil: Crianças, Metodologias, Extracurriculares,
// Definições, Ajuda e, para a equipa, as páginas da equipa. Sair no fim.
import { Link, useNavigate } from "react-router-dom";
import { ChevronDown, HeartHandshake, LogOut, Shield } from "lucide-react";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/contexts/AuthContext";
import { useIsTeamAdmin } from "@/hooks/useIsTeamAdmin";
import { PROFILE_MENU, TEAM_MENU } from "@/lib/navV2";
import { canSeeParaTi } from "@/lib/paraTi";
import { cn } from "@/lib/utils";

export default function ProfileMenu({ compact = false, withParaTi = false }: { compact?: boolean; withParaTi?: boolean }) {
  const { family, signOut } = useAuth();
  const { isAdmin } = useIsTeamAdmin();
  const navigate = useNavigate();
  const initials = family?.name?.slice(0, 2).toUpperCase() ?? "NX";
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          "flex items-center gap-2 rounded-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          compact ? "p-0.5" : "w-full rounded-xl p-2 hover:bg-sidebar-accent/60",
        )}
        aria-label="Menu da conta"
        data-tour={compact ? undefined : "nav2-perfil"}
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full gradient-warmth text-xs font-bold text-white">{initials}</span>
        {!compact && (
          <>
            <span className="min-w-0 flex-1 truncate text-sm font-semibold text-sidebar-foreground">{family?.name ?? "NexSeed"}</span>
            <ChevronDown className="h-4 w-4 text-sidebar-foreground/60" />
          </>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align={compact ? "end" : "start"} side={compact ? "bottom" : "top"} className="w-60">
        <DropdownMenuGroup>
          {withParaTi && canSeeParaTi(isAdmin) && (
            <DropdownMenuItem asChild>
              <Link to="/para-ti"><HeartHandshake className="mr-2 h-4 w-4" /> Para ti</Link>
            </DropdownMenuItem>
          )}
          {PROFILE_MENU.map((l) => (
            <DropdownMenuItem key={l.url} asChild><Link to={l.url}>{l.label}</Link></DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
        {isAdmin && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuLabel className="flex items-center gap-1.5 text-xs text-muted-foreground"><Shield className="h-3.5 w-3.5" /> Equipa</DropdownMenuLabel>
            {TEAM_MENU.map((l) => (
              <DropdownMenuItem key={l.url} asChild><Link to={l.url}>{l.label}</Link></DropdownMenuItem>
            ))}
          </>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={async () => { await signOut(); navigate("/login"); }}>
          <LogOut className="mr-2 h-4 w-4" /> Sair da conta
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
