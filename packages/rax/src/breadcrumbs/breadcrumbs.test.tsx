import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Breadcrumbs } from "./breadcrumbs";

test("Breadcrumbs mark the current page and use slashes", () => {
  render(<Breadcrumbs items={[{ label: "Production", href: "#" }, { label: "Services" }]} />);
  expect(screen.getByText("Services")).toHaveAttribute("aria-current", "page");
  expect(screen.getByRole("navigation", { name: "Breadcrumb" }).textContent).toContain("/");
});

test("renderLink renders the app's own link with the item's attrs", () => {
  render(<Breadcrumbs items={[{ label: "Production", href: "/prod", attrs: { "data-x": "1" } }, { label: "Services" }]}
    renderLink={({ children, ...p }) => <a data-router {...p}>{children}</a>} />);
  const link = screen.getByRole("link", { name: "Production" });
  expect(link).toHaveAttribute("data-router");
  expect(link).toHaveAttribute("href", "/prod");
  expect(link).toHaveAttribute("data-x", "1");
  expect(link).toHaveClass("rax-crumbs__link");
});
