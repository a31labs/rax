import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { PageHeader } from "./page-header";

test("renders exactly one h1", () => {
  render(<PageHeader title="Services" />);
  expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  expect(screen.queryByRole("navigation")).toBeNull();
});

test("renders breadcrumbs and actions", () => {
  render(<PageHeader title="api" breadcrumbs={[{ label: "Prod", href: "#" }, { label: "api" }]} actions={<button>Deploy</button>} />);
  expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Deploy" })).toBeInTheDocument();
});

test("level renders the title at a lower heading level", () => {
  render(<PageHeader title="Services" level={2} />);
  expect(screen.getByRole("heading", { level: 2, name: "Services" })).toBeInTheDocument();
  expect(screen.queryByRole("heading", { level: 1 })).toBeNull();
});

test("icon sits inside the title, hidden from assistive tech", () => {
  render(<PageHeader title="Services" icon={<svg data-testid="i" />} />);
  const icon = screen.getByTestId("i").parentElement!;
  expect(icon).toHaveClass("rax-page-head__icon");
  expect(icon).toHaveAttribute("aria-hidden", "true");
  expect(screen.getByRole("heading", { level: 1, name: "Services" })).toContainElement(icon);
});

test("description renders under the title; renderLink reaches the breadcrumbs", () => {
  render(<PageHeader title="Links" description="Every short link on this domain" breadcrumbs={[{ label: "Home", href: "/" }, { label: "Links" }]}
    renderLink={({ children, ...p }) => <a data-router {...p}>{children}</a>} />);
  const desc = screen.getByText("Every short link on this domain");
  expect(desc).toHaveClass("rax-page-head__desc");
  expect(screen.getByRole("heading", { level: 1 }).compareDocumentPosition(desc) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("data-router");
});
