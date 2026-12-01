import { readFileSync } from "node:fs";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { Field, useBlurValidation } from "../field";
import { expect, test, vi } from "vitest";
import { Dialog } from "../dialog";
import { MultiSelect, Select } from "./select";

const cssFile = "./select.css";

test("Select calls onValueChange with the item value", async () => {
  const onValueChange = vi.fn();
  render(<Select value="small" onValueChange={onValueChange} items={[{ value: "small", label: "Small" }, { value: "large", label: "Large" }]} />);
  const trigger = screen.getByRole("combobox");
  fireEvent.keyDown(trigger, { key: "ArrowDown" });
  const large = await screen.findByRole("option", { name: "Large" });
  fireEvent.keyDown(large, { key: "ArrowDown" });
  fireEvent.keyDown(large, { key: "Enter" });
  expect(onValueChange).toHaveBeenCalledWith("large");
});

test("Select action runs onSelect below a separator and keeps the value", async () => {
  const onValueChange = vi.fn();
  const onSelect = vi.fn();
  render(<Select defaultOpen value="small" onValueChange={onValueChange} items={[{ value: "small", label: "Small" }]} action={{ label: "Add size", icon: <svg data-testid="plus" />, onSelect }} />);
  const add = await screen.findByRole("option", { name: "Add size" });
  expect(add.previousElementSibling).toHaveClass("rax-select__separator");
  expect(screen.getByTestId("plus").closest(".rax-select__action-icon")).toHaveAttribute("aria-hidden");
  const small = screen.getByRole("option", { name: "Small" });
  fireEvent.keyDown(small, { key: "ArrowDown" });
  fireEvent.keyDown(add, { key: "Enter" });
  expect(onSelect).toHaveBeenCalledOnce();
  expect(onValueChange).not.toHaveBeenCalled();
  expect(screen.getByRole("combobox")).toHaveTextContent("Small");
});

test("readOnly Select does not open", () => {
  render(<Select value="small" onValueChange={() => {}} readOnly items={[{ value: "small", label: "Small" }]} />);
  fireEvent.keyDown(screen.getByRole("combobox"), { key: "ArrowDown" });
  expect(screen.queryByRole("option")).toBeNull();
});

test("Select popup inside a Dialog uses the floating layer above the dialog", async () => {
  render(<Dialog open onOpenChange={() => {}} title="Edit"><Select defaultOpen value="small" onValueChange={() => {}} items={[{ value: "small", label: "Small" }]} /></Dialog>);
  const option = await screen.findByRole("option", { name: "Small" });
  expect(option.closest(".rax-float-pos")).not.toBeNull();
  const z = (file: string, sel: string) => Number(new RegExp(`${sel.replace(".", "\\.")}\\s*\\{[^}]*z-index:\\s*(\\d+)`).exec(readFileSync(new URL(file, import.meta.url), "utf8"))![1]);
  expect(z("../popover/popover.css", ".rax-float-pos")).toBeGreaterThan(z("../dialog/dialog.css", ".rax-dialog"));
});

function SizeForm() {
  const [v, setV] = useState("");
  const { error, onBlur } = useBlurValidation(v, (x) => (x ? undefined : "Choose a size"));
  return (
    <form aria-label="f">
      <Field label="Size" error={error}><Select name="size" required value={v} onValueChange={setV} onBlur={onBlur} items={[{ value: "small", label: "Small" }]} /></Field>
    </form>
  );
}

test("Select works with Field and useBlurValidation and posts its value by name", async () => {
  render(<SizeForm />);
  const trigger = screen.getByLabelText("Size");
  expect(trigger).not.toHaveAttribute("aria-invalid");
  act(() => trigger.focus());
  act(() => trigger.blur());
  expect(trigger).toHaveAttribute("aria-invalid", "true");
  expect(trigger).toHaveAccessibleDescription("Choose a size");
  fireEvent.keyDown(trigger, { key: "ArrowDown" });
  fireEvent.keyDown(await screen.findByRole("option", { name: "Small" }), { key: "Enter" });
  expect(trigger).not.toHaveAttribute("aria-invalid");
  expect(new FormData(screen.getByRole("form", { name: "f" }) as HTMLFormElement).get("size")).toBe("small");
});

test("Select forwards ref and className to the trigger", () => {
  const ref = { current: null as HTMLButtonElement | null };
  render(<Select ref={ref} className="extra" value="small" onValueChange={() => {}} items={[{ value: "small", label: "Small" }]} />);
  expect(ref.current).toBe(screen.getByRole("combobox"));
  expect(ref.current).toHaveClass("rax-select", "extra");
});

test("MultiSelect toggles items, stays open and lists the chosen labels", async () => {
  function Demo() {
    const [v, setV] = useState<string[]>(["open"]);
    return <MultiSelect aria-label="Status" value={v} onValueChange={setV} placeholder="Any status" items={[{ value: "open", label: "Open" }, { value: "closed", label: "Closed" }]} />;
  }
  render(<Demo />);
  const trigger = screen.getByRole("combobox", { name: "Status" });
  expect(trigger).toHaveTextContent("Open");
  fireEvent.keyDown(trigger, { key: "ArrowDown" });
  const pick = (name: string) => fireEvent.keyDown(screen.getByRole("option", { name }), { key: "Enter" });
  await screen.findByRole("option", { name: "Closed" });
  pick("Closed");
  expect(trigger).toHaveTextContent("Open, Closed");
  pick("Open");
  pick("Closed");
  expect(screen.getByRole("option", { name: "Open" })).toBeInTheDocument();
  expect(trigger).toHaveTextContent("Any status");
});

test("a long Select value truncates with an ellipsis instead of wrapping", () => {
  render(<Select value="a" onValueChange={() => {}} items={[{ value: "a", label: "A very long label" }]} />);
  expect(screen.getByText("A very long label")).toHaveClass("rax-select__value");
  const css = readFileSync(new URL(cssFile, import.meta.url), "utf8");
  expect(css).toMatch(/\.rax-select__value\s*\{(?=[^}]*min-width:\s*0)(?=[^}]*white-space:\s*nowrap)(?=[^}]*text-overflow:\s*ellipsis)[^}]*\}/);
});

test("a disabled Select item cannot be chosen", async () => {
  const onValueChange = vi.fn();
  render(<Select defaultOpen value="a" onValueChange={onValueChange} items={[{ value: "a", label: "A" }, { value: "b", label: "B", disabled: true }]} />);
  const b = await screen.findByRole("option", { name: "B" });
  expect(b).toHaveAttribute("aria-disabled", "true");
  fireEvent.click(b);
  expect(onValueChange).not.toHaveBeenCalled();
});

test("an item with value \"\" is shown as chosen and can be selected", async () => {
  const onValueChange = vi.fn();
  const items = [{ value: "us", label: "US" }, { value: "", label: "Any" }];
  const { rerender } = render(<Select placeholder="Country" value="us" onValueChange={onValueChange} items={items} />);
  fireEvent.keyDown(screen.getByRole("combobox"), { key: "ArrowDown" });
  const us = await screen.findByRole("option", { name: "US" });
  fireEvent.keyDown(us, { key: "ArrowDown" });
  fireEvent.keyDown(screen.getByRole("option", { name: "Any" }), { key: "Enter" });
  expect(onValueChange).toHaveBeenCalledWith("");
  rerender(<Select placeholder="Country" value="" onValueChange={onValueChange} items={items} />);
  const trigger = screen.getByRole("combobox");
  expect(trigger).toHaveTextContent("Any");
  expect(trigger).not.toHaveTextContent("Country");
  expect(trigger).toHaveClass("rax-select--empty-item");
});

test("without a \"\" item an empty value still shows the placeholder", () => {
  render(<Select placeholder="Country" value="" onValueChange={() => {}} items={[{ value: "us", label: "US" }]} />);
  expect(screen.getByRole("combobox")).toHaveTextContent("Country");
  expect(screen.getByRole("combobox")).not.toHaveClass("rax-select--empty-item");
});
