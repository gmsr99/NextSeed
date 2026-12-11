// I-57 · Canais e ligação dos códigos de origem (página da equipa e CRM).
export const CHANNELS = ["instagram", "facebook", "whatsapp", "youtube", "site", "email", "presencial", "parceiro", "imprensa", "outro"] as const;
export type Channel = (typeof CHANNELS)[number];

const LABELS: Record<Channel, string> = {
  instagram: "Instagram", facebook: "Facebook", whatsapp: "WhatsApp", youtube: "YouTube", site: "Site",
  email: "Email", presencial: "Presencial (evento)", parceiro: "Parceiro", imprensa: "Imprensa", outro: "Outro",
};
export const channelLabel = (c: string) => LABELS[c as Channel] ?? c;
export const originLink = (code: string) => `https://nexseed.pt/r/${encodeURIComponent(code)}`;
