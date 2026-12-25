#!/usr/bin/env bash
# One command from your PC: git pull, build ARM64 images, zip, copy to the Jetson, extract, migrate, restart.
#   ./deploy.sh [all|api|shop|admin|portal] [--no-pull]
# Config (override via env or a git-ignored .deploy.env in the repo root):
#   VPS_KEY (required), VPS_HOST, VPS_USER, VPS_PORT, REMOTE_PROJECT_DIR, SITE_URL
set -euo pipefail
cd "$(dirname "$0")"
[[ -f .deploy.env ]] && source .deploy.env

APP=all PULL=1
for a in "$@"; do
  case $a in
    --no-pull) PULL=0 ;;
    all | api | shop | admin | portal) APP=$a ;;
    *) echo "usage: $0 [all|api|shop|admin|portal] [--no-pull]" >&2; exit 2 ;;
  esac
done

export VPS_HOST=${VPS_HOST:-103.229.85.198}
export VPS_USER=${VPS_USER:-online}
export VPS_PORT=${VPS_PORT:-2222}
export REMOTE_PROJECT_DIR=${REMOTE_PROJECT_DIR:-/home/online/bd-commerce-alpha}
export SITE_URL=${SITE_URL:-https://103.229.85.198.nip.io}
[[ -n ${VPS_KEY:-} ]] || { echo "Set VPS_KEY=/path/to/key (env or .deploy.env)" >&2; exit 1; }
export VPS_KEY

if [[ $PULL == 1 ]]; then
  echo "[deploy] git pull"
  git pull --ff-only
fi
exec ./infra/prod/deploy-local.sh "$APP"
