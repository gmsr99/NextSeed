// I-45: o espaço Financinhas, com aspeto próprio (cores e logótipo do kit),
// tipografia e componentes base da NexSeed. Menu só com o que serve a
// Financinhas e o que é comum (crianças, ajuda, definições). Fica fora do
// núcleo (src/lib/financinhas), que não sabe em que app vive (D-030).
import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { HelpCircle, LogOut, Menu, PiggyBank, Settings, Users } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/contexts/AuthContext";
import { useSpaces } from "@/contexts/SpacesContext";
import { FIN_BRAND } from "@/lib/financinhas/brand";
import { routeSpace } from "@/lib/spaces";
import { cn } from "@/lib/utils";
import FinancinhasLogo from "./FinancinhasLogo";
import SpaceSwitcher from "./SpaceSwitcher";
import SpaceNotice from "./SpaceNotice";

const NAV = [
  { to: "/financinhas", label: "Financinhas", icon: PiggyBank },
  { to: "/children", label: "Crianças", icon: Users },
  { to: "/ajuda/financinhas", label: "Ajuda", icon: HelpCircle },
  { to: "/settings", label: "Definições", icon: Settings },
];

function NavItems({ onClick }: { onClick?: () => void }) {
  return (
    <>
      {NAV.map((n) => (
        <NavLink
          key={n.to} to={n.to} onClick={onClick} end={n.to === "/financinhas"}
          className={({ isActive }) => cn(
            "flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E9C99]",
            isActive ? "bg-[#0E9C99]/10 text-[#0E9C99]" : "text-[#7C7490] hover:text-[#332C43] hover:bg-black/5",
          )}
        >
          <n.icon className="h-4 w-4" aria-hidden />
          {n.label}
        </NavLink>
      ))}
    </>
  );
}

export default function FinancinhasLayout({ children }: { children: React.ReactNode }) {
  const { signOut } = useAuth();
  const s = useSpaces();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);

  // Cor principal da Financinhas (verde-azulado do kit) em toda a página,
  // incluindo janelas e avisos, enquanto o espaço está aberto
  useEffect(() => {
    const root = document.documentElement;
    const vars: Record<string, string> = { "--primary": "179 84% 33%", "--primary-foreground": "0 0% 100%", "--ring": "179 84% 33%" };
    for (const [k, v] of Object.entries(vars)) root.style.setProperty(k, v);
    return () => { for (const k of Object.keys(vars)) root.style.removeProperty(k); };
  }, []);

  // Lembra que o último espaço foi a Financinhas (para a próxima entrada)
  useEffect(() => {
    if (routeSpace(pathname) === "financinhas") s.rememberSpace("financinhas");
  }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="min-h-screen" style={{ backgroundColor: FIN_BRAND.bg, color: FIN_BRAND.ink }}>
      <SpaceNotice />
      <header className="sticky top-0 z-20 border-b backdrop-blur-md" style={{ borderColor: FIN_BRAND.line, backgroundColor: `${FIN_BRAND.bg}E6` }}>
        <div className="mx-auto flex h-16 max-w-5xl items-center gap-3 px-4">
          <Link to="/financinhas" className="shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0E9C99]">
            <FinancinhasLogo />
          </Link>
          <nav aria-label="Financinhas" className="ml-4 hidden items-center gap-1 md:flex">
            <NavItems />
          </nav>
          <div className="flex-1" />
          <div className="hidden sm:block"><SpaceSwitcher tone="financinhas" /></div>
          <button
            type="button" onClick={signOut} aria-label="Sair da conta"
            className="hidden rounded-full p-2 text-[#7C7490] hover:bg-black/5 hover:text-[#332C43] md:inline-flex"
          >
            <LogOut className="h-4 w-4" />
          </button>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <button type="button" aria-label="Abrir o menu" className="rounded-full p-2 hover:bg-black/5 md:hidden">
                <Menu className="h-5 w-5" />
              </button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72" style={{ backgroundColor: FIN_BRAND.bg }}>
              <SheetTitle className="mb-4"><FinancinhasLogo /></SheetTitle>
              <nav aria-label="Financinhas" className="flex flex-col gap-1">
                <NavItems onClick={() => setOpen(false)} />
                <button type="button" onClick={signOut} className="mt-2 flex items-center gap-2 rounded-full px-3 py-2 text-left text-sm text-[#7C7490] hover:bg-black/5">
                  <LogOut className="h-4 w-4" aria-hidden /> Sair da conta
                </button>
              </nav>
              <div className="mt-6 sm:hidden"><SpaceSwitcher tone="financinhas" /></div>
            </SheetContent>
          </Sheet>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6 lg:py-8">{children}</main>
      <footer className="mx-auto max-w-5xl px-4 pb-8 text-xs" style={{ color: FIN_BRAND.mute }}>
        Financinhas · da NexSeed
      </footer>
    </div>
  );
}
