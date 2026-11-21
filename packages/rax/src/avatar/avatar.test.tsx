import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Avatar } from "./avatar";

test("Avatar renders initials and names itself", () => {
  render(<Avatar name="Ada Lovelace" />);
  expect(screen.getByLabelText("Ada Lovelace")).toHaveTextContent("AL");
});
test("single-word name gives one initial", () => {
  render(<Avatar name="plato" />);
  expect(screen.getByLabelText("plato")).toHaveTextContent("P");
});
