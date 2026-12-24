import { readFileSync } from "node:fs";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { RailShell } from "./rail-shell";

const rail = [{ label: "Home", href: "/", icon: <svg data-testid="icon" /> }, { label: "Stock", href: "/s", icon: <svg />, current: true }];

test("rail links with labels, the current section, context and actions in the bar", () => {
  render(<RailShell brand="Acme" context={<button type="button">Hamburg</button>} actions={<span>AL</span>} rail={rail} railEnd={[{ label: "Settings", href: "/x", icon: <svg /> }]}>Body</RailShell>);
  const n = screen.getByRole("navigation", { name: "Main" });
  expect(within(n).getByRole("link", { name: "Stock" })).toHaveAttribute("aria-current", "page");
  expect(within(n).getByRole("link", { name: "Settings" })).toBeInTheDocument();
  expect(screen.getByTestId("icon").parentElement).toHaveAttribute("aria-hidden", "true");
  expect(screen.getByRole("banner")).toHaveTextContent("Hamburg");
  expect(screen.getByRole("main")).toHaveTextContent("Body");
});

test("subnav is a second navigation named by its title", () => {
  const { container } = render(<RailShell brand="A" rail={rail} subnav={{ title: "Stock", items: [{ label: "Items", href: "/s", current: true }, { label: "Transfers", href: "/r" }] }}>B</RailShell>);
  const sub = screen.getByRole("navigation", { name: "Stock" });
  expect(within(sub).getByRole("link", { name: "Items" })).toHaveAttribute("aria-current", "page");
  expect(container.firstElementChild).toHaveClass("rax-rail-shell--subnav");
});

test("subnav items with icons and badges, then labelled groups", () => {
  render(
    <RailShell brand="A" rail={rail} subnav={{ title: "Stock", items: [{ label: "Items", href: "/s", icon: <svg data-testid="sub-icon" />, badge: 3, current: true }], groups: [{ label: "Places", items: [{ label: "Hamburg", href: "/h" }] }, { label: "Empty", items: [] }] }}>
      B
    </RailShell>,
  );
  const sub = screen.getByRole("navigation", { name: "Stock" });
  expect(within(sub).getByRole("link", { name: "Items 3" })).toHaveAttribute("aria-current", "page");
  expect(screen.getByTestId("sub-icon").parentElement).toHaveAttribute("aria-hidden", "true");
  expect(within(sub).getByText("Places")).toBeInTheDocument();
  expect(within(sub).getByRole("link", { name: "Hamburg" })).toBeInTheDocument();
  expect(within(sub).queryByText("Empty")).toBeNull();
});

test("a divider separates a rail item from the ones before", () => {
  render(<RailShell brand="A" rail={[rail[0]!, { ...rail[1]!, divider: true }]}>B</RailShell>);
  const n = screen.getByRole("navigation", { name: "Main" });
  expect(within(n).getByRole("link", { name: "Stock" }).parentElement).toHaveClass("rax-rail__item--divider");
  expect(within(n).getByRole("link", { name: "Home" }).parentElement).not.toHaveClass("rax-rail__item--divider");
});

test("subnav footer at the end of the subnav", () => {
  render(<RailShell brand="A" rail={rail} subnav={{ title: "Stock", items: [{ label: "Items", href: "/s" }], footer: <span>v1.2.3</span> }}>B</RailShell>);
  expect(within(screen.getByRole("navigation", { name: "Stock" })).getByText("v1.2.3")).toBeInTheDocument();
});

test("a collapsible subnav narrows to its icons and swaps the footer", async () => {
  const onChange = vi.fn();
  const { container } = render(
    <RailShell brand="A" rail={rail} subnavCollapsible onSubnavCollapsedChange={onChange} subnav={{ title: "Stock", items: [{ label: "Items", href: "/s", icon: <svg /> }, { label: "Transfers", href: "/t" }], footer: <span>Full footer</span>, collapsedFooter: <span>Small</span> }}>
      B
    </RailShell>,
  );
  await userEvent.click(screen.getByRole("button", { name: "Collapse navigation" }));
  expect(onChange).toHaveBeenCalledWith(true);
  expect(container.firstElementChild).toHaveClass("rax-rail-shell--subnav-narrow");
  const sub = screen.getByRole("navigation", { name: "Stock" });
  expect(within(sub).getByRole("link", { name: "Items" })).toHaveAttribute("title", "Items");
  expect(within(sub).getByRole("link", { name: "Transfers" })).toHaveTextContent("T");
  expect(within(sub).getByText("Small")).toBeInTheDocument();
  expect(within(sub).queryByText("Full footer")).toBeNull();
  expect(screen.getByRole("button", { name: "Expand navigation" })).toHaveAttribute("aria-expanded", "false");
  // The rail narrows too: its labels move into the title.
  expect(within(screen.getByRole("navigation", { name: "Main" })).getByRole("link", { name: "Home" })).toHaveAttribute("title", "Home");
});

test("collapsed, the rail stays narrow on a page without a subnav", () => {
  const { container } = render(<RailShell brand="A" rail={rail} subnavCollapsible subnavCollapsed>B</RailShell>);
  expect(container.firstElementChild).toHaveClass("rax-rail-shell--narrow");
  expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("title", "Home");
});

test("native props and ref", () => {
  const ref = { current: null as HTMLDivElement | null };
  render(<RailShell ref={ref} data-x="1" className="extra" brand="A" rail={rail}>B</RailShell>);
  expect(ref.current).toHaveAttribute("data-x", "1");
  expect(ref.current).toHaveClass("rax-rail-shell", "extra");
});

test("the subnav row below 1024px keeps no gap for its hidden footer", () => {
  const css = readFileSync("src/rail-shell/rail-shell.css", "utf8");
  const row = css.slice(css.indexOf("@media (max-width: 1023px)"), css.indexOf("@media (max-width: 639px)"));
  expect(row).toContain(".rax-subnav__end { display: none; }");
  expect(row).toContain(".rax-subnav__group:has(+ .rax-subnav__end) { margin-bottom: 0; }");
});

test("on phones, what sticks to the bottom sits above the tab bar", () => {
  const css = readFileSync("src/rail-shell/rail-shell.css", "utf8");
  expect(css.slice(css.indexOf("@media (max-width: 639px)"))).toContain("--rax-shell-bottom: calc(58px + env(safe-area-inset-bottom));");
  expect(readFileSync("src/selection-bar/selection-bar.css", "utf8")).toContain("bottom: var(--rax-shell-bottom, 0px);");
});

test("wide content scrolls inside its component instead of widening the page", () => {
  expect(readFileSync("src/data-table/data-table.css", "utf8")).toMatch(/\.rax-table-scroll \{ position: relative;/);
  expect(readFileSync("src/sortable-list/sortable-list.css", "utf8")).toContain("grid-template-columns: minmax(0, 1fr);");
});
