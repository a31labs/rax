import { render } from "@testing-library/react";
import { expect, test } from "vitest";
import { Tooltip } from "./tooltip";

test("Tooltip takes ref and className on its popup", () => {
  const ref = { current: null as HTMLDivElement | null };
  render(<Tooltip ref={ref} className="extra" defaultOpen content="Copy the ID"><button>Copy</button></Tooltip>);
  expect(ref.current).toHaveTextContent("Copy the ID");
  expect(ref.current).toHaveClass("rax-tooltip", "extra");
});
