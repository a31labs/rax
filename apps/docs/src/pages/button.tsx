import { Plus, Trash2, X } from "lucide-react";
import { Button, type ButtonProps } from "@a31labs/rax/button";
import { IconButton } from "@a31labs/rax/icon-button";
import { Frames } from "../Frames";

const variants = ["primary", "secondary", "ghost", "danger"] as const;
const states: { name: string; props: Partial<ButtonProps> & { "data-state"?: string } }[] = [
  { name: "Default", props: {} },
  { name: "Hover", props: { "data-state": "hover" } },
  { name: "Focus", props: { "data-state": "focus" } },
  { name: "Disabled", props: { disabled: true } },
  { name: "Loading", props: { loading: true } },
];

function Matrix({ size }: { size: "default" | "sm" }) {
  return (
    <div style={{ display: "grid", gap: 12, justifyItems: "start" }}>
      {variants.map((v) => (
        <div key={v} style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
          {states.map((s) => (
            <Button key={s.name} variant={v} size={size} {...s.props}>{s.name}</Button>
          ))}
          {states.slice(0, 1).concat(states.slice(1)).map((s) => (
            <IconButton key={s.name} variant={v} size={size} label={`Close ${v} ${s.name.toLowerCase()}`} icon={<X aria-hidden />} {...s.props} />
          ))}
        </div>
      ))}
    </div>
  );
}

export function ButtonPage() {
  return (
    <>
      <p>One primary per view region. Icon-only buttons require a label.</p>
      <h2>Default size</h2>
      <Frames><Matrix size="default" /></Frames>
      <h2>Small</h2>
      <Frames><Matrix size="sm" /></Frames>
      <h2>With icons</h2>
      <Frames>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <Button variant="primary"><Plus aria-hidden /> New service</Button>
          <Button variant="danger"><Trash2 aria-hidden /> Delete</Button>
        </div>
      </Frames>
      <pre><code>{`<Button variant="primary" loading={saving}>Save</Button>
<IconButton label="Close" icon={<X aria-hidden />} variant="ghost" />`}</code></pre>
    </>
  );
}
