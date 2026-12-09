// T-27: os erros do Supabase Auth chegam em inglês e em linguagem técnica
// (ex.: "email rate limit exceeded"). Uma família nunca deve ver isso.
// Aqui traduzimos os casos conhecidos para PT-PT, na voz NexSeed (doc 06):
// claro, calmo, e sempre com o que fazer a seguir.

type AuthLikeError = { code?: string; status?: number; message?: string } | null | undefined;

const POR_CODIGO: Record<string, string> = {
  over_email_send_rate_limit:
    "Estamos a receber muitos pedidos neste momento. Tenta outra vez daqui a uns minutos — os teus dados não se perderam.",
  over_request_rate_limit:
    "Foram feitas muitas tentativas seguidas. Espera um minuto e tenta outra vez.",
  user_already_exists:
    "Já existe uma conta com este email. Experimenta entrar no separador \"Entrar\".",
  email_exists:
    "Já existe uma conta com este email. Experimenta entrar no separador \"Entrar\".",
  invalid_credentials:
    "O email ou a password não estão certos. Confirma e tenta outra vez.",
  email_not_confirmed:
    "Falta confirmar o email. Procura a nossa mensagem na caixa de entrada (e no spam) e toca no link.",
  weak_password:
    "A password é fraca. Usa pelo menos 6 caracteres; uma mistura de letras e números é mais segura.",
  email_address_invalid:
    "Este email não parece válido. Confirma se está bem escrito.",
  signup_disabled:
    "De momento não é possível criar contas novas. Tenta outra vez mais tarde.",
};

// Quando o código não vem (versões antigas do Auth), reconhecemos pela mensagem.
const POR_MENSAGEM: Array<[RegExp, string]> = [
  [/email rate limit/i, POR_CODIGO.over_email_send_rate_limit],
  [/rate limit|too many requests/i, POR_CODIGO.over_request_rate_limit],
  [/already registered|already exists/i, POR_CODIGO.user_already_exists],
  [/invalid login credentials/i, POR_CODIGO.invalid_credentials],
  [/email not confirmed/i, POR_CODIGO.email_not_confirmed],
  [/password should be|weak password/i, POR_CODIGO.weak_password],
  [/invalid.*email|email.*invalid/i, POR_CODIGO.email_address_invalid],
  [/failed to fetch|network/i, "Não conseguimos ligar ao servidor. Confirma a internet e tenta outra vez."],
];

const GENERICA = "Não foi possível concluir agora. Tenta outra vez daqui a pouco.";

export function authErrorMessage(error: AuthLikeError): string | null {
  if (!error) return null;
  if (error.code && POR_CODIGO[error.code]) return POR_CODIGO[error.code];
  const msg = error.message ?? "";
  for (const [re, texto] of POR_MENSAGEM) if (re.test(msg)) return texto;
  if (error.status === 429) return POR_CODIGO.over_request_rate_limit;
  // Caso desconhecido: a família vê a frase genérica; o detalhe fica na consola.
  console.error("[auth]", error.code ?? "", msg);
  return GENERICA;
}
