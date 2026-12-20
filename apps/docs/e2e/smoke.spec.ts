import { expect, test } from "@playwright/test";

test("Dialog: keyboard open, Escape closes, focus returns to trigger", async ({ page }) => {
  await page.goto("/components/dialog/");
  const trigger = page.getByRole("button", { name: "Rename project" }).first();
  await trigger.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Rename project", description: /Choose a name/ }); // the page also shows static open demos
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("Menu: arrow keys move through items", async ({ page }) => {
  await page.goto("/components/menu/");
  const trigger = page.getByRole("button", { name: "Actions" }).first();
  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("ArrowDown");
  const focused = page.locator(":focus");
  await expect(focused).toHaveAttribute("role", "menuitem");
  const first = await focused.textContent();
  await page.keyboard.press("ArrowDown");
  expect(await page.locator(":focus").textContent()).not.toBe(first);
  await page.keyboard.press("Escape");
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
});

test("Combobox: type and Enter selects", async ({ page }) => {
  await page.goto("/components/combobox/");
  const input = page.getByRole("combobox", { name: "Region" });
  await input.click();
  await input.fill("dub");
  await expect(page.getByRole("option", { name: /Dublin/ })).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(input).toHaveValue(/Dublin/);
});

test("DataTable: sortable header toggles aria-sort", async ({ page }) => {
  await page.goto("/components/data-table/");
  const th = page.getByRole("columnheader", { name: /Service/ }).first();
  const btn = th.getByRole("button").first();
  await btn.focus();
  await page.keyboard.press("Enter");
  await expect(th).toHaveAttribute("aria-sort", "ascending");
  await btn.click();
  await expect(th).toHaveAttribute("aria-sort", "descending");
});
