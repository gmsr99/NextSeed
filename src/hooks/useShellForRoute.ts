// I-45: o invólucro da rota atual para quem está fora do AppLayout (menu de
// ajuda flutuante, visitas guiadas). Dentro do AppLayout usa-se useCurrentShell().
import { useLocation } from "react-router-dom";
import { useSpaces } from "@/contexts/SpacesContext";
import { useIsTeamAdmin } from "@/hooks/useIsTeamAdmin";
import { shellFor, type Space } from "@/lib/spaces";

export function useShellForRoute(): Space {
  const { pathname } = useLocation();
  const spaces = useSpaces();
  const { isAdmin } = useIsTeamAdmin();
  return shellFor(pathname, spaces, spaces.lastSpace, { teamAdmin: isAdmin });
}
