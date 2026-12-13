# Setup

PingChat runs on two targets from the same code:

- **Hosted:** web app on Cloudflare Workers, backend on Convex Cloud.
- **Self-hosted:** Docker Compose with a self-hosted Convex backend and the web app in a Node container.

## Layout

| Path                | What                                                   |
| ------------------- | ------------------------------------------------------ |
| `apps/web`          | TanStack Start app (SSR landing page, client-only app) |
| `packages/convex`   | Convex functions, Better Auth component, email sending |
| `deploy/cloudflare` | `wrangler.jsonc` for the web app                       |
| `deploy/docker`     | `Dockerfile`, `docker-compose.yml`, `.env.example`     |

## Prerequisites

- Node 26.15.0 (`nvm use` reads `.nvmrc`). Installs with another version are refused.
- pnpm 12.29.0: `npm install --global pnpm@12.29.0` (Node 26 doesn't ship corepack).
- Docker with Compose, for the self-hosted bundle.

## Configuration

Secrets live only in `.env` files, which git ignores. Each has a committed `.env.example` template.

The Convex backend reads these variables. Set them with `pnpm exec convex env set` (Convex Cloud), or in `deploy/docker/.env` (Docker):

| Variable             | Value                                                           |
| -------------------- | --------------------------------------------------------------- |
| `BETTER_AUTH_SECRET` | `openssl rand -base64 32`                                       |
| `SITE_URL`           | Browser-facing URL of the web app, e.g. `http://localhost:3000` |
| `SMTP_URL`           | Nodemailer connection URL, e.g. `smtps://user:pass@host:465`    |
| `EMAIL_FROM`         | Sender, e.g. `PingChat <no-reply@example.com>`                  |

The web app reads `VITE_CONVEX_URL` at build time; it's the Convex URL the browser connects to. At runtime it reads `CONVEX_URL` and `CONVEX_SITE_URL`, the server-side Convex URLs that `/api/auth/*` is proxied to.

## Local development

Local development uses a Convex Cloud dev deployment.

```sh
pnpm install
cd packages/convex
pnpm exec convex dev --once        # log in, pick the project; writes .env.local
pnpm exec convex env set BETTER_AUTH_SECRET "$(openssl rand -base64 32)"
pnpm exec convex env set SITE_URL http://localhost:3000
pnpm exec convex env set SMTP_URL 'smtp://user:pass@smtp.example.com:587'
pnpm exec convex env set EMAIL_FROM 'PingChat <no-reply@example.com>'
cd ../..
cp apps/web/.env.example apps/web/.env.local   # fill in from packages/convex/.env.local
pnpm dev                                        # convex dev + vite on :3000
```

Convex Cloud sends the mail, so `SMTP_URL` has to be reachable from the internet. A Mailpit on localhost won't work here. For testing, an [Ethereal](https://ethereal.email) account works: it catches mail without delivering it.

To run the Node production build locally against the dev deployment:

```sh
cd apps/web
pnpm build
pnpm start:local   # like `pnpm start`, but loads .env.local; serves on :3000
```

`pnpm test` runs the Convex function tests (Vitest with `convex-test`) against an in-memory backend; it needs no deployment.

Before pushing:

```sh
pnpm lint && pnpm format:check && pnpm typecheck && pnpm test && pnpm build
```

## Self-hosted: Docker Compose

Run every command from `deploy/docker`.

```sh
cp .env.example .env
# Fill in INSTANCE_SECRET, BETTER_AUTH_SECRET, SMTP_URL, EMAIL_FROM.
docker compose up -d backend
docker compose exec backend ./generate_admin_key.sh   # put it in CONVEX_SELF_HOSTED_ADMIN_KEY
docker compose up -d --build
```

This starts these services:

- `backend` (:3210) and `dashboard` (:6791): the self-hosted Convex backend and its dashboard. The dashboard logs in with the admin key.
- `convex-deploy`: a one-shot service. It sets the backend env vars and deploys the functions, then exits.
- `web` (:3000): the web app, served by srvx.

On a fresh install, set `SMTP_URL=smtp://mailpit:1025` and add `--profile mailpit` to every `docker compose` command. Mailpit then catches all mail; read it at http://localhost:8025.

To run on a domain:

- Set `SITE_URL` and `CONVEX_PUBLIC_URL` to the public HTTPS URLs.
- Put a reverse proxy in front of `web` (3000) and `backend` (3210).
- `CONVEX_PUBLIC_URL` is built into the web bundle, so rerun `docker compose up -d --build` after changing it.
- Back up the `convex-data` volume. It holds the database (SQLite) and file storage.
- Keep `INSTANCE_SECRET` and the admin key private. Anyone with the admin key controls the backend.

To upgrade, run `docker compose up -d --build`. It redeploys the functions on every run.

## Hosted: Cloudflare Workers + Convex Cloud

> **To do:** the real Workers deploy hasn't been done yet, so sign-up, email verification and login haven't been checked against it. Only `pnpm build:cloudflare`, `wrangler deploy --dry-run` and a local workerd preview have been tested.

1. **Convex production deployment.** In the Convex dashboard, open the project's production deployment and create a deploy key. Then set the backend variables on it:

   ```sh
   cd packages/convex
   pnpm exec convex env set --prod SITE_URL https://<worker-url>
   # same for BETTER_AUTH_SECRET, SMTP_URL, EMAIL_FROM
   CONVEX_DEPLOY_KEY=<key> pnpm exec convex deploy
   ```

2. **Cloudflare Worker.**

   ```sh
   cd apps/web
   pnpm exec wrangler login
   VITE_CONVEX_URL=https://<prod>.convex.cloud pnpm build:cloudflare
   pnpm exec wrangler deploy \
     --var CONVEX_URL:https://<prod>.convex.cloud \
     --var CONVEX_SITE_URL:https://<prod>.convex.site
   ```

   To run the Worker build locally in workerd, copy `deploy/cloudflare/.dev.vars.example` to `.dev.vars`, then run `TARGET=cloudflare pnpm exec vite preview`.

3. **CI.** The `deploy-hosted` job in `.github/workflows/ci.yml` runs on pushes to `main` once the repository variable `HOSTED_DEPLOY` is `true`. It needs:

   - Secrets: `CONVEX_DEPLOY_KEY`, `CLOUDFLARE_API_TOKEN`.
   - Variables: `CONVEX_URL`, `CONVEX_SITE_URL`, `WEB_URL`.

## CLA bot

`.github/workflows/cla.yml` stores signatures in `signatures/cla.json` on the `cla-signatures` branch. A repository ruleset blocks deleting and force-pushing that branch.

> **To do:** the signing path is untested pending a second GitHub account. Only an allowlisted author has been checked. To test it, open a pull request into `main` from a non-allowlisted account, comment `I have read the CLA Document and I hereby sign the CLA`, and check that the bot commits the signature to `cla-signatures` and the `cla` check turns green.
