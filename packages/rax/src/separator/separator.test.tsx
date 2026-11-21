import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Separator } from "./separator";

test("Separator renders with separator role", () => {
  render(<Separator />);
  expect(screen.getByRole("separator")).toBeInTheDocument();
});
