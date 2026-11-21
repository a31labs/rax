import { cleanup, render } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, expect, test } from "vitest";
import { pages } from "./registry";

afterEach(cleanup);

test.each(pages.map((p) => [p.slug, p] as const))("%s has no axe violations", async (_, page) => {
  const { container } = render(<page.Component />);
  // contrast is gated by the package contrast tests, not by jsdom
  // Component pages render every demo twice (light + dark frame), so landmarks repeat by design there.
  // Screens render once and keep the landmark rules on.
  const demo = page.group !== "Screens";
  const landmarks = ["landmark-unique", "landmark-no-duplicate-banner", "landmark-no-duplicate-main"];
  const result = await axe.run({ include: [container], exclude: [["iframe"]] }, // axe cannot message into jsdom frames; the preview iframe is sandboxed demo content
 { rules: { "color-contrast": { enabled: false }, ...Object.fromEntries(landmarks.map((r) => [r, { enabled: !demo }])) } });
  expect(result.violations.map((v) => `${v.id}: ${v.nodes.length} ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(" | ")}`)).toEqual([]);
}, 30000);
