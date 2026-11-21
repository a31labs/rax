import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { ConfirmDialog } from "./confirm-dialog";

const props = { title: "Delete service", description: "worker will be removed.", confirmLabel: "Delete service" };

test("ConfirmDialog focuses Cancel and keeps open on failure", async () => {
  const onConfirm = vi.fn().mockRejectedValue(new Error("Permission denied"));
  render(<ConfirmDialog open onOpenChange={() => {}} {...props} onConfirm={onConfirm} />);
  await waitFor(() => expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus());
  await userEvent.click(screen.getByRole("button", { name: "Delete service" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Permission denied");
  expect(screen.getByRole("alertdialog")).toBeInTheDocument();
});

test("ConfirmDialog closes on resolve", async () => {
  const onOpenChange = vi.fn();
  render(<ConfirmDialog open onOpenChange={onOpenChange} {...props} confirmLabel="Go" onConfirm={() => Promise.resolve()} />);
  await userEvent.click(screen.getByRole("button", { name: "Go" }));
  expect(onOpenChange).toHaveBeenCalledWith(false);
});

test("pending: Escape keeps it open and double click confirms once", async () => {
  let release!: () => void;
  const onConfirm = vi.fn(() => new Promise<void>((r) => { release = r; }));
  const onOpenChange = vi.fn();
  render(<ConfirmDialog open onOpenChange={onOpenChange} {...props} onConfirm={onConfirm} />);
  const btn = screen.getByRole("button", { name: "Delete service" });
  await userEvent.click(btn);
  await userEvent.click(btn);
  expect(onConfirm).toHaveBeenCalledTimes(1);
  await userEvent.keyboard("{Escape}");
  expect(onOpenChange).not.toHaveBeenCalled();
  release();
  await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false));
});

test("ConfirmDialog takes ref and className on its popup", () => {
  const ref = { current: null as HTMLDivElement | null };
  render(<ConfirmDialog ref={ref} className="extra" open onOpenChange={() => {}} {...props} onConfirm={() => {}} />);
  expect(ref.current).toBe(screen.getByRole("alertdialog"));
  expect(ref.current).toHaveClass("rax-dialog", "extra");
});
