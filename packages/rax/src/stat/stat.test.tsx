import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Stat, StatGrid } from "./stat";

test("Stat shows label and value; StatGrid is a group of them", () => {
  render(<StatGrid><Stat label="Uptime" value="99.9%" /><Stat label="Errors" value={4} /></StatGrid>);
  expect(screen.getByText("Uptime")).toBeInTheDocument();
  expect(screen.getByText("99.9%")).toBeInTheDocument();
  expect(screen.getByRole("group")).toContainElement(screen.getByText("Errors"));
});

test("icon tile, hint and separate cards", () => {
  const { container } = render(<StatGrid separate><Stat label="Expiring soon" value="3" hint="in the next 30 days" icon={<svg data-testid="i" />} iconTone="warn" /></StatGrid>);
  expect(container.firstElementChild).toHaveClass("rax-stats--separate");
  expect(screen.getByTestId("i").parentElement).toHaveClass("rax-stat__icon", "rax-stat__icon--warn");
  expect(screen.getByTestId("i").parentElement).toHaveAttribute("aria-hidden", "true");
  expect(screen.getByText("in the next 30 days")).toHaveClass("rax-stat__hint");
});

test("linked Stat: the value is a stretched link named by label and value, through renderLink or LinkProvider", () => {
  const { container } = render(<Stat label="Open errors" value={12} href="/errors?status=open" />);
  const link = screen.getByRole("link", { name: "Open errors: 12" });
  expect(link).toHaveAttribute("href", "/errors?status=open");
  expect(link).toHaveClass("rax-stat__link");
  expect(container.firstChild).toHaveClass("rax-stat--linked");
});

test("renderLink plugs in a router link; a plain Stat has no link", () => {
  render(<Stat label="Monitors" value="4" href="/m" renderLink={({ href, className, children, ...rest }) => <a data-router href={href} className={className} {...rest}>{children}</a>} />);
  expect(screen.getByRole("link", { name: "Monitors: 4" })).toHaveAttribute("data-router");
  render(<Stat label="Plain" value="1" />);
  expect(screen.getAllByRole("link")).toHaveLength(1);
});

test("tone colours the value, size lg enlarges it", () => {
  const { container } = render(<Stat label="Down" value="2" tone="danger" size="lg" />);
  expect(container.firstChild).toHaveClass("rax-stat--danger", "rax-stat--lg");
});
