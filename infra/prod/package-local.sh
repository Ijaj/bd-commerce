#!/usr/bin/env bash
# Build alpha app images locally for the Jetson Nano (ARM64), then bundle them for transfer.
# Usage: ./infra/prod/package-local.sh [api|shop|admin|portal|all]
set -euo pipefail

SCRIPT_DIR=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)
ROOT=$(cd -- "$SCRIPT_DIR/../.." && pwd)
APP=${1:-all}
PLATFORM=${TARGET_PLATFORM:-linux/arm64}
ENGINE=${CONTAINER_ENGINE:-podman}
OUT_DIR=${PACKAGE_OUT_DIR:-"$SCRIPT_DIR/out"}

case "$APP" in
  api|shop|admin|portal|all) ;;
  *) echo "Usage: $0 [api|shop|admin|portal|all]" >&2; exit 2 ;;
esac

if [[ "$ENGINE" != podman && "$ENGINE" != docker ]]; then
  echo "CONTAINER_ENGINE must be podman or docker" >&2
  exit 2
fi
command -v "$ENGINE" >/dev/null || { echo "$ENGINE is not installed" >&2; exit 1; }
if [[ "$ENGINE" == docker ]]; then
  docker buildx version >/dev/null || { echo "Docker Buildx is required" >&2; exit 1; }
fi

# Read only non-secret build settings; never source the server .env file.
dotenv_value() {
  local key=$1 file=$2 line
  [[ -f "$file" ]] || return 0
  line=$(sed -n "/^${key}=/ { s/^[^=]*=//; p; q; }" "$file")
  line=${line#\'}; line=${line%\'}
  printf '%s' "$line"
}
BASE_DOMAIN=${BASE_DOMAIN:-$(dotenv_value BASE_DOMAIN "$SCRIPT_DIR/.env")}
PUBLIC_SCHEME=${PUBLIC_SCHEME:-$(dotenv_value PUBLIC_SCHEME "$SCRIPT_DIR/.env")}
PUBLIC_SCHEME=${PUBLIC_SCHEME:-https}
if [[ -z "${SITE_URL:-}" ]]; then
  [[ -n "$BASE_DOMAIN" ]] || {
    echo "Set SITE_URL, or BASE_DOMAIN in infra/prod/.env, before packaging." >&2
    exit 1
  }
  SITE_URL="$PUBLIC_SCHEME://$BASE_DOMAIN"
fi

REV=$(git -C "$ROOT" rev-parse --short=12 HEAD 2>/dev/null || echo local)
RELEASE_ID="$(date -u +%Y%m%dT%H%M%SZ)-$REV"
STAGE=$(mktemp -d "${TMPDIR:-/tmp}/bdc-release.XXXXXX")
trap 'rm -rf "$STAGE"' EXIT

build_image() {
  local name=$1 file=$2 image="localhost/bdc-${1}:latest"
  shift 2
  echo "[package] building $name for $PLATFORM"
  if [[ "$ENGINE" == podman ]]; then
    podman build --platform "$PLATFORM" -f "$file" -t "$image" "$@" "$ROOT"
    podman save --format docker-archive -o "$STAGE/bdc-${name}.tar" "$image"
  else
    docker buildx build --platform "$PLATFORM" --load -f "$file" -t "$image" "$@" "$ROOT"
    docker save -o "$STAGE/bdc-${name}.tar" "$image"
  fi
}

services=()
case "$APP" in
  api)
    build_image api "$SCRIPT_DIR/api.Containerfile"
    services+=(api)
    ;;
  shop)
    build_image shop "$SCRIPT_DIR/shop.Containerfile" --build-arg "API_URL=http://api:4000" --build-arg "SITE_URL=$SITE_URL"
    services+=(shop)
    ;;
  admin|portal)
    # Admin and portal are built separately inside one Caddy image, matching compose.yaml.
    build_image web "$SCRIPT_DIR/web.Containerfile" --build-arg "SITE_URL=$SITE_URL"
    services+=(web)
    ;;
  all)
    build_image api "$SCRIPT_DIR/api.Containerfile"
    build_image shop "$SCRIPT_DIR/shop.Containerfile" --build-arg "API_URL=http://api:4000" --build-arg "SITE_URL=$SITE_URL"
    build_image web "$SCRIPT_DIR/web.Containerfile" --build-arg "SITE_URL=$SITE_URL"
    services+=(api shop web)
    ;;
esac

mkdir -p "$OUT_DIR"
cp "$SCRIPT_DIR/compose.yaml" "$SCRIPT_DIR/Caddyfile" "$SCRIPT_DIR/garage.toml" "$SCRIPT_DIR/init.sh" "$STAGE/"
printf '%s\n' "$RELEASE_ID" > "$STAGE/release-id"
printf '%s\n' "${services[*]}" > "$STAGE/services"
printf '%s\n' "$PLATFORM" > "$STAGE/platform"
BUNDLE="$OUT_DIR/bdc-alpha-$RELEASE_ID.zip"
(cd "$STAGE" && zip -q -r "$BUNDLE" .)
echo "[package] ready: $BUNDLE"
echo "[package] services: ${services[*]}"
