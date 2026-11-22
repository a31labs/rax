import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { IconButton } from "../icon-button";
import { Button } from "./index";

afterEach(() => vi.useRealTimers());

test("defaults to a secondary non-submit button", () => {
  render(<Button>Save</Button>);
  const b = screen.getByRole("button", { name: "Save" });
  expect(b).toHaveClass("rax-btn", "rax-btn--secondary");
  expect(b).toHaveAttribute("type", "button");
});
test("variant, size, className and type are honoured", () => {
  render(<Button variant="danger" size="sm" type="submit" className="x">Go</Button>);
  const b = screen.getByRole("button");
  expect(b).toHaveClass("rax-btn--danger", "rax-btn--sm", "x");
  expect(b).toHaveAttribute("type", "submit");
});
test("loading: busy, ignores clicks, spinner only after 100ms", () => {
  vi.useFakeTimers();
  const onClick = vi.fn();
  render(<Button loading onClick={onClick}>Save</Button>);
  const b = screen.getByRole("button");
  expect(b).toHaveAttribute("aria-busy", "true");
  expect(b).toHaveAttribute("aria-disabled", "true");
  fireEvent.click(b); fireEvent.click(b);
  expect(onClick).not.toHaveBeenCalled();
  expect(screen.queryByRole("status")).toBeNull();
  expect(screen.getByRole("button", { name: "Save" })).toBe(b);
  act(() => vi.advanceTimersByTime(100));
  expect(screen.getByRole("button", { name: "Save" })).toBe(b);
  expect(screen.getByRole("status")).toBeInTheDocument();
  expect(screen.getByText("Save")).toBeInTheDocument();
});
test("IconButton requires and exposes its label", () => {
  render(<IconButton label="Delete" icon={<svg />} />);
  const b = screen.getByRole("button", { name: "Delete" });
  expect(b).toHaveAttribute("title", "Delete");
  expect(b).toHaveClass("rax-btn--icon");
});
test("a loading submit button does not submit its form", () => {
  const spy = vi.fn((e: { preventDefault(): void }) => e.preventDefault());
  render(<form onSubmit={spy}><Button type="submit" loading>Save</Button></form>);
  fireEvent.click(screen.getByRole("button"));
  expect(spy).not.toHaveBeenCalled();
});
test("aria-disabled blocks clicks and form submit like loading", () => {
  const onClick = vi.fn();
  const submit = vi.fn((e: { preventDefault(): void }) => e.preventDefault());
  render(<form onSubmit={submit}><Button type="submit" aria-disabled="true" onClick={onClick}>Save</Button></form>);
  const b = screen.getByRole("button");
  expect(b).toHaveAttribute("aria-disabled", "true");
  fireEvent.click(b);
  expect(onClick).not.toHaveBeenCalled();
  expect(submit).not.toHaveBeenCalled();
});

test.each([
  ["primary", "ok", "rax-btn--tone-ok"],
  ["outline", "warn", "rax-btn--tone-warn"],
  ["outline", "danger", "rax-btn--tone-danger"],
] as const)("%s button with tone %s", (variant, tone, cls) => {
  render(<Button variant={variant} tone={tone}>Go</Button>);
  expect(screen.getByRole("button", { name: "Go" })).toHaveClass(`rax-btn--${variant}`, cls);
});

test("the accent tone adds no modifier", () => {
  render(<Button variant="outline">Go</Button>);
  expect(screen.getByRole("button", { name: "Go" }).className).not.toMatch(/tone/);
});

test("ButtonLink is a real link with button classes, renderLink plugs in a router link", async () => {
  const { ButtonLink } = await import("./button");
  const { getByRole, rerender } = render(<ButtonLink href="/x" variant="primary" size="sm">Open</ButtonLink>);
  const a = getByRole("link", { name: "Open" });
  expect(a).toHaveAttribute("href", "/x");
  expect(a).toHaveClass("rax-btn", "rax-btn--primary", "rax-btn--sm");
  rerender(<ButtonLink href="/y" renderLink={({ href, children, ...p }) => <a data-router="" href={href} {...p}>{children}</a>}>Go</ButtonLink>);
  expect(getByRole("link", { name: "Go" })).toHaveAttribute("data-router");
});
