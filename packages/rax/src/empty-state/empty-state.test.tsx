import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { EmptyState } from "./empty-state";

test("renders title, description and action", () => {
  render(<EmptyState title="No services" description="Create one." action={<button>Create</button>} />);
  expect(screen.getByText("No services")).toBeInTheDocument();
  expect(screen.getByText("Create one.")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Create" })).toBeInTheDocument();
});

test("without action renders no button", () => {
  render(<EmptyState title="Nothing" />);
  expect(screen.queryByRole("button")).toBeNull();
});
