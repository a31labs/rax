import { BASE } from "../base";
import { Avatar } from "@a31labs/rax/avatar";
import { Badge } from "@a31labs/rax/badge";
import { Button } from "@a31labs/rax/button";
import { type Column, DataTable } from "@a31labs/rax/data-table";
import { FilterBar } from "@a31labs/rax/filter-bar";
import { IconButton } from "@a31labs/rax/icon-button";
import { Menu } from "@a31labs/rax/menu";
import { PageHeader } from "@a31labs/rax/page-header";
import { RailShell } from "@a31labs/rax/rail-shell";
import { SegmentedControl } from "@a31labs/rax/segmented-control";
import { ChartColumn, ChevronDown, CircleHelp, House, Package, Plus, Settings, ShoppingCart, Truck } from "lucide-react";
import { useState } from "react";

const here = `${BASE}screens/inventory`;
type Item = { sku: string; name: string; onHand: number; min: number; location: string };
const ITEMS: Item[] = [
  { sku: "BK-1042", name: "Oak shelf, 80 cm", onHand: 124, min: 40, location: "A-03" },
  { sku: "BK-1043", name: "Oak shelf, 120 cm", onHand: 18, min: 30, location: "A-04" },
  { sku: "LM-2210", name: "Desk lamp, brass", onHand: 0, min: 15, location: "C-11" },
  { sku: "CH-0870", name: "Stool, ash", onHand: 56, min: 20, location: "B-07" },
  { sku: "TB-3301", name: "Side table, walnut", onHand: 9, min: 12, location: "B-02" },
  { sku: "RG-5120", name: "Wool rug, 2 × 3 m", onHand: 33, min: 10, location: "D-01" },
];
const status = (i: Item) => (i.onHand === 0 ? "out" : i.onHand < i.min ? "low" : "ok");
const fmt = new Intl.NumberFormat("en");
const columns: Column<Item>[] = [
  { id: "sku", header: "SKU", cell: (i) => <code>{i.sku}</code>, sortValue: (i) => i.sku },
  { id: "name", header: "Item", cell: (i) => i.name, sortValue: (i) => i.name },
  { id: "onHand", header: "On hand", cell: (i) => fmt.format(i.onHand), sortValue: (i) => i.onHand, numeric: true },
  { id: "status", header: "Status", cell: (i) => { const s = status(i); return <Badge tone={s === "out" ? "danger" : s === "low" ? "warn" : "ok"}>{s === "out" ? "Out of stock" : s === "low" ? "Low" : "In stock"}</Badge>; }, sortValue: (i) => status(i) },
  { id: "location", header: "Location", cell: (i) => i.location, sortValue: (i) => i.location },
];
const views = [{ value: "all", label: "All" }, { value: "low", label: "Low" }, { value: "out", label: "Out" }];

const picker = (label: string, current: string, items: string[]) => (
  <Menu trigger={<Button variant="ghost" size="sm" aria-label={`${label}: ${current}`}>{current}<ChevronDown aria-hidden /></Button>} items={items.map((i) => ({ label: i, onSelect: () => {} }))} />
);

export function InventoryScreen() {
  const [view, setView] = useState("all");
  const [query, setQuery] = useState("");
  const rows = view === "all" ? ITEMS : ITEMS.filter((i) => status(i) === view);
  return (
    <RailShell
      brand={<span className="docs-logo" role="img" aria-label="Stockroom" />}
      context={<>{picker("Company", "Northwind", ["Northwind", "Fabrikam"])}<span className="docs-crumb-sep" aria-hidden>/</span>{picker("Warehouse", "Hamburg", ["Hamburg", "Rotterdam", "Milan"])}</>}
      actions={<><IconButton variant="ghost" label="Help" icon={<CircleHelp aria-hidden />} /><Avatar name="Jonas Weber" /></>}
      rail={[
        { label: "Home", href: here, icon: <House /> },
        { label: "Stock", href: here, icon: <Package />, current: true },
        { label: "Orders", href: here, icon: <ShoppingCart /> },
        { label: "Inbound", href: here, icon: <Truck /> },
        { label: "Reports", href: here, icon: <ChartColumn /> },
      ]}
      railEnd={[{ label: "Settings", href: here, icon: <Settings /> }]}
      subnav={{ title: "Stock", items: [{ label: "Items", href: here, current: true }, { label: "Locations", href: here }, { label: "Transfers", href: here }, { label: "Counts", href: here }] }}
    >
      <div className="docs-screen">
        <PageHeader level={2} icon={<Package />} title="Items" actions={<Button variant="primary"><Plus aria-hidden />Add item</Button>} />
        <DataTable
          label="Items" rows={rows} columns={columns} getRowId={(i) => i.sku} globalFilter={query}
          toolbar={
            <FilterBar query={query} onQueryChange={setQuery} placeholder="Search items">
              <span className="docs-screen__state"><SegmentedControl label="Stock level" value={view} onValueChange={setView} items={views} /></span>
            </FilterBar>
          }
        />
      </div>
    </RailShell>
  );
}
