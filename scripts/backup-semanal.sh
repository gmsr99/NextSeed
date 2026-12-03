#!/usr/bin/env bash
# Backup semanal da base de dados da NexSeed (B-05). Corre no computador do
# dono do repositório; nunca no GitHub (o repositório é público).
#
# Precisa de: pg_dump (versão igual ou superior à do Postgres do Supabase) e gpg.
# Variáveis (num ficheiro .env.backup, que o git ignora, ou no terminal):
#   SUPABASE_DB_URL   ligação "Session pooler" do Supabase (Project Settings → Database)
#   BACKUP_DIR        pasta de destino (ex.: uma pasta sincronizada com a cloud)
#   BACKUP_PASSPHRASE frase para cifrar o ficheiro (guardar num gestor de passwords)
set -euo pipefail

cd "$(dirname "$0")/.."

# --verificar: confirma que está tudo pronto, sem exportar nada nem mostrar segredos
if [ "${1:-}" = "--verificar" ]; then
  ok=1
  say() { printf '%s %s\n' "$1" "$2"; }
  if git check-ignore -q .env.backup; then say "✓" ".env.backup está fora do git"; else say "✗" ".env.backup NÃO está no .gitignore"; ok=0; fi
  [ -f .env.backup ] && set -a && . ./.env.backup && set +a
  for v in SUPABASE_DB_URL BACKUP_DIR BACKUP_PASSPHRASE; do
    if [ -n "${!v:-}" ]; then say "✓" "$v definida"; else say "✗" "falta $v (em .env.backup)"; ok=0; fi
  done
  for t in pg_dump pg_restore gpg; do
    if command -v "$t" >/dev/null 2>&1; then say "✓" "$t: $("$t" --version | head -1)"; else say "✗" "falta $t (ver docs/backup-semanal.md)"; ok=0; fi
  done
  if command -v pg_dump >/dev/null 2>&1; then
    major=$(pg_dump --version | grep -oE '[0-9]+' | head -1)
    if [ "${major:-0}" -ge 17 ]; then say "✓" "pg_dump ${major} serve (produção em Postgres 17)"; else say "✗" "pg_dump ${major:-?}: precisa da versão 17 ou mais"; ok=0; fi
  fi
  if [ -n "${BACKUP_DIR:-}" ]; then
    if mkdir -p "$BACKUP_DIR" 2>/dev/null && [ -w "$BACKUP_DIR" ]; then say "✓" "pasta de destino com escrita"; else say "✗" "não consigo escrever em BACKUP_DIR"; ok=0; fi
    case "$BACKUP_DIR" in "$PWD"*) say "✗" "BACKUP_DIR está dentro do repositório: use uma pasta fora dele"; ok=0;; esac
  fi
  [ $ok = 1 ] && echo "Pronto para o primeiro backup: ./scripts/backup-semanal.sh" || echo "Falta o que está marcado com ✗."
  exit $((1 - ok))
fi

[ -f .env.backup ] && set -a && . ./.env.backup && set +a

: "${SUPABASE_DB_URL:?Falta SUPABASE_DB_URL}"
: "${BACKUP_DIR:?Falta BACKUP_DIR}"
: "${BACKUP_PASSPHRASE:?Falta BACKUP_PASSPHRASE}"
KEEP_WEEKS="${KEEP_WEEKS:-8}"

mkdir -p "$BACKUP_DIR"
stamp="$(date +%Y-%m-%d)"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

echo "→ A exportar a base de dados…"
pg_dump "$SUPABASE_DB_URL" \
  --format=custom --no-owner --no-privileges \
  --schema=public --schema=auth --schema=storage \
  --file="$tmp/nexseed-$stamp.dump"

echo "→ A cifrar…"
gpg --batch --yes --pinentry-mode loopback --passphrase "$BACKUP_PASSPHRASE" \
  --symmetric --cipher-algo AES256 \
  --output "$BACKUP_DIR/nexseed-$stamp.dump.gpg" "$tmp/nexseed-$stamp.dump"

echo "→ A verificar que o ficheiro se lê…"
gpg --batch --quiet --pinentry-mode loopback --passphrase "$BACKUP_PASSPHRASE" \
  --decrypt "$BACKUP_DIR/nexseed-$stamp.dump.gpg" > "$tmp/check.dump"
tables="$(pg_restore --list "$tmp/check.dump" | grep -c ' TABLE DATA ' || true)"
echo "   $tables tabelas com dados no backup."
[ "$tables" -gt 10 ] || { echo "✗ Backup suspeito: poucas tabelas." >&2; exit 1; }

echo "→ A apagar backups com mais de $KEEP_WEEKS semanas…"
find "$BACKUP_DIR" -name 'nexseed-*.dump.gpg' -mtime +"$((KEEP_WEEKS * 7))" -print -delete

echo "✓ Backup feito: $BACKUP_DIR/nexseed-$stamp.dump.gpg"
