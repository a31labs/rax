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
test("action renders after the text, inside the alert, with the title above", () => {
  render(<Alert tone="danger" title="Load failed" action={<button>Retry</button>}>Network error</Alert>);
  const alert = screen.getByRole("alert");
  const retry = screen.getByRole("button", { name: "Retry" });
  expect(alert).toContainElement(retry);
  expect(alert).toHaveTextContent("Load failedNetwork errorRetry");
  expect(retry.parentElement).toHaveClass("rax-alert__action");
});
