import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Breadcrumbs } from "./breadcrumbs";

test("Breadcrumbs mark the current page and use slashes", () => {
  render(<Breadcrumbs items={[{ label: "Production", href: "#" }, { label: "Services" }]} />);
  expect(screen.getByText("Services")).toHaveAttribute("aria-current", "page");
  expect(screen.getByRole("navigation", { name: "Breadcrumb" }).textContent).toContain("/");
});
