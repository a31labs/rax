import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { ToastProvider, useToast } from "../toast";
import { Dialog } from "./dialog";

test("Escape closes Dialog", async () => {
  const onOpenChange = vi.fn();
  render(<Dialog open onOpenChange={onOpenChange} title="Edit">body</Dialog>);
  await userEvent.keyboard("{Escape}");
  expect(onOpenChange).toHaveBeenCalledWith(false);
});

function Raise() {
  const t = useToast();
  return <button onClick={() => t.show({ title: "Saved" })}>go</button>;
}

test("toast raised while a modal dialog is open stays reachable and dismissable", async () => {
  const onOpenChange = vi.fn();
  render(<ToastProvider><Dialog open onOpenChange={onOpenChange} title="Edit"><Raise /></Dialog></ToastProvider>);
  await userEvent.click(screen.getByText("go"));
  const dismiss = screen.getByRole("button", { name: "Dismiss" });
  expect(dismiss.closest("[aria-hidden='true'], [inert]")).toBeNull();
  // full press sequence on the stack: a bare click is not treated as an outside press by Base UI
  for (const type of ["pointerdown", "mousedown", "pointerup", "mouseup"]) fireEvent(dismiss, new MouseEvent(type, { bubbles: true, button: 0, detail: 1 }));
  fireEvent.click(dismiss, { detail: 1 });
  expect(screen.queryByText("Saved")).toBeNull();
  expect(onOpenChange).not.toHaveBeenCalled();
});

test("Dialog takes ref and className on its popup", () => {
  const ref = { current: null as HTMLDivElement | null };
  render(<Dialog ref={ref} className="extra" open onOpenChange={() => {}} title="Edit">body</Dialog>);
  expect(ref.current).toBe(screen.getByRole("dialog"));
  expect(ref.current).toHaveClass("rax-dialog", "extra");
});

test("size widens the dialog", () => {
  const { rerender } = render(<Dialog open onOpenChange={() => {}} title="Edit">body</Dialog>);
  expect(screen.getByRole("dialog").className).not.toMatch(/rax-dialog--/);
  rerender(<Dialog size="xl" open onOpenChange={() => {}} title="Edit">body</Dialog>);
  expect(screen.getByRole("dialog")).toHaveClass("rax-dialog--xl");
});
