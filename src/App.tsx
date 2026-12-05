import React, { Suspense, Component } from "react";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SpacesProvider, useSpaces } from "@/contexts/SpacesContext";
import { entrySpace, redirectFor } from "@/lib/spaces";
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

// ─── Lazy imports — cada rota só carrega quando visitada ─────────────────────
const LoginPage         = React.lazy(() => import("./pages/LoginPage"));
const WeeklyPlanner     = React.lazy(() => import("./pages/WeeklyPlanner"));
const Index             = React.lazy(() => import("./pages/Index"));
const Children          = React.lazy(() => import("./pages/Children"));
const Activities        = React.lazy(() => import("./pages/Activities"));
const Projects          = React.lazy(() => import("./pages/Projects"));
const Portfolio         = React.lazy(() => import("./pages/Portfolio"));
const Reports           = React.lazy(() => import("./pages/Reports"));
const CalendarPage      = React.lazy(() => import("./pages/CalendarPage"));
const AgendaPropose     = React.lazy(() => import("./pages/AgendaPropose"));
const AgendaProposals   = React.lazy(() => import("./pages/AgendaProposals"));
const AgendaTriage      = React.lazy(() => import("./pages/AgendaTriage"));
const SettingsPage      = React.lazy(() => import("./pages/SettingsPage"));
const CreativeEngine    = React.lazy(() => import("./pages/CreativeEngine"));
const Financinhas = React.lazy(() => import("./pages/Financinhas"));
const DigitalLiteracy   = React.lazy(() => import("./pages/DigitalLiteracy"));
const WorldMissions     = React.lazy(() => import("./pages/WorldMissions"));
const ChildWeek         = React.lazy(() => import("./pages/ChildWeek"));
const Extracurricular   = React.lazy(() => import("./pages/Extracurricular"));
const AcceptInvite      = React.lazy(() => import("./pages/AcceptInvite"));
const Metodologias      = React.lazy(() => import("./pages/Metodologias"));
const Direitos          = React.lazy(() => import("./pages/Direitos"));
const RumoDoAno         = React.lazy(() => import("./pages/RumoDoAno"));
const RumoIndex         = React.lazy(() => import("./pages/RumoDoAno").then((m) => ({ default: m.RumoIndex })));
const LegacyAreasRedirect = React.lazy(() => import("./pages/RumoDoAno").then((m) => ({ default: m.LegacyAreasRedirect })));
const Manual            = React.lazy(() => import("./pages/Manual"));
const Onboarding        = React.lazy(() => import("./pages/Onboarding"));
const PrivacyPolicy     = React.lazy(() => import("./pages/PrivacyPolicy"));
const AdminFeedback     = React.lazy(() => import("./pages/AdminFeedback"));
const TermsAndConditions = React.lazy(() => import("./pages/TermsAndConditions"));
const NotFound          = React.lazy(() => import("./pages/NotFound"));

// ─── Error Boundary ───────────────────────────────────────────────────────────
// Apanha erros de runtime que não são tratados localmente e apresenta um ecrã
// de recuperação em vez de um blank screen.

interface EBState { hasError: boolean; message: string }

class ErrorBoundary extends Component<{ children: React.ReactNode }, EBState> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error: Error): EBState {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    // Ponto central para integrar logging futuro (ex: Sentry)
    console.error("[NexSeed ErrorBoundary]", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-screen items-center justify-center bg-background px-4">
          <div className="max-w-sm w-full text-center space-y-4">
            <AlertTriangle className="h-12 w-12 text-destructive mx-auto" />
            <h1 className="text-xl font-heading font-bold">Algo correu mal</h1>
            <p className="text-sm text-muted-foreground">
              {this.state.message || "Ocorreu um erro inesperado."}
            </p>
            <div className="flex gap-2 justify-center">
              <Button
                variant="outline"
                onClick={() => this.setState({ hasError: false, message: "" })}
              >
                Tentar novamente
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

// ─── Rota protegida ───────────────────────────────────────────────────────────

// Rotas acessíveis mesmo com o onboarding por concluir (o próprio wizard e o manual).
const onboardingExempt = (path: string) =>
  path === "/onboarding" || path === "/ajuda" || path.startsWith("/ajuda/");

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { session, family, loading } = useAuth();
  const location = useLocation();
  if (loading) return <AppLoader />;
  if (!session) return <Navigate to="/login" replace />;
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
  if (spaces.loading) return <AppLoader />;
  const redirect = redirectFor(location.pathname, spaces);
  if (redirect) return <Navigate to={redirect.to} replace state={{ spaceRedirect: redirect.reason }} />;
  let entered = true;
  try { entered = sessionStorage.getItem(ENTERED_KEY) === "1"; sessionStorage.setItem(ENTERED_KEY, "1"); } catch { /* sem armazenamento */ }
  if (!entered && location.pathname === "/" && entrySpace(spaces, spaces.lastSpace) === "financinhas") {
    return <Navigate to="/financinhas" replace />;
  }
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
        <Route path="/digital-literacy"   element={<ProtectedRoute><DigitalLiteracy /></ProtectedRoute>} />
        <Route path="/portfolio"      element={<ProtectedRoute><Portfolio /></ProtectedRoute>} />
        <Route path="/reports"        element={<ProtectedRoute><Reports /></ProtectedRoute>} />
        <Route path="/calendar"       element={<ProtectedRoute><CalendarPage /></ProtectedRoute>} />
        <Route path="/agenda/propor"    element={<ProtectedRoute><AgendaPropose /></ProtectedRoute>} />
        <Route path="/agenda/propostas" element={<ProtectedRoute><AgendaProposals /></ProtectedRoute>} />
        <Route path="/agenda/triagem"   element={<ProtectedRoute><AgendaTriage /></ProtectedRoute>} />
        <Route path="/settings"       element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
        <Route path="/metodologias"   element={<ProtectedRoute><Metodologias /></ProtectedRoute>} />
        <Route path="/direitos"       element={<ProtectedRoute><Direitos /></ProtectedRoute>} />
        <Route path="/learning-areas" element={<LegacyAreasRedirect />} />
        <Route path="/roteiro-anual"  element={<ProtectedRoute><RumoIndex /></ProtectedRoute>} />
        <Route path="/roteiro-anual/:vista" element={<ProtectedRoute><RumoDoAno /></ProtectedRoute>} />
        <Route path="/ajuda"          element={<ProtectedRoute><Manual /></ProtectedRoute>} />
        <Route path="/ajuda/:slug"    element={<ProtectedRoute><Manual /></ProtectedRoute>} />
        <Route path="/onboarding"     element={<ProtectedRoute><Onboarding /></ProtectedRoute>} />
        <Route path="/world-missions" element={<ProtectedRoute><WorldMissions /></ProtectedRoute>} />
        <Route path="/semana-da-crianca" element={<ProtectedRoute><ChildWeek /></ProtectedRoute>} />
        <Route path="/extracurricular"element={<ProtectedRoute><Extracurricular /></ProtectedRoute>} />
        <Route path="/admin/feedback" element={<ProtectedRoute><AdminFeedback /></ProtectedRoute>} />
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
