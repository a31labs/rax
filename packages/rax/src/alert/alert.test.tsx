import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Alert } from "./alert";

test("danger Alert is announced as alert", () => {
  render(<Alert tone="danger">Failed</Alert>);
  expect(screen.getByRole("alert")).toHaveTextContent("Failed");
});
test("other tones are status and title renders", () => {
  render(<Alert tone="warn" title="Careful">Replica down</Alert>);
  expect(screen.getByRole("status")).toHaveTextContent("CarefulReplica down");
});
test("callers can override the role", () => {
  render(<Alert tone="danger" role="none">Inline note</Alert>);
  expect(screen.queryByRole("alert")).toBeNull();
  expect(screen.getByText("Inline note").closest(".rax-alert")).toHaveAttribute("role", "none");
});
