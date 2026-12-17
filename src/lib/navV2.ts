// I-55 · Navegação essencial (UX-01). Fonte única da estrutura nova: as cinco
// entradas, os separadores de cada grupo, o menu do perfil e os atalhos.
// Atrás da flag nav_v2: só a equipa vê enquanto NAV_V2_FAMILIAS = false.
// Para abrir a todos: NAV_V2_FAMILIAS = true (o Elton pede "abre a nav_v2").
//
// Decisão (spec docs/specs/I-55_navegacao_essencial.md): os endereços de
// sempre continuam a ser os canónicos (estão em emails, favoritos, PDFs e na
// app instalada); a navegação nova agrupa-os e acrescenta atalhos curtos em
// português (/semana, /ano, /registo, /comunidade) que levam a eles.
import type { Feature } from "@/lib/billing/plans";

export const NAV_V2_FAMILIAS = false;
/** localStorage: a equipa pode voltar à navegação antiga para comparar. */
export const NAV_PREF_KEY = "nexseed:navegacao";

export function navV2Enabled(isTeam: boolean, pref: string | null): boolean {
  if (pref === "v1") return false;
  return NAV_V2_FAMILIAS || isTeam;
}

export type MainId = "hoje" | "semana" | "ano" | "registo" | "comunidade";

export interface MainEntry {
  id: MainId;
  label: string;
  url: string;
  /** Rotas que pertencem a esta entrada (a entrada fica ativa) */
  match: string[];
  /** Ajuda curta (InfoTip / título acessível) */
  hint: string;
  /** Funcionalidade do plano Família (etiqueta "Família" com a faturação ligada) */
  feature?: Feature;
}

export const MAIN_NAV: MainEntry[] = [
  { id: "hoje", label: "Hoje", url: "/", match: ["/"], hint: "O que cada criança tem hoje e como vai a semana." },
  { id: "semana", label: "Semana", url: "/weekly-planner",
    match: ["/weekly-planner", "/projects", "/creative-engine", "/world-missions", "/semana-da-crianca", "/semana"],
    hint: "Preparar o plano da semana e as ideias para ela.", feature: "plano_semanal" },
  { id: "ano", label: "Ano", url: "/roteiro-anual",
    match: ["/roteiro-anual", "/learning-areas", "/curriculum", "/ano"],
    hint: "O Rumo do ano: o que falta dar, semana a semana.", feature: "rumo_do_ano" },
  { id: "registo", label: "Registo", url: "/activities",
    match: ["/activities", "/portfolio", "/reports", "/documentos-escola", "/registo"],
    hint: "O Diário do que fizeram, o portefólio e os relatórios para a escola." },
  { id: "comunidade", label: "Comunidade", url: "/calendar",
    match: ["/calendar", "/forum", "/agenda", "/comunidade"],
    hint: "A Agenda perto de vós e o Fórum das famílias." },
];

const under = (pathname: string, base: string) => {
  const p = pathname.replace(/\/+$/, "") || "/";
  return base === "/" ? p === "/" : p === base || p.startsWith(base + "/");
};

export function activeMain(pathname: string): MainId | null {
  for (const e of MAIN_NAV) if (e.match.some((m) => under(pathname, m))) return e.id;
  return null;
}

/** Comunidade abre no Fórum quando a pessoa o pode usar; senão, na Agenda. */
export const comunidadeUrl = (forumOn: boolean) => (forumOn ? "/forum" : "/calendar");

export interface SectionTab { label: string; url: string; feature?: Feature }
export interface Section { id: string; title: string; tabs: SectionTab[]; back?: SectionTab }

/** Separadores de cada grupo (as páginas continuam as mesmas, agora lado a lado). */
export function sectionFor(pathname: string, opts: { forumOn: boolean }): Section | null {
  if (["/activities", "/portfolio", "/reports", "/documentos-escola"].some((b) => under(pathname, b))) {
    return { id: "registo", title: "Registo", tabs: [
      { label: "Diário", url: "/activities" },
      { label: "Portefólio", url: "/portfolio", feature: "portefolio" },
      { label: "Relatórios", url: "/reports", feature: "relatorios" },
      // R-19 (noite 10): mesma regra de acesso dos Relatórios
      { label: "Documentos para a escola", url: "/documentos-escola", feature: "relatorios" },
    ] };
  }
  if (["/projects", "/creative-engine", "/world-missions"].some((b) => under(pathname, b))) {
    return { id: "ideias", title: "Ideias para a semana", back: { label: "Semana", url: "/weekly-planner" }, tabs: [
      { label: "Projetos", url: "/projects" },
      { label: "Ideias rápidas", url: "/creative-engine" },
      { label: "Missões do Mundo", url: "/world-missions" },
    ] };
  }
  if (["/calendar", "/forum", "/agenda/propor", "/agenda/propostas"].some((b) => under(pathname, b)) && !under(pathname, "/forum/moderacao")) {
    const tabs = [{ label: "Agenda", url: "/calendar" }];
    if (opts.forumOn) tabs.unshift({ label: "Fórum", url: "/forum" });
    return tabs.length > 1 ? { id: "comunidade", title: "Comunidade", tabs } : null;
  }
  return null;
}

export const tabActive = (pathname: string, url: string) => under(pathname, url);

/** Atalhos curtos (novos) → endereço canónico. Nenhum endereço antigo muda. */
export function aliasTarget(alias: string, opts: { forumOn: boolean }): string {
  switch (alias) {
    case "/hoje": return "/";
    case "/semana": return "/weekly-planner";
    case "/semana/ideias": return "/projects";
    case "/ano": return "/roteiro-anual";
    case "/registo": return "/activities";
    case "/registo/portefolio": return "/portfolio";
    case "/registo/relatorios": return "/reports";
    case "/comunidade": return comunidadeUrl(opts.forumOn);
    default: return "/";
  }
}
export const ALIASES = ["/hoje", "/semana", "/semana/ideias", "/ano", "/registo", "/registo/portefolio", "/registo/relatorios", "/comunidade"];

/** Páginas cortadas da navegação: continuam a abrir pelo endereço, mas levam para onde faz sentido. */
export const CUT_REDIRECTS: Record<string, string> = {
  // Literacia Digital: página sem entrada no menu e sem uso nos últimos 60 dias
  "/digital-literacy": "/projects",
};

export interface ProfileLink { label: string; url: string }
export const PROFILE_MENU: ProfileLink[] = [
  { label: "Crianças", url: "/children" },
  { label: "Metodologias", url: "/metodologias" },
  { label: "Extracurriculares", url: "/extracurricular" },
  { label: "Definições", url: "/settings" },
  { label: "Ajuda", url: "/ajuda" },
];
export const TEAM_MENU: ProfileLink[] = [
  { label: "Feedback das famílias", url: "/admin/feedback" },
  { label: "Programa de arranque", url: "/equipa/programa" },
  { label: "Feedback da Financinhas", url: "/equipa/financinhas" },
  { label: "Triagem da Agenda", url: "/agenda/triagem" },
  { label: "Moderação do Fórum", url: "/forum/moderacao" },
  { label: "Contas inativas (ensaio)", url: "/equipa/retencao" },
  { label: "Funil até ao 1.º plano", url: "/equipa/funil" },
  { label: "Códigos de origem", url: "/equipa/codigos" },
  { label: "CRM (parceiros)", url: "/equipa/crm" },
];
