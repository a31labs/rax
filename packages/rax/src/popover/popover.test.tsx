import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import { Popover } from "./popover";

test("Escape closes Popover", async () => {
  render(<Popover defaultOpen trigger={<button>Details</button>}>Info</Popover>);
  expect(screen.getByText("Info")).toBeInTheDocument();
  await userEvent.keyboard("{Escape}");
  await waitFor(() => expect(screen.queryByText("Info")).toBeNull());
});

test("Popover takes ref and className on its popup", () => {
  const ref = { current: null as HTMLDivElement | null };
  render(<Popover ref={ref} className="extra" defaultOpen trigger={<button>Details</button>}>Info</Popover>);
  expect(ref.current).toHaveTextContent("Info");
  expect(ref.current).toHaveClass("rax-popover", "extra");
});
