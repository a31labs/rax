import { BASE } from "../base";
import { Avatar } from "@a31labs/rax/avatar";
import { BarList } from "@a31labs/rax/bar-list";
import { Button } from "@a31labs/rax/button";
import { IconButton } from "@a31labs/rax/icon-button";
import { Menu } from "@a31labs/rax/menu";
import { PageHeader } from "@a31labs/rax/page-header";
import { Panel } from "@a31labs/rax/panel";
import { SidebarShell } from "@a31labs/rax/sidebar-shell";
import { Stat, StatGrid } from "@a31labs/rax/stat";
import { Timeline } from "@a31labs/rax/timeline";
import {
  Activity, Bell, Bug, Building2, ChevronDown, ChevronLeft, CircleCheck, CircleHelp, CirclePause, CircleX, Clock, FileText, Gauge, Globe,
  LayoutDashboard, LockKeyhole, Plug, Radio, ScrollText, Settings, ShieldCheck, Siren, TriangleAlert,
} from "lucide-react";
import type { ReactElement } from "react";

const here = `${BASE}screens/monitoring`;
type Choice = { label: string; description: string; icon: ReactElement; current?: boolean };
const picker = (name: string, choices: Choice[]) => {
  const cur = choices.find((c) => c.current)!;
  return (
    <Menu items={choices.map((c) => ({ ...c, onSelect: () => {} }))}
      trigger={<Button variant="ghost" size="sm" aria-label={`${name}: ${cur.label}`}>{cur.icon}{cur.label}<ChevronDown aria-hidden /></Button>} />
  );
};
const orgs: Choice[] = [
  { label: "Northstar", description: "12 projects", icon: <Building2 aria-hidden />, current: true },
  { label: "Personal", description: "2 projects", icon: <Building2 aria-hidden /> },
];
const modules: Choice[] = [
  { label: "Errors", description: "Exceptions and issues", icon: <Bug aria-hidden /> },
  { label: "Observe", description: "Logs, traces and metrics", icon: <Activity aria-hidden /> },
  { label: "Security", description: "Attacks and API abuse", icon: <ShieldCheck aria-hidden /> },
  { label: "Uptime", description: "Checks and status pages", icon: <Gauge aria-hidden />, current: true },
];

const nav = [
  { items: [
    { label: "Dashboard", href: here, icon: <LayoutDashboard />, current: true },
    { label: "Monitors", href: here, icon: <Radio /> },
    { label: "Incidents", href: here, icon: <Siren />, badge: "1" },
    { label: "Status pages", href: here, icon: <Globe /> },
  ] },
  { label: "Checks", collapsible: true, items: [
    { label: "HTTP", href: here, icon: <Activity /> },
    { label: "Cron jobs", href: here, icon: <Clock /> },
    { label: "Certificates", href: here, icon: <LockKeyhole /> },
  ] },
  { label: "Administration", collapsible: true, items: [
    { label: "Alert rules", href: here, icon: <Bell /> },
    { label: "Integrations", href: here, icon: <Plug /> },
    { label: "Audit log", href: here, icon: <ScrollText /> },
    { label: "Settings", href: here, icon: <Settings /> },
  ] },
];

export function MonitoringScreen() {
  return (
    <SidebarShell
      topbar={<>
        {picker("Organisation", orgs)}
        <span className="docs-crumb-sep" aria-hidden>/</span>
        {picker("Module", modules)}
        <span className="docs-crumb-sep" aria-hidden>/</span>
        <span className="docs-top-page">Dashboard</span>
        <span className="docs-top-actions">
          <IconButton variant="ghost" label="Help" icon={<CircleHelp aria-hidden />} />
          <IconButton variant="ghost" label="Notifications" icon={<Bell aria-hidden />} />
          <Avatar name="Sam Rivera" />
        </span>
      </>}
      navStart={<a className="docs-back" href={here}><ChevronLeft aria-hidden />Organisation</a>}
      nav={nav} collapsible
    >
      <div className="docs-screen">
        <PageHeader level={2} icon={<Gauge />} title="Uptime dashboard" actions={<Button variant="primary"><Radio aria-hidden />New monitor</Button>} />
        <StatGrid separate>
          <Stat label="Monitors" value="24" hint="6 services" icon={<FileText />} />
          <Stat label="Up" value="21" hint="all checks passing" icon={<CircleCheck />} iconTone="ok" />
          <Stat label="Degraded" value="2" hint="slow responses" icon={<TriangleAlert />} iconTone="warn" />
          <Stat label="Down" value="1" hint="failing now" icon={<CircleX />} iconTone="danger" />
          <Stat label="Paused" value="0" hint="by hand" icon={<CirclePause />} iconTone="neutral" />
        </StatGrid>
        <div className="docs-screen__split">
          <Panel icon={<Clock />} title="Slowest checks" description="p95 response time, last 24 hours">
            <BarList label="Slowest checks" format={(v) => `${v} ms`} items={[
              { label: "checkout-api /orders", value: 840 },
              { label: "search /query", value: 512 },
              { label: "auth /token", value: 310 },
              { label: "web /", value: 188 },
              { label: "webhooks /deliver", value: 120 },
            ]} />
          </Panel>
          <Panel icon={<Siren />} iconTone="accent-2" title="Recent incidents" description="Last 7 days">
            <Timeline items={[
              { id: "1", title: "checkout-api down", time: "12 min ago", description: "502 from the load balancer, 3 regions", tone: "danger" },
              { id: "2", title: "search slow", time: "2 h ago", description: "p95 above 500 ms for 18 minutes", tone: "warn" },
              { id: "3", title: "Certificate renewed", time: "Yesterday", description: "status.northstar.example", tone: "ok" },
            ]} />
          </Panel>
        </div>
      </div>
    </SidebarShell>
  );
}
