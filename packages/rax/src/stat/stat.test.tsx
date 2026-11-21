import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Stat, StatGrid } from "./stat";

test("Stat shows label and value; StatGrid is a group of them", () => {
  render(<StatGrid><Stat label="Uptime" value="99.9%" /><Stat label="Errors" value={4} /></StatGrid>);
  expect(screen.getByText("Uptime")).toBeInTheDocument();
  expect(screen.getByText("99.9%")).toBeInTheDocument();
  expect(screen.getByRole("group")).toContainElement(screen.getByText("Errors"));
});
