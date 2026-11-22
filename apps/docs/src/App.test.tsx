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
  expect(screen.getByRole("link", { name: "Imprint" }).getAttribute("href")).toBe("https://a31.at/imprint/");
  expect(screen.getByRole("link", { name: "Privacy" }).getAttribute("href")).toBe("https://a31.at/privacy/");
});
