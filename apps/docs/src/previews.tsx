import type { ReactNode } from "react";
import { Bell, Calendar, Clock, Copy, Monitor, Moon, Pencil, Settings, Sun, Trash2 } from "lucide-react";
import { Accordion } from "@a31labs/rax/accordion";
import { Alert } from "@a31labs/rax/alert";
import { Aura } from "@a31labs/rax/aura";
import { Avatar } from "@a31labs/rax/avatar";
import { Badge } from "@a31labs/rax/badge";
import { BarList } from "@a31labs/rax/bar-list";
import { Breadcrumbs } from "@a31labs/rax/breadcrumbs";
import { Button } from "@a31labs/rax/button";
import { Card } from "@a31labs/rax/card";
import { Checkbox } from "@a31labs/rax/checkbox";
import { ChipGroup } from "@a31labs/rax/chip-group";
import { CodeBlock } from "@a31labs/rax/code-block";
import { ColorInput } from "@a31labs/rax/color-input";
import { Combobox } from "@a31labs/rax/combobox";
import { CopyButton } from "@a31labs/rax/copy-button";
import { CopyField } from "@a31labs/rax/copy-field";
import { EmptyState } from "@a31labs/rax/empty-state";
import { Field } from "@a31labs/rax/field";
import { FileDrop } from "@a31labs/rax/file-drop";
import { FilterBar } from "@a31labs/rax/filter-bar";
import { Highlight } from "@a31labs/rax/highlight";
import { IconButton } from "@a31labs/rax/icon-button";
import { Indicator } from "@a31labs/rax/indicator";
import { Input } from "@a31labs/rax/input";
import { Kbd } from "@a31labs/rax/kbd";
import { KeyValueList } from "@a31labs/rax/key-value-list";
import { NumberInput } from "@a31labs/rax/number-input";
import { OtpInput } from "@a31labs/rax/otp-input";
import { PageHeader } from "@a31labs/rax/page-header";
import { Pagination } from "@a31labs/rax/pagination";
import { Panel } from "@a31labs/rax/panel";
import { PasswordInput } from "@a31labs/rax/password-input";
import { Progress } from "@a31labs/rax/progress";
import { Radio, RadioGroup } from "@a31labs/rax/radio";
import { RelativeTime } from "@a31labs/rax/relative-time";
import { SearchInput } from "@a31labs/rax/search-input";
import { SegmentedControl } from "@a31labs/rax/segmented-control";
import { Select } from "@a31labs/rax/select";
import { SelectionBar } from "@a31labs/rax/selection-bar";
import { Separator } from "@a31labs/rax/separator";
import { Skeleton } from "@a31labs/rax/skeleton";
import { Slider } from "@a31labs/rax/slider";
import { SortableList } from "@a31labs/rax/sortable-list";
import { Sparkline } from "@a31labs/rax/sparkline";
import { Tracker } from "@a31labs/rax/tracker";
import { Spinner } from "@a31labs/rax/spinner";
import { Stat, StatGrid } from "@a31labs/rax/stat";
import { Steps } from "@a31labs/rax/steps";
import { Switch } from "@a31labs/rax/switch";
import { TagInput } from "@a31labs/rax/tag-input";
import { Tabs } from "@a31labs/rax/tabs";
import { Textarea } from "@a31labs/rax/textarea";
import { ThemeToggle } from "@a31labs/rax/theme-toggle";
import { TileGroup } from "@a31labs/rax/tile-group";
import { Timeline } from "@a31labs/rax/timeline";
import { Toast } from "@a31labs/rax/toast";
import "./previews.css";

// ponytail: static, SSR-safe thumbnails for the start page catalog. No chart / data-table / date-picker imports (heavy);
// overlays, shells and screens are drawn with rax classes or a wireframe instead of the real portal/layout components.

const noop = () => {};
const NOW = Date.UTC(2026, 10, 23, 12);
const trend = [12, 18, 14, 22, 19, 27, 24, 31, 28, 36];

const Stack = ({ children, row }: { children: ReactNode; row?: boolean }) => <div className={row ? "docs-pv-row" : "docs-pv-stack"}>{children}</div>;
const Float = ({ className = "", children }: { className?: string; children: ReactNode }) => <div className={`rax-float ${className}`}>{children}</div>;

/** A mini page layout: `bar` across the top, `side` (wide) or `rail` (narrow) on the left, body blocks inside. */
function Wire({ bar, side, rail, sub, children }: { bar?: boolean; side?: boolean; rail?: boolean; sub?: boolean; children?: ReactNode }) {
  return (
    <div className="docs-pv-wire">
      {bar && <div className="docs-pv-wire__bar"><i className="docs-pv-dot" /><i style={{ width: 28 }} /><i style={{ width: 22 }} /><i style={{ width: 22 }} /></div>}
      <div className="docs-pv-wire__main">
        {side && <div className="docs-pv-wire__side">{!bar && <i className="docs-pv-dot" />}<i className="on" /><i /><i /><i /></div>}
        {rail && <div className="docs-pv-wire__rail"><i className="on" /><i /><i /></div>}
        {sub && <div className="docs-pv-wire__sub"><i className="on" /><i /><i /></div>}
        <div className="docs-pv-wire__body">{children}</div>
      </div>
    </div>
  );
}
const Lines = ({ n = 2 }: { n?: number }) => <div className="docs-pv-lines">{Array.from({ length: n }, (_, i) => <i key={i} />)}</div>;

function Calendar_({ range }: { range?: boolean }) {
  // November 2026 starts on a Sunday: Monday-first grid with one leading blank
  const days = [null, ...Array.from({ length: 30 }, (_, i) => i + 1)].slice(0, 28);
  const cls = (d: number) => (range ? (d === 10 || d === 14 ? "sel" : d > 10 && d < 14 ? "mid" : "") : d === 23 ? "sel" : "");
  return (
    <Float className="docs-pv-cal">
      <div className="docs-pv-cal__head">November 2026</div>
      <div className="docs-pv-cal__grid">
        {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => <span key={`h${i}`} className="docs-pv-cal__wd">{d}</span>)}
        {days.map((d, i) => <span key={i} className={d ? cls(d) : undefined}>{d}</span>)}
      </div>
    </Float>
  );
}
const DateBox = ({ icon, text }: { icon: ReactNode; text: string }) => <div className="rax-date__trigger">{icon}<span className="rax-date__text">{text}</span></div>;

const Svg = ({ children }: { children: ReactNode }) => <svg className="docs-pv-chart" viewBox="0 0 200 100" aria-hidden>{children}</svg>;
const path = (d: number[], h = 90) => d.map((v, i) => `${i ? "L" : "M"}${(i / (d.length - 1)) * 200} ${h - v * 2}`).join(" ");

const PREVIEWS: Record<string, () => ReactNode> = {
  // Actions
  button: () => <Stack row><Button variant="primary">Save</Button><Button>Cancel</Button></Stack>,
  "icon-button": () => <Stack row><IconButton label="Edit" icon={<Pencil aria-hidden />} /><IconButton label="Copy" icon={<Copy aria-hidden />} /><IconButton variant="danger" label="Delete" icon={<Trash2 aria-hidden />} /></Stack>,
  "copy-button": () => <Stack row><CopyButton value="https://1hop.link/launch" /><CopyButton value="https://1hop.link/launch" label="Copy link" /></Stack>,
  "theme-toggle": () => (
    <Stack row>
      <SegmentedControl label="Theme" value="light" onValueChange={noop} items={[
        { value: "light", label: <Sun aria-hidden />, ariaLabel: "Light" }, { value: "dark", label: <Moon aria-hidden />, ariaLabel: "Dark" }, { value: "system", label: <Monitor aria-hidden />, ariaLabel: "System" },
      ]} />
      <ThemeToggle variant="secondary" />
    </Stack>
  ),

  // Forms
  field: () => <div className="docs-pv-w"><Field label="Email" hint="We never share it."><Input defaultValue="ada@example.com" /></Field></div>,
  input: () => <div className="docs-pv-w docs-pv-stack"><Input placeholder="Full name" /><Input defaultValue="Ada Lovelace" /></div>,
  textarea: () => <div className="docs-pv-w"><Textarea rows={3} defaultValue="Ship the new onboarding flow before Friday." /></div>,
  select: () => <div className="docs-pv-w"><Select aria-label="Region" value="eu" onValueChange={noop} items={[{ value: "eu", label: "Europe (Frankfurt)" }, { value: "us", label: "US East" }]} /></div>,
  checkbox: () => <Stack><Checkbox defaultChecked label="Email updates" /><Checkbox label="SMS alerts" /></Stack>,
  radio: () => <RadioGroup defaultValue="m" aria-label="Plan"><Radio value="m" label="Monthly" /><Radio value="y" label="Yearly" /></RadioGroup>,
  switch: () => <Stack><Switch defaultChecked label="Notifications" /><Switch label="Dark sidebar" /></Stack>,
  "copy-field": () => <div className="docs-pv-w"><CopyField label="API key" value="rax_live_8f2c91" /></div>,
  "search-input": () => <div className="docs-pv-w"><SearchInput aria-label="Search" value="invoices" onValueChange={noop} /></div>,
  "date-picker": () => <Calendar_ />,
  "date-range-picker": () => <Calendar_ range />,
  "time-input": () => <div className="docs-pv-narrow"><DateBox icon={<Clock aria-hidden className="rax-date__icon" />} text="09:30" /></div>,
  "date-time-picker": () => (
    <div className="docs-pv-w docs-pv-stack">
      <DateBox icon={<Calendar aria-hidden className="rax-date__icon" />} text="2026-11-23 09:30" />
      <span className="docs-pv-note">Europe/Vienna</span>
    </div>
  ),
  combobox: () => <div className="docs-pv-w"><Combobox aria-label="Owner" value="ada" onValueChange={noop} items={[{ value: "ada", label: "Ada Lovelace" }, { value: "alan", label: "Alan Turing" }]} /></div>,
  "tag-input": () => <div className="docs-pv-w"><TagInput aria-label="Tags" value={["design", "react", "docs"]} onValueChange={noop} /></div>,
  "color-input": () => <div className="docs-pv-narrow"><ColorInput aria-label="Brand colour" value="#4f46e5" onValueChange={noop} /></div>,
  "file-drop": () => <div className="docs-pv-w"><FileDrop onFiles={noop} label="Drop files or browse" hint="PNG or PDF, up to 5 MB" /></div>,
  "tile-group": () => (
    <div className="docs-pv-w"><TileGroup label="Plan" value="pro" onValueChange={noop} columns={2} items={[
      { value: "free", label: "Free", description: "1 seat" }, { value: "pro", label: "Pro", description: "10 seats" },
    ]} /></div>
  ),
  "chip-group": () => (
    <ChipGroup label="Topics" value={["design", "react"]} onValueChange={noop} items={[
      { value: "design", label: "Design" }, { value: "react", label: "React" }, { value: "css", label: "CSS" }, { value: "a11y", label: "A11y" },
    ]} />
  ),
  "number-input": () => <div className="docs-pv-narrow"><NumberInput aria-label="Seats" defaultValue={4} min={1} /></div>,
  "password-input": () => <div className="docs-pv-w"><PasswordInput aria-label="Password" defaultValue="correct-horse" /></div>,
  slider: () => <div className="docs-pv-w docs-pv-stack"><Slider label="Volume" defaultValue={40} showValue /><Slider label="Price" defaultValue={[20, 70]} /></div>,
  "otp-input": () => <OtpInput aria-label="Code" length={4} value="48" onValueChange={noop} />,

  // Display
  badge: () => <Stack row><Badge tone="ok">Live</Badge><Badge tone="warn">Pending</Badge><Badge tone="accent">New</Badge></Stack>,
  alert: () => <div className="docs-pv-w"><Alert tone="ok" title="Deployed">Version 2.4 is live.</Alert></div>,
  avatar: () => <Stack row><Avatar name="Ada Lovelace" /><Avatar name="Alan Turing" /><Avatar name="Grace Hopper" /></Stack>,
  kbd: () => <Stack row><span className="docs-pv-note">Search</span><Kbd>⌘</Kbd><Kbd>K</Kbd></Stack>,
  skeleton: () => (
    <div className="docs-pv-w docs-pv-row">
      <Skeleton className="docs-pv-circle" />
      <div className="docs-pv-stack docs-pv-grow"><Skeleton width="80%" /><Skeleton width="55%" /></div>
    </div>
  ),
  spinner: () => <Stack row><Spinner delay={0} /><span className="docs-pv-note">Loading…</span></Stack>,
  stat: () => <div className="docs-pv-w docs-pv-stats"><StatGrid><Stat label="Revenue" value="€48k" /><Stat label="Orders" value="1,204" /></StatGrid></div>,
  "key-value-list": () => <div className="docs-pv-w"><KeyValueList items={[{ key: "Status", value: "Active" }, { key: "Region", value: "Frankfurt" }, { key: "ID", value: "srv_81c2", mono: true }]} /></div>,
  "empty-state": () => <EmptyState title="No invoices yet" action={<Button size="sm" variant="primary">New invoice</Button>} />,
  timeline: () => (
    <div className="docs-pv-w"><Timeline items={[
      { id: "1", title: "Order placed", time: "09:12", tone: "ok" }, { id: "2", title: "Shipped", time: "11:40", tone: "info" }, { id: "3", title: "Out for delivery" },
    ]} /></div>
  ),
  progress: () => <div className="docs-pv-w docs-pv-stack"><Progress label="Upload" value={68} /><Progress label="Storage" value={32} tone="accent-2" /></div>,
  sparkline: () => <Sparkline label="Visits" data={trend} width={200} height={64} area />,
  tracker: () => (
    <div className="docs-pv-w">
      <Tracker label="Last 24 checks, 1 down" items={Array.from({ length: 24 }, (_, i) => ({ key: String(i), tone: i === 17 ? "danger" : "ok", label: `Check ${i + 1}` }))} />
    </div>
  ),
  "bar-list": () => <div className="docs-pv-w"><BarList label="Pages" items={[{ label: "/home", value: 1240 }, { label: "/pricing", value: 860 }, { label: "/docs", value: 430 }]} /></div>,
  "code-block": () => <div className="docs-pv-w"><CodeBlock code={'npm run build'} /></div>,
  "relative-time": () => (
    <div className="docs-pv-w docs-pv-stack">
      <div className="docs-pv-between"><span>Deploy finished</span><RelativeTime className="docs-pv-note" date={NOW - 3 * 3600e3} now={NOW} locale="en" /></div>
      <div className="docs-pv-between"><span>Comment added</span><RelativeTime className="docs-pv-note" date={NOW - 5 * 60e3} now={NOW} locale="en" /></div>
    </div>
  ),
  aura: () => <Aura><Panel className="docs-pv-aura"><strong>Upgrade ready</strong><p className="docs-pv-note">Version 2.4</p></Panel></Aura>,
  indicator: () => (
    <Stack row>
      <Indicator label={3}><IconButton label="Notifications" icon={<Bell aria-hidden />} /></Indicator>
      <Indicator tone="ok" position="bottom-end"><Avatar name="Ada Lovelace" /></Indicator>
    </Stack>
  ),
  highlight: () => <p className="docs-pv-w docs-pv-text"><Highlight query="gateway">Route traffic through the API gateway in each region.</Highlight></p>,

  // Navigation
  tabs: () => <Tabs value="overview" onValueChange={noop} items={[{ value: "overview", label: "Overview" }, { value: "logs", label: "Logs" }, { value: "settings", label: "Settings" }]} />,
  "segmented-control": () => <SegmentedControl label="Range" value="7d" onValueChange={noop} items={[{ value: "24h", label: "24h" }, { value: "7d", label: "7d" }, { value: "30d", label: "30d" }]} />,
  breadcrumbs: () => <Breadcrumbs items={[{ label: "Home", href: "#" }, { label: "Projects", href: "#" }, { label: "Rax" }]} />,
  steps: () => (
    <div className="docs-pv-w"><Steps items={[{ label: "Cart", status: "done" }, { label: "Pay", status: "current" }, { label: "Done", status: "todo" }]} /></div>
  ),

  // Layout
  "app-shell": () => <Wire bar><Lines n={3} /></Wire>,
  "sidebar-shell": () => <Wire side><Lines n={3} /></Wire>,
  "rail-shell": () => <Wire bar rail sub><Lines n={3} /></Wire>,
  "page-header": () => <div className="docs-pv-w"><PageHeader level={3} title="Invoices" breadcrumbs={[{ label: "Billing", href: "#" }, { label: "Invoices" }]} actions={<Button size="sm" variant="primary">New</Button>} /></div>,
  panel: () => <div className="docs-pv-w"><Panel title="Usage" description="This month"><Progress value={64} /></Panel></div>,
  separator: () => <div className="docs-pv-w docs-pv-stack"><span>Profile</span><Separator /><span className="docs-pv-note">Security</span></div>,
  accordion: () => (
    <div className="docs-pv-w"><Accordion defaultValue={["a"]} items={[
      { value: "a", title: "Shipping", content: "Ships in 2 days." }, { value: "b", title: "Returns", content: "30 days." },
    ]} /></div>
  ),
  card: () => <div className="docs-pv-narrow"><Card title="Quarterly report" description="Revenue, churn and growth." meta={<Badge tone="ok">Ready</Badge>} /></div>,

  // Overlays (portals can't render here: rax classes on static markup)
  dialog: () => (
    <Float className="docs-pv-dialog">
      <p className="rax-dialog__title">Rename project</p>
      <Input defaultValue="Rax docs" aria-label="Name" />
      <div className="rax-dialog__foot"><Button size="sm">Cancel</Button><Button size="sm" variant="primary">Save</Button></div>
    </Float>
  ),
  "confirm-dialog": () => (
    <Float className="docs-pv-dialog">
      <p className="rax-dialog__title">Delete project?</p>
      <p className="rax-dialog__desc">This can't be undone.</p>
      <div className="rax-dialog__foot"><Button size="sm">Cancel</Button><Button size="sm" variant="danger">Delete</Button></div>
    </Float>
  ),
  popover: () => (
    <div className="docs-pv-anchor">
      <Button size="sm">Details</Button>
      <Float className="rax-popover docs-pv-below"><strong>srv_81c2</strong><div className="docs-pv-note">Frankfurt · 2 vCPU</div></Float>
    </div>
  ),
  menu: () => (
    <div className="docs-pv-anchor">
      <Button size="sm">Actions</Button>
      <Float className="rax-menu docs-pv-below">
        <div className="rax-menu__item" data-highlighted="">Edit</div>
        <div className="rax-menu__item">Duplicate</div>
        <div className="rax-menu__item rax-menu__item--danger">Delete</div>
      </Float>
    </div>
  ),
  tooltip: () => (
    <div className="docs-pv-anchor docs-pv-anchor--up">
      <Float className="rax-tooltip docs-pv-above">Settings</Float>
      <IconButton label="Settings" icon={<Settings aria-hidden />} />
    </div>
  ),
  toast: () => <div className="docs-pv-w"><Toast tone="ok" title="Saved" description="Your changes are live." onDismiss={noop} /></div>,
  drawer: () => (
    <div className="docs-pv-wire docs-pv-drawer">
      <div className="docs-pv-wire__body"><Lines n={4} /></div>
      <div className="docs-pv-drawer__scrim" />
      <div className="docs-pv-drawer__sheet"><strong>Details</strong><Lines n={3} /></div>
    </div>
  ),

  // Data
  "data-table": () => (
    <div className="docs-pv-frame docs-pv-w">
      <table className="rax-table">
        <thead><tr><th>Name</th><th>Status</th><th className="rax-num">Total</th></tr></thead>
        <tbody>
          <tr><td className="rax-cell-main">Acme</td><td><Badge tone="ok">Paid</Badge></td><td className="rax-num">€1,200</td></tr>
          <tr aria-selected="true"><td className="rax-cell-main">Globex</td><td><Badge tone="warn">Due</Badge></td><td className="rax-num">€860</td></tr>
          <tr><td className="rax-cell-main">Initech</td><td><Badge tone="ok">Paid</Badge></td><td className="rax-num">€430</td></tr>
        </tbody>
      </table>
    </div>
  ),
  "filter-bar": () => (
    <div className="docs-pv-w"><FilterBar query="" onQueryChange={noop} placeholder="Search orders">
      <SegmentedControl label="Status" value="all" onValueChange={noop} items={[{ value: "all", label: "All" }, { value: "open", label: "Open" }]} />
    </FilterBar></div>
  ),
  pagination: () => <Pagination page={1} pageCount={5} onPageChange={noop} />,
  "selection-bar": () => <div className="docs-pv-w"><SelectionBar count={3} onClear={noop}><Button size="sm">Export</Button></SelectionBar></div>,
  "sortable-list": () => (
    <div className="docs-pv-w"><SortableList label="Columns" items={["Name", "Status", "Total"]} getId={(s) => s} itemLabel={(s) => s} renderItem={(s) => s} onReorder={noop} /></div>
  ),

  // Charts (inline SVG: recharts is too heavy for the start page)
  "area-chart": () => (
    <Svg>
      <path d={`${path(trend)} L200 100 L0 100 Z`} fill="var(--rax-chart-1)" opacity="0.18" />
      <path d={path(trend)} fill="none" stroke="var(--rax-chart-1)" strokeWidth="2" />
    </Svg>
  ),
  "line-chart": () => (
    <Svg>
      <path d={path(trend)} fill="none" stroke="var(--rax-chart-1)" strokeWidth="2" />
      <path d={path([20, 16, 22, 18, 15, 19, 14, 17, 12, 15])} fill="none" stroke="var(--rax-chart-2)" strokeWidth="2" />
    </Svg>
  ),
  "bar-chart": () => (
    <Svg>
      {[24, 36, 30, 44, 38, 52, 46].map((v, i) => <rect key={i} x={8 + i * 27} y={95 - v * 1.6} width="18" height={v * 1.6} rx="3" fill="var(--rax-chart-1)" opacity={i === 5 ? 1 : 0.35} />)}
    </Svg>
  ),
  "pie-chart": () => (
    <svg className="docs-pv-chart docs-pv-chart--sq" viewBox="0 0 42 42" aria-hidden>
      {([[45, 0, 1], [30, 45, 2], [25, 75, 3]] as const).map(([len, off, c]) => (
        <circle key={c} cx="21" cy="21" r="15.9" fill="none" strokeWidth="6" stroke={`var(--rax-chart-${c})`} strokeDasharray={`${len} ${100 - len}`} strokeDashoffset={25 - off} />
      ))}
    </svg>
  ),
  "radial-chart": () => (
    <svg className="docs-pv-chart docs-pv-chart--sq" viewBox="0 0 42 42" aria-hidden>
      {([[15.9, 72, 1], [10.5, 48, 2]] as const).map(([r, pct, c]) => {
        const len = 2 * Math.PI * r;
        return (
          <g key={c}>
            <circle cx="21" cy="21" r={r} fill="none" strokeWidth="4" stroke="var(--rax-surface-3)" />
            <circle cx="21" cy="21" r={r} fill="none" strokeWidth="4" strokeLinecap="round" stroke={`var(--rax-chart-${c})`} strokeDasharray={`${(len * pct) / 100} ${len}`} transform="rotate(-90 21 21)" />
          </g>
        );
      })}
    </svg>
  ),
  "chart-tooltip": () => (
    <div className="docs-pv-anchor docs-pv-tip">
      <div className="rax-chart-tooltip">
        <div className="rax-chart-tooltip__label">Tue</div>
        <div className="rax-chart-tooltip__row"><span className="rax-chart-tooltip__key" style={{ background: "var(--rax-chart-1)" }} /><span className="rax-chart-tooltip__name">Visits</span><span className="rax-chart-tooltip__value">1,240</span></div>
        <div className="rax-chart-tooltip__row"><span className="rax-chart-tooltip__key" style={{ background: "var(--rax-chart-2)" }} /><span className="rax-chart-tooltip__name">Signups</span><span className="rax-chart-tooltip__value">86</span></div>
      </div>
      <Svg><path d={path(trend)} fill="none" stroke="var(--rax-chart-1)" strokeWidth="2" /></Svg>
    </div>
  ),

  // Screens
  workspace: () => <Wire bar><div className="docs-pv-tiles"><i /><i /><i /></div><div className="docs-pv-block"><Sparkline label="Trend" data={trend} width={120} height={28} area /></div></Wire>,
  fleet: () => <Wire side><div className="docs-pv-rows"><i /><i /><i /><i /></div></Wire>,
  bookings: () => <Wire bar rail><div className="docs-pv-slots">{Array.from({ length: 12 }, (_, i) => <i key={i} className={i === 4 || i === 9 ? "on" : undefined} />)}</div></Wire>,
  monitoring: () => <Wire bar side><div className="docs-pv-block"><Sparkline label="Trend" data={[30, 32, 29, 34, 50, 33, 31, 35, 32, 30]} width={120} height={36} /></div><Lines n={2} /></Wire>,
  analytics: () => <Wire><div className="docs-pv-tiles"><i /><i /></div><div className="docs-pv-block"><Sparkline label="Trend" data={trend} width={150} height={34} area /></div></Wire>,

  // Foundations
  tokens: () => (
    <div className="docs-pv-swatches">
      {["accent", "accent-2", "ok", "warn", "danger", "info", "ink", "ink-2", "line-strong", "surface"].map((t) => <i key={t} title={t} style={{ background: `var(--rax-${t})` }} />)}
    </div>
  ),
  mcp: () => <div className="docs-pv-w"><CodeBlock code={"get_component\n  DataTable"} title="rax-mcp" /></div>,
  rules: () => (
    <div className="docs-pv-w docs-pv-rules">
      <strong>Aa</strong>
      <span>One primary per view region.</span>
      <span className="docs-pv-note">Status pairs a glyph with a word.</span>
    </div>
  ),
};

export function previewOf(slug: string): ReactNode | null {
  return PREVIEWS[slug]?.() ?? null;
}
