// I-45: o email de boas-vindas fala do que o adulto escolheu usar (NexSeed,
// Financinhas ou as duas). Sai depois da escolha, no arranque, e uma só vez.
// Puro, para se testar no vitest (src/lib/__tests__/welcomeEmail.test.ts).

export type WelcomeKind = "nexseed" | "financinhas" | "ambas";

/** Sem escolha guardada conta como NexSeed, como nos outros emails. */
export function welcomeKind(spaces: string[] | null | undefined): WelcomeKind {
  const s = spaces ?? [];
  const fin = s.includes("financinhas");
  const nex = s.includes("nexseed") || !fin;
  return nex && fin ? "ambas" : fin ? "financinhas" : "nexseed";
}

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

const NEX = "#2D4A2D";
const FIN = "#0E9C99";

const button = (href: string, label: string, color: string) => `
            <div style="margin:32px 0;">
              <a href="${href}"
                style="background:${color};color:#fff;padding:14px 28px;border-radius:8px;text-decoration:none;font-weight:600;font-size:15px;">
                ${label}
              </a>
            </div>`;

const NEXSEED_INTRO = `
            <p>Que bom ter-vos aqui. A NexSeed é a vossa companheira de ensino doméstico: tratamos do planeamento pesado para que fiquem com a parte boa — aprender com os vossos filhos.</p>
            <p>Funciona em quatro passos simples:</p>
            <ul style="line-height:1.7;">
              <li><strong>Planear</strong> — geramos um plano semanal para cada criança.</li>
              <li><strong>Fazer</strong> — recebem-no em PDF, com horário e materiais.</li>
              <li><strong>Registar</strong> — anotam no Diário o que foram fazendo.</li>
              <li><strong>Provar</strong> — vira portfólio e relatórios para a escola, sem trabalho extra.</li>
            </ul>`;

const FIN_INTRO = `
            <p>Que bom ter-vos aqui. A Financinhas não ensina finanças: ensina as crianças a decidir. O dinheiro aparece sempre como ferramenta e escolha, nunca como medo ou culpa.</p>
            <p>Funciona assim:</p>
            <ul style="line-height:1.7;">
              <li><strong>Uma sessão por semana</strong> — começam pelo Trilho de Iniciação, 12 sessões por ordem. Escolhem só o universo da história.</li>
              <li><strong>A aula fica pronta</strong> — a história, o quiz, as atividades e um guia para o adulto.</li>
              <li><strong>O ritual da semanada</strong> — no mesmo dia todas as semanas, com quatro mealheiros e um caderninho em papel.</li>
            </ul>
            <p>A app é do adulto: a criança não tem conta, pontos nem ecrã.</p>`;

const FIN_TOO = `
            <p>E escolheram também a <strong>Financinhas</strong>: uma sessão por semana para as crianças aprenderem a decidir com dinheiro. Passam de uma para a outra com o seletor no topo da app.</p>`;

export function welcomeEmail(kind: WelcomeKind, familyName: string | null | undefined, siteUrl: string): { subject: string; html: string } {
  const name = escapeHtml(familyName?.trim() || "a vossa família");
  const fin = kind === "financinhas";
  const color = fin ? FIN : NEX;
  const subject = fin ? "Bem-vindos à Financinhas 🐷" : "Bem-vindos à NexSeed 🌱";
  const body = fin
    ? FIN_INTRO + button(`${siteUrl}/financinhas`, "Abrir a Financinhas", FIN)
    : NEXSEED_INTRO + (kind === "ambas" ? FIN_TOO : "") + button(`${siteUrl}/onboarding`, "Configurar a nossa família", NEX);
  const help = fin ? `${siteUrl}/ajuda/financinhas` : `${siteUrl}/ajuda`;
  const footer = fin ? "Financinhas · da NexSeed" : "NexSeed · Plataforma de Homeschooling";
  const html = `
          <div style="font-family:sans-serif;max-width:600px;margin:0 auto;color:#1f2937;">
            <h1 style="color:${color};">${fin ? "Financinhas 🐷" : "NexSeed 🌱"}</h1>
            <p>Olá, <strong>${name}</strong>!</p>${body}
            <p style="color:#6B7280;font-size:14px;">
              Têm dúvidas? O <a href="${help}" style="color:${color};">Manual de Instruções</a> está sempre disponível dentro da app.
            </p>
            <hr style="border:none;border-top:1px solid #E5E7EB;margin:24px 0;" />
            <p style="color:#9CA3AF;font-size:12px;">${footer}</p>
          </div>
        `;
  return { subject, html };
}
