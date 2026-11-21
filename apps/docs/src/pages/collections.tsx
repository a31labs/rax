import { Badge } from "@a31labs/rax/badge";
import { Button } from "@a31labs/rax/button";
import { Card, CardGrid } from "@a31labs/rax/card";
import { ChipGroup } from "@a31labs/rax/chip-group";
import { IconButton } from "@a31labs/rax/icon-button";
import { SelectionBar } from "@a31labs/rax/selection-bar";
import { SortableList } from "@a31labs/rax/sortable-list";
import { TileGroup } from "@a31labs/rax/tile-group";
import { Building2, Rocket, Star, User } from "lucide-react";
import { useState } from "react";
import { Frames } from "../Frames";

const col = { display: "grid", gap: 16 } as const;

const plans = [
  { value: "hobby", label: "Hobby", description: "One project, community support", icon: <User /> },
  { value: "pro", label: "Pro", description: "Unlimited projects, email support", icon: <Rocket /> },
  { value: "team", label: "Team", description: "Shared billing and roles", icon: <Building2 /> },
  { value: "enterprise", label: "Enterprise", description: "Talk to us first", disabled: true },
];
const tags = [
  { value: "design", label: "Design", count: 12 }, { value: "frontend", label: "Frontend", count: 31 },
  { value: "backend", label: "Backend", count: 8 }, { value: "ops", label: "Ops" },
];

function Tiles() {
  const [plan, setPlan] = useState("pro");
  return <TileGroup label="Plan" value={plan} onValueChange={setPlan} items={plans} />;
}
function Chips({ ordered }: { ordered?: boolean }) {
  const [v, setV] = useState(ordered ? ["frontend", "design"] : ["frontend"]);
  return <ChipGroup label={ordered ? "Interests, ranked" : "Topics"} ordered={ordered} value={v} onValueChange={setV} items={tags} />;
}
function Cards() {
  return (
    <CardGrid>
      <Card href="#collections" title="Billing service" description="Handles invoices, payment retries and dunning emails for every workspace."
        media={<div style={{ height: "100%", display: "grid", placeItems: "center" }} aria-hidden><Rocket size={32} /></div>}
        meta={<><Badge tone="ok">Healthy</Badge><span>Updated 3 days ago</span></>}
        actions={<IconButton size="sm" variant="ghost" icon={<Star aria-hidden />} label="Star Billing service" />} />
      <Card href="#collections" title="A very long project title that wraps onto a second line and then gets clamped right here"
        description="Descriptions clamp to three lines so a grid of cards keeps an even rhythm, even when one of them has far more text than the rest of the row." />
      <Card title="Not linked" description="Without href the card is static and shows no hover outline." meta={<Badge>Draft</Badge>}
        actions={<Button size="sm">Open</Button>} />
    </CardGrid>
  );
}
function Selection() {
  const [n, setN] = useState(3);
  return (
    <div style={col}>
      <SelectionBar count={n} label="files selected" onClear={() => setN(0)}>
        <Button size="sm">Move</Button><Button size="sm" variant="danger">Delete</Button>
      </SelectionBar>
      {!n && <Button size="sm" onClick={() => setN(3)}>Select 3 files</Button>}
    </div>
  );
}
function Sortable() {
  const [steps, setSteps] = useState([
    { id: "build", name: "Build" }, { id: "test", name: "Test" }, { id: "lint", name: "Lint" }, { id: "deploy", name: "Deploy" },
  ]);
  return <SortableList label="Pipeline steps" items={steps} getId={(s) => s.id} itemLabel={(s) => s.name} renderItem={(s) => s.name} onReorder={setSteps} />;
}

export function CollectionsPage() {
  return (
    <>
      <p>Pieces for picking from and arranging collections: tiles, chips, cards, bulk selection and reordering. Selection is never colour alone; every selected state carries a check or a number.</p>
      <h2>TileGroup</h2>
      <Frames><Tiles /></Frames>
      <h2>ChipGroup</h2>
      <Frames><div style={col}><Chips /><Chips ordered /></div></Frames>
      <h2>Card and CardGrid</h2>
      <Frames><Cards /></Frames>
      <h2>SelectionBar</h2>
      <Frames><Selection /></Frames>
      <h2>SortableList</h2>
      <p>Drag a row by its grip, or focus the grip and use Arrow Up, Arrow Down, Home and End.</p>
      <Frames><Sortable /></Frames>
      <pre><code>{`<TileGroup label="Plan" value={plan} onValueChange={setPlan} items={plans} />
<ChipGroup label="Topics" value={tags} onValueChange={setTags} items={topics} ordered />
<CardGrid><Card title="Billing" href="/billing" renderLink={(p) => <Link to={p.href} className={p.className}>{p.children}</Link>} /></CardGrid>
<SelectionBar count={selected.size} onClear={clear}><Button size="sm">Delete</Button></SelectionBar>
<SortableList label="Steps" items={steps} getId={s => s.id} itemLabel={s => s.name} renderItem={s => s.name} onReorder={setSteps} />`}</code></pre>
    </>
  );
}
