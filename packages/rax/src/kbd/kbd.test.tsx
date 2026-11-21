import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Kbd } from "./kbd";

test("Kbd renders a kbd element with its keys", () => {
  render(<Kbd>⌘K</Kbd>);
  expect(screen.getByText("⌘K").tagName).toBe("KBD");
});
