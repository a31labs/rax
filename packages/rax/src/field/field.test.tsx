import { readFileSync } from "node:fs";
import { act, render, renderHook, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Checkbox } from "../checkbox";
import { Input } from "../input";
import { Field, FieldError, FieldGroup } from "./field";
import { useBlurValidation } from "./use-blur-validation";

// a variable path: Vite rewrites `new URL("literal", import.meta.url)` into an asset URL
const file = "./field.css";
const css = () => readFileSync(new URL(file, import.meta.url), "utf8");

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

test("Field rows stay at the top when a grid sibling is taller", () => {
  expect(css()).toMatch(/\.rax-field\s*\{[^}]*align-content:\s*start/);
});

test("FieldGroup names the group by its legend and wires hint, error and aria-invalid", () => {
  const { rerender } = render(<FieldGroup label="Notify" hint="Pick any"><Checkbox label="Email" /></FieldGroup>);
  const group = screen.getByRole("group", { name: "Notify" });
  expect(group).toHaveAccessibleDescription("Pick any");
  expect(group).not.toHaveAttribute("aria-invalid");
  rerender(<FieldGroup label="Notify" hint="Pick any" error="Pick at least one"><Checkbox label="Email" /></FieldGroup>);
  expect(group).toHaveAttribute("aria-invalid", "true");
  expect(group).toHaveAccessibleDescription("Pick at least one");
  expect(group.querySelector(".rax-hint .rax-status-icon")).not.toBeNull();
});

test("FieldGroup error styling does not reach the hints of nested Fields", () => {
  expect(css()).toMatch(/\.rax-field--error > \.rax-hint/);
});

test("FieldError shows the danger glyph and renders nothing without a message", () => {
  const { container, rerender } = render(<FieldError id="e">Enter a target</FieldError>);
  const p = screen.getByText("Enter a target").closest("p")!; // the text has a span of its own, see lib/own-text
  expect(p).toHaveAttribute("id", "e");
  expect(p.querySelector(".rax-status-icon")).not.toBeNull();
  rerender(<FieldError>{undefined}</FieldError>);
  expect(container).toBeEmptyDOMElement();
});

test("Field description, required, optional, hideLabel", () => {
  const { rerender } = render(<Field label="Email" description="We never share it" hint="Work address" required hideLabel><Input /></Field>);
  const input = screen.getByLabelText(/Email/);
  expect(input).toBeRequired();
  expect(input).toHaveAccessibleDescription("We never share it Work address");
  expect(screen.getByText(/Email/).className).toContain("rax-sr-only");
  rerender(<Field label="Nick" optional labels={{ optional: "Optional" }}><Input /></Field>);
  expect(screen.getByText("(Optional)")).toBeInTheDocument();
});
