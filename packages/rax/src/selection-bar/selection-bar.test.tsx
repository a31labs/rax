import userEvent from "@testing-library/user-event";
import { render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { SelectionBar } from "./selection-bar";

test("renders nothing at 0", () => {
  const { container } = render(<SelectionBar count={0} onClear={() => {}} />);
  expect(container).toBeEmptyDOMElement();
});

test("live count, actions and Clear selection", async () => {
  const onClear = vi.fn();
  render(<SelectionBar count={3} label="files selected" onClear={onClear} sticky><button>Delete</button></SelectionBar>);
  expect(screen.getByText("3 files selected")).toHaveAttribute("aria-live", "polite");
  expect(screen.getByRole("button", { name: "Delete" })).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Clear selection" }));
  expect(onClear).toHaveBeenCalledOnce();
});
