# Jetson Nano alpha deployment

This workflow builds application images on the development machine, transfers them to the Jetson Nano, and runs them with the VPS's existing Docker Compose installation. It targets `linux/arm64`; do not copy local `node_modules` or x86 binaries to the VPS.

Product photos are not part of a release. The alpha database and Garage media store start empty and contain only media uploaded during alpha testing. Releasing application code does not copy, seed, or overwrite database or media data.

## Simplest: build and deploy on the Jetson

From the repo root on the Jetson (Docker only, no Podman or Node needed):

```sh
cd /home/online/bd-commerce-alpha
./jetson-deploy.sh            # git pull, build all, migrate, restart all
./jetson-deploy.sh api        # or shop | web (admin + portal); add --no-pull to skip git pull
```

Reads `BASE_DOMAIN` and `PUBLIC_SCHEME` from `infra/prod/.env`. Building on the Nano is slow and RAM-hungry: add swap, or use the cross-build flow below.

## App build outputs

| Selection | Runtime image               | Contents                                                             |
| --------- | --------------------------- | -------------------------------------------------------------------- |
| `api`     | `localhost/bdc-api:latest`  | NestJS API, Prisma client/schema/migrations, production dependencies |
| `shop`    | `localhost/bdc-shop:latest` | Next.js storefront standalone server and static assets               |
| `admin`   | `localhost/bdc-web:latest`  | Admin SPA and portal SPA, served by Caddy                            |
| `portal`  | `localhost/bdc-web:latest`  | Portal SPA and admin SPA, served by Caddy                            |
| `all`     | all three above             | Full app release                                                     |

Admin and portal are compiled as separate Vite apps, then packaged together with Caddy in one `web` image as expected by Compose. Shared workspace packages are included when their app image is built.

## One-time setup

1. Ensure the local checkout has the required Node/pnpm and Podman (or Docker with Buildx), plus `zip`, `ssh`, and `scp`.
2. Configure `infra/prod/.env` on the VPS for the alpha hostname and ports 80/443. The deploy script reads that file on the VPS. The local build script reads only `BASE_DOMAIN` and `PUBLIC_SCHEME` from a local `infra/prod/.env`, if present; alternatively set `SITE_URL` locally.
3. Set `VPS_KEY` to the authorized private SSH key path. The key must already be authorized on the VPS.
4. Ensure the Jetson account can run `docker` and `docker compose` without an interactive password prompt. The project checkout must exist at `/home/online/bd-commerce-alpha` (or set `REMOTE_PROJECT_DIR`) and contain the production Compose files and `.env`.

Example environment for this VPS:

```sh
export VPS_HOST=103.229.85.198
export VPS_USER=online
export VPS_PORT=2222
export VPS_KEY=/path/to/the/deploy-key
export REMOTE_PROJECT_DIR=/home/online/bd-commerce-alpha
export SITE_URL=https://103.229.85.198.nip.io
```

The host runs Ubuntu 18.04 on ARM64. The Containerfiles provide Node 24 on Debian Bookworm inside each app container; the host does not need to run Node directly.

## Build and deploy

From the repository root, build for ARM64, package, copy over SSH, load the app image(s) on the Jetson, apply applicable migrations, and restart the selected Compose service:

```sh
./infra/prod/deploy-local.sh all
```

Pass `api`, `shop`, `admin`, or `portal` to deploy one app. Admin and portal both rebuild/restart the combined `web` image. Local builds default to Podman; set `CONTAINER_ENGINE=docker` to use Docker Buildx. Cross-building on x86 requires ARM64 emulation (QEMU/binfmt); alternatively build on an ARM64 machine.

To create the ZIP without transferring or restarting anything:

```sh
SITE_URL=https://103.229.85.198.nip.io ./infra/prod/package-local.sh all
```

The ZIP is written under `infra/prod/out/`. It contains only the selected app image archive(s), Compose/Caddy/Garage configuration, the Docker-compatible initializer, and release metadata. It excludes database volumes, Garage data, product photos, credentials, and the source checkout. The app image archives contain the locally built application code; they are required for deployment and are distinct from uploaded product photos.

## First deployment and database setup

For the first alpha deployment, package and deploy `all`. Compose creates fresh Postgres, Redis, Garage, and Mailpit volumes on the VPS. The API entrypoint runs `prisma migrate deploy` at API startup. The deployment script also applies migrations from the newly loaded API image before recreating the API. Prisma skips migrations already recorded in the alpha database.

After all services start, run the existing one-time initializer on the VPS if Garage and the application have not been initialized:

```sh
cd /home/online/bd-commerce-alpha/infra/prod
./init.sh
```

`init.sh` prepares the empty Garage bucket and publishes initial static pages/alpha settings. Then create the first owner using the command it prints. Neither step imports media; upload product photos from the admin panel during alpha testing.

## Later updates

- API changes: `./infra/prod/deploy-local.sh api` (or `all`). Migrations run before replacing the API container. Back up the alpha database before a schema change if you may need to roll back.
- Storefront changes: `./infra/prod/deploy-local.sh shop`. No migration is run.
- Admin or portal changes: select `admin` or `portal`. The shared web container is rebuilt and restarted; no migration is run.
- Database and Garage volumes are preserved. The scripts do not remove volumes or copy uploaded files.

The local packaging command is `package-local.sh`; the end-to-end command is `deploy-local.sh`. `deploy-package.sh` runs on the VPS and can also apply a ZIP copied manually.

## Manual transfer

Build a bundle locally:

```sh
./infra/prod/package-local.sh all
```

Copy the ZIP and receiver script:

```sh
scp -P 2222 infra/prod/out/bdc-alpha-<release>.zip online@103.229.85.198:/home/online/bd-commerce-alpha/infra/prod/releases/incoming/
scp -P 2222 infra/prod/deploy-package.sh online@103.229.85.198:/home/online/bd-commerce-alpha/infra/prod/deploy-package.sh
```

Apply it on the VPS:

```sh
ssh -p 2222 online@103.229.85.198 'bash /home/online/bd-commerce-alpha/infra/prod/deploy-package.sh /home/online/bd-commerce-alpha/infra/prod/releases/incoming/bdc-alpha-<release>.zip'
```

For service status and logs, run `docker compose --project-name bdc-prod --env-file infra/prod/.env -f infra/prod/compose.yaml ps` or replace `ps` with `logs --tail 100 api shop web` from the repository root on the Jetson.
