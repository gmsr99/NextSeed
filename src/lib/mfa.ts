// T-32 · Verificação em dois passos (TOTP). Regras puras, sem rede (testadas
// no vitest). A app usa o Supabase Auth (supabase.auth.mfa).
//
// - Disponível para todos em Definições.
// - Obrigatória para as páginas da equipa e para a moderação do Fórum quando
//   app_config.team_mfa_required = true (migração 059). A BD também o exige:
//   is_team_admin() só passa com uma sessão aal2.

/** Páginas que pedem o segundo passo quando a regra da equipa está ligada */
export const MFA_ROUTES = ["/equipa", "/admin", "/agenda/triagem", "/forum/moderacao"];

export function isMfaRoute(pathname: string): boolean {
  return MFA_ROUTES.some((r) => pathname === r || pathname.startsWith(r + "/"));
}

export type MfaGate = "ok" | "verify" | "enroll";

/**
 * O que mostrar numa página da equipa.
 *   ok      segue (regra desligada, não é da equipa, ou já fez o segundo passo)
 *   verify  tem a app de códigos configurada: pede o código
 *   enroll  ainda não configurou: explica e leva às Definições
 */
export function mfaGate(o: { required: boolean; isTeam: boolean; currentLevel: string | null; hasVerifiedFactor: boolean }): MfaGate {
  if (!o.required || !o.isTeam) return "ok";
  if (o.currentLevel === "aal2") return "ok";
  return o.hasVerifiedFactor ? "verify" : "enroll";
}

/** Um código TOTP tem 6 algarismos (aceita espaços pelo meio, como se copia da app). */
export function cleanTotpCode(raw: string): string | null {
  const digits = raw.replace(/\s+/g, "");
  return /^\d{6}$/.test(digits) ? digits : null;
}
