import userEvent from "@testing-library/user-event";
import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { expect, test, vi } from "vitest";
import { Field } from "../field";
import { NumberInput } from "./number-input";

function Controlled({ onChange }: { onChange?: (v: number | null) => void }) {
  const [v, setV] = useState<number | null>(5);
  return <NumberInput aria-label="Replicas" min={0} max={6} value={v} onValueChange={(n) => { setV(n); onChange?.(n); }} />;
}

test("step buttons and arrow keys change the value within min and max", async () => {
  const onChange = vi.fn();
  render(<Controlled onChange={onChange} />);
  const input = screen.getByRole("textbox", { name: "Replicas" });
  await userEvent.click(screen.getByRole("button", { name: "Increase" }));
  expect(input).toHaveValue("6");
  expect(screen.getByRole("button", { name: "Increase" })).toBeDisabled();
  fireEvent.keyDown(input, { key: "ArrowDown" });
  expect(input).toHaveValue("5");
  expect(onChange).toHaveBeenLastCalledWith(5);
});

test("works inside Field; ref, aria-invalid on the input; className on the wrapper; format applies", () => {
  const ref = { current: null as HTMLInputElement | null };
  const { container } = render(
    <Field label="Price" error="Too low"><NumberInput ref={ref} className="extra" value={1234.5} format={{ style: "currency", currency: "EUR" }} locale="en-US" /></Field>,
  );
  const input = screen.getByLabelText("Price");
  expect(ref.current).toBe(input);
  expect(input).toHaveAttribute("aria-invalid", "true");
  expect(input).toHaveAccessibleDescription("Too low");
  expect(input).toHaveValue("€1,234.50");
  expect(container.querySelector(".rax-number")).toHaveClass("extra");
});

test("controls={false} renders no buttons", () => {
  render(<NumberInput aria-label="N" controls={false} />);
  expect(screen.queryByRole("button")).toBeNull();
});
