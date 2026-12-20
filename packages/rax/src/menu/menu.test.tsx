/* eslint-disable jsx-a11y/anchor-has-content -- content comes via render prop */
import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { Menu } from "./menu";

test("Menu onSelect fires via keyboard", async () => {
  const onSelect = vi.fn();
  render(<Menu trigger={<button>Actions</button>} items={[{ label: "Rename", onSelect: () => {} }, { label: "Delete", onSelect, danger: true }]} />);
  fireEvent.keyDown(screen.getByRole("button", { name: "Actions" }), { key: "ArrowDown" });
  const first = await screen.findByRole("menuitem", { name: "Rename" });
  fireEvent.keyDown(first, { key: "ArrowDown" });
  fireEvent.keyDown(screen.getByRole("menuitem", { name: "Delete" }), { key: "Enter" });
  expect(onSelect).toHaveBeenCalled();
});

test("Menu takes ref and className on its popup", () => {
  const ref = { current: null as HTMLDivElement | null };
  render(<Menu ref={ref} className="extra" defaultOpen trigger={<button>Actions</button>} items={[{ label: "Rename", onSelect: () => {} }]} />);
  expect(ref.current).toBe(screen.getByRole("menu"));
  expect(ref.current).toHaveClass("rax-menu", "extra");
});

test("rich items show an icon, a description and mark the current one", () => {
  render(<Menu defaultOpen trigger={<button>Switch</button>} items={[
    { label: "Operations", description: "Routes and vehicles", icon: <svg data-testid="i" />, current: true, onSelect: () => {} },
    { label: "Billing", description: "Invoices", onSelect: () => {} },
  ]} />);
  const cur = screen.getByRole("menuitem", { name: /Operations/ });
  expect(cur).toHaveTextContent("Routes and vehicles");
  expect(cur).toHaveAttribute("aria-current", "true");
  expect(screen.getByTestId("i").parentElement).toHaveAttribute("aria-hidden", "true");
  expect(screen.getByRole("menuitem", { name: /Billing/ })).not.toHaveAttribute("aria-current");
});

test("Menu items with href are real links, renderLink plugs in a router link", async () => {
  render(<Menu defaultOpen trigger={<button>Org</button>} renderLink={(p) => <a data-router="" {...p} />} items={[{ label: "Acme", href: "/acme", current: true }, { label: "Sign out", onSelect: () => {} }]} />);
  const link = await screen.findByRole("menuitem", { name: "Acme" });
  expect(link.tagName).toBe("A");
  expect(link).toHaveAttribute("href", "/acme");
  expect(link).toHaveAttribute("data-router");
  expect(link).toHaveAttribute("aria-current", "true");
  expect(screen.getByRole("menuitem", { name: "Sign out" }).tagName).not.toBe("A");
});

test("align positions the popup against the trigger", () => {
  render(<Menu align="end" defaultOpen trigger={<button>Actions</button>} items={[{ label: "Rename", onSelect: () => {} }]} />);
  expect(screen.getByRole("menu").parentElement).toHaveAttribute("data-align", "end");
});
