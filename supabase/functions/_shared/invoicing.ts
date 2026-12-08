// I-04 · Faturas certificadas (Portugal). HOJE NÃO FAZ NADA.
//
// Hipótese a validar (Q-22): os recibos do Stripe podem não valer como fatura
// certificada pela AT. Falta decidir que programa certificado emite as faturas
// (Portal das Finanças, InvoiceXpress, Moloni…) e em nome de quem. Quando
// houver resposta, implementa-se aqui e o webhook (invoice.paid) já chama.
//
// Regras para quando for implementado: nunca enviar dados de crianças; o NIF
// do cliente só se ele o der no Checkout; falhar aqui nunca pode falhar o
// webhook (o pagamento já aconteceu): regista-se o erro e trata-se à mão.

export interface InvoiceRequest {
  familyId: string;
  stripeInvoiceId: string;
  /** Em cêntimos */
  amountPaid: number;
  currency: string;
  /** Email do responsável, como o Stripe o tem */
  customerEmail: string | null;
  /** NIF, se o cliente o indicou no Checkout */
  taxId: string | null;
  paidAt: string;
}

export interface InvoiceResult {
  issued: boolean;
  /** Número da fatura no programa certificado, quando existir */
  number?: string;
  reason?: string;
}

export async function issueInvoice(_req: InvoiceRequest): Promise<InvoiceResult> {
  return { issued: false, reason: "sem programa de faturação certificado (Q-22)" };
}
