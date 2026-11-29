import { BASE } from "../base";
import { Avatar } from "@a31labs/rax/avatar";
import { Badge, type BadgeProps } from "@a31labs/rax/badge";
import { Button } from "@a31labs/rax/button";
import { type Column, DataTable } from "@a31labs/rax/data-table";
import { FilterBar } from "@a31labs/rax/filter-bar";
import { IconButton } from "@a31labs/rax/icon-button";
import { Menu } from "@a31labs/rax/menu";
import { PageHeader } from "@a31labs/rax/page-header";
import { RailShell } from "@a31labs/rax/rail-shell";
import { SegmentedControl } from "@a31labs/rax/segmented-control";
import { Building2, CalendarCheck, CalendarClock, ChartColumn, ChevronDown, CircleHelp, House, LayoutGrid, ListOrdered, Plus, Settings, Users, UserX, UtensilsCrossed } from "lucide-react";
import { type ReactElement, useState } from "react";

const here = `${BASE}screens/bookings`;
type Status = "Confirmed" | "Seated" | "Waiting" | "No-show";
type Booking = { time: string; guest: string; party: number; table: string; status: Status; service: "lunch" | "dinner" };
const BOOKINGS: Booking[] = [
  { time: "12:00", guest: "Okafor", party: 2, table: "T4", status: "Seated", service: "lunch" },
  { time: "12:30", guest: "Lindqvist", party: 4, table: "T9", status: "Confirmed", service: "lunch" },
  { time: "13:00", guest: "Moreau", party: 3, table: "–", status: "Waiting", service: "lunch" },
  { time: "18:30", guest: "Tanaka", party: 2, table: "T2", status: "Confirmed", service: "dinner" },
  { time: "19:00", guest: "Fischer", party: 6, table: "T12", status: "Confirmed", service: "dinner" },
  { time: "19:15", guest: "Novak", party: 2, table: "T5", status: "No-show", service: "dinner" },
  { time: "20:00", guest: "Alvarez", party: 5, table: "T10", status: "Confirmed", service: "dinner" },
];
const tone: Record<Status, BadgeProps["tone"]> = { Confirmed: "ok", Seated: "info", Waiting: "warn", "No-show": "danger" };
const columns: Column<Booking>[] = [
  { id: "time", header: "Time", cell: (b) => b.time, sortValue: (b) => b.time },
  { id: "guest", header: "Guest", cell: (b) => b.guest, sortValue: (b) => b.guest },
  { id: "party", header: "Party", cell: (b) => b.party, sortValue: (b) => b.party, numeric: true },
  { id: "table", header: "Table", cell: (b) => b.table, sortValue: (b) => b.table },
  { id: "status", header: "Status", cell: (b) => <Badge tone={tone[b.status]}>{b.status}</Badge>, sortValue: (b) => b.status },
];
const services = [{ value: "lunch", label: "Lunch" }, { value: "dinner", label: "Dinner" }];

type Choice = { label: string; description: string; icon: ReactElement; current?: boolean };
const picker = (name: string, choices: Choice[]) => {
  const cur = choices.find((c) => c.current)!;
  return (
    <Menu items={choices.map((c) => ({ ...c, onSelect: () => {} }))}
      trigger={<Button variant="ghost" size="sm" aria-label={`${name}: ${cur.label}`}>{cur.icon}{cur.label}<ChevronDown aria-hidden /></Button>} />
  );
};
const venues: Choice[] = [
  { label: "Harbour Kitchen", description: "3 restaurants", icon: <Building2 aria-hidden />, current: true },
  { label: "Night Market", description: "1 restaurant", icon: <Building2 aria-hidden /> },
];
const apps: Choice[] = [
  { label: "Bookings", description: "Tables, guests and waitlist", icon: <CalendarCheck aria-hidden />, current: true },
  { label: "Menu", description: "Dishes, prices and allergens", icon: <UtensilsCrossed aria-hidden /> },
  { label: "Staff", description: "Shifts and roles", icon: <Users aria-hidden /> },
];

export function BookingsScreen() {
  const [service, setService] = useState("dinner");
  const [query, setQuery] = useState("");
  return (
    <RailShell
      brand={<span className="docs-logo" role="img" aria-label="Tableau" />}
      context={<>{picker("Venue", venues)}<span className="docs-crumb-sep" aria-hidden>/</span>{picker("App", apps)}</>}
      actions={<><IconButton variant="ghost" label="Help" icon={<CircleHelp aria-hidden />} /><Avatar name="Lea Brandt" /></>}
      rail={[
        { label: "Home", href: here, icon: <House /> },
        { label: "Bookings", href: here, icon: <CalendarCheck />, current: true, divider: true },
        { label: "Guests", href: here, icon: <Users /> },
        { label: "Floor", href: here, icon: <LayoutGrid /> },
        { label: "Reports", href: here, icon: <ChartColumn /> },
      ]}
      railEnd={[{ label: "Settings", href: here, icon: <Settings /> }]}
      subnavCollapsible
      subnav={{
        title: "Bookings",
        items: [{ label: "Today", href: here, icon: <CalendarCheck />, current: true }, { label: "Upcoming", href: here, icon: <CalendarClock /> }, { label: "Waitlist", href: here, icon: <ListOrdered />, badge: 4 }],
        groups: [{ label: "Reports", items: [{ label: "No-shows", href: here, icon: <UserX /> }] }],
      }}
    >
      <div className="docs-screen">
        <PageHeader level={2} icon={<CalendarCheck />} title="Today" actions={<Button variant="primary"><Plus aria-hidden />New booking</Button>} />
        <DataTable
          label="Bookings" rows={BOOKINGS.filter((b) => b.service === service)} columns={columns} getRowId={(b) => `${b.time}-${b.guest}`} globalFilter={query}
          toolbar={
            <FilterBar query={query} onQueryChange={setQuery} placeholder="Search guests">
              <span className="docs-screen__state"><SegmentedControl label="Service" value={service} onValueChange={setService} items={services} /></span>
            </FilterBar>
          }
        />
      </div>
    </RailShell>
  );
}
