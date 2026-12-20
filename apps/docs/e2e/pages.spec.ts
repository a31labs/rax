import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { readdirSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const dist = join(dirname(fileURLToPath(import.meta.url)), "..", "dist");

// Routes come from the prerendered output (one index.html per page), so new pages are covered automatically.
const routes = (readdirSync(dist, { recursive: true, encoding: "utf8" }) as string[])
  .filter((f) => f.endsWith("index.html"))
  .map((f) => "/" + relative(".", dirname(f)).replace(/^\.$/, ""))
  .sort();

// Exclusions that are not fixable in this repo. Keep narrow; each needs a reason.
// route: substring of the route ("" = any); selector: substring of the axe target ("" = any node).
const KNOWN: { rule: string; route: string; selector: string; why: string }[] = [
  // Base UI renders its focus guards as tabindex=0 + aria-hidden sentinels on purpose: focus landing on one is redirected into/out of the
  // floating element. axe flags them as focusable-under-aria-hidden, but they are not reachable content. Inherent to Base UI; do not patch its internals.
  { rule: "aria-hidden-focus", route: "", selector: "[data-base-ui-focus-guard", why: "Base UI focus guards are intentional focus sentinels" },
  // WCAG 1.4.3 exempts text in inactive (disabled) user interface components.
  { rule: "color-contrast", route: "/components/tag-input", selector: ".rax-tags--off", why: "disabled TagInput chips are inactive UI, exempt from 1.4.3" },
];

test("routes were discovered", () => expect(routes.length).toBeGreaterThan(10));

for (const theme of ["light", "dark"]) {
  test.describe(theme, () => {
    test.beforeEach(async ({ page }) => {
      // The docs store their settings (incl. mode) as JSON under "rax-docs" and apply it as html[data-mode].
      await page.addInitScript((t) => localStorage.setItem("rax-docs", JSON.stringify({ mode: t })), theme);
    });
    for (const route of routes) {
      test(route || "/", async ({ page }) => {
        const errors: string[] = [];
        page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
        page.on("pageerror", (e) => errors.push(String(e)));
        await page.goto(route);
        await expect(page.locator("html")).toHaveAttribute("data-mode", theme);
        await page.locator("h1").first().waitFor();
        await expect(page.locator("main [data-page-loading]")).toHaveCount(0);
        await page.waitForLoadState("networkidle");
        const { violations } = await new AxeBuilder({ page }).analyze();
        const bad = violations
          .filter((v) => v.impact === "serious" || v.impact === "critical")
          .map((v) => ({ ...v, nodes: v.nodes.filter((n) => !KNOWN.some((k) => k.rule === v.id && route.includes(k.route) && n.target.join(" ").includes(k.selector))) }))
          .filter((v) => v.nodes.length);
        expect(bad.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(" | ")}`)).toEqual([]);
        expect(errors).toEqual([]);
      });
    }
  });
}
