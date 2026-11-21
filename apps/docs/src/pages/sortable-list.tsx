import { SortableList } from "@a31labs/rax/sortable-list";
import { useState } from "react";
import { ComponentPage } from "../ComponentPage";

export function SortableListPage() {
  const [steps, setSteps] = useState([
    { id: "build", name: "Build" }, { id: "test", name: "Test" }, { id: "lint", name: "Lint" }, { id: "deploy", name: "Deploy" },
  ]);
  return (
    <ComponentPage
      inUse={<SortableList label="Pipeline steps" items={steps} getId={(s) => s.id} itemLabel={(s) => s.name} renderItem={(s) => s.name} onReorder={setSteps} />}
      code={`// Drag a row by its grip, or focus the grip and use Arrow Up, Arrow Down, Home and End.
<SortableList label="Steps" items={steps} getId={s => s.id} itemLabel={s => s.name} renderItem={s => s.name} onReorder={setSteps} />`}
    />
  );
}
