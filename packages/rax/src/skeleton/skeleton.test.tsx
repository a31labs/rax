import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Skeleton } from "./skeleton";

test("Skeleton applies width", () => {
  render(<Skeleton width="40%" data-testid="s" />);
  expect(screen.getByTestId("s")).toHaveStyle({ width: "40%" });
});
