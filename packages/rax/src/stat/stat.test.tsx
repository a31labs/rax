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
