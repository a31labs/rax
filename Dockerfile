# Builds the docs site and serves it with nginx on port 80.
FROM node:24-alpine AS build
RUN corepack enable
WORKDIR /app
COPY . .
RUN pnpm install --frozen-lockfile
ARG DOCS_SITE_URL=https://rax.a31.at
ARG DOCS_BASE=/
RUN DOCS_SITE_URL=$DOCS_SITE_URL DOCS_BASE=$DOCS_BASE pnpm --filter docs build

FROM nginx:1.29-alpine
COPY apps/docs/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/apps/docs/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1/healthz || exit 1
