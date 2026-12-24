import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { App, PageBoundary } from "./App";

afterEach(cleanup);

test("old hash URLs are replaced, link clicks navigate in place and update the head", () => {
  history.replaceState(null, "", "/#/button");
  render(<App />);
  expect(location.pathname + location.hash).toBe("/components/button");
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Button");
  fireEvent.click(screen.getByRole("link", { name: "Input" }));
  expect(location.pathname).toBe("/components/input");
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Input");
  expect(document.title).toBe("Input · Rax");
});

test("a page that throws shows a reload message instead of a blank app", () => {
  const spy = vi.spyOn(console, "error").mockImplementation(() => {});
  const Broken = () => { throw new Error("boom"); };
  render(<PageBoundary><Broken /></PageBoundary>);
  expect(screen.getByRole("alert").textContent).toContain("could not be shown");
  expect(screen.getByRole("button", { name: "Reload" })).toBeTruthy();
  spy.mockRestore();
});

test("the footer links the imprint and privacy notice", () => {
  history.replaceState(null, "", "/");
  render(<App />);
  expect(screen.getByRole("link", { name: "GitHub" }).getAttribute("href")).toBe("https://github.com/a31labs/rax");
  expect(screen.getByRole("link", { name: "a31 Labs" }).getAttribute("href")).toBe("https://a31.at/");
  expect(screen.getByRole("link", { name: "Imprint" }).getAttribute("href")).toBe("https://a31.at/imprint/");
  expect(screen.getByRole("link", { name: "Privacy" }).getAttribute("href")).toBe("https://a31.at/privacy/");
});

test("header and footer show the package version the docs were built from", async () => {
  const { version } = (await import("../../../packages/rax/package.json")).default;
  history.replaceState(null, "", "/");
  render(<App />);
  expect(screen.getByRole("link", { name: `v${version} on npm` }).textContent).toBe(`v${version}`);
  expect(document.querySelector(".docs-foot")!.textContent).toContain(`Rax ${version} is MIT licensed.`);
});

test("pointing at a page link starts loading that page", async () => {
  const { pages } = await import("./registry");
  const input = pages.find((p) => p.slug === "input")!;
  const preload = vi.spyOn(input.Component, "preload");
  history.replaceState(null, "", "/components/button");
  render(<App />);
  fireEvent.pointerOver(screen.getByRole("link", { name: "Input" }));
  expect(preload).toHaveBeenCalled();
  preload.mockRestore();
});
