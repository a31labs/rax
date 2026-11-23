import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Aura } from "./aura";

test("Aura wraps its child and is active by default in the accent", () => {
  const { container } = render(<Aura><button type="button">Deploy</button></Aura>);
  expect(container.firstChild).toHaveClass("rax-aura", "rax-aura--accent", "rax-aura--active");
  expect(screen.getByRole("button", { name: "Deploy" })).toBeVisible();
});
test("tone, inline and active=false", () => {
  const { container } = render(<Aura tone="ok" inline active={false} className="x" data-testid="a">x</Aura>);
  expect(container.firstChild).toHaveClass("rax-aura--ok", "rax-aura--inline", "x");
  expect(container.firstChild).not.toHaveClass("rax-aura--active");
});
