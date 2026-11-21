import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { expect, test, vi } from "vitest";
import { Field } from "../field";
import { Combobox, type ComboboxItem } from "./combobox";

const items: ComboboxItem[] = [
  { value: "eu-west", label: "Frankfurt", keywords: ["germany"] },
  { value: "us-east", label: "Virginia" },
  { value: "ap-south", label: "Mumbai" },
];
const type = async (input: HTMLElement, v: string) => { await userEvent.clear(input); await userEvent.type(input, v); };
const optionNames = () => screen.queryAllByRole("option").map((o) => o.textContent);

test("filters by label, value and keywords, ignoring case, and selects", async () => {
  const onValueChange = vi.fn();
  render(<Combobox aria-label="Region" value="" onValueChange={onValueChange} items={items} />);
  const input = screen.getByRole("combobox", { name: "Region" });
  await type(input, "GERM");
  await screen.findByRole("option");
  expect(optionNames()).toEqual(["Frankfurt"]);
  await type(input, "us-");
  expect(optionNames()).toEqual(["Virginia"]);
  await userEvent.click(screen.getByRole("option", { name: "Virginia" }));
  expect(onValueChange).toHaveBeenCalledWith("us-east");
});

test("shows emptyText when nothing matches", async () => {
  render(<Combobox aria-label="Region" value="" onValueChange={() => {}} items={items} emptyText="No regions" />);
  await type(screen.getByRole("combobox"), "zzz");
  expect(await screen.findByText("No regions")).toBeInTheDocument();
});

test("onQueryChange skips client filtering", async () => {
  const onQueryChange = vi.fn();
  render(<Combobox aria-label="Region" value="" onValueChange={() => {}} items={items} onQueryChange={onQueryChange} />);
  await type(screen.getByRole("combobox"), "zzz");
  await screen.findAllByRole("option");
  expect(onQueryChange).toHaveBeenLastCalledWith("zzz");
  expect(optionNames()).toHaveLength(3);
});

test("onCreate adds a final Create option that calls back with the query", async () => {
  const onCreate = vi.fn(), onValueChange = vi.fn();
  render(<Combobox aria-label="Region" value="" onValueChange={onValueChange} items={items} onCreate={onCreate} />);
  await type(screen.getByRole("combobox"), "Oslo");
  await userEvent.click(await screen.findByRole("option", { name: "Create “Oslo”" }));
  expect(onCreate).toHaveBeenCalledWith("Oslo");
  expect(onValueChange).not.toHaveBeenCalled();
});

function Multi() {
  const [v, setV] = useState(["eu-west", "us-east"]);
  return <form aria-label="f"><Combobox multiple name="regions" aria-label="Regions" value={v} onValueChange={setV} items={items} /></form>;
}

test("multiple renders removable chips and posts every value", () => {
  render(<Multi />);
  const data = () => new FormData(screen.getByRole("form", { name: "f" }) as HTMLFormElement).getAll("regions");
  expect(data()).toEqual(["eu-west", "us-east"]);
  fireEvent.click(screen.getByRole("button", { name: "Remove Frankfurt" }));
  expect(screen.queryByRole("button", { name: "Remove Frankfurt" })).toBeNull();
  expect(data()).toEqual(["us-east"]);
});

test("works inside Field: id, description and invalid reach the input; ref too", () => {
  const ref = { current: null as HTMLInputElement | null };
  render(<Field label="Region" error="Pick one"><Combobox ref={ref} value="us-east" onValueChange={() => {}} items={items} /></Field>);
  const input = screen.getByLabelText("Region");
  expect(ref.current).toBe(input);
  expect(input).toHaveValue("Virginia");
  expect(input).toHaveAttribute("aria-invalid", "true");
  expect(input).toHaveAccessibleDescription("Pick one");
});
