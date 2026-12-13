# Build context: the repository root.
FROM node:26.15.0-slim AS build
RUN npm install --global pnpm@12.29.0
WORKDIR /repo
COPY . .
RUN pnpm install --frozen-lockfile
ARG VITE_CONVEX_URL
RUN test -n "$VITE_CONVEX_URL" && pnpm --filter @pingchat/web build \
  && cp -RL apps/web/node_modules/srvx /srvx

# Deploys the Convex functions and backend env vars, then exits.
FROM build AS convex-deploy
WORKDIR /repo/packages/convex
CMD pnpm exec convex env set BETTER_AUTH_SECRET "$BETTER_AUTH_SECRET" \
  && pnpm exec convex env set SITE_URL "$SITE_URL" \
  && pnpm exec convex env set SMTP_URL "$SMTP_URL" \
  && pnpm exec convex env set EMAIL_FROM "$EMAIL_FROM" \
  && pnpm exec convex deploy

FROM node:26.15.0-alpine AS web
WORKDIR /app
COPY --from=build /srvx node_modules/srvx
COPY --from=build /repo/apps/web/dist dist
USER node
EXPOSE 3000
CMD ["node", "node_modules/srvx/bin/srvx.mjs", "serve", "--prod", "--port", "3000", "--entry", "dist/server/server.js", "--static", "../client"]
