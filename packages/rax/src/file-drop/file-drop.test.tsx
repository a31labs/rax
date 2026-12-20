import { act, fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { FileDrop } from "./file-drop";

const file = (name: string, bytes: number, type = "text/csv") => new File(["x".repeat(bytes)], name, { type });
const picker = (c: HTMLElement) => c.querySelector<HTMLInputElement>("input[type=file]")!;

test("the target button opens the native picker", () => {
  const { container } = render(<FileDrop onFiles={() => {}} hint="CSV up to 1 KB" />);
  const click = vi.spyOn(picker(container), "click");
  const target = screen.getByRole("button", { name: "Choose a file or drop it here" });
  expect(target).toHaveAccessibleDescription("CSV up to 1 KB");
  fireEvent.click(target);
  expect(click).toHaveBeenCalled();
});

test("picked files go to onFiles and the input resets so the same file can be picked again", () => {
  const onFiles = vi.fn();
  const { container } = render(<FileDrop multiple onFiles={onFiles} />);
  const a = file("a.csv", 3), b = file("b.csv", 3);
  fireEvent.change(picker(container), { target: { files: [a, b] } });
  expect(onFiles).toHaveBeenCalledWith([a, b]);
  expect(picker(container).value).toBe("");
});

test("drag-over highlights; drop rejects oversize and wrong-type files by name", () => {
  const onFiles = vi.fn();
  const { container } = render(<FileDrop multiple accept=".csv,image/*" maxSize={10} onFiles={onFiles} />);
  const zone = container.firstElementChild!;
  fireEvent.dragOver(zone);
  expect(zone).toHaveClass("rax-file-drop--over");
  const ok = file("ok.csv", 5), big = file("big.csv", 50), png = file("p.png", 5, "image/png"), exe = file("x.exe", 5, "application/x-msdownload");
  fireEvent.drop(zone, { dataTransfer: { files: [ok, big, png, exe] } });
  expect(zone).not.toHaveClass("rax-file-drop--over");
  expect(onFiles).toHaveBeenCalledWith([ok, png]);
  expect(screen.getByRole("alert")).toHaveTextContent("big.csv is larger than 10 bytes. x.exe is not an accepted file type.");
});

test("single mode takes one file; disabled ignores drops", () => {
  const onFiles = vi.fn();
  const { container, rerender } = render(<FileDrop onFiles={onFiles} />);
  const a = file("a.csv", 1);
  fireEvent.drop(container.firstElementChild!, { dataTransfer: { files: [a, file("b.csv", 1)] } });
  expect(onFiles).toHaveBeenCalledWith([a]);
  rerender(<FileDrop disabled onFiles={onFiles} />);
  fireEvent.drop(container.firstElementChild!, { dataTransfer: { files: [a] } });
  expect(onFiles).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("button")).toBeDisabled();
});

test("a disabled ancestor fieldset makes drops ignored", () => {
  const onFiles = vi.fn();
  const { container } = render(<fieldset disabled><FileDrop onFiles={onFiles} /></fieldset>);
  const zone = container.querySelector(".rax-file-drop")!;
  fireEvent.drop(zone, { dataTransfer: { files: [file("a.csv", 1)] } });
  expect(onFiles).not.toHaveBeenCalled();
  expect(zone).toHaveClass("rax-file-drop--disabled");
});

test("loading: aria-busy, spinner after 100ms, new files ignored", () => {
  vi.useFakeTimers();
  const onFiles = vi.fn();
  const { container } = render(<FileDrop loading onFiles={onFiles} />);
  const zone = container.firstElementChild!;
  expect(zone).toHaveAttribute("aria-busy", "true");
  expect(screen.queryByRole("status")).toBeNull();
  act(() => { vi.advanceTimersByTime(100); });
  expect(screen.getByRole("status", { name: "Loading" })).toBeInTheDocument();
  fireEvent.drop(zone, { dataTransfer: { files: [file("a.csv", 1)] } });
  fireEvent.change(picker(container), { target: { files: [file("b.csv", 1)] } });
  expect(onFiles).not.toHaveBeenCalled();
  const click = vi.spyOn(picker(container), "click");
  fireEvent.click(screen.getByRole("button"));
  expect(click).not.toHaveBeenCalled();
  vi.useRealTimers();
});

test("controlled value renders a list with remove buttons; name and onReject", () => {
  const onValueChange = vi.fn(), onReject = vi.fn();
  const a = file("a.csv", 2000), b = file("b.csv", 1), c = file("c.csv", 1);
  const { container } = render(<FileDrop multiple name="docs" maxFiles={2} value={[a]} onValueChange={onValueChange} onFiles={() => {}} onReject={onReject} />);
  expect(picker(container)).toHaveAttribute("name", "docs");
  expect(screen.getByText("2 KB")).toBeInTheDocument();
  fireEvent.change(picker(container), { target: { files: [b, c] } });
  expect(onValueChange).toHaveBeenCalledWith([a, b]);
  expect(onReject).toHaveBeenCalledWith([{ file: c, reason: "count" }]);
  fireEvent.click(screen.getByRole("button", { name: "Remove a.csv" }));
  expect(onValueChange).toHaveBeenLastCalledWith([]);
});

test("uncontrolled list, invalid and uploads progress", () => {
  const { container } = render(<FileDrop defaultValue={[file("z.csv", 1)]} invalid onFiles={() => {}} uploads={[{ id: "1", name: "up.csv", progress: 40 }]} />);
  expect(container.firstElementChild).toHaveAttribute("data-invalid");
  fireEvent.click(screen.getByRole("button", { name: "Remove z.csv" }));
  expect(screen.queryByText("z.csv")).toBeNull();
  expect(screen.getByRole("progressbar")).toBeInTheDocument();
});
