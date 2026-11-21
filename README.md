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
- Docs app with every state in light and dark: `pnpm --filter docs dev`; `pnpm --filter docs build` writes a static site to `apps/docs/dist` (set `DOCS_BASE=/sub/path/` when it is not served from the root).
- Workspace: `pnpm install`, `pnpm check` (lint, typecheck, test, build).
- Releases use changesets: add one with `pnpm changeset`.

MIT licensed.
