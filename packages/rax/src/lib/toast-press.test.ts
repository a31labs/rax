import { expect, test, vi } from "vitest";
import { isToastPress } from "./toast-press";

const press = (target: Element) => ({ reason: "outside-press", event: { target } as unknown as Event, cancel: vi.fn() });

test("outside presses inside the toast stack are cancelled, others are not", () => {
  document.body.innerHTML = '<div class="rax-toast-stack"><button id="a"></button></div><button id="b"></button>';
  const inStack = press(document.getElementById("a")!);
  expect(isToastPress(inStack)).toBe(true);
  expect(inStack.cancel).toHaveBeenCalled();
  const elsewhere = press(document.getElementById("b")!);
  expect(isToastPress(elsewhere)).toBe(false);
  expect(elsewhere.cancel).not.toHaveBeenCalled();
});
