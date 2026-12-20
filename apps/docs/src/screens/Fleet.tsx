import { BASE } from "../base";
import { Avatar } from "@a31labs/rax/avatar";
import { Badge } from "@a31labs/rax/badge";
import { Button } from "@a31labs/rax/button";
import { IconButton } from "@a31labs/rax/icon-button";
import { KeyValueList } from "@a31labs/rax/key-value-list";
import { Menu } from "@a31labs/rax/menu";
import { PageHeader } from "@a31labs/rax/page-header";
import { Panel } from "@a31labs/rax/panel";
import { SidebarShell } from "@a31labs/rax/sidebar-shell";
import { Stat, StatGrid } from "@a31labs/rax/stat";
import { Timeline } from "@a31labs/rax/timeline";
import { Bell, ChartPie, ChevronsUpDown, Fuel, LayoutDashboard, LogOut, Plus, Receipt, Route, Shield, TriangleAlert, Truck, Users, Wrench } from "lucide-react";

const here = `${BASE}screens/fleet`;
const nav = [
  { items: [
    { label: "Overview", href: here, icon: <LayoutDashboard />, current: true },
    { label: "Vehicles", href: here, icon: <Truck />, badge: "42" },
    { label: "Drivers", href: here, icon: <Users /> },
    { label: "Routes", href: here, icon: <Route />, children: [{ label: "Planned", href: here }, { label: "Completed", href: here }] },
    { label: "Maintenance", href: here, icon: <Wrench />, children: [{ label: "Schedule", href: here }, { label: "Workshops", href: here }] },
  ] },
  { label: "Reports", items: [
    { label: "Fuel", href: here, icon: <Fuel /> },
    { label: "Incidents", href: here, icon: <TriangleAlert /> },
    { label: "Utilisation", href: here, icon: <ChartPie /> },
    { label: "Notifications", href: here, icon: <Bell />, badge: "5" },
  ] },
];

const user = (
  <div className="docs-user">
    <Avatar name="Mara Okafor" />
    <div className="docs-user__text"><strong>Mara Okafor</strong><span>Dispatcher</span></div>
    <IconButton variant="ghost" size="sm" label="Sign out" icon={<LogOut aria-hidden />} />
  </div>
);

const areas = [
  { label: "Operations", description: "Routes, vehicles and drivers", icon: <Truck />, current: true, onSelect: () => {} },
  { label: "Billing", description: "Invoices and fuel costs", icon: <Receipt />, onSelect: () => {} },
  { label: "Admin", description: "Users, depots and settings", icon: <Shield />, onSelect: () => {} },
];
// the app icon opens the area switcher; collapsed, the icon alone does
const brand = <Menu items={areas} trigger={<button type="button" className="docs-app-switch" aria-label="Fleetline, switch area (current: Operations)"><span className="docs-logo" aria-hidden />Fleetline<ChevronsUpDown aria-hidden className="docs-app-switch__chevron" /></button>} />;
const mark = <Menu items={areas} trigger={<button type="button" className="docs-app-switch" aria-label="Switch area, current: Operations"><span className="docs-logo" aria-hidden /></button>} />;

export function FleetScreen() {
  return (
    <SidebarShell
      brand={brand} brandMark={mark} subtitle="Operations" nav={nav} footer={user} collapsedFooter={<Avatar name="Mara Okafor" />} actions={<Avatar name="Mara Okafor" />}
      collapsible
    >
      <div className="docs-screen">
        <PageHeader level={2} icon={<LayoutDashboard />} title="Overview" actions={<Button variant="primary"><Plus aria-hidden />New route</Button>} />
        <StatGrid>
          <Stat label="Vehicles on the road" value="31 of 42" />
          <Stat label="Deliveries today" value="486" />
          <Stat label="On time" value="94.2%" />
          <Stat label="Open incidents" value="2" />
        </StatGrid>
        <div className="docs-screen__split">
          <Panel icon={<Route />} title="Today's routes" description="Depot north">
            <Timeline items={[
              { id: "1", title: "Route 12 completed", time: "08:40", description: "38 stops, 6 minutes early", tone: "ok" },
              { id: "2", title: "Route 7 delayed", time: "09:15", description: "Road works on the ring road", tone: "warn" },
              { id: "3", title: "Route 3 started", time: "09:30", description: "Van 14, 41 stops", tone: "accent" },
              { id: "4", title: "Route 21 planned", time: "13:00", description: "Afternoon window", tone: "accent-2" },
            ]} />
          </Panel>
          <Panel icon={<Wrench />} iconTone="accent-2" title="Maintenance due" description="Next 14 days">
            <KeyValueList items={[
              { key: "Van 08", value: <Badge tone="warn">Brakes, in 3 days</Badge> },
              { key: "Van 14", value: <Badge tone="ok">Serviced</Badge> },
              { key: "Truck 02", value: <Badge tone="danger">Inspection overdue</Badge> },
              { key: "Van 21", value: <Badge tone="idle">Tyres, booked</Badge> },
            ]} />
          </Panel>
        </div>
      </div>
    </SidebarShell>
  );
}
