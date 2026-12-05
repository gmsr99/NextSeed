// I-45 (5 dez 2026): espaços NexSeed e Financinhas. Navegação, não permissões:
// os dados são da família e a RLS não muda. Toda a app decide o que mostrar a
// partir daqui (via useSpaces), sem verificações espalhadas.

export type Space = "nexseed" | "financinhas";
export const SPACES: Space[] = ["nexseed", "financinhas"];

export const SPACE_LABEL: Record<Space, string> = {
  nexseed: "NexSeed",
  financinhas: "Financinhas",
};

export interface SpacesInput {
  /** families.financinhas_enabled; undefined antes da migração 047 (conta como ligada, como era) */
  familyFinancinhas: boolean | undefined;
  /** user_spaces.spaces; null/undefined = sem escolha guardada */
  chosen: string[] | null | undefined;
}

export interface ResolvedSpaces {
  familyFinancinhas: boolean;
  /** O que o adulto escolheu (ou o valor por omissão) */
  chosen: Space[];
  /** O que pode mesmo abrir: sem a Financinhas da família, ela não conta */
  effective: Space[];
  nexseed: boolean;
  financinhas: boolean;
  /** Escolheu só a Financinhas, mas a família desligou-a: vê a NexSeed, com aviso */
  fallbackToNexseed: boolean;
  both: boolean;
}

const isSpace = (s: string): s is Space => s === "nexseed" || s === "financinhas";

export function resolveSpaces({ familyFinancinhas, chosen }: SpacesInput): ResolvedSpaces {
  const famOn = familyFinancinhas ?? true;
  const valid = (chosen ?? []).filter(isSpace);
  const base: Space[] = valid.length ? [...new Set(valid)] : famOn ? ["nexseed", "financinhas"] : ["nexseed"];
  let effective = base.filter((s) => s !== "financinhas" || famOn);
  const fallbackToNexseed = effective.length === 0;
  if (fallbackToNexseed) effective = ["nexseed"];
  const nexseed = effective.includes("nexseed");
  const financinhas = effective.includes("financinhas");
  return { familyFinancinhas: famOn, chosen: base, effective, nexseed, financinhas, fallbackToNexseed, both: nexseed && financinhas };
}

/** Rotas que pertencem a cada espaço; o resto é da NexSeed. */
const FINANCINHAS_ROUTES = ["/financinhas", "/financial-literacy"];
const COMMON_ROUTES = ["/settings", "/children", "/ajuda", "/privacidade", "/termos", "/onboarding", "/accept-invite", "/login"];

export type RouteSpace = Space | "common";

export function routeSpace(pathname: string): RouteSpace {
  const p = pathname.replace(/\/+$/, "") || "/";
  const under = (base: string) => p === base || p.startsWith(base + "/");
  if (FINANCINHAS_ROUTES.some(under)) return "financinhas";
  if (COMMON_ROUTES.some(under)) return "common";
  return "nexseed";
}

/** Escolha no arranque e no convite: um espaço ou os dois */
export type SpacesPick = Space | "ambas";
export const pickToSpaces = (p: SpacesPick): Space[] => (p === "ambas" ? ["nexseed", "financinhas"] : [p]);

export const SPACE_HOME: Record<Space, string> = { nexseed: "/", financinhas: "/financinhas" };

/** Espaço de entrada depois do login: o último usado, se ainda puder; senão o primeiro que tem. */
export function entrySpace(r: ResolvedSpaces, lastSpace: string | null | undefined): Space {
  if (lastSpace && isSpace(lastSpace) && r.effective.includes(lastSpace)) return lastSpace;
  return r.nexseed ? "nexseed" : "financinhas";
}

/**
 * Guarda de navegação: para onde redirecionar quem abre uma rota de um espaço
 * que não usa (null = pode ficar). Não substitui a RLS.
 */
export function redirectFor(pathname: string, r: ResolvedSpaces): { to: string; reason: "sem_nexseed" | "sem_financinhas" } | null {
  const s = routeSpace(pathname);
  if (s === "nexseed" && !r.nexseed) return { to: SPACE_HOME.financinhas, reason: "sem_nexseed" };
  if (s === "financinhas" && !r.financinhas) return { to: SPACE_HOME.nexseed, reason: "sem_financinhas" };
  return null;
}
