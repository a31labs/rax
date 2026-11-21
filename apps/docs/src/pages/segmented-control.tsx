import { SegmentedControl } from "@a31labs/rax/segmented-control";
import { LayoutGrid, List } from "lucide-react";
import { useState } from "react";
import { ComponentPage, Row, Stack } from "../ComponentPage";

const noop = () => {};
const icon = { size: 16, "aria-hidden": true } as const;

function Live() {
  const [filter, setFilter] = useState("all");
  const [view, setView] = useState("list");
  return (
    <Row>
      <SegmentedControl label="Filter" value={filter} onValueChange={setFilter} items={[{ value: "all", label: "All" }, { value: "open", label: "Open" }, { value: "done", label: "Done" }]} />
      <SegmentedControl label="View" value={view} onValueChange={setView} items={[{ value: "list", label: <List {...icon} />, ariaLabel: "List view" }, { value: "grid", label: <LayoutGrid {...icon} />, ariaLabel: "Grid view" }]} />
    </Row>
  );
}

export function SegmentedControlPage() {
  return (
    <ComponentPage
      inUse={<Live />}
      states={
        <Stack>
          <SegmentedControl label="States" value="a" onValueChange={noop} items={[{ value: "a", label: "Selected" }, { value: "b", label: "Hover", attrs: { "data-state": "hover" } }, { value: "c", label: "Focus", attrs: { "data-state": "focus" } }]} />
        </Stack>
      }
      code={`<SegmentedControl label="View" value={view} onValueChange={setView}
  items={[{ value: "list", label: <List aria-hidden />, ariaLabel: "List view" }]} />`}
    />
  );
}
