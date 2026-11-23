import userEvent from "@testing-library/user-event";
import { render, screen } from "@testing-library/react";
import { useState } from "react";
import { expect, test, vi } from "vitest";
import { Field } from "../field";
import { OtpInput } from "./otp-input";

function C({ onComplete, length }: { onComplete?: (v: string) => void; length?: number }) {
  const [v, setV] = useState("");
  return <Field label="Code"><OtpInput length={length} value={v} onValueChange={setV} onComplete={onComplete} /></Field>;
}

test("typing advances, Backspace goes back, completion fires once full", async () => {
  const onComplete = vi.fn();
  render(<C onComplete={onComplete} length={4} />);
  const cells = screen.getAllByRole("textbox");
  expect(cells).toHaveLength(4);
  expect(cells[0]).toHaveAccessibleName("Code");
  await userEvent.click(cells[0]!);
  await userEvent.keyboard("12");
  expect(cells[2]).toHaveFocus();
  await userEvent.keyboard("{Backspace}");
  expect(cells[1]).toHaveValue("");
  await userEvent.keyboard("234");
  expect(cells.map((c) => (c as HTMLInputElement).value).join("")).toBe("1234");
  expect(onComplete).toHaveBeenCalledWith("1234");
});

test("paste fills the cells; non-digits are dropped", async () => {
  render(<C />);
  await userEvent.click(screen.getAllByRole("textbox")[0]!);
  await userEvent.paste("12-34 56");
  expect(screen.getAllByRole("textbox").map((c) => (c as HTMLInputElement).value).join("")).toBe("123456");
});

test("Field error marks every cell invalid and describes the group; mask hides characters", () => {
  const { rerender } = render(<Field label="Code" error="Wrong code"><OtpInput length={3} value="12" onValueChange={() => {}} /></Field>);
  const cells = screen.getAllByRole("textbox");
  for (const c of cells) expect(c).toHaveAttribute("aria-invalid", "true");
  expect(screen.getByRole("group")).toHaveAccessibleDescription("Wrong code");
  rerender(<OtpInput aria-label="Code" length={3} value="12" onValueChange={() => {}} mask disabled />);
  const input = document.querySelector(".rax-otp__cell")!;
  expect(input).toHaveAttribute("type", "password");
  expect(input).toBeDisabled();
  expect(input).toHaveAccessibleName("Code");
});
