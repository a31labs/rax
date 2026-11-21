import { cleanup, render } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, expect, test } from "vitest";
import { pages } from "./registry";

afterEach(cleanup);

test.each(pages.map((p) => [p.slug, p] as const))("%s has no axe violations", async (_, page) => {
  const { container } = render(<page.Component />);
  // Each light/dark demo frame is checked alone (the other is hidden), so landmark rules stay on:
  // the same demo twice in one document would trivially duplicate its landmarks.
  const frames = [...container.querySelectorAll<HTMLElement>(".docs-frame")];
  const violations: string[] = [];
  for (const scope of frames.length ? frames : [container]) {
    frames.forEach((f) => { f.style.display = f === scope ? "" : "none"; });
    // contrast is gated by the package contrast tests, not by jsdom; axe cannot message into jsdom frames, so the sandboxed preview iframe is excluded
    const r = await axe.run({ include: [scope], exclude: [["iframe"]] }, { rules: { "color-contrast": { enabled: false } } });
    violations.push(...r.violations.map((v) => `${v.id}: ${v.nodes.length} ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(" | ")}`));
  }
  expect(violations).toEqual([]);
}, 30000);
