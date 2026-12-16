#!/usr/bin/env bash
# Dev stack WITHOUT Docker/Podman (cloud containers): local Postgres + Redis, apps from source.
# Usage: infra/dev/no-docker.sh [setup|start|stop|status]   (default: start; setup runs once per machine/DB)
# Needs: postgresql (16+), redis-server, Node 24 on PATH, pnpm. No image storage (Garage) or imgproxy:
# uploads/product photos don't work; everything else does. Postgres < 18 gets a uuidv7() SQL shim.
set -u
R="$(cd "$(dirname "$0")/../.." && pwd)"
LOG="${BDC_LOG_DIR:-/tmp/bdc-logs}"
mkdir -p "$LOG"
DB=postgresql://bdc:bdc_dev@localhost:5432/bdc

up_db() {
  pg_isready -q -h localhost || service postgresql start >/dev/null
  for _ in $(seq 1 20); do pg_isready -q -h localhost && break; sleep 1; done
  redis-cli ping >/dev/null 2>&1 || redis-server --daemonize yes >/dev/null
}

setup() {
  up_db
  su postgres -c "psql -qc \"CREATE ROLE bdc LOGIN SUPERUSER PASSWORD 'bdc_dev'\"" 2>/dev/null || true
  for d in bdc bdc_test; do su postgres -c "psql -qc 'CREATE DATABASE $d OWNER bdc'" 2>/dev/null || true; done
  # template1 too, so test DBs created later by test/global-setup.ts inherit the shim.
  for d in template1 bdc bdc_test; do
    psql "postgresql://bdc:bdc_dev@localhost:5432/$d" -q <<'SQL'
CREATE EXTENSION IF NOT EXISTS pgcrypto;
DO $$ BEGIN
  IF current_setting('server_version_num')::int < 180000 THEN
    -- Postgres 18 has uuidv7(); older versions get a compatible shim (ms timestamp + random).
    CREATE OR REPLACE FUNCTION uuidv7() RETURNS uuid LANGUAGE sql VOLATILE AS $f$
      SELECT encode(set_bit(set_bit(overlay(uuid_send(gen_random_uuid()) PLACING
        substring(int8send((extract(epoch FROM clock_timestamp()) * 1000)::bigint) FROM 3) FROM 1 FOR 6),
        52, 1), 53, 1), 'hex')::uuid $f$;
  END IF;
END $$;
SQL
  done
  [ -f "$R/.env" ] || cp "$R/.env.example" "$R/.env"
  (cd "$R" && pnpm install && pnpm turbo run build --filter=@bdc/ui --filter=@bdc/i18n --filter=@bdc/api-client)
  (cd "$R/apps/api" && pnpm exec prisma migrate deploy && pnpm exec prisma generate && pnpm build \
    && pnpm cli seed-demo && pnpm cli seed-pages --publish && pnpm cli alpha-settings)
  echo "setup done. Create a staff login: (cd apps/api && pnpm cli create-owner you@bdc.test 'Your Name')"
}

start_app() { # name port dir cmd...
  local name=$1 port=$2 dir=$3; shift 3
  curl -sf -o /dev/null "localhost:$port" && return
  (cd "$R/$dir" && setsid nohup "$@" >"$LOG/$name.log" 2>&1 </dev/null &)
}

start() {
  up_db
  (cd "$R/apps/api" && pnpm build >/dev/null 2>&1)
  start_app api 4000 apps/api pnpm start
  start_app shop 3100 apps/shop pnpm dev
  start_app admin 5173 apps/admin pnpm dev
  for _ in $(seq 1 60); do curl -sf localhost:4000/health >/dev/null && curl -sf -o /dev/null localhost:3100 && break; sleep 2; done
  status
}

stop() {
  for p in 4000 3100 5173; do
    pid=$(lsof -ti tcp:$p 2>/dev/null || fuser $p/tcp 2>/dev/null)
    [ -n "${pid:-}" ] && kill $pid 2>/dev/null
  done
  status
}

status() {
  echo "db:    $(pg_isready -h localhost >/dev/null && echo up || echo down)   redis: $(redis-cli ping 2>/dev/null || echo down)"
  echo "api:   $(curl -s localhost:4000/health || echo down)"
  echo "shop:  $(curl -s -o /dev/null -w '%{http_code}' localhost:3100 || true)   admin: $(curl -s -o /dev/null -w '%{http_code}' localhost:5173 || true)   logs: $LOG"
}

case "${1:-start}" in setup) setup ;; start) start ;; stop) stop ;; status) status ;; *) echo "usage: $0 [setup|start|stop|status]"; exit 1 ;; esac
