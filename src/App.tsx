import React, { Suspense, Component } from "react";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SpacesProvider, useSpaces } from "@/contexts/SpacesContext";
import { entrySpace, isTeamRoute, redirectFor } from "@/lib/spaces";
import { useIsTeamAdmin } from "@/hooks/useIsTeamAdmin";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { FeedbackProvider } from "@/contexts/FeedbackContext";
import { TourProvider } from "@/contexts/TourContext";
import { Loader2, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import CookieBanner from "@/components/CookieBanner";
import HelpMenu from "@/components/help/HelpMenu";
import TourOverlay from "@/components/tour/TourOverlay";
import { lazyWithReload, isChunkLoadError, reloadForNewVersion } from "@/lib/chunkReload";
import TeamMfaGate from "@/components/security/TeamMfaGate";
import { isMfaRoute } from "@/lib/mfa";
import { AliasRedirect, CutRoute } from "@/components/nav/NavRoutes";
import { ALIASES } from "@/lib/navV2";

// ─── Lazy imports — cada rota só carrega quando visitada ─────────────────────
const LoginPage         = lazyWithReload(() => import("./pages/LoginPage"));
const WeeklyPlanner     = lazyWithReload(() => import("./pages/WeeklyPlanner"));
const Index             = lazyWithReload(() => import("./pages/Index"));
const Children          = lazyWithReload(() => import("./pages/Children"));
const Activities        = lazyWithReload(() => import("./pages/Activities"));
const Projects          = lazyWithReload(() => import("./pages/Projects"));
const Portfolio         = lazyWithReload(() => import("./pages/Portfolio"));
const Reports           = lazyWithReload(() => import("./pages/Reports"));
const SchoolDocuments   = lazyWithReload(() => import("./pages/SchoolDocuments"));
const CalendarPage      = lazyWithReload(() => import("./pages/CalendarPage"));
const AgendaPropose     = lazyWithReload(() => import("./pages/AgendaPropose"));
const AgendaProposals   = lazyWithReload(() => import("./pages/AgendaProposals"));
const AgendaTriage      = lazyWithReload(() => import("./pages/AgendaTriage"));
const SettingsPage      = lazyWithReload(() => import("./pages/SettingsPage"));
const CreativeEngine    = lazyWithReload(() => import("./pages/CreativeEngine"));
const Financinhas = lazyWithReload(() => import("./pages/Financinhas"));
const DigitalLiteracy   = lazyWithReload(() => import("./pages/DigitalLiteracy"));
const WorldMissions     = lazyWithReload(() => import("./pages/WorldMissions"));
const ChildWeek         = lazyWithReload(() => import("./pages/ChildWeek"));
const ChildGarden       = lazyWithReload(() => import("./pages/ChildGarden"));
const Extracurricular   = lazyWithReload(() => import("./pages/Extracurricular"));
const AcceptInvite      = lazyWithReload(() => import("./pages/AcceptInvite"));
const Metodologias      = lazyWithReload(() => import("./pages/Metodologias"));
const Direitos          = lazyWithReload(() => import("./pages/Direitos"));
const Forum             = lazyWithReload(() => import("./pages/Forum"));
const ForumTopic        = lazyWithReload(() => import("./pages/ForumTopic"));
const ForumModeracao    = lazyWithReload(() => import("./pages/ForumModeracao"));
const EquipaCodigos     = lazyWithReload(() => import("./pages/EquipaCodigos"));
const CrmHoje           = lazyWithReload(() => import("./pages/equipa/crm/CrmHoje"));
const CrmQuadro         = lazyWithReload(() => import("./pages/equipa/crm/CrmQuadro"));
const CrmLista          = lazyWithReload(() => import("./pages/equipa/crm/CrmLista"));
const CrmOrg            = lazyWithReload(() => import("./pages/equipa/crm/CrmOrg"));
const CrmDefinicoes     = lazyWithReload(() => import("./pages/equipa/crm/CrmDefinicoes"));
const RumoDoAno         = lazyWithReload(() => import("./pages/RumoDoAno"));
const RumoIndex         = lazyWithReload(() => import("./pages/RumoDoAno").then((m) => ({ default: m.RumoIndex })));
const LegacyAreasRedirect = lazyWithReload(() => import("./pages/RumoDoAno").then((m) => ({ default: m.LegacyAreasRedirect })));
const Manual            = lazyWithReload(() => import("./pages/Manual"));
const ParaTi            = lazyWithReload(() => import("./pages/ParaTi"));
const Onboarding        = lazyWithReload(() => import("./pages/Onboarding"));
const PrivacyPolicy     = lazyWithReload(() => import("./pages/PrivacyPolicy"));
const AdminFeedback     = lazyWithReload(() => import("./pages/AdminFeedback"));
const Planos            = lazyWithReload(() => import("./pages/Planos"));
const EquipaPrograma    = lazyWithReload(() => import("./pages/EquipaPrograma"));
const EquipaFinancinhas = lazyWithReload(() => import("./pages/EquipaFinancinhas"));
const EquipaRetencao   = lazyWithReload(() => import("./pages/EquipaRetencao"));
const EquipaFunil      = lazyWithReload(() => import("./pages/EquipaFunil"));
const TermsAndConditions = lazyWithReload(() => import("./pages/TermsAndConditions"));
const NotFound          = lazyWithReload(() => import("./pages/NotFound"));

// ─── Error Boundary ───────────────────────────────────────────────────────────
// Apanha erros de runtime que não são tratados localmente e apresenta um ecrã
// de recuperação em vez de um blank screen.

interface EBState { hasError: boolean; message: string; newVersion: boolean }

class ErrorBoundary extends Component<{ children: React.ReactNode }, EBState> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: "", newVersion: false };
  }

  static getDerivedStateFromError(error: Error): EBState {
    return { hasError: true, message: error.message, newVersion: isChunkLoadError(error) };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    // Uma versão nova foi publicada enquanto a app estava aberta: recarregar
    // uma vez resolve, sem mostrar o ecrã de erro.
    if (isChunkLoadError(error) && reloadForNewVersion()) return;
    // Ponto central para integrar logging futuro (ex: Sentry)
    console.error("[NexSeed ErrorBoundary]", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      const { newVersion } = this.state;
      return (
        <div className="flex h-screen items-center justify-center bg-background px-4">
          <div className="max-w-sm w-full text-center space-y-4">
            <AlertTriangle className="h-12 w-12 text-destructive mx-auto" />
            <h1 className="text-xl font-heading font-bold">
              {newVersion ? "Há uma versão nova da NexSeed" : "Algo correu mal"}
            </h1>
            <p className="text-sm text-muted-foreground">
              {newVersion
                ? "Recarrega a página para continuar. Se não resultar, verifica a ligação à internet."
                : this.state.message || "Ocorreu um erro inesperado."}
            </p>
            <div className="flex gap-2 justify-center">
              <Button
                variant="outline"
                onClick={() =>
                  newVersion
                    ? window.location.reload()
                    : this.setState({ hasError: false, message: "", newVersion: false })
                }
              >
                {newVersion ? "Recarregar" : "Tentar novamente"}
              </Button>
              <Button onClick={() => window.location.href = "/"}>
                Ir para o início
              </Button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// ─── Loaders ─────────────────────────────────────────────────────────────────

const AppLoader = () => (
  <div className="flex h-screen items-center justify-center">
    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
  </div>
);

// ─── Sem família ──────────────────────────────────────────────────────────────

function NoFamilyScreen() {
  const { signOut } = useAuth();
  return (
    <div className="flex h-screen items-center justify-center bg-background px-4">
      <div className="max-w-sm w-full text-center space-y-4">
        <div className="text-4xl">🌿</div>
        <h1 className="text-xl font-heading font-bold">Sem acesso à família</h1>
        <p className="text-muted-foreground text-sm">
          A tua conta já não está associada a nenhuma família. Se achas que é um engano, contacta o responsável da família.
        </p>
        <button
          onClick={signOut}
          className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-accent transition-colors"
        >
          Sair da conta
        </button>
      </div>
    </div>
  );
}

// ─── Família por carregar (erro de rede) ───────────────────────────────────────

function FamilyLoadErrorScreen() {
  const { reloadFamily } = useAuth();
  const [trying, setTrying] = React.useState(false);
  return (
    <div className="flex h-screen items-center justify-center bg-background px-4">
      <div className="max-w-sm w-full text-center space-y-4">
        <div className="text-4xl">🌿</div>
        <h1 className="text-xl font-heading font-bold">Não foi possível abrir a família</h1>
        <p className="text-muted-foreground text-sm">
          A ligação falhou ao carregar os dados. Verifica a internet e tenta outra vez.
        </p>
        <Button
          disabled={trying}
          onClick={async () => { setTrying(true); await reloadFamily(); setTrying(false); }}
        >
          {trying ? "A tentar…" : "Tentar outra vez"}
        </Button>
      </div>
    </div>
  );
}

// ─── Rota protegida ───────────────────────────────────────────────────────────

// Rotas acessíveis mesmo com o onboarding por concluir (o próprio wizard e o manual).
const onboardingExempt = (path: string) =>
  path === "/onboarding" || path === "/ajuda" || path.startsWith("/ajuda/");

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { session, family, familyError, loading } = useAuth();
  const location = useLocation();
  if (loading) return <AppLoader />;
  if (!session) return <Navigate to="/login" replace />;
  if (!family && familyError) return <FamilyLoadErrorScreen />;
  if (!family) return <NoFamilyScreen />;
  if (!family.onboarding_completed_at && !onboardingExempt(location.pathname)) {
    return <Navigate to="/onboarding" replace />;
  }
  return <SpaceGuard>{children}</SpaceGuard>;
}

// ─── Guarda de espaço (I-45) ──────────────────────────────────────────────────
// Navegação, não permissões: a RLS continua a decidir o acesso aos dados.
// 1. Rota de um espaço que o adulto não usa → o espaço dele, com mensagem.
// 2. Primeira página da sessão em "/" → o último espaço usado.
const ENTERED_KEY = "nexseed:espaco-entrada";

function SpaceGuard({ children }: { children: React.ReactNode }) {
  const spaces = useSpaces();
  const location = useLocation();
  // Páginas da equipa: comuns para quem é da equipa (I-45); espera pela resposta
  const team = useIsTeamAdmin();
  const teamRoute = isTeamRoute(location.pathname);
  if (spaces.loading || (teamRoute && team.isLoading)) return <AppLoader />;
  const redirect = redirectFor(location.pathname, spaces, { teamAdmin: team.isAdmin });
  if (redirect) return <Navigate to={redirect.to} replace state={{ spaceRedirect: redirect.reason }} />;
  let entered = true;
  try { entered = sessionStorage.getItem(ENTERED_KEY) === "1"; sessionStorage.setItem(ENTERED_KEY, "1"); } catch { /* sem armazenamento */ }
  if (!entered && location.pathname === "/" && entrySpace(spaces, spaces.lastSpace) === "financinhas") {
    return <Navigate to="/financinhas" replace />;
  }
  // T-32: segundo passo da equipa (só quando app_config.team_mfa_required)
  if (isMfaRoute(location.pathname)) return <TeamMfaGate>{children}</TeamMfaGate>;
  return <>{children}</>;
}

// ─── Rotas ────────────────────────────────────────────────────────────────────

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
});

function AppRoutes() {
  const { session, loading } = useAuth();
  if (loading) return <AppLoader />;

  return (
    <Suspense fallback={<AppLoader />}>
      <Routes>
        <Route path="/login"          element={session ? <Navigate to="/" replace /> : <LoginPage />} />
        <Route path="/privacidade"    element={<PrivacyPolicy />} />
        <Route path="/termos"         element={<TermsAndConditions />} />
        <Route path="/accept-invite"  element={<AcceptInvite />} />
        <Route path="/"               element={<ProtectedRoute><Index /></ProtectedRoute>} />
        <Route path="/weekly-planner" element={<ProtectedRoute><WeeklyPlanner /></ProtectedRoute>} />
        <Route path="/children"       element={<ProtectedRoute><Children /></ProtectedRoute>} />
        {/* P-46: as Áreas de Aprendizagem são agora a vista Áreas do Rumo do ano */}
        <Route path="/curriculum"     element={<LegacyAreasRedirect />} />
        <Route path="/activities"     element={<ProtectedRoute><Activities /></ProtectedRoute>} />
        <Route path="/creative-engine"element={<ProtectedRoute><CreativeEngine /></ProtectedRoute>} />
        <Route path="/projects"       element={<ProtectedRoute><Projects /></ProtectedRoute>} />
        <Route path="/financinhas"    element={<ProtectedRoute><Financinhas /></ProtectedRoute>} />
        <Route path="/financial-literacy" element={<Navigate to="/financinhas" replace />} />
        <Route path="/digital-literacy"   element={<ProtectedRoute><CutRoute><DigitalLiteracy /></CutRoute></ProtectedRoute>} />
        <Route path="/portfolio"      element={<ProtectedRoute><Portfolio /></ProtectedRoute>} />
        <Route path="/reports"        element={<ProtectedRoute><Reports /></ProtectedRoute>} />
        {/* R-19: relatório do período e projeto educativo para a escola (só a equipa, fase a) */}
        <Route path="/documentos-escola" element={<ProtectedRoute><SchoolDocuments /></ProtectedRoute>} />
        <Route path="/calendar"       element={<ProtectedRoute><CalendarPage /></ProtectedRoute>} />
        <Route path="/agenda/propor"    element={<ProtectedRoute><AgendaPropose /></ProtectedRoute>} />
        <Route path="/agenda/propostas" element={<ProtectedRoute><AgendaProposals /></ProtectedRoute>} />
        <Route path="/agenda/triagem"   element={<ProtectedRoute><AgendaTriage /></ProtectedRoute>} />
        <Route path="/settings"       element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
        <Route path="/metodologias"   element={<ProtectedRoute><Metodologias /></ProtectedRoute>} />
        {/* I-47: Direitos e deveres vive no espaço "Lei e escola" do Fórum */}
        <Route path="/direitos"       element={<ProtectedRoute><Direitos /></ProtectedRoute>} />
        <Route path="/forum"          element={<ProtectedRoute><Forum /></ProtectedRoute>} />
        <Route path="/forum/conversa/:id" element={<ProtectedRoute><ForumTopic /></ProtectedRoute>} />
        <Route path="/forum/moderacao"    element={<ProtectedRoute><ForumModeracao /></ProtectedRoute>} />
        <Route path="/learning-areas" element={<LegacyAreasRedirect />} />
        <Route path="/roteiro-anual"  element={<ProtectedRoute><RumoIndex /></ProtectedRoute>} />
        <Route path="/roteiro-anual/:vista" element={<ProtectedRoute><RumoDoAno /></ProtectedRoute>} />
        <Route path="/ajuda"          element={<ProtectedRoute><Manual /></ProtectedRoute>} />
        <Route path="/ajuda/:slug"    element={<ProtectedRoute><Manual /></ProtectedRoute>} />
        {/* CUI-01: Para ti (cuidar de quem cuida) */}
        <Route path="/para-ti"        element={<ProtectedRoute><ParaTi /></ProtectedRoute>} />
        <Route path="/para-ti/:percurso" element={<ProtectedRoute><ParaTi /></ProtectedRoute>} />
        <Route path="/para-ti/:percurso/:leitura" element={<ProtectedRoute><ParaTi /></ProtectedRoute>} />
        <Route path="/onboarding"     element={<ProtectedRoute><Onboarding /></ProtectedRoute>} />
        <Route path="/world-missions" element={<ProtectedRoute><WorldMissions /></ProtectedRoute>} />
        <Route path="/semana-da-crianca" element={<ProtectedRoute><ChildWeek /></ProtectedRoute>} />
        <Route path="/missoes/jardim" element={<ProtectedRoute><ChildGarden /></ProtectedRoute>} />
        <Route path="/extracurricular"element={<ProtectedRoute><Extracurricular /></ProtectedRoute>} />
        <Route path="/admin/feedback" element={<ProtectedRoute><AdminFeedback /></ProtectedRoute>} />
        {/* I-04: planos e pagamento (só a equipa enquanto billing_enabled = false) */}
        <Route path="/planos"         element={<ProtectedRoute><Planos /></ProtectedRoute>} />
        {/* I-51: programa de arranque (só a equipa) */}
        <Route path="/equipa/programa" element={<ProtectedRoute><EquipaPrograma /></ProtectedRoute>} />
        {/* I-53: feedback da Financinhas (só a equipa) */}
        <Route path="/equipa/financinhas" element={<ProtectedRoute><EquipaFinancinhas /></ProtectedRoute>} />
        {/* I-04: retenção das contas grátis em ensaio (só a equipa) */}
        <Route path="/equipa/retencao" element={<ProtectedRoute><EquipaRetencao /></ProtectedRoute>} />
        {/* I-58: funil até ao 1.º plano (só a equipa) */}
        <Route path="/equipa/funil" element={<ProtectedRoute><EquipaFunil /></ProtectedRoute>} />
        {/* I-57: códigos de origem por canal (só a equipa) */}
        <Route path="/equipa/codigos" element={<ProtectedRoute><EquipaCodigos /></ProtectedRoute>} />
        {/* I-56: CRM da equipa */}
        <Route path="/equipa/crm" element={<ProtectedRoute><CrmHoje /></ProtectedRoute>} />
        <Route path="/equipa/crm/quadro" element={<ProtectedRoute><CrmQuadro /></ProtectedRoute>} />
        <Route path="/equipa/crm/lista" element={<ProtectedRoute><CrmLista /></ProtectedRoute>} />
        <Route path="/equipa/crm/org/:id" element={<ProtectedRoute><CrmOrg /></ProtectedRoute>} />
        <Route path="/equipa/crm/definicoes" element={<ProtectedRoute><CrmDefinicoes /></ProtectedRoute>} />
        {/* I-55: atalhos curtos da navegação nova (levam aos endereços de sempre) */}
        {ALIASES.map((a) => <Route key={a} path={a} element={<ProtectedRoute><AliasRedirect /></ProtectedRoute>} />)}
        <Route path="*"               element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}

// ─── App ─────────────────────────────────────────────────────────────────────

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <BrowserRouter>
          <AuthProvider>
            <SpacesProvider>
            <TourProvider>
              <FeedbackProvider>
                <AppRoutes />
                <HelpMenu />
                <TourOverlay />
                <CookieBanner />
              </FeedbackProvider>
            </TourProvider>
            </SpacesProvider>
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
