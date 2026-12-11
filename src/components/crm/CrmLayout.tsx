// I-56 · Moldura das páginas do CRM: separadores e o botão do registo rápido.
import { useState } from "react";
import { Navigate, NavLink } from "react-router-dom";
import { Loader2, Plus } from "lucide-react";
import AppLayout from "@/components/AppLayout";
import { useCrmEnabled } from "@/hooks/useCrm";
import QuickLog from "./QuickLog";

const TABS = [
  { to: "/equipa/crm", label: "Hoje", end: true },
  { to: "/equipa/crm/quadro", label: "Quadro" },
  { to: "/equipa/crm/lista", label: "Lista" },
  { to: "/equipa/crm/definicoes", label: "Definições" },
];

export default function CrmLayout({ title, children }: { title: string; children: React.ReactNode }) {
  const { enabled, loading } = useCrmEnabled();
  const [quick, setQuick] = useState(false);
  if (loading) return <AppLayout><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" aria-label="A carregar" /></AppLayout>;
  if (!enabled) return <Navigate to="/" replace />;
  return (
    <AppLayout>
      <div className="max-w-5xl space-y-5 pb-24">
        <div className="space-y-3">
          <h1 className="text-3xl font-heading font-bold">{title}</h1>
          <nav aria-label="CRM" className="flex flex-wrap gap-2">
            {TABS.map((t) => (
              <NavLink key={t.to} to={t.to} end={t.end}
                className={({ isActive }) => `rounded-full border px-3 py-1 text-sm ${isActive ? "bg-primary text-primary-foreground" : "hover:bg-accent"}`}>
                {t.label}
              </NavLink>
            ))}
          </nav>
        </div>
        {children}
      </div>
      <button
        onClick={() => setQuick(true)}
        className="fixed bottom-20 right-4 z-40 flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-primary-foreground shadow-lg"
        aria-label="Registar contacto"
      >
        <Plus className="h-5 w-5" aria-hidden /> Registar
      </button>
      <QuickLog open={quick} onOpenChange={setQuick} />
    </AppLayout>
  );
}
