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
