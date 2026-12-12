import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { expect, test } from "vitest";
import { Field } from "../field";
import { TagInput, type TagInputProps } from "./tag-input";

function Tags(p: Partial<TagInputProps>) {
  const [v, setV] = useState<string[]>(p.value ?? []);
  return <><TagInput aria-label="Tags" {...p} value={v} onValueChange={setV} /><output>{v.join("|")}</output></>;
}
const input = () => screen.getByRole(screen.queryByRole("combobox") ? "combobox" : "textbox", { name: "Tags" });
const tags = () => screen.getByRole("status").textContent;
const type = (v: string) => fireEvent.change(input(), { target: { value: v } });

test("Enter and comma add trimmed tags; blanks and case-insensitive duplicates are rejected", () => {
  render(<Tags />);
  type("  api  "); fireEvent.keyDown(input(), { key: "Enter" });
  type("web,"); type("API,"); type(" ,");
  expect(tags()).toBe("api|web");
  expect(input()).toHaveValue("");
});

test("Backspace on an empty field removes the last tag; blur commits pending text", () => {
  render(<Tags value={["a", "b"]} />);
  fireEvent.keyDown(input(), { key: "Backspace" });
  expect(tags()).toBe("a");
  type("c"); fireEvent.blur(input());
  expect(tags()).toBe("a|c");
});

test("remove buttons are labelled per tag", () => {
  render(<Tags value={["prod", "eu"]} />);
  fireEvent.click(screen.getByRole("button", { name: "Remove prod" }));
  expect(tags()).toBe("eu");
});

test("validate and max show an inline error, set aria-invalid and keep the text", () => {
  render(<Tags max={1} validate={(t) => (/^[a-z]+$/.test(t) ? undefined : "Lowercase letters only")} />);
  type("Bad"); fireEvent.keyDown(input(), { key: "Enter" });
  expect(input()).toHaveAttribute("aria-invalid", "true");
  expect(input()).toHaveAccessibleDescription("Lowercase letters only");
  expect(input()).toHaveValue("Bad");
  type("ok"); expect(input()).not.toHaveAttribute("aria-invalid");
  fireEvent.keyDown(input(), { key: "Enter" });
  type("more"); fireEvent.keyDown(input(), { key: "Enter" });
  expect(screen.getByText("Up to 1 tag")).toBeInTheDocument();
  expect(tags()).toBe("ok");
});

test("works inside Field and offers suggestions via a datalist", () => {
  const { container } = render(<Field label="Labels" hint="Press Enter"><TagInput value={["a"]} onValueChange={() => {}} suggestions={["a", "b"]} /></Field>);
  const el = screen.getByLabelText("Labels");
  expect(el).toHaveAccessibleDescription("Press Enter");
  const list = container.querySelector(`datalist#${CSS.escape(el.getAttribute("list")!)}`);
  expect([...list!.querySelectorAll("option")].map((o) => o.value)).toEqual(["b"]);
});

test("posts the tags under `name`, and `required` is met by a tag", () => {
  render(<form aria-label="f"><Tags name="tags" required value={["a", "b"]} /></form>);
  const form = screen.getByRole<HTMLFormElement>("form");
  expect(new FormData(form).getAll("tags")).toEqual(["a", "b"]);
  expect(form.checkValidity()).toBe(true);
  fireEvent.click(screen.getByRole("button", { name: "Remove a" }));
  expect(input()).toHaveFocus(); // the removed button would otherwise drop focus to the page
  fireEvent.click(screen.getByRole("button", { name: "Remove b" }));
  expect(form.checkValidity()).toBe(false);
});
