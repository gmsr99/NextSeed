// T-32 · Verificação em dois passos (TOTP), em Definições. Para todas as
// contas; obrigatória para a equipa quando a regra estiver ligada (059).
import { useState } from "react";
import { KeyRound, Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { cleanTotpCode } from "@/lib/mfa";
import { useInvalidateMfa, useMfaState } from "@/hooks/useMfa";

interface Pending { factorId: string; qr: string; secret: string }

export default function TwoFactorCard() {
  const mfa = useMfaState();
  const invalidate = useInvalidateMfa();
  const [pending, setPending] = useState<Pending | null>(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmOff, setConfirmOff] = useState<string | null>(null);

  if (mfa.isLoading || mfa.isError) return null;
  const factors = mfa.data?.factors ?? [];
  const on = factors.length > 0;

  async function start() {
    setBusy(true); setError(null);
    try {
      // Limpa tentativas antigas por acabar (ficam "unverified")
      const { data: list } = await supabase.auth.mfa.listFactors();
      for (const f of list?.all ?? []) {
        if (f.status !== "verified" && f.factor_type === "totp") await supabase.auth.mfa.unenroll({ factorId: f.id });
      }
      const { data, error } = await supabase.auth.mfa.enroll({ factorType: "totp", friendlyName: `NexSeed ${new Date().toISOString().slice(0, 10)}` });
      if (error || !data) throw error ?? new Error("sem dados");
      setPending({ factorId: data.id, qr: data.totp.qr_code, secret: data.totp.secret });
      setCode("");
    } catch {
      setError("Não foi possível começar agora. Tenta outra vez daqui a pouco.");
    } finally {
      setBusy(false);
    }
  }

  async function confirm() {
    if (!pending) return;
    const clean = cleanTotpCode(code);
    if (!clean) { setError("O código tem 6 algarismos."); return; }
    setBusy(true); setError(null);
    const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: pending.factorId, code: clean });
    setBusy(false);
    if (error) { setError("Esse código não serviu. Confirma a hora do telemóvel e usa o código que está a aparecer agora."); return; }
    setPending(null);
    invalidate();
  }

  async function turnOff(factorId: string) {
    setBusy(true); setError(null);
    const { error } = await supabase.auth.mfa.unenroll({ factorId });
    setBusy(false);
    setConfirmOff(null);
    if (error) {
      setError("Para desligar, entra primeiro com o código da app (sai e volta a entrar) e tenta outra vez.");
      return;
    }
    invalidate();
  }

  return (
    <section className="rounded-2xl border bg-card p-6 space-y-3" aria-labelledby="dois-passos-titulo">
      <div className="flex items-center gap-2">
        <KeyRound className="h-5 w-5 text-muted-foreground" aria-hidden />
        <h2 id="dois-passos-titulo" className="text-lg font-semibold">Verificação em dois passos</h2>
      </div>
      <p className="text-sm text-muted-foreground">
        Além da palavra-passe, pedimos um código de 6 algarismos de uma app no telemóvel (por exemplo, Google Authenticator,
        Microsoft Authenticator ou 1Password). Se alguém souber a tua palavra-passe, continua sem conseguir entrar.
      </p>

      {on && !pending && (
        <div className="space-y-2">
          <p className="text-sm font-medium text-primary">Está ligada nesta conta.</p>
          {factors.map((f) => (
            <div key={f.id} className="flex items-center justify-between gap-3 rounded-lg border px-4 py-2.5 text-sm">
              <span>{f.friendly_name || "App de códigos"}</span>
              {confirmOff === f.id ? (
                <span className="flex gap-2">
                  <button className="rounded-lg bg-destructive px-3 py-1 text-destructive-foreground disabled:opacity-50" disabled={busy} onClick={() => turnOff(f.id)}>Desligar</button>
                  <button className="rounded-lg border px-3 py-1" onClick={() => setConfirmOff(null)}>Cancelar</button>
                </span>
              ) : (
                <button className="text-sm text-muted-foreground underline" onClick={() => setConfirmOff(f.id)}>Desligar</button>
              )}
            </div>
          ))}
        </div>
      )}

      {!on && !pending && (
        <button
          onClick={start}
          disabled={busy}
          className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-accent transition-colors disabled:opacity-50"
        >
          {busy ? <Loader2 className="inline h-4 w-4 animate-spin" aria-hidden /> : "Ligar a verificação em dois passos"}
        </button>
      )}

      {pending && (
        <div className="space-y-3 rounded-lg border p-4">
          <ol className="list-decimal pl-5 text-sm space-y-1">
            <li>Abre a app de códigos no telemóvel e escolhe acrescentar uma conta.</li>
            <li>Lê este código QR com a câmara da app.</li>
            <li>Escreve aqui o código de 6 algarismos que aparece na app.</li>
          </ol>
          <img src={pending.qr} alt="Código QR para a app de códigos" className="h-44 w-44 rounded bg-white p-2" />
          <details className="text-sm">
            <summary className="cursor-pointer text-muted-foreground">Não consigo ler o QR</summary>
            <p className="mt-1">Escreve esta chave na app: <code className="break-all select-all">{pending.secret}</code></p>
          </details>
          <label className="block text-sm font-medium" htmlFor="dois-passos-codigo">Código da app</label>
          <input
            id="dois-passos-codigo"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={7}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") void confirm(); }}
            className="w-40 rounded-lg border px-3 py-2 text-lg tracking-widest"
          />
          <div className="flex gap-2">
            <button onClick={confirm} disabled={busy} className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50">
              {busy ? "A confirmar…" : "Confirmar"}
            </button>
            <button onClick={() => { setPending(null); setError(null); }} className="rounded-lg border px-4 py-2 text-sm">Cancelar</button>
          </div>
        </div>
      )}

      {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
    </section>
  );
}
