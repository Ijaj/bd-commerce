#!/usr/bin/env bash
# One-time setup of the prod stack after the first Compose deployment. Idempotent: safe to re-run.
#   Garage: node layout, S3 key (from .env), bucket `products`.
#   API:    static pages (published). With ALPHA_SETTINGS=1 (default) the relaxed checkout/call-queue/refund
#           limits of the alpha test (the CLI refuses them under NODE_ENV=production, so it runs as development).
# Geo data and couriers come with the migrations. Afterwards create the first Owner (printed at the end).
set -euo pipefail
cd "$(dirname "$0")"

ENGINE=${CONTAINER_ENGINE:-}
if [[ -z "$ENGINE" ]]; then
  if command -v docker >/dev/null && docker compose version >/dev/null 2>&1; then
    ENGINE=docker
  else
    ENGINE=podman
  fi
fi
command -v "$ENGINE" >/dev/null || { echo "Container engine not found: $ENGINE" >&2; exit 1; }
"$ENGINE" compose version >/dev/null
COMPOSE=("$ENGINE" compose --project-name bdc-prod --env-file .env -f compose.yaml)
GARAGE_CONTAINER=${GARAGE_CONTAINER:-bdc-prod-garage-1}
ALPHA_SETTINGS=${ALPHA_SETTINGS:-1}

[[ -f .env ]] || { echo "infra/prod/.env missing: run ./gen-secrets.sh first." >&2; exit 1; }
envval() { grep -m1 "^$1=" .env | cut -d= -f2- | sed -e "s/^'//" -e "s/'\$//"; }
KEY_ID=$(envval S3_ACCESS_KEY_ID)
KEY_SECRET=$(envval S3_SECRET_ACCESS_KEY)
BUCKETS=(products)

# Fall back to a sidecar if exec into Garage is unavailable in the selected container runtime.
g() {
  "$ENGINE" exec -e RUST_LOG=warn "$GARAGE_CONTAINER" /garage "$@" 2>/dev/null && return 0
  "$ENGINE" run --rm --network "container:$GARAGE_CONTAINER" --volumes-from "$GARAGE_CONTAINER" \
    -e RUST_LOG=warn -e GARAGE_RPC_SECRET="$(envval GARAGE_RPC_SECRET)" -e GARAGE_ADMIN_TOKEN="$(envval GARAGE_ADMIN_TOKEN)" \
    "$("$ENGINE" inspect -f '{{.Config.Image}}' "$GARAGE_CONTAINER")" /garage "$@"
}

wait_for() { # <label> <seconds> <command...>
  local label=$1 secs=$2
  shift 2
  for ((i = 0; i < secs; i++)); do
    if "$@" >/dev/null 2>&1; then return 0; fi
    sleep 1
  done
  echo "Timed out waiting for $label" >&2
  return 1
}
# Use the API's container healthcheck; this works with both Docker and Podman.
api_up() {
  local cid status
  cid=$("${COMPOSE[@]}" ps -q api)
  [[ -n "$cid" ]] || return 1
  status=$("$ENGINE" inspect -f '{{if .State.Health}}{{.State.Health.Status}}{{else}}{{.State.Status}}{{end}}' "$cid" 2>/dev/null)
  [[ "$status" == healthy ]]
}

echo "== Garage"
wait_for "Garage" 60 g status
if g layout show | grep -q 'No nodes currently have a role'; then
  node=$(g node id -q | cut -d@ -f1)
  g layout assign -z prod -c "${GARAGE_CAPACITY:-100G}" "$node" >/dev/null
  g layout apply --version 1 >/dev/null
fi
g key info "$KEY_ID" >/dev/null 2>&1 || g key import --yes -n prod "$KEY_ID" "$KEY_SECRET" >/dev/null
for b in "${BUCKETS[@]}"; do
  g bucket info "$b" >/dev/null 2>&1 || g bucket create "$b" >/dev/null
  g bucket allow --read --write --owner "$b" --key "$KEY_ID" >/dev/null
done
echo "Garage ready: buckets ${BUCKETS[*]}, key $KEY_ID"

echo "== API (waiting for migrations + health)"
wait_for "API health" 300 api_up
"${COMPOSE[@]}" run --rm -T --no-deps api cli seed-pages --publish
if [[ $ALPHA_SETTINGS == 1 ]]; then
  "${COMPOSE[@]}" run --rm -T --no-deps -e NODE_ENV=development api cli alpha-settings
fi

cat <<MSG

Done. Create the first Owner (prints a temporary password; 2FA is set up on first sign-in):
  $ENGINE compose --project-name bdc-prod --env-file infra/prod/.env -f infra/prod/compose.yaml run --rm -T --no-deps api cli create-owner you@example.com "Your Name"
Then sign in at $(envval PUBLIC_SCHEME)://admin.$(envval BASE_DOMAIN)$([[ $(envval HTTP_PORT) ]] && [[ $(envval BASE_DOMAIN) == *localhost ]] && echo ":$(envval HTTP_PORT)").
MSG
