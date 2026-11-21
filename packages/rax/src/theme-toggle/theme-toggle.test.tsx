import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

let systemDark = false;
const mqListeners = new Set<() => void>();
beforeEach(() => {
  vi.resetModules();
  localStorage.clear();
  document.documentElement.removeAttribute("data-mode");
  systemDark = false;
  window.matchMedia = ((q: string) => ({
    get matches() { return q.includes("dark") && systemDark; },
    addEventListener: (_: string, l: () => void) => mqListeners.add(l), removeEventListener: (_: string, l: () => void) => mqListeners.delete(l),
  })) as unknown as typeof window.matchMedia;
});
afterEach(() => mqListeners.clear());
const load = () => import("./theme-toggle");

test("toggle flips mode, persists it, sets data-mode and keeps every subscriber in sync", async () => {
  const { ThemeToggle, useMode } = await load();
  const Show = () => <output>{useMode().resolved}</output>;
  render(<><ThemeToggle /><Show /></>);
  await userEvent.click(screen.getByRole("button", { name: "Switch to dark mode" }));
  expect(screen.getByRole("status")).toHaveTextContent("dark");
  expect(localStorage.getItem("rax-mode")).toBe("dark");
  expect(document.documentElement).toHaveAttribute("data-mode", "dark");
  expect(screen.getByRole("button", { name: "Switch to light mode" })).toBeInTheDocument();
});

test("system mode follows prefers-color-scheme and removes data-mode", async () => {
  localStorage.setItem("rax-mode", "light");
  const { useMode } = await load();
  let api!: ReturnType<typeof useMode>;
  const Probe = () => { api = useMode(); return null; };
  render(<Probe />);
  expect(document.documentElement).toHaveAttribute("data-mode", "light");
  act(() => api.setMode("system"));
  expect(document.documentElement).not.toHaveAttribute("data-mode");
  expect(localStorage.getItem("rax-mode")).toBeNull();
  expect(api.resolved).toBe("light");
  systemDark = true;
  act(() => mqListeners.forEach((l) => l()));
  expect(api).toMatchObject({ mode: "system", resolved: "dark" });
});

test("blocked storage does not throw", async () => {
  const get = vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("blocked"); });
  const set = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("blocked"); });
  const { ThemeToggle } = await load();
  render(<ThemeToggle />);
  await userEvent.click(screen.getByRole("button", { name: "Switch to dark mode" }));
  expect(document.documentElement).toHaveAttribute("data-mode", "dark");
  get.mockRestore(); set.mockRestore();
});

test("server render uses the light snapshot; modeScript applies the stored mode", async () => {
  const { ThemeToggle, modeScript } = await load();
  expect(renderToString(<ThemeToggle />)).toContain("Switch to dark mode");
  localStorage.setItem("rax-mode", "dark");
  new Function(modeScript)();
  expect(document.documentElement).toHaveAttribute("data-mode", "dark");
});
