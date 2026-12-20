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

// Known violations in library components. Narrow on purpose; remove once fixed in packages/rax.
// route: substring of the route ("" = any); selector: substring of the axe target ("" = any node).
const KNOWN: { rule: string; route: string; selector: string; todo: string }[] = [
  { rule: "aria-hidden-focus", route: "", selector: "data-base-ui-focus-guard", todo: "base-ui focus guards are focusable inside aria-hidden/inert wrappers (Menu, Select, DateRangePicker, home page): fix in packages/rax" },
  { rule: "aria-hidden-focus", route: "/components/confirm-dialog", selector: "", todo: "open ConfirmDialog leaves docs shell (.docs-skip, .rax-shell__bar, .docs-side) focusable under aria-hidden: fix in packages/rax" },
  { rule: "label-content-name-mismatch", route: "/components/date-range-picker", selector: "", todo: "DateRangePicker control: accessible name lacks visible text: fix in packages/rax" },
  { rule: "label-content-name-mismatch", route: "/components/file-drop", selector: "", todo: "FileDrop button aria-labelledby lacks visible text: fix in packages/rax" },
  { rule: "label-content-name-mismatch", route: "/screens/fleet", selector: "", todo: "base-ui control in the fleet screen: accessible name lacks visible text: fix in packages/rax" },
  { rule: "color-contrast", route: "/components/tag-input", selector: ".rax-tags--off", todo: "disabled TagInput chips under contrast minimum: fix in packages/rax" },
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
