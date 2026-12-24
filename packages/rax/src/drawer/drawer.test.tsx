import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { Drawer } from "./drawer";

test("Escape and the close button call onOpenChange(false)", async () => {
  const onOpenChange = vi.fn();
  render(<Drawer open onOpenChange={onOpenChange} title="Filters">body</Drawer>);
  await userEvent.keyboard("{Escape}");
  expect(onOpenChange).toHaveBeenLastCalledWith(false);
  onOpenChange.mockClear();
  await userEvent.click(screen.getByRole("button", { name: "Close" }));
  expect(onOpenChange).toHaveBeenLastCalledWith(false);
});

test("labelled dialog with description, body and footer; ref and className on the sheet", () => {
  const ref = { current: null as HTMLDivElement | null };
  render(<Drawer ref={ref} className="extra" side="left" open onOpenChange={() => {}} title="Menu" description="Go places" footer={<button>Save</button>}>links</Drawer>);
  const d = screen.getByRole("dialog", { name: "Menu" });
  expect(d).toHaveAccessibleDescription("Go places");
  expect(ref.current).toBe(d);
  expect(d).toHaveClass("rax-drawer", "rax-drawer--left", "extra");
  expect(screen.getByRole("button", { name: "Save" }).closest(".rax-drawer__foot")).not.toBeNull();
});

test("the body is drawer content, so a mouse press there does not start a swipe", () => {
  render(<Drawer open onOpenChange={() => {}} title="Menu">links</Drawer>);
  expect(screen.getByText("links")).toHaveAttribute("data-drawer-content");
});

test("closed drawer renders nothing", () => {
  render(<Drawer open={false} onOpenChange={() => {}} title="Menu">links</Drawer>);
  expect(screen.queryByRole("dialog")).toBeNull();
});

test("size lg widens the sheet", () => {
  render(<Drawer size="lg" open onOpenChange={() => {}} title="Rule">form</Drawer>);
  expect(screen.getByRole("dialog", { name: "Rule" })).toHaveClass("rax-drawer--lg");
});

test("dirty Drawer confirms on the close button; bottom side", async () => {
  const onOpenChange = vi.fn();
  render(<Drawer dirty side="bottom" open onOpenChange={onOpenChange} title="Filters">body</Drawer>);
  expect(screen.getByRole("dialog", { name: "Filters" })).toHaveClass("rax-drawer--bottom");
  await userEvent.click(screen.getByRole("button", { name: "Close" }));
  expect(onOpenChange).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole("button", { name: "Discard" }));
  expect(onOpenChange).toHaveBeenCalledWith(false);
});
