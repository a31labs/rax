# Agents

## Rules

A rule only holds if a test or lint enforces it. When you add a rule, add its guard in the same change.

## Essentials

- Run `pnpm check` (lint, typecheck, test, build) before committing; it must be green.
- `packages/rax` is the library, `apps/docs` the docs site; components build on Base UI.
- Library changes need a changeset in `.changeset/` (`pnpm changeset`).
- packages/rax/DESIGN.md must name each exported component.
- eslint-plugin-jsx-a11y is on for .tsx; disable a rule only narrowly, with a reason comment.
