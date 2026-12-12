import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { Panel } from "./panel";

test("titled Panel is a region labelled by its title", () => {
  render(<Panel title="Billing">body</Panel>);
  const region = screen.getByRole("region", { name: "Billing" });
  expect(region).toHaveTextContent("body");
});

test("untitled Panel is not a region", () => {
  render(<Panel>body</Panel>);
  expect(screen.queryByRole("region")).toBeNull();
});

test("description and actions render in the head", () => {
  render(<Panel title="T" description="Desc" actions={<button>Act</button>}>b</Panel>);
  expect(screen.getByText("Desc")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Act" })).toBeInTheDocument();
});

test("footer renders a .rax-panel__foot", () => {
  const { container } = render(<Panel title="T" footer={<button>Save</button>}>b</Panel>);
  const foot = container.querySelector(".rax-panel__foot");
  expect(foot).toContainElement(screen.getByRole("button", { name: "Save" }));
});

test("no footer element without footer; flush drops body padding via modifier", () => {
  const { container } = render(<Panel flush>b</Panel>);
  expect(container.querySelector(".rax-panel__foot")).toBeNull();
  expect(container.querySelector(".rax-panel__body")).toHaveClass("rax-panel__body--flush");
});

test("description alone still renders the head", () => {
  render(<Panel description="Only desc">b</Panel>);
  expect(screen.getByText("Only desc")).toBeInTheDocument();
});

test("icon sits before the title, hidden from assistive tech", () => {
  render(<Panel title="Traffic" icon={<svg data-testid="i" />} iconTone="accent-2">b</Panel>);
  const tile = screen.getByTestId("i").parentElement!;
  expect(tile).toHaveClass("rax-panel__icon", "rax-panel__icon--accent-2");
  expect(tile).toHaveAttribute("aria-hidden", "true");
  expect(tile.nextElementSibling).toHaveClass("rax-panel__title");
  expect(screen.getByRole("region", { name: "Traffic" })).toBeInTheDocument();
});

test("icon tone defaults to accent", () => {
  const { container } = render(<Panel title="T" icon={<svg />}>b</Panel>);
  expect(container.querySelector(".rax-panel__icon")).toHaveClass("rax-panel__icon--accent");
});

test("badge sits after the title without joining the region name", () => {
  render(<Panel title="Billing" badge={<span>On</span>}>b</Panel>);
  expect(screen.getByRole("region", { name: "Billing" })).toHaveTextContent("On");
});

test("collapsible: the title is a toggle button that shows and hides body, footer and actions", () => {
  render(<Panel collapsible title="Webhooks" description="Send events" actions={<button>Add</button>} footer={<button>Save</button>}>
    <input aria-label="URL" />
  </Panel>);
  const toggle = screen.getByRole("button", { name: "Webhooks" });
  expect(toggle).toHaveAttribute("aria-expanded", "false");
  expect(toggle).toHaveAccessibleDescription("Send events");
  expect(toggle.closest("h2")).not.toBeNull();
  const body = document.getElementById(toggle.getAttribute("aria-controls")!)!;
  expect(body).toHaveClass("rax-panel__body");
  expect(body).not.toBeVisible();
  expect(screen.getByLabelText("URL")).toBeInTheDocument(); // stays mounted
  expect(screen.queryByRole("button", { name: "Add" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Save" })).toBeNull(); // hidden footer
  fireEvent.click(toggle);
  expect(toggle).toHaveAttribute("aria-expanded", "true");
  expect(body).toBeVisible();
  expect(screen.getByRole("button", { name: "Add" })).not.toContainElement(toggle);
  expect(screen.getByRole("button", { name: "Save" })).toBeVisible();
});

test("collapsible: defaultOpen, and controlled open reports changes without toggling itself", () => {
  const { rerender } = render(<Panel collapsible defaultOpen title="A">b</Panel>);
  expect(screen.getByRole("button", { name: "A" })).toHaveAttribute("aria-expanded", "true");
  const onOpenChange = vi.fn();
  rerender(<Panel collapsible key="c" open={false} onOpenChange={onOpenChange} title="A">b</Panel>);
  fireEvent.click(screen.getByRole("button", { name: "A" }));
  expect(onOpenChange).toHaveBeenCalledWith(true);
  expect(screen.getByRole("button", { name: "A" })).toHaveAttribute("aria-expanded", "false");
});

test("disabled: body, actions and footer controls are disabled, the toggle is not", () => {
  render(<Panel collapsible defaultOpen disabled title="Rules" actions={<button>Add</button>} footer={<button>Save</button>}><input aria-label="Path" /></Panel>);
  expect(screen.getByRole("button", { name: "Rules" })).toBeEnabled();
  expect(screen.getByLabelText("Path")).toBeDisabled();
  expect(screen.getByRole("button", { name: "Add" })).toBeDisabled();
  expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
});

test("without collapsible there is no toggle and the body shows", () => {
  render(<Panel title="Plain" disabled={false}><input aria-label="X" /></Panel>);
  expect(screen.queryByRole("button")).toBeNull();
  expect(screen.getByLabelText("X")).toBeEnabled();
});
