import { useEffect } from "react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { Sprout } from "lucide-react";
import { useLocation } from "react-router-dom";
import HelpLink from "@/components/HelpLink";
import { helpSlugFor } from "@/lib/helpRoutes";
import { useSpaces } from "@/contexts/SpacesContext";
import { routeSpace, shellFor } from "@/lib/spaces";
import { ShellContext } from "@/contexts/shell";
import { useIsTeamAdmin } from "@/hooks/useIsTeamAdmin";
import FinancinhasLayout from "@/components/spaces/FinancinhasLayout";
import SpaceSwitcher from "@/components/spaces/SpaceSwitcher";
import SpaceNotice from "@/components/spaces/SpaceNotice";

interface AppLayoutProps {
  children: React.ReactNode;
}

const AppLayout = ({ children }: AppLayoutProps) => {
  const location = useLocation();
  const helpSlug = helpSlugFor(location.pathname, "nexseed");
  const spaces = useSpaces();
  const { isAdmin: teamAdmin } = useIsTeamAdmin();

  // Lembra que o último espaço foi a NexSeed (para a próxima entrada)
  useEffect(() => {
    if (spaces.nexseed && routeSpace(location.pathname, { teamAdmin }) === "nexseed") spaces.rememberSpace("nexseed");
  }, [location.pathname, spaces.nexseed, teamAdmin]); // eslint-disable-line react-hooks/exhaustive-deps

  // I-45: o espaço Financinhas tem invólucro próprio (regra em shellFor)
  const shell = shellFor(location.pathname, spaces, spaces.lastSpace, { teamAdmin });
  if (!spaces.loading && shell === "financinhas") {
    return <FinancinhasLayout>{children}</FinancinhasLayout>;
  }

  return (
    <ShellContext.Provider value="nexseed">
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
    </ShellContext.Provider>
  );
};

export default AppLayout;
