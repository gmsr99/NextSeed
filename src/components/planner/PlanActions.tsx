import { ChevronLeft, Loader2, Download, Mail, CheckCircle2, Printer, MoreHorizontal, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import InfoTip from "@/components/InfoTip";

interface PlanActionsProps {
  planId: string | null;
  /** M2 (noite 4): há alterações por guardar (plano novo ou atividades trocadas) */
  unsaved?: boolean;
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

/**
 * Ações do plano (M2, noite 4): um só botão principal, o passo que falta.
 * Por guardar → "Guardar plano"; guardado → "Enviar por email". Os PDF ficam
 * sempre à vista (secundário); o resto vai para "Mais".
 */
export function PlanActions({
  planId,
  unsaved,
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
  const needsSave = unsaved ?? !planId;
  const saveLabel = planId ? "Guardar alterações" : "Guardar plano";

  const emailContent = (
    <>
      {sending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : sent ? <CheckCircle2 className="h-4 w-4" aria-hidden /> : <Mail className="h-4 w-4" aria-hidden />}
      {sending ? "A enviar…" : sent ? "Email enviado" : "Enviar por email"}
    </>
  );

  return (
    <div className="space-y-3">
      <Button variant="ghost" size="sm" onClick={onBack} className="-ml-2 gap-1.5 text-muted-foreground" data-tour="plano-editar">
        <ChevronLeft className="h-4 w-4" aria-hidden /> {planId ? "Ajustar e gerar de novo" : "Voltar ao formulário"}
      </Button>
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center" data-tour="plano-acoes">
        {needsSave ? (
          <Button onClick={onSave} disabled={saving} className="gap-2">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Save className="h-4 w-4" aria-hidden />}
            {saving ? "A guardar…" : saveLabel}
          </Button>
        ) : (
          <Button onClick={onSendEmail} disabled={sending || sent} className="gap-2">
            {emailContent}
          </Button>
        )}
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={onDownload} className="flex-1 gap-2 sm:flex-none">
            <Download className="h-4 w-4" aria-hidden /> Descarregar PDFs
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-1.5" aria-label="Mais ações do plano">
                <MoreHorizontal className="h-4 w-4" aria-hidden /> Mais
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {onDownloadCompact && (
                <DropdownMenuItem onSelect={onDownloadCompact} className="gap-2">
                  <Printer className="h-4 w-4" aria-hidden /> Folha para imprimir
                </DropdownMenuItem>
              )}
              {needsSave && (
                <DropdownMenuItem onSelect={onSendEmail} disabled={sending || sent} className="gap-2">
                  {emailContent}
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
          <InfoTip label="O que vai nos PDF">
            Horário, guia de atividades, mapa de cada criança, folha da semana{financinhas ? ", Financinhas (se houver aula)" : ""} e leitura. O email leva os mesmos PDF e vai para quem faz parte da família{!planId ? "; enviar também guarda o plano" : ""}.
          </InfoTip>
        </div>
      </div>
    </div>
  );
}
