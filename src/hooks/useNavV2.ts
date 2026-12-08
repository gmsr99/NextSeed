// I-55 · A navegação nova está ligada para esta pessoa? (flag nav_v2)
// Hoje: só a equipa, com a opção de voltar à antiga em Definições.
import { useCallback, useEffect, useState } from "react";
import { useIsTeamAdmin } from "@/hooks/useIsTeamAdmin";
import { NAV_PREF_KEY, NAV_V2_FAMILIAS, navV2Enabled } from "@/lib/navV2";

const EVENT = "nexseed:navegacao-mudou";

function readPref(): string | null {
  try { return localStorage.getItem(NAV_PREF_KEY); } catch { return null; }
}

export function useNavV2() {
  const { isAdmin, isLoading } = useIsTeamAdmin();
  const [pref, setPrefState] = useState<string | null>(readPref);
  useEffect(() => {
    const on = () => setPrefState(readPref());
    window.addEventListener(EVENT, on);
    window.addEventListener("storage", on);
    return () => { window.removeEventListener(EVENT, on); window.removeEventListener("storage", on); };
  }, []);
  const setPref = useCallback((v: "v1" | "v2") => {
    try { localStorage.setItem(NAV_PREF_KEY, v); } catch { /* sem armazenamento */ }
    window.dispatchEvent(new Event(EVENT));
  }, []);
  return {
    /** Enquanto não se sabe se é da equipa, mostra a antiga (nunca pisca a nova a uma família) */
    enabled: !isLoading && navV2Enabled(isAdmin, pref),
    /** Já se sabe qual é a navegação (a visita de boas-vindas espera por isto) */
    ready: !isLoading,
    /** A pessoa pode escolher (só a equipa, enquanto a flag estiver fechada às famílias) */
    canChoose: isAdmin && !NAV_V2_FAMILIAS,
    pref,
    setPref,
  };
}
