import userEvent from "@testing-library/user-event";
import { render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { Pagination } from "./pagination";

test("page is 0-based, shown 1-based; Previous and Next move one page and disable at the ends", async () => {
  const onPageChange = vi.fn();
  const { rerender } = render(<Pagination page={0} pageCount={3} onPageChange={onPageChange} />);
  expect(screen.getByRole("navigation", { name: "Pagination" })).toHaveTextContent("Page 1 of 3");
  expect(screen.getByRole("button", { name: "Previous" })).toHaveAttribute("aria-disabled", "true");
  await userEvent.click(screen.getByRole("button", { name: "Next" }));
  expect(onPageChange).toHaveBeenLastCalledWith(1);
  rerender(<Pagination page={2} pageCount={3} onPageChange={onPageChange} />);
  expect(screen.getByRole("navigation", { name: "Pagination" })).toHaveTextContent("Page 3 of 3");
  const next = screen.getByRole("button", { name: "Next" });
  expect(next).toHaveAttribute("aria-disabled", "true");
  next.focus(); // stays focusable at the end, so a keyboard user does not lose their place
  expect(next).toHaveFocus();
  await userEvent.click(next);
  expect(onPageChange).toHaveBeenCalledTimes(1);
  await userEvent.click(screen.getByRole("button", { name: "Previous" }));
  expect(onPageChange).toHaveBeenLastCalledWith(1);
});

test("root spreads native props and takes ref", () => {
  const ref = { current: null as HTMLElement | null };
  render(<Pagination ref={ref} data-x="1" className="extra" page={0} pageCount={1} onPageChange={() => {}} />);
  expect(ref.current).toHaveAttribute("data-x", "1");
  expect(ref.current).toHaveClass("rax-pagination", "extra");
});

test("unknown total: hasMore drives Next, no page count", async () => {
  const onPageChange = vi.fn();
  const { rerender } = render(<Pagination page={1} hasMore onPageChange={onPageChange} />);
  expect(screen.getByRole("navigation")).toHaveTextContent("Page 2");
  expect(screen.getByRole("navigation")).not.toHaveTextContent("of");
  await userEvent.click(screen.getByRole("button", { name: "Next" }));
  expect(onPageChange).toHaveBeenCalledWith(2);
  rerender(<Pagination page={1} hasMore={false} onPageChange={onPageChange} />);
  expect(screen.getByRole("button", { name: "Next" })).toHaveAttribute("aria-disabled", "true");
});

test("item range summary", () => {
  render(<Pagination page={1} pageCount={4} pageSize={50} totalItems={340} locale="en" onPageChange={() => {}} />);
  expect(screen.getByText("Showing 51–100 of 340")).toBeInTheDocument();
});

test("renderLink makes Previous and Next real links", () => {
  render(<Pagination page={0} pageCount={3} onPageChange={() => {}} renderLink={(p, props) => <a href={`?page=${p + 1}`} {...props}>{props.children}</a>} />);
  expect(screen.getByRole("link", { name: "Next" })).toHaveAttribute("href", "?page=2");
  expect(screen.queryByRole("link", { name: "Previous" })).toBeNull(); // cannot move: stays a disabled button
  expect(screen.getByRole("button", { name: "Previous" })).toHaveAttribute("aria-disabled", "true");
});
