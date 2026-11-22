import { expect, test } from "vitest";
import { GROUPS, pages, resolve } from "./registry";

test("old flat slugs redirect to their new routes", () => {
  expect(resolve("#/button")).toMatchObject({ redirect: "#/components/button" });
  expect(resolve("#/data-table")).toMatchObject({ redirect: "#/components/data-table" });
  expect(resolve("#/display")).toMatchObject({ redirect: "#/components/badge" });
  expect(resolve("#/choices")).toMatchObject({ redirect: "#/components/checkbox" });
  expect(resolve("#/overlays")).toMatchObject({ redirect: "#/components/dialog" });
  expect(resolve("#/tokens")).toMatchObject({ redirect: "#/foundations/tokens" });
  expect(resolve("#/inbox")).toMatchObject({ redirect: "#/screens/analytics" });
  expect(resolve("#/screens/inbox")).toMatchObject({ redirect: "#/screens/analytics" });
  expect(resolve("#/app-shell?Services")).toMatchObject({ redirect: "#/components/app-shell" });
});

test("new routes, section roots and unknown routes", () => {
  expect(resolve("")).toEqual({ page: null });
  expect(resolve("#/")).toEqual({ page: null });
  expect(resolve("#/components/select").page?.slug).toBe("select");
  expect(resolve("#/components/select").redirect).toBeUndefined();
  expect(resolve("#/screens")).toMatchObject({ redirect: "#/screens/workspace" });
  expect(resolve("#/nope")).toEqual({ page: null, redirect: "#/" });
});

test("slugs are unique and every component page has a known group", () => {
  expect(new Set(pages.map((p) => p.slug)).size).toBe(pages.length);
  for (const p of pages) if (p.section === "components") expect(GROUPS).toContain(p.group);
});
