import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Field } from "../field";
import { PasswordInput } from "./password-input";

test("toggle shows and hides the password", () => {
  render(<PasswordInput aria-label="Password" defaultValue="hunter2" />);
  const input = screen.getByLabelText("Password");
  expect(input).toHaveAttribute("type", "password");
  fireEvent.click(screen.getByRole("button", { name: "Show password" }));
  expect(input).toHaveAttribute("type", "text");
  fireEvent.click(screen.getByRole("button", { name: "Hide password" }));
  expect(input).toHaveAttribute("type", "password");
});

test("works inside Field; className on wrapper, ref on input; disabled disables the toggle", () => {
  const ref = { current: null as HTMLInputElement | null };
  const { container } = render(<Field label="Password" hint="12 characters or more"><PasswordInput ref={ref} className="extra" disabled /></Field>);
  const input = screen.getByLabelText("Password");
  expect(ref.current).toBe(input);
  expect(input).toHaveAccessibleDescription("12 characters or more");
  expect(container.querySelector(".rax-password")).toHaveClass("extra");
  expect(screen.getByRole("button", { name: "Show password" })).toBeDisabled();
});
