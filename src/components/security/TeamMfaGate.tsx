// T-32 · Porta das páginas da equipa e da moderação do Fórum: quando
// app_config.team_mfa_required está ligada, quem é da equipa tem de fazer o
// segundo passo (aal2). A BD exige o mesmo (is_team_admin(), migração 059).
import { useState } from "react";
import { Link } from "react-router-dom";
import { KeyRound, Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { cleanTotpCode, mfaGate } from "@/lib/mfa";
import { useInvalidateMfa, useMfaState, useTeamMfaRequired } from "@/hooks/useMfa";
import { useIsTeamAdmin } from "@/hooks/useIsTeamAdmin";
import { useQueryClient } from "@tanstack/react-query";

const Loading = () => (
  <div className="flex min-h-[40vh] items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" aria-label="A carregar" /></div>
);

export default function TeamMfaGate({ children }: { children: React.ReactNode }) {
  const required = useTeamMfaRequired();
  const team = useIsTeamAdmin();
  const mfa = useMfaState();
  if (required.isLoading || team.isLoading || (required.data && mfa.isLoading)) return <Loading />;
  const gate = mfaGate({
    required: !!required.data,
    isTeam: team.isAdmin,
    currentLevel: mfa.data?.currentLevel ?? null,
    hasVerifiedFactor: (mfa.data?.factors.length ?? 0) > 0,
  });
  if (gate === "ok") return <>{children}</>;
  return <MfaPrompt gate={gate} factorId={mfa.data?.factors[0]?.id ?? null} />;
}

function MfaPrompt({ gate, factorId }: { gate: "verify" | "enroll"; factorId: string | null }) {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const invalidate = useInvalidateMfa();
  const qc = useQueryClient();

  async function verify() {
    const clean = cleanTotpCode(code);
    if (!clean || !factorId) { setError("O código tem 6 algarismos."); return; }
    setBusy(true); setError(null);
    const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId, code: clean });
    setBusy(false);
    if (error) { setError("Esse código não serviu. Usa o código que está a aparecer agora na app."); return; }
    invalidate();
    // As permissões da equipa dependem da sessão nova (aal2)
    void qc.invalidateQueries();
  }

  return (
    <main className="mx-auto max-w-md p-6">
      <section className="rounded-2xl border bg-card p-6 space-y-3" aria-labelledby="mfa-gate-titulo">
        <div className="flex items-center gap-2">
          <KeyRound className="h-5 w-5 text-muted-foreground" aria-hidden />
          <h1 id="mfa-gate-titulo" className="text-lg font-semibold">Segundo passo da equipa</h1>
        </div>
        {gate === "enroll" ? (
          <>
            <p className="text-sm text-muted-foreground">
              As páginas da equipa mostram dados de várias famílias. Para as abrir, liga primeiro a verificação em dois passos.
            </p>
            <Link to="/settings" className="inline-block rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
              Ir para as Definições
            </Link>
          </>
        ) : (
          <>
            <label htmlFor="mfa-gate-codigo" className="block text-sm">Escreve o código de 6 algarismos da tua app de códigos.</label>
            <input
              id="mfa-gate-codigo"
              autoFocus
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={7}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") void verify(); }}
              className="w-40 rounded-lg border px-3 py-2 text-lg tracking-widest"
            />
            <div>
              <button onClick={verify} disabled={busy} className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50">
                {busy ? "A confirmar…" : "Continuar"}
              </button>
            </div>
          </>
        )}
        {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
      </section>
    </main>
  );
}
