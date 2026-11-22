import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { SidebarShell } from "./sidebar-shell";

const nav = [
  { items: [{ label: "Dashboard", href: "/", icon: <svg data-testid="icon" /> }, { label: "Services", href: "/s", current: true, badge: "8" }] },
  { label: "Deploy", items: [{ label: "Environments", href: "/e", children: [{ label: "prod", href: "/e/prod" }, { label: "staging", href: "/e/staging" }] }] },
];

test("main navigation with the current page, icons hidden, labelled groups and main content", () => {
  render(<SidebarShell brand="Acme" subtitle="Admin" nav={nav}>Body</SidebarShell>);
  const n = screen.getByRole("navigation", { name: "Main" });
  expect(within(n).getByRole("link", { name: /^Services/ })).toHaveAttribute("aria-current", "page");
  expect(within(n).getByRole("link", { name: "Dashboard" })).not.toHaveAttribute("aria-current");
  expect(screen.getByTestId("icon").parentElement).toHaveAttribute("aria-hidden", "true");
  expect(within(n).getByRole("group", { name: "Deploy" })).toBeInTheDocument();
  expect(screen.getByText("Admin")).toBeInTheDocument();
  expect(screen.getByRole("main")).toHaveTextContent("Body");
});

test("sub-pages open behind a toggle, and start open when one is current", async () => {
  const { rerender } = render(<SidebarShell brand="Acme" nav={nav}>B</SidebarShell>);
  expect(screen.queryByRole("link", { name: "prod" })).toBeNull();
  const toggle = screen.getByRole("button", { name: "Show Environments pages" });
  expect(toggle).toHaveAttribute("aria-expanded", "false");
  await userEvent.click(toggle);
  expect(screen.getByRole("link", { name: "prod" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Hide Environments pages" })).toHaveAttribute("aria-expanded", "true");
  const current = [nav[0]!, { ...nav[1]!, items: [{ ...nav[1]!.items[0]!, children: [{ label: "prod", href: "/e/prod", current: true }] }] }];
  rerender(<SidebarShell key="2" brand="Acme" nav={current}>B</SidebarShell>);
  expect(screen.getByRole("link", { name: "prod" })).toHaveAttribute("aria-current", "page");
});

test("the menu button opens the navigation in a drawer, and following a link closes it", async () => {
  render(<SidebarShell brand="Acme" nav={nav} actions={<span>me</span>}>B</SidebarShell>);
  await userEvent.click(screen.getByRole("button", { name: "Open navigation" }));
  const drawer = await screen.findByRole("dialog", { name: "Navigation" });
  await userEvent.click(within(drawer).getByRole("link", { name: "Dashboard" }));
  expect(screen.queryByRole("dialog")).toBeNull();
});

test("renderLink, footer, native props and ref", () => {
  const ref = { current: null as HTMLDivElement | null };
  const renderLink = vi.fn((p: { href: string; className: string; children: React.ReactNode }) => <a href={p.href} className={p.className}>{p.children}</a>);
  render(<SidebarShell ref={ref} data-x="1" className="extra" brand="A" nav={nav} footer={<button type="button">Sign out</button>} renderLink={renderLink}>B</SidebarShell>);
  expect(renderLink.mock.calls[1]![0]).toMatchObject({ href: "/s", className: "rax-side__link", "aria-current": "page" });
  expect(screen.getByRole("button", { name: "Sign out" })).toBeInTheDocument();
  expect(ref.current).toHaveAttribute("data-x", "1");
  expect(ref.current).toHaveClass("rax-side-shell", "extra");
});

test("collapsible: the button narrows the sidebar to icons, keeping names for assistive tech", async () => {
  const onCollapsedChange = vi.fn();
  render(<SidebarShell brand="Acme" brandMark={<span>A</span>} nav={nav} collapsible onCollapsedChange={onCollapsedChange} footer={<span>Ada Lovelace</span>} collapsedFooter={<span>AL</span>}>B</SidebarShell>);
  const btn = screen.getByRole("button", { name: "Collapse sidebar" });
  expect(btn).toHaveAttribute("aria-expanded", "true");
  await userEvent.click(btn);
  expect(onCollapsedChange).toHaveBeenCalledWith(true);
  expect(screen.getByRole("button", { name: "Expand sidebar" })).toHaveAttribute("aria-expanded", "false");
  const n = screen.getByRole("navigation", { name: "Main" });
  expect(within(n).getByRole("link", { name: "Dashboard" })).toHaveAttribute("title", "Dashboard");
  expect(within(n).queryByRole("button", { name: /Environments pages/ })).toBeNull();
  expect(screen.getByText("AL")).toBeInTheDocument();
  expect(screen.queryByText("Ada Lovelace")).toBeNull();
});

test("without collapsible there is no collapse button", () => {
  render(<SidebarShell brand="Acme" nav={nav} defaultCollapsed>B</SidebarShell>);
  expect(screen.queryByRole("button", { name: /sidebar/ })).toBeNull();
});

test("topbar spans the page, navStart sits above the groups, collapsible groups hide behind their label", async () => {
  const groups = [{ label: "Reports", collapsible: true, items: [{ label: "Fuel", href: "/f" }] }];
  render(<SidebarShell topbar={<span>Acme / Uptime</span>} navStart={<a href="/org">Organisation</a>} nav={groups}>B</SidebarShell>);
  expect(screen.getAllByRole("banner")[0]).toHaveTextContent("Acme / Uptime");
  const n = screen.getByRole("navigation", { name: "Main" });
  expect(within(n).getByRole("link", { name: "Organisation" })).toBeInTheDocument();
  const toggle = within(n).getByRole("button", { name: "Reports" });
  expect(toggle).toHaveAttribute("aria-expanded", "true");
  await userEvent.click(toggle);
  expect(toggle).toHaveAttribute("aria-expanded", "false");
  expect(within(n).queryByRole("link", { name: "Fuel" })).toBeNull();
});

test("sections that share an href open on their own", async () => {
  const same = [{ items: [
    { label: "Routes", href: "/x", children: [{ label: "Planned", href: "/x" }] },
    { label: "Maintenance", href: "/x", children: [{ label: "Schedule", href: "/x" }] },
  ] }];
  render(<SidebarShell brand="Acme" nav={same}>B</SidebarShell>);
  await userEvent.click(screen.getByRole("button", { name: "Show Routes pages" }));
  expect(screen.getByRole("link", { name: "Planned" })).toBeInTheDocument();
  expect(screen.queryByRole("link", { name: "Schedule" })).toBeNull();
  expect(screen.getByRole("button", { name: "Show Maintenance pages" })).toHaveAttribute("aria-expanded", "false");
});
