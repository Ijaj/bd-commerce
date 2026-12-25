#!/usr/bin/env bash
# Run on the Jetson after package-local.sh has transferred a release ZIP here.
set -euo pipefail
SCRIPT_DIR=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)
ENV_FILE="$SCRIPT_DIR/.env"
ZIP=${1:?Usage: deploy-package.sh /path/to/release.zip}
[[ -f "$ENV_FILE" ]] || { echo "Missing $ENV_FILE; create the VPS environment first." >&2; exit 1; }
[[ -f "$ZIP" ]] || { echo "Release archive not found: $ZIP" >&2; exit 1; }
command -v docker >/dev/null || { echo "Docker is required on the VPS" >&2; exit 1; }
docker compose version >/dev/null

mkdir -p "$SCRIPT_DIR/releases"
STAGE=$(mktemp -d "$SCRIPT_DIR/releases/.stage.XXXXXX")
cleanup() { rm -rf "$STAGE"; }
trap cleanup EXIT
if command -v unzip >/dev/null; then
  unzip -q "$ZIP" -d "$STAGE"
else
  python3 -c 'import sys, zipfile; zipfile.ZipFile(sys.argv[1]).extractall(sys.argv[2])' "$ZIP" "$STAGE"
fi
RELEASE_ID=$(cat "$STAGE/release-id")
[[ "$RELEASE_ID" =~ ^[A-Za-z0-9._-]+$ ]] || { echo "Invalid release id" >&2; exit 1; }
PLATFORM=$(cat "$STAGE/platform")
[[ "$PLATFORM" == linux/arm64 ]] || { echo "Expected linux/arm64 package; got $PLATFORM" >&2; exit 1; }
read -r -a SERVICES < "$STAGE/services"
(( ${#SERVICES[@]} > 0 )) || { echo "Release has no services" >&2; exit 1; }
for service in "${SERVICES[@]}"; do
  case "$service" in api|shop|web) ;; *) echo "Invalid service in package: $service" >&2; exit 1 ;; esac
  [[ -f "$STAGE/bdc-${service}.tar" ]] || { echo "Missing image archive for $service" >&2; exit 1; }
done

RELEASE_DIR="$SCRIPT_DIR/releases/$RELEASE_ID"
[[ ! -e "$RELEASE_DIR" ]] || { echo "Release already exists: $RELEASE_ID" >&2; exit 1; }
for service in api shop web; do
  archive="$STAGE/bdc-${service}.tar"
  if [[ -f "$archive" ]]; then
    echo "[deploy] loading $service image"
    docker load -i "$archive"
  fi
done

mkdir -p "$RELEASE_DIR"
cp "$STAGE/compose.yaml" "$STAGE/Caddyfile" "$STAGE/garage.toml" "$STAGE/init.sh" "$RELEASE_DIR/"
# Keep files at the paths Compose expects so relative build and volume paths remain valid.
cp "$STAGE/compose.yaml" "$STAGE/Caddyfile" "$STAGE/garage.toml" "$STAGE/init.sh" "$SCRIPT_DIR/"
COMPOSE=(docker compose --project-name bdc-prod --env-file "$ENV_FILE" -f "$SCRIPT_DIR/compose.yaml")

# Apply schema changes with the new API image while the currently running API stays up.
if [[ " ${SERVICES[*]} " == *" api "* ]]; then
  "${COMPOSE[@]}" up -d --no-build postgres redis garage mailpit
  echo "[deploy] applying Prisma migrations"
  "${COMPOSE[@]}" run --rm --no-deps api migrate
fi

# The image server (imgproxy service) runs from the API image: restart it with the API.
[[ " ${SERVICES[*]} " == *" api "* ]] && SERVICES+=(imgproxy)
echo "[deploy] restarting: ${SERVICES[*]}"
"${COMPOSE[@]}" up -d --no-build --force-recreate "${SERVICES[@]}"

if [[ " ${SERVICES[*]} " == *" api "* ]]; then
  echo "[deploy] waiting for API health"
  api_id=$("${COMPOSE[@]}" ps -q api)
  for _ in {1..180}; do
    status=$(docker inspect -f '{{if .State.Health}}{{.State.Health.Status}}{{else}}{{.State.Status}}{{end}}' "$api_id" 2>/dev/null || true)
    [[ "$status" == healthy ]] && break
    [[ "$status" == unhealthy || "$status" == exited ]] && break
    sleep 1
  done
  if [[ "$status" != healthy ]]; then
    "${COMPOSE[@]}" logs --tail 80 api >&2 || true
    echo "API did not become healthy (state: ${status:-unknown})" >&2
    exit 1
  fi
fi

echo "[deploy] complete: $RELEASE_ID"
"${COMPOSE[@]}" ps
rm -f "$ZIP"
