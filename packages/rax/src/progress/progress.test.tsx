import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Progress } from "./progress";

test("Progress is a labelled progressbar with clamped value and percent text", () => {
  const { container } = render(<Progress label="Upload" value={140} />);
  const bar = screen.getByRole("progressbar", { name: "Upload" });
  expect(bar).toHaveAttribute("aria-valuenow", "100");
  expect(bar).toHaveAttribute("aria-valuetext", "100%");
  expect(screen.getByText("100%")).toBeInTheDocument();
  expect(container.querySelector<HTMLElement>(".rax-progress__fill")!.style.transform).toBe("scaleX(1)");
});

test("valueLabel overrides text, max scales, tone sets the modifier", () => {
  const { container } = render(<Progress label="Steps" value={3} max={5} valueLabel="3 of 5" tone="ok" />);
  expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuetext", "3 of 5");
  expect(screen.getByText("3 of 5")).toBeInTheDocument();
  expect(container.querySelector<HTMLElement>(".rax-progress__fill")!.style.transform).toBe("scaleX(0.6)");
  expect(container.firstChild).toHaveClass("rax-progress--ok");
});

test("null value is indeterminate with no value text", () => {
  const { container } = render(<Progress label="Working" value={null} />);
  expect(screen.getByRole("progressbar")).not.toHaveAttribute("aria-valuenow");
  expect(container.querySelector(".rax-progress__value")).toBeNull();
  expect(container.firstChild).toHaveClass("rax-progress--indeterminate");
});

test("Progress spreads native props and takes ref", () => {
  const ref = { current: null as HTMLDivElement | null };
  render(<Progress ref={ref} className="extra" data-x="1" value={10} aria-label="Load" />);
  expect(ref.current).toHaveAttribute("data-x", "1");
  expect(ref.current).toHaveClass("rax-progress", "extra");
});
