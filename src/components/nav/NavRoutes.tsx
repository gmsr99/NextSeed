// I-55 · Atalhos curtos (/semana, /ano, /registo, /comunidade…) e páginas
// cortadas da navegação. Nenhum endereço antigo deixa de funcionar.
import { Navigate, useLocation } from "react-router-dom";
import { useForumAccess } from "@/hooks/useForum";
import { useNavV2 } from "@/hooks/useNavV2";
import { CUT_REDIRECTS, aliasTarget } from "@/lib/navV2";

/** /semana → /weekly-planner, etc. (para todos: são endereços novos) */
export function AliasRedirect() {
  const { pathname } = useLocation();
  const { canUse, isLoading } = useForumAccess();
  if (isLoading) return null;
  return <Navigate to={aliasTarget(pathname.replace(/\/+$/, ""), { forumOn: canUse })} replace />;
}

/** Página cortada: com a navegação nova leva para onde faz sentido; sem ela, abre como sempre. */
export function CutRoute({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const nav = useNavV2();
  const target = CUT_REDIRECTS[pathname];
  if (nav.enabled && target) return <Navigate to={target} replace />;
  return <>{children}</>;
}
