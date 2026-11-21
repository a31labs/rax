import userEvent from "@testing-library/user-event";
import { render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { Pagination } from "./pagination";

test("page is 0-based, shown 1-based; Previous and Next move one page and disable at the ends", async () => {
  const onPageChange = vi.fn();
  const { rerender } = render(<Pagination page={0} pageCount={3} onPageChange={onPageChange} />);
  expect(screen.getByRole("navigation", { name: "Pagination" })).toHaveTextContent("Page 1 of 3");
  expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
  await userEvent.click(screen.getByRole("button", { name: "Next" }));
  expect(onPageChange).toHaveBeenLastCalledWith(1);
  rerender(<Pagination page={2} pageCount={3} onPageChange={onPageChange} />);
  expect(screen.getByRole("navigation", { name: "Pagination" })).toHaveTextContent("Page 3 of 3");
  expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
  await userEvent.click(screen.getByRole("button", { name: "Previous" }));
  expect(onPageChange).toHaveBeenLastCalledWith(1);
});

test("root spreads native props and takes ref", () => {
  const ref = { current: null as HTMLElement | null };
  render(<Pagination ref={ref} data-x="1" className="extra" page={0} pageCount={1} onPageChange={() => {}} />);
  expect(ref.current).toHaveAttribute("data-x", "1");
  expect(ref.current).toHaveClass("rax-pagination", "extra");
});
