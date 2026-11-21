import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { KeyValueList } from "./key-value-list";

test("renders dt/dd pairs in order", () => {
  const { container } = render(<KeyValueList items={[{ key: "Region", value: "eu-west" }, { key: "ID", value: "abc", mono: true }]} />);
  expect([...container.querySelectorAll("dt")].map((n) => n.textContent)).toEqual(["Region", "ID"]);
  expect([...container.querySelectorAll("dd")].map((n) => n.textContent)).toEqual(["eu-west", "abc"]);
});

test("mono values get the mono class, others do not", () => {
  render(<KeyValueList items={[{ key: "A", value: "plain" }, { key: "B", value: "code", mono: true }]} />);
  expect(screen.getByText("code")).toHaveClass("rax-kv__mono");
  expect(screen.getByText("plain")).not.toHaveClass("rax-kv__mono");
});

test("duplicate keys render without key warnings", () => {
  const { container } = render(<KeyValueList items={[{ key: "Tag", value: "a" }, { key: "Tag", value: "b" }]} />);
  expect(container.querySelectorAll("dt")).toHaveLength(2);
});
