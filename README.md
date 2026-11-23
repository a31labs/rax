# Rax

`@a31labs/rax`: a flat, high-contrast React design system for dense, data-heavy apps. One accent colour you choose, light and dark modes, precompiled CSS in `@layer rax`, and components built on Base UI.

```sh
pnpm add @a31labs/rax react react-dom lucide-react
```

```css
@import "@a31labs/rax/styles.css";
:root { --rax-h: 258; --rax-c: 0.2; --rax-al: 0.55; --rax-al-dark: 0.66; }
```

```tsx
import { Button } from "@a31labs/rax/button";

<Button variant="primary">Save</Button>
```

- Rules for people and coding agents: [`packages/rax/DESIGN.md`](packages/rax/DESIGN.md) (also shipped in the package).
- Docs app with every state in light and dark: `pnpm --filter docs dev`. See [Deploying the docs](#deploying-the-docs) for the static build.
- Workspace: `pnpm install`, `pnpm check` (lint, typecheck, test, build).
- Releases use changesets: add one with `pnpm changeset`. Merging the "Version Packages" pull request publishes from CI through npm trusted publishing (OIDC, no token); `scripts/publish.mjs` skips versions already on npm.

## AI assistants (MCP)

`@a31labs/rax` ships an MCP server, `rax-mcp`, that answers from the installed version's `DESIGN.md`: list, search and look up components, and read the design rules.

```sh
claude mcp add rax -- npx -y -p @a31labs/rax rax-mcp   # uses the project's copy when installed
```

Cursor (`.cursor/mcp.json`), VS Code (`.vscode/mcp.json`) and `.mcp.json` examples are in [DESIGN.md](packages/rax/DESIGN.md#ai-assistants-and-mcp) and on [rax.a31.at](https://rax.a31.at). Agents without MCP can read [`/llms.txt`](https://rax.a31.at/llms.txt).

## Deploying the docs

```sh
DOCS_SITE_URL=https://docs.example.com pnpm --filter docs build
```

This writes a static site to `apps/docs/dist`: one prerendered `index.html` per route (`/`, `/components/<slug>`, `/screens/<slug>`, `/foundations/<slug>`), a `404.html`, a markdown twin of every page (`/components/button.md`, `/index.md`), `llms.txt`, `llms-full.txt`, `robots.txt` and, when `DOCS_SITE_URL` is set, `sitemap.xml`.

- `DOCS_SITE_URL`: the public origin, without a trailing path. It makes canonical, Open Graph and sitemap URLs absolute. Without it the build still succeeds, prints a warning and leaves those out.
- `DOCS_BASE`: set it (e.g. `DOCS_BASE=/docs/`) when the site is not served from the root. `robots.txt` only takes effect at the domain root, so copy its `Sitemap:` line into the root file in that case.
- Files in `dist/assets/` have content hashes in their names and can be cached for a year; everything else should revalidate.

### Docker

The `Dockerfile` at the root builds the docs and serves them with nginx on port 80, using `apps/docs/nginx.conf`: clean URLs, the 404 page, caching, gzip, markdown and text types, and security headers (CSP, HSTS, `nosniff`, frame and referrer policy). TLS and the redirect from HTTP to HTTPS belong to the proxy in front.

```sh
docker build -t rax-docs --build-arg DOCS_SITE_URL=https://docs.example.com .
docker run -p 8080:80 rax-docs
```

`DOCS_SITE_URL` defaults to `https://rax.a31.at`. The image serves the site from the domain root. On a platform that builds from git (such as Coolify), choose the Dockerfile build, port 80, and the domain with HTTPS; set the build arguments only when they differ from the defaults.

The CSP allows the inline script in `apps/docs/index.html` by its hash. When that script changes, update the hash in `nginx.conf`; a docs test fails until both match.

MIT licensed.
