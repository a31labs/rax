import { render } from "@testing-library/react";
import { expect, test } from "vitest";
import { Highlight } from "./highlight";

const marks = (c: HTMLElement) => [...c.querySelectorAll("mark.rax-highlight__mark")].map((m) => m.textContent);

test("marks every case-insensitive match and keeps the text", () => {
  const { container } = render(<Highlight query="api">API gateway and public api</Highlight>);
  expect(marks(container)).toEqual(["API", "api"]);
  expect(container.textContent).toBe("API gateway and public api");
});
test("empty query renders plain text", () => {
  const { container } = render(<Highlight query="  ">billing</Highlight>);
  expect(marks(container)).toEqual([]);
  expect(container.textContent).toBe("billing");
});
test("regex characters are matched literally", () => {
  const { container } = render(<Highlight query="c++ (v2)">Built with c++ (v2) or c</Highlight>);
  expect(marks(container)).toEqual(["c++ (v2)"]);
});
test("several terms, longest first", () => {
  const { container } = render(<Highlight query={["api", "api gateway", "eu"]}>api gateway in eu-west</Highlight>);
  expect(marks(container)).toEqual(["api gateway", "eu"]);
});
