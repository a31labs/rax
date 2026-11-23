import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { expect, test, vi } from "vitest";
import { Slider } from "./slider";

test("single slider is labelled, keys step it, value shows formatted", () => {
  const onChange = vi.fn();
  function C() {
    const [v, setV] = useState(40);
    return <Slider label="CPU limit" value={v} onValueChange={(n) => { setV(n); onChange(n); }} step={10} showValue format={{ style: "unit", unit: "percent" }} locale="en-US" />;
  }
  render(<C />);
  const thumb = screen.getByRole("slider", { name: "CPU limit" });
  expect(thumb).toHaveAttribute("aria-valuenow", "40");
  fireEvent.keyDown(thumb, { key: "ArrowRight" });
  expect(onChange).toHaveBeenLastCalledWith(50);
  expect(screen.getByText("50%")).toBeInTheDocument();
});

test("range slider has Minimum and Maximum thumbs and reports a pair", () => {
  const onChange = vi.fn();
  render(<Slider label="Price" defaultValue={[20, 80]} onValueChange={onChange} />);
  const lo = screen.getByRole("slider", { name: "Price Minimum" });
  expect(screen.getByRole("slider", { name: "Price Maximum" })).toHaveAttribute("aria-valuenow", "80");
  fireEvent.keyDown(lo, { key: "ArrowRight" });
  expect(onChange).toHaveBeenLastCalledWith([21, 80]);
});

test("disabled slider disables its thumb", () => {
  render(<Slider label="Volume" defaultValue={3} disabled />);
  expect(screen.getByRole("slider", { name: "Volume" })).toBeDisabled();
});
