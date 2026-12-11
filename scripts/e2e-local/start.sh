#!/usr/bin/env bash
# T-28 · Arranca o Supabase LOCAL do CI (job e2e-equipa) de forma robusta e
# prepara os dados fictícios. Nunca toca na produção.
#
# A 11 dez o job falhou no "supabase start" (Docker sem resposta a tempo),
# sem nenhuma mensagem útil. Agora:
#   1. até 3 tentativas de arranque, com "supabase stop" entre elas;
#   2. espera que a API e a base de dados respondam antes de semear;
#   3. se a sementeira falhar, recomeça do zero uma vez (stop, start, setup);
#   4. guarda os registos dos contentores em e2e-logs/ (o CI envia-os como
#      artefacto quando o job falha).
set -uo pipefail

EXCLUIR="realtime,storage-api,imgproxy,mailpit,postgres-meta,studio,edge-runtime,logflare,vector,supavisor"
mkdir -p e2e-logs

guardar_registos() {
  docker ps -a > e2e-logs/docker-ps.txt 2>&1 || true
  for c in $(docker ps -a --format '{{.Names}}' 2>/dev/null); do
    docker logs --tail 300 "$c" > "e2e-logs/$c.log" 2>&1 || true
  done
}

arrancar() {
  for t in 1 2 3; do
    echo "::group::supabase start (tentativa $t)"
    if npx supabase start -x "$EXCLUIR" 2>&1 | tee "e2e-logs/start-$t.txt"; then
      echo "::endgroup::"
      return 0
    fi
    echo "::endgroup::"
    echo "::warning::supabase start falhou (tentativa $t)"
    guardar_registos
    npx supabase stop --no-backup > /dev/null 2>&1 || true
    sleep $((t * 10))
  done
  return 1
}

esperar() {
  local api
  api=$(npx supabase status -o env 2>/dev/null | sed -n 's/^API_URL="\{0,1\}\([^"]*\)"\{0,1\}$/\1/p')
  [ -n "$api" ] || return 1
  for _ in $(seq 1 60); do
    if curl -fs "$api/auth/v1/health" > /dev/null && curl -s -o /dev/null -w '%{http_code}' "$api/rest/v1/" | grep -qE '^(200|401)$'; then
      return 0
    fi
    sleep 2
  done
  echo "::warning::a API local não respondeu em 2 minutos"
  return 1
}

preparar() {
  arrancar && esperar && node scripts/e2e-local/setup.mjs
}

if preparar; then exit 0; fi
echo "::warning::preparação falhou; a recomeçar do zero uma vez"
guardar_registos
npx supabase stop --no-backup > /dev/null 2>&1 || true
if preparar; then exit 0; fi
guardar_registos
echo "::error::o Supabase local não ficou pronto (registos no artefacto e2e-logs)"
exit 1
