import { act, render, renderHook, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Input } from "../input";
import { Field } from "./field";
import { useBlurValidation } from "./use-blur-validation";

test("Field wires label, hint and error", () => {
  render(<Field label="Health check URL" hint="Full URL" error="Enter a full URL"><Input /></Field>);
  const input = screen.getByLabelText("Health check URL");
  expect(input).toHaveAttribute("aria-invalid", "true");
  expect(input).toHaveAccessibleDescription("Enter a full URL");
});

test("Field uses the hint when there is no error", () => {
  render(<Field label="Name" hint="Shown in lists"><Input /></Field>);
  const input = screen.getByLabelText("Name");
  expect(input).not.toHaveAttribute("aria-invalid");
  expect(input).toHaveAccessibleDescription("Shown in lists");
});

test("useBlurValidation: silent until blur, then live", () => {
  const { result, rerender } = renderHook(({ v }) => useBlurValidation(v, (x: string) => (x.startsWith("http") ? undefined : "Enter a full URL")), { initialProps: { v: "loc" } });
  expect(result.current.error).toBeUndefined();
  act(() => result.current.onBlur());
  expect(result.current.error).toBe("Enter a full URL");
  rerender({ v: "https://x" });
  expect(result.current.error).toBeUndefined();
});

test("Field merges the child's describedby and keeps its id", () => {
  render(<Field label="Name" hint="Hint"><Input id="mine" aria-describedby="extra" /></Field>);
  const input = screen.getByLabelText("Name");
  expect(input).toHaveAttribute("id", "mine");
  expect(input.getAttribute("aria-describedby")).toMatch(/^extra .+-note$/);
});

test("Field preserves the child's own aria-invalid when no error is set", () => {
  render(<Field label="Name"><Input aria-invalid /></Field>);
  expect(screen.getByLabelText("Name")).toHaveAttribute("aria-invalid", "true");
});

test("Field takes ref on its root", () => {
  const ref = { current: null as HTMLDivElement | null };
  render(<Field ref={ref} label="Name"><Input /></Field>);
  expect(ref.current).toHaveClass("rax-field");
});
