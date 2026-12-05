// I-45: seletor de espaço (só para quem usa as duas). Lembra o último espaço.
import { useNavigate, useLocation } from "react-router-dom";
import InfoTip from "@/components/InfoTip";
import { useSpaces } from "@/contexts/SpacesContext";
import { useCurrentShell } from "@/contexts/shell";
import { routeSpace, SPACE_HOME, SPACE_LABEL, SPACES, type Space } from "@/lib/spaces";
import { cn } from "@/lib/utils";

export default function SpaceSwitcher({ tone = "nexseed" }: { tone?: Space }) {
  const s = useSpaces();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const current = useCurrentShell();
  if (!s.both) return null;
  const here = routeSpace(pathname);

  const go = (space: Space) => {
    s.rememberSpace(space);
    if (space !== here) navigate(SPACE_HOME[space]);
  };

  return (
    <div className="flex items-center gap-1">
      <div role="group" aria-label="Espaço da app" className={cn("inline-flex rounded-full border p-0.5 text-sm", tone === "financinhas" ? "border-[#E6DFD2] bg-white" : "bg-muted/60")}>
        {SPACES.map((space) => (
          <button
            key={space} type="button" aria-pressed={current === space} onClick={() => go(space)}
            className={cn(
              "rounded-full px-3 py-1 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              current === space
                ? space === "financinhas" ? "bg-[#0E9C99] text-white" : "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {SPACE_LABEL[space]}
          </button>
        ))}
      </div>
      <InfoTip label="Espaço da app">
        Usam as duas: passem de uma para a outra aqui. A app abre na última que usaram. Mudem o que veem em Definições › O que uso na app.
      </InfoTip>
    </div>
  );
}
