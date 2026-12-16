#!/usr/bin/env bash
# Build/package locally, copy to the Jetson, and invoke its Docker Compose deployment script.
# Usage: ./infra/prod/deploy-local.sh [api|shop|admin|portal|all]
set -euo pipefail

SCRIPT_DIR=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)
APP=${1:-all}
HOST=${VPS_HOST:-103.229.85.198}
USER=${VPS_USER:-online}
PORT=${VPS_PORT:-2222}
KEY=${VPS_KEY:-}
REMOTE_PROJECT=${REMOTE_PROJECT_DIR:-/home/online/bd-commerce-alpha}
[[ "$APP" == api || "$APP" == shop || "$APP" == admin || "$APP" == portal || "$APP" == all ]] || {
  echo "Usage: $0 [api|shop|admin|portal|all]" >&2; exit 2;
}
[[ -n "$KEY" ]] || { echo "Set VPS_KEY to the private SSH key path (already authorized on the VPS)." >&2; exit 1; }
[[ -f "$KEY" ]] || { echo "SSH key not found: $KEY" >&2; exit 1; }

"$SCRIPT_DIR/package-local.sh" "$APP"
BUNDLE=$(ls -t "$SCRIPT_DIR"/out/bdc-alpha-*.zip | head -n 1)
BASE=$(basename "$BUNDLE")
REMOTE_INCOMING="$REMOTE_PROJECT/infra/prod/releases/incoming"
SSH=(ssh -F /dev/null -i "$KEY" -p "$PORT" -o BatchMode=yes -o StrictHostKeyChecking=accept-new)
SCP=(scp -F /dev/null -i "$KEY" -P "$PORT" -o BatchMode=yes -o StrictHostKeyChecking=accept-new)

"${SSH[@]}" "$USER@$HOST" "mkdir -p '$REMOTE_INCOMING'"
"${SCP[@]}" "$BUNDLE" "$USER@$HOST:$REMOTE_INCOMING/$BASE"
"${SCP[@]}" "$SCRIPT_DIR/deploy-package.sh" "$USER@$HOST:$REMOTE_PROJECT/infra/prod/deploy-package.sh"
"${SSH[@]}" "$USER@$HOST" "bash '$REMOTE_PROJECT/infra/prod/deploy-package.sh' '$REMOTE_INCOMING/$BASE'"
echo "[deploy] VPS updated from $BUNDLE"
