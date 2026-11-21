import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { expect, test, vi } from "vitest";
import { Field } from "../field";
import { ColorInput } from "./color-input";

function Color({ allowEmpty, onChange }: { allowEmpty?: boolean; onChange?: (v: string) => void }) {
  const [v, setV] = useState("#3366ff");
  return <ColorInput aria-label="Brand" allowEmpty={allowEmpty} value={v} onValueChange={(x) => { setV(x); onChange?.(x); }} />;
}
const hex = () => screen.getByRole("textbox", { name: "Brand" });
const swatch = () => screen.getByLabelText("Pick colour") as HTMLInputElement;

test("typing #rgb or #rrggbb updates the value and the swatch; partial text waits", () => {
  const onChange = vi.fn();
  render(<Color onChange={onChange} />);
  fireEvent.change(hex(), { target: { value: "#F0" } });
  expect(onChange).not.toHaveBeenCalled();
  fireEvent.change(hex(), { target: { value: "#F0A" } });
  expect(onChange).toHaveBeenLastCalledWith("#ff00aa");
  expect(swatch().value).toBe("#ff00aa");
  expect(hex()).toHaveValue("#F0A");
  fireEvent.blur(hex());
  expect(hex()).toHaveValue("#ff00aa");
});

test("swatch updates the text; invalid text reverts on blur; empty only with allowEmpty", () => {
  const { unmount } = render(<Color />);
  fireEvent.change(swatch(), { target: { value: "#00ff00" } });
  expect(hex()).toHaveValue("#00ff00");
  fireEvent.change(hex(), { target: { value: "" } });
  fireEvent.blur(hex());
  expect(hex()).toHaveValue("#00ff00");
  unmount();
  const onChange = vi.fn();
  render(<Color allowEmpty onChange={onChange} />);
  fireEvent.change(hex(), { target: { value: "" } });
  expect(onChange).toHaveBeenLastCalledWith("");
});

test("works inside Field", () => {
  render(<Field label="Accent" hint="Hex"><ColorInput value="#000000" onValueChange={() => {}} /></Field>);
  expect(screen.getByLabelText("Accent")).toHaveAccessibleDescription("Hex");
});
