import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import { App } from "./App";

afterEach(cleanup);

test("old hash URLs are replaced, link clicks navigate in place and update the head", () => {
  history.replaceState(null, "", "/#/button");
  render(<App />);
  expect(location.pathname + location.hash).toBe("/components/button");
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Button");
  fireEvent.click(screen.getByRole("link", { name: "Input" }));
  expect(location.pathname).toBe("/components/input");
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Input");
  expect(document.title).toBe("Input · Rax");
});
