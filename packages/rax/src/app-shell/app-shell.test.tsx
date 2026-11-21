import { render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { AppShell } from "./app-shell";

const nav = [{ label: "Services", href: "/s", current: true }, { label: "Secrets", href: "/x" }];

test("nav landmark, current item and main content", () => {
  render(<AppShell brand="Acme" nav={nav}>Body</AppShell>);
  const n = screen.getByRole("navigation", { name: "Main" });
  const cur = screen.getByRole("link", { name: "Services" });
  expect(n).toContainElement(cur);
  expect(cur).toHaveAttribute("aria-current", "page");
  expect(cur).toHaveClass("rax-nav__link");
  expect(screen.getByRole("link", { name: "Secrets" })).not.toHaveAttribute("aria-current");
  expect(screen.getByRole("main")).toHaveTextContent("Body");
});

test("renderLink is called once per item with the computed className", () => {
  const renderLink = vi.fn((p: { href: string; className: string; children: React.ReactNode }) => <a href={p.href} className={p.className}>{p.children}</a>);
  render(<AppShell brand="Acme" nav={nav} renderLink={renderLink}>Body</AppShell>);
  expect(renderLink).toHaveBeenCalledTimes(2);
  expect(renderLink.mock.calls[0]![0]).toMatchObject({ href: "/s", className: "rax-nav__link", "aria-current": "page" });
  expect(screen.getByRole("link", { name: "Secrets" })).toHaveClass("rax-nav__link");
});
