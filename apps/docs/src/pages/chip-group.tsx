import { ChipGroup, FilterChips } from "@a31labs/rax/chip-group";
import { useState } from "react";
import { ComponentPage, Stack } from "../ComponentPage";

const tags = [
  { value: "design", label: "Design", count: 12 }, { value: "frontend", label: "Frontend", count: 31 },
  { value: "backend", label: "Backend", count: 8 }, { value: "ops", label: "Ops" },
];

export function ChipGroupPage() {
  const [v, setV] = useState(["frontend"]);
  const [r, setR] = useState(["frontend", "design"]);
  const [f, setF] = useState([{ value: "country", label: "Country: Austria" }, { value: "device", label: "Device: Mobile" }]);
  return (
    <ComponentPage
      inUse={<ChipGroup label="Topics" value={v} onValueChange={setV} items={tags} />}
      variants={<Stack><ChipGroup label="Interests, ranked" ordered value={r} onValueChange={setR} items={tags} /><FilterChips items={f} onRemove={(x) => setF(f.filter((i) => i.value !== x))} /></Stack>}
      code={`<ChipGroup label="Topics" value={tags} onValueChange={setTags} items={topics} ordered />`}
    />
  );
}
