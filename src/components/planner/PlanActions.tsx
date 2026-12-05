import { ChevronLeft, Loader2, Download, Mail, CheckCircle2, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import InfoTip from "@/components/InfoTip";

interface PlanActionsProps {
  planId: string | null;
  saving: boolean;
  sending: boolean;
  sent: boolean;
  onBack: () => void;
  onSave: () => void;
  onDownload: () => void;
  /** R-07: folha compacta para imprimir */
  onDownloadCompact?: () => void;
  /** I-45: a Financinhas está nos espaços do adulto */
  financinhas?: boolean;
  onSendEmail: () => void;
}

export function PlanActions({
  planId,
  saving,
  sending,
  sent,
  onBack,
  onSave,
  onDownload,
  onDownloadCompact,
  financinhas = false,
  onSendEmail,
}: PlanActionsProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button variant="outline" size="sm" onClick={onBack} className="gap-2" data-tour="plano-editar">
        <ChevronLeft className="h-4 w-4" /> {planId ? "Regenerar" : "Editar"}
      </Button>
      <div className="flex-1" />
      <div className="flex flex-wrap items-center gap-3" data-tour="plano-acoes">
        <Button variant="outline" onClick={onSave} disabled={saving} className="gap-2">
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          {planId ? "Atualizar" : "Guardar"}
        </Button>
        <Button variant="outline" onClick={onDownload} className="gap-2">
          <Download className="h-4 w-4" /> Descarregar PDFs
        </Button>
        {onDownloadCompact && (
          <Button variant="outline" onClick={onDownloadCompact} className="gap-2">
            <Printer className="h-4 w-4" /> Folha para imprimir
          </Button>
        )}
        <Button onClick={onSendEmail} disabled={sending || sent} className="gap-2">
          {sending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : sent ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <Mail className="h-4 w-4" />
          )}
          {sent ? "Email enviado!" : "Enviar por Email"}
        </Button>
        <InfoTip label="O que vai nos PDF">Horário, guia de atividades, mapa de cada criança, folha da semana{financinhas ? ", Financinhas (se houver aula)" : ""} e leitura. O email vai para quem faz parte da família.</InfoTip>
      </div>
    </div>
  );
}
