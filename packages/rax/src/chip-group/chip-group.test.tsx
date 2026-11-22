import userEvent from "@testing-library/user-event";
import { render, screen } from "@testing-library/react";
import { useState } from "react";
import { expect, test, vi } from "vitest";
import { ChipGroup, FilterChips } from "./chip-group";

const items = [{ value: "a", label: "Alpha", count: 3 }, { value: "b", label: "Beta" }, { value: "c", label: "Gamma" }];

test("ChipGroup: pressed chips show a check and toggle off", async () => {
  const onValueChange = vi.fn();
  const { container } = render(<ChipGroup label="Tags" value={["a"]} onValueChange={onValueChange} items={items} />);
  expect(screen.getByRole("group", { name: "Tags" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: /Alpha/ })).toHaveAttribute("aria-pressed", "true");
  expect(container.querySelectorAll(".rax-chip__check")).toHaveLength(1);
  expect(screen.getByText("3")).toHaveClass("rax-chip__count");
  await userEvent.click(screen.getByRole("button", { name: /Alpha/ }));
  expect(onValueChange).toHaveBeenLastCalledWith([]);
});

test("ChipGroup ordered: value keeps click order and chips show their position", async () => {
  const onChange = vi.fn();
  function Demo() {
    const [v, setV] = useState<string[]>([]);
    return <ChipGroup ordered label="Rank" value={v} onValueChange={(n) => { setV(n); onChange(n); }} items={items} />;
  }
  render(<Demo />);
  await userEvent.click(screen.getByRole("button", { name: /Gamma/ }));
  await userEvent.click(screen.getByRole("button", { name: /Alpha/ }));
  expect(onChange).toHaveBeenLastCalledWith(["c", "a"]);
  expect(screen.getByRole("button", { name: /Alpha/ })).toHaveTextContent("2Alpha");
  await userEvent.click(screen.getByRole("button", { name: /Gamma/ }));
  expect(onChange).toHaveBeenLastCalledWith(["a"]);
  expect(screen.getByRole("button", { name: /Alpha/ })).toHaveTextContent("1Alpha");
});

test("FilterChips: each active filter has a Remove button, focus moves to the next one", async () => {
  function Demo() {
    const [v, setV] = useState([{ value: "de", label: "Germany" }, { value: "at", label: "Austria" }, { value: "ch", label: "Switzerland" }]);
    return <FilterChips items={v} onRemove={(x) => setV(v.filter((i) => i.value !== x))} />;
  }
  render(<Demo />);
  expect(screen.getByRole("group", { name: "Active filters" })).toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: "Remove Austria" }));
  expect(screen.queryByText("Austria")).toBeNull();
  expect(screen.getByRole("button", { name: "Remove Switzerland" })).toHaveFocus();
  await userEvent.click(screen.getByRole("button", { name: "Remove Switzerland" }));
  expect(screen.getByRole("button", { name: "Remove Germany" })).toHaveFocus();
  await userEvent.click(screen.getByRole("button", { name: "Remove Germany" }));
  expect(screen.queryByRole("group")).toBeNull();
});
