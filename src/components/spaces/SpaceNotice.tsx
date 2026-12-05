// I-45: mensagem curta quando a guarda de navegação muda de espaço.
import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";

export type SpaceRedirectState = { spaceRedirect?: "sem_nexseed" | "sem_financinhas" };

export default function SpaceNotice() {
  const location = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();
  const reason = (location.state as SpaceRedirectState | null)?.spaceRedirect;
  useEffect(() => {
    if (!reason) return;
    toast({
      title: reason === "sem_nexseed" ? "Essa página é da NexSeed" : "A Financinhas não está ligada",
      description: reason === "sem_nexseed"
        ? "Trouxemos-vos para a Financinhas. Para usar também a NexSeed, juntem-na em Definições › O que uso na app."
        : "Para a usar, liguem-na em Definições › O que uso na app.",
    });
    navigate(location.pathname + location.search, { replace: true, state: null });
  }, [reason]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
