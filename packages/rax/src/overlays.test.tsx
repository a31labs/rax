import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import { ConfirmDialog } from "./confirm-dialog";
import { CopyField } from "./copy-field";
import { Dialog } from "./dialog";
import { ToastProvider, useToast } from "./toast";

afterEach(() => vi.useRealTimers());

test("ConfirmDialog focuses Cancel and keeps open on failure", async () => {
  const onConfirm = vi.fn().mockRejectedValue(new Error("Permission denied"));
  render(<ConfirmDialog open onOpenChange={() => {}} title="Delete service" description="worker will be removed." confirmLabel="Delete service" onConfirm={onConfirm} />);
  await waitFor(() => expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus());
  await userEvent.click(screen.getByRole("button", { name: "Delete service" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Permission denied");
  expect(screen.getByRole("alertdialog")).toBeInTheDocument();
});

test("ConfirmDialog closes on resolve", async () => {
  const onOpenChange = vi.fn();
  render(<ConfirmDialog open onOpenChange={onOpenChange} title="t" description="d" confirmLabel="Go" onConfirm={() => Promise.resolve()} />);
  await userEvent.click(screen.getByRole("button", { name: "Go" }));
  expect(onOpenChange).toHaveBeenCalledWith(false);
});

function Demo() {
  const t = useToast();
  return <button onClick={() => t.show({ title: "Saved", description: "All good" })}>go</button>;
}

test("toasts stay until dismissed", () => {
  vi.useFakeTimers();
  render(<ToastProvider><Demo /></ToastProvider>);
  fireEvent.click(screen.getByText("go"));
  expect(screen.getByRole("status")).toHaveTextContent("Saved");
  act(() => { vi.advanceTimersByTime(60_000); });
  expect(screen.getByRole("status")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
  expect(screen.queryByRole("status")).toBeNull();
});

test("CopyField falls back when clipboard is blocked", async () => {
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: vi.fn().mockRejectedValue(new Error("blocked")) } });
  render(<CopyField label="API key" value="rax_live_123" />);
  fireEvent.click(screen.getByRole("button", { name: "Copy" }));
  expect(await screen.findByText("Press Ctrl+C to copy")).toBeInTheDocument();
  const input = screen.getByLabelText("API key") as HTMLInputElement;
  expect(input.selectionStart).toBe(0);
  expect(input.selectionEnd).toBe(input.value.length);
});

test("CopyField shows Copied for 2 seconds", async () => {
  vi.useFakeTimers();
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: vi.fn().mockResolvedValue(undefined) } });
  render(<CopyField label="API key" value="x" />);
  await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Copy" })); });
  expect(screen.getByRole("button", { name: "Copied" })).toBeInTheDocument();
  act(() => { vi.advanceTimersByTime(2000); });
  expect(screen.getByRole("button", { name: "Copy" })).toBeInTheDocument();
});

test("Escape closes Dialog", async () => {
  const onOpenChange = vi.fn();
  render(<Dialog open onOpenChange={onOpenChange} title="Edit">body</Dialog>);
  await userEvent.keyboard("{Escape}");
  expect(onOpenChange).toHaveBeenCalledWith(false);
});
