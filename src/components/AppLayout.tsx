import { useEffect } from "react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { Sprout } from "lucide-react";
import { useLocation } from "react-router-dom";
import HelpLink from "@/components/HelpLink";
import { HELP_BY_ROUTE } from "@/lib/helpRoutes";
import { useSpaces } from "@/contexts/SpacesContext";
import { routeSpace } from "@/lib/spaces";
import FinancinhasLayout from "@/components/spaces/FinancinhasLayout";
import SpaceSwitcher from "@/components/spaces/SpaceSwitcher";
import SpaceNotice from "@/components/spaces/SpaceNotice";

interface AppLayoutProps {
  children: React.ReactNode;
}

const AppLayout = ({ children }: AppLayoutProps) => {
  const location = useLocation();
  const helpSlug = HELP_BY_ROUTE[location.pathname];
  const spaces = useSpaces();

  // Lembra que o último espaço foi a NexSeed (para a próxima entrada)
  useEffect(() => {
    if (spaces.nexseed && routeSpace(location.pathname) === "nexseed") spaces.rememberSpace("nexseed");
  }, [location.pathname, spaces.nexseed]); // eslint-disable-line react-hooks/exhaustive-deps

  // I-45: o espaço Financinhas tem invólucro próprio. Quem usa só a
  // Financinhas vê também as páginas comuns (crianças, definições, ajuda) nele;
  // quem usa as duas vê-o nas páginas da Financinhas e, nas comuns, quando o
  // último espaço usado foi a Financinhas
  const here = routeSpace(location.pathname);
  const inFinancinhas = !spaces.nexseed
    || (spaces.financinhas && (here === "financinhas" || (here === "common" && spaces.lastSpace === "financinhas")));
  if (!spaces.loading && inFinancinhas) return <FinancinhasLayout>{children}</FinancinhasLayout>;

  return (
    <SidebarProvider>
      <SpaceNotice />
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        <main className="flex-1 overflow-auto">
          <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur-md">
            <div className="flex h-14 items-center gap-4 px-6">
              <SidebarTrigger />
              <div className="flex-1" />
              <SpaceSwitcher />
              <div className="flex items-center gap-2">
                <div data-tour="header-ajuda" className="flex">
                  <HelpLink slug={helpSlug} />
                </div>
                <div className="h-8 w-8 rounded-full gradient-warmth flex items-center justify-center animate-pulse-soft">
                  <Sprout className="h-4 w-4 text-white" />
                </div>
              </div>
            </div>
          </header>
          <div className="p-6 lg:p-8 max-w-6xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
};

export default AppLayout;
