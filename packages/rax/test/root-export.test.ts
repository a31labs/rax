// @vitest-environment node
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

const src = new URL("../src/", import.meta.url).pathname;
const importsOf = (file: string) => [...readFileSync(file, "utf8").matchAll(/(?:from|import) "([^"]+)"/g)].map((m) => m[1]!);

// walk relative imports from the root entry; TanStack, Recharts and the date picker must only be reachable via their subpaths
test("root index does not reach @tanstack/react-table, recharts, react-day-picker, date-fns or patterns", () => {
  const seen = new Set<string>(), external = new Set<string>();
  const visit = (file: string) => {
    if (seen.has(file)) return;
    seen.add(file);
    for (const spec of importsOf(file)) {
      if (!spec.startsWith(".")) { external.add(spec); continue; }
      const base = new URL(spec, `file://${file}`).pathname;
      for (const f of [`${base}.ts`, `${base}.tsx`, `${base}/index.ts`]) {
        try { readFileSync(f); visit(f); break; } catch { /* try next */ }
      }
    }
  };
  visit(`${src}index.ts`);
  expect([...external].filter((e) => /^(@tanstack|recharts|react-day-picker|date-fns|@date-fns)/.test(e))).toEqual([]);
  expect([...seen].filter((f) => /\/src\/(data-table|pagination|chart|date-picker)\//.test(f))).toEqual([]);
});
