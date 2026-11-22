import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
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
  expect(tile.nextElementSibling).toHaveClass("rax-panel__heading");
  expect(screen.getByRole("region", { name: "Traffic" })).toBeInTheDocument();
});

test("icon tone defaults to accent", () => {
  const { container } = render(<Panel title="T" icon={<svg />}>b</Panel>);
  expect(container.querySelector(".rax-panel__icon")).toHaveClass("rax-panel__icon--accent");
});
