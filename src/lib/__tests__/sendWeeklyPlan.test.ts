import { describe, it, expect } from "vitest";
import { escapeHtml, parseRequest } from "../../../supabase/functions/send-weekly-plan/lib";

const PDF = "JVBERi0xLjQKJcfsj6IKNSAwIG9iago8PC9MZW5ndGggNiAwIFI+PgpzdHJlYW0K";
const att = (kind: string, filename = `nexseed-${kind}-2026-12-07.pdf`, content = PDF) => ({ kind, filename, content });

describe("email do plano: o que o servidor aceita (P-42, T-19)", () => {
  it("aceita todos os PDF da semana no formato novo", () => {
    const r = parseRequest({ weekLabel: "7 a 11 de dezembro", attachments: ["horario", "guia", "mapa", "folha", "financinhas", "leitura"].map((k) => att(k)) });
    expect(r.ok && r.attachments.length).toBe(6);
  });
  it("aceita o formato antigo da app publicada e ignora o destinatário do pedido", () => {
    const r = parseRequest({ to: "alguem@exemplo.invalid", familyId: "x", weekLabel: "semana", scheduleB64: PDF, scheduleName: "nexseed-horario-2026-12-07.pdf", guideB64: PDF, guideName: "nexseed-guia-2026-12-07.pdf" });
    expect(r.ok && r.attachments.map((a) => a.kind)).toEqual(["horario", "guia"]);
    expect(JSON.stringify(r)).not.toContain("alguem@exemplo.invalid");
  });
  it("recusa ficheiros que não são PDF, nomes estranhos, tipos desconhecidos e repetidos", () => {
    expect(parseRequest({ weekLabel: "s", attachments: [att("horario", undefined, "TVqQAAMAAAAEAAAA")] }).ok).toBe(false);
    expect(parseRequest({ weekLabel: "s", attachments: [att("horario", "../../etc/passwd")] }).ok).toBe(false);
    expect(parseRequest({ weekLabel: "s", attachments: [att("virus")] }).ok).toBe(false);
    expect(parseRequest({ weekLabel: "s", attachments: [att("guia"), att("guia")] }).ok).toBe(false);
    expect(parseRequest({ weekLabel: "s", attachments: [] }).ok).toBe(false);
    expect(parseRequest(null).ok).toBe(false);
  });
  it("recusa anexos demasiado grandes", () => {
    const big = PDF + "A".repeat(31 * 1024 * 1024);
    expect(parseRequest({ weekLabel: "s", attachments: [att("guia", undefined, big)] }).ok).toBe(false);
  });
  it("escapa o nome da família no email", () => {
    expect(escapeHtml('<img src=x onerror="a">')).toBe("&lt;img src=x onerror=&quot;a&quot;&gt;");
  });
});
