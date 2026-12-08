// I-52 · Endereço privado da agenda (feed iCalendar). O token nasce aqui, no
// browser (32 bytes aleatórios); para a BD vai só o hash SHA-256. O endereço
// mostra-se uma vez, quando se cria.

export function newFeedToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export async function tokenHash(token: string): Promise<string> {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return Array.from(new Uint8Array(d)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Endereço https (para copiar) e webcal (para os calendários). */
export function feedUrls(supabaseUrl: string, token: string) {
  const https = `${supabaseUrl.replace(/\/+$/, "")}/functions/v1/calendar-feed/${token}.ics`;
  const webcal = https.replace(/^https?:\/\//, "webcal://");
  return {
    https,
    webcal,
    google: `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(webcal)}`,
  };
}

/** Quem vê o cartão: a equipa sempre; as famílias quando a equipa abrir. */
export const canSeeCalendarSync = (open: boolean, isTeam: boolean) => open || isTeam;
