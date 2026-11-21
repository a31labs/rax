import { render, screen } from "@testing-library/react";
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
  render(<ToastProvider><Dialog open onOpenChange={() => {}} title="Edit"><Raise /></Dialog></ToastProvider>);
  await userEvent.click(screen.getByText("go"));
  const dismiss = screen.getByRole("button", { name: "Dismiss" });
  expect(dismiss.closest("[aria-hidden='true'], [inert]")).toBeNull();
  await userEvent.click(dismiss);
  expect(screen.queryByText("Saved")).toBeNull();
});
