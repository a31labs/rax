import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import { InstallCommand, reloadPm } from "./InstallCommand";

afterEach(() => { cleanup(); localStorage.clear(); reloadPm(); });

test("switching to npm updates every instance and persists across remount", () => {
  const ui = <><InstallCommand pkg="@a31labs/rax" /><InstallCommand pkg="@a31labs/rax" block /></>;
  const { unmount } = render(ui);
  expect(screen.getAllByDisplayValue("pnpm add @a31labs/rax")).toHaveLength(1);
  fireEvent.click(screen.getAllByRole("button", { name: "npm" })[0]!);
  expect(screen.getByDisplayValue("npm install @a31labs/rax")).toBeTruthy();
  expect(screen.getByText("npm install @a31labs/rax", { selector: "code" })).toBeTruthy();
  unmount();
  act(() => reloadPm());
  render(ui);
  expect(screen.getByDisplayValue("npm install @a31labs/rax")).toBeTruthy();
});
