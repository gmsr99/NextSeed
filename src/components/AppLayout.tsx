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
import NavV2Sidebar from "@/components/nav/NavV2Sidebar";
import MobileTabBar from "@/components/nav/MobileTabBar";
import ProfileMenu from "@/components/nav/ProfileMenu";
import SectionTabs from "@/components/nav/SectionTabs";
import NexSeedLogo from "@/components/NexSeedLogo";
import { useNavV2 } from "@/hooks/useNavV2";
import { setTourNavVersion } from "@/lib/tours";

interface AppLayoutProps {
  children: React.ReactNode;
}

const AppLayout = ({ children }: AppLayoutProps) => {
  const location = useLocation();
  const helpSlug = helpSlugFor(location.pathname, "nexseed");
  const spaces = useSpaces();
  const { isAdmin: teamAdmin } = useIsTeamAdmin();
  const nav = useNavV2();
  setTourNavVersion(nav.enabled ? "v2" : "v1");
  // A barra de baixo só existe no invólucro da NexSeed (a Financinhas tem o seu)
  const finShell = !spaces.loading && shellFor(location.pathname, spaces, spaces.lastSpace, { teamAdmin }) === "financinhas";
  useEffect(() => {
    document.documentElement.dataset.nav = nav.enabled && !finShell ? "v2" : "v1";
  }, [nav.enabled, finShell]);

  // Lembra que o último espaço foi a NexSeed (para a próxima entrada)
  useEffect(() => {
    if (spaces.nexseed && routeSpace(location.pathname, { teamAdmin }) === "nexseed") spaces.rememberSpace("nexseed");
  }, [location.pathname, spaces.nexseed, teamAdmin]); // eslint-disable-line react-hooks/exhaustive-deps

  // I-45: o espaço Financinhas tem invólucro próprio (regra em shellFor)
  const shell = shellFor(location.pathname, spaces, spaces.lastSpace, { teamAdmin });
  if (!spaces.loading && shell === "financinhas") {
    return <FinancinhasLayout>{children}</FinancinhasLayout>;
  }

  // I-55: navegação essencial (flag nav_v2: hoje só a equipa)
  if (nav.enabled) {
    return (
      <ShellContext.Provider value="nexseed">
        <SpaceNotice />
        <div className="flex min-h-screen w-full">
          <NavV2Sidebar />
          <main className="min-w-0 flex-1 pb-20 md:pb-0">
            <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur-md">
              <div className="flex h-14 items-center gap-3 px-4 md:px-6">
                <div className="md:hidden"><NexSeedLogo collapsed /></div>
                <div className="flex-1" />
                <SpaceSwitcher />
                <div data-tour="header-ajuda" className="flex">
                  <HelpLink slug={helpSlug} />
                </div>
                <div className="md:hidden"><ProfileMenu compact withParaTi /></div>
              </div>
            </header>
            <div className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8">
              <SectionTabs />
              {children}
            </div>
          </main>
          <MobileTabBar />
        </div>
      </ShellContext.Provider>
    );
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
