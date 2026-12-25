#!/usr/bin/env bash
# Deploy on the Jetson (Docker). Run from the repo root:
#   ./jetson-deploy.sh            pull, build all, migrate, restart all
#   ./jetson-deploy.sh api        only api (+ imgproxy)
#   ./jetson-deploy.sh shop       only shop
#   ./jetson-deploy.sh web        only admin + portal
#   ./jetson-deploy.sh --no-pull  skip git pull (can combine with a target)
set -euo pipefail
export DOCKER_BUILDKIT=1 # Containerfiles use RUN --mount (needs BuildKit; off by default on old Docker)
cd "$(dirname "$0")"
ROOT=$PWD
cd infra/prod

PULL=1 TARGET=all
for a in "$@"; do
  case $a in
    --no-pull) PULL=0 ;;
    all | api | shop | web) TARGET=$a ;;
    *) echo "usage: $0 [all|api|shop|web] [--no-pull]" >&2; exit 2 ;;
  esac
done
[[ -f .env ]] || { echo "infra/prod/.env missing" >&2; exit 1; }

envval() { grep -m1 "^$1=" .env | cut -d= -f2- | sed -e "s/^'//" -e "s/'\$//"; }
BASE_DOMAIN=$(envval BASE_DOMAIN)
SITE_URL="$(envval PUBLIC_SCHEME)"
SITE_URL="${SITE_URL:-https}://$BASE_DOMAIN"
[[ -n $BASE_DOMAIN ]] || { echo "BASE_DOMAIN empty in .env" >&2; exit 1; }

DC=(docker compose --project-name bdc-prod --env-file "$ROOT/infra/prod/.env" -f "$ROOT/infra/prod/compose.yaml")

if [[ $PULL == 1 ]]; then
  echo "[deploy] git pull"
  git -C "$ROOT" pull --ff-only
fi

cd "$ROOT"
build_api()  { docker build -f infra/prod/api.Containerfile -t localhost/bdc-api:latest .; }
build_shop() { docker build -f infra/prod/shop.Containerfile -t localhost/bdc-shop:latest \
                 --build-arg API_URL=http://api:4000 --build-arg SITE_URL="$SITE_URL" .; }
build_web()  { docker build -f infra/prod/web.Containerfile -t localhost/bdc-web:latest \
                 --build-arg SITE_URL="$SITE_URL" .; }

SERVICES=()
case $TARGET in
  all)  build_api; build_shop; build_web; SERVICES=(api imgproxy shop web) ;;
  api)  build_api; SERVICES=(api imgproxy) ;;
  shop) build_shop; SERVICES=(shop) ;;
  web)  build_web; SERVICES=(web) ;;
esac

# Make sure db/redis/garage/mailpit are up (no-op if running), then migrate before swapping the api.
"${DC[@]}" up -d --no-build postgres redis garage mailpit
if [[ $TARGET == all || $TARGET == api ]]; then
  echo "[deploy] migrate"
  "${DC[@]}" run --rm --no-deps api migrate
fi

echo "[deploy] restart: ${SERVICES[*]}"
"${DC[@]}" up -d --no-build --force-recreate "${SERVICES[@]}"
"${DC[@]}" ps
echo "[deploy] done: $SITE_URL"
