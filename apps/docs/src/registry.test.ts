import { expect, test } from "vitest";
import { GROUPS, pages, resolve } from "./registry";

test("old hash routes redirect to their path routes", () => {
  const to = (hash: string) => resolve("/", hash).redirect;
  expect(to("#/components/button")).toBe("/components/button");
  expect(to("#/button")).toBe("/components/button");
  expect(to("#/data-table")).toBe("/components/data-table");
  expect(to("#/display")).toBe("/components/badge");
  expect(to("#/choices")).toBe("/components/checkbox");
  expect(to("#/overlays")).toBe("/components/dialog");
  expect(to("#/tokens")).toBe("/foundations/tokens");
  expect(to("#/inbox")).toBe("/screens/analytics");
  expect(to("#/screens/inbox")).toBe("/screens/analytics");
  expect(to("#/screens")).toBe("/screens/workspace");
  expect(to("#/app-shell?Services")).toBe("/components/app-shell");
  expect(to("#/nope")).toBe("/");
  expect(resolve("/", "#content").redirect).toBeUndefined(); // in-page anchors are not routes
});

test("path routes, section roots and unknown paths", () => {
  expect(resolve("/")).toEqual({ page: null });
  expect(resolve("/index.html")).toEqual({ page: null });
  expect(resolve("/components/select")).toEqual({ page: pages.find((p) => p.slug === "select") });
  expect(resolve("/components/select/").page?.slug).toBe("select");
  expect(resolve("/components/select/index.html").page?.slug).toBe("select");
  expect(resolve("/screens")).toMatchObject({ redirect: "/screens/workspace" });
  expect(resolve("/nope")).toEqual({ page: null, notFound: true });
  expect(resolve("/components/nope")).toEqual({ page: null, notFound: true });
  expect(resolve("/components/select/extra")).toEqual({ page: null, notFound: true });
});

test("slugs are unique and every component page has a known group", () => {
  expect(new Set(pages.map((p) => p.slug)).size).toBe(pages.length);
  for (const p of pages) if (p.section === "components") expect(GROUPS).toContain(p.group);
});

test("pages and screens never import the registry (an import cycle leaves the dev page blank)", async () => {
  const { readdirSync, readFileSync } = await import("node:fs");
  const { join } = await import("node:path");
  const dirs = ["pages", "screens"].map((d) => join(process.cwd(), "src", d)); // vitest runs from apps/docs
  const offenders = dirs.flatMap((d) => readdirSync(d).filter((f) => /from "\.\.\/registry"/.test(readFileSync(join(d, f), "utf8"))));
  expect(offenders).toEqual([]);
});
