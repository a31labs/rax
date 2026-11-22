import { cleanup, render } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, expect, test } from "vitest";
import { PageView } from "./App";
import { Home } from "./Home";
import { pages } from "./registry";

afterEach(cleanup);

// These pages embed a demo AppShell, which always renders its own <main>, inside the docs <main>.
// AppShell has no option to drop it yet (reported upstream), so only the nesting rules are off here.
const NESTED_SHELL = new Set(["home", "components/app-shell", "screens/workspace", "screens/analytics", "screens/fleet", "screens/bookings", "screens/monitoring"]);
const nestingRules = { "landmark-main-is-top-level": { enabled: false }, "landmark-no-duplicate-main": { enabled: false }, "landmark-unique": { enabled: false } };

const views = [["home", () => <Home />] as const, ...pages.map((p) => [`${p.section}/${p.slug}`, () => <PageView page={p} />] as const)];
const cases = views.flatMap(([name, view]) => (["light", "dark"] as const).map((mode) => [name, mode, view] as const));

test.each(cases)("%s (%s) has no axe violations", async (name, mode, view) => {
  document.documentElement.dataset.mode = mode;
  render(<main>{view()}</main>); // the app renders pages inside the AppShell main
  // contrast is gated by the package contrast tests, not by jsdom; axe cannot message into jsdom frames, so the sandboxed preview iframe is excluded
  const r = await axe.run({ include: [document.body], exclude: [["iframe"]] }, { rules: { "color-contrast": { enabled: false }, ...(NESTED_SHELL.has(name) && nestingRules) } });
  expect(r.violations.map((v) => `${v.id}: ${v.nodes.length} ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(" | ")}`)).toEqual([]);
}, 30000);
