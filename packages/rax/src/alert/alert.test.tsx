import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Alert } from "./alert";
import { Separator } from "../separator";
import { Skeleton } from "../skeleton";

test("danger Alert is announced as alert", () => {
  render(<Alert tone="danger">Failed</Alert>);
  expect(screen.getByRole("alert")).toHaveTextContent("Failed");
});
test("other tones are status and title renders", () => {
  render(<Alert tone="warn" title="Careful">Replica down</Alert>);
  expect(screen.getByRole("status")).toHaveTextContent("CarefulReplica down");
});
test("Separator and Skeleton render", () => {
  render(<><Separator /><Skeleton width="40%" data-testid="s" /></>);
  expect(screen.getByRole("separator")).toBeInTheDocument();
  expect(screen.getByTestId("s")).toHaveStyle({ width: "40%" });
});
