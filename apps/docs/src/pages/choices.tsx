import { Checkbox } from "@a31labs/rax/checkbox";
import { Radio, RadioGroup } from "@a31labs/rax/radio";
import { Switch } from "@a31labs/rax/switch";
import { Frames } from "../Frames";

const col = { display: "grid", gap: 12, justifyItems: "start" } as const;

export function ChoicesPage() {
  return (
    <>
      <p>Checkbox and Radio for forms that submit. Switch for immediate on/off settings only.</p>
      <h2>Checkbox</h2>
      <Frames>
        <div style={col}>
          <Checkbox label="Unchecked" />
          <Checkbox label="Checked" defaultChecked />
          <Checkbox label="Indeterminate" indeterminate checked />
          <Checkbox label="Hover" data-state="hover" />
          <Checkbox label="Error" aria-invalid />
          <Checkbox label="Focus" data-state="focus" />
          <Checkbox label="Disabled" disabled />
          <Checkbox label="Disabled checked" disabled defaultChecked />
        </div>
      </Frames>
      <h2>Radio</h2>
      <Frames>
        <RadioGroup defaultValue="b">
          <Radio value="a" label="Option A" />
          <Radio value="b" label="Option B" />
          <Radio value="c" label="Disabled" disabled />
          <Radio value="d" label="Hover" data-state="hover" />
          <Radio value="e" label="Error" aria-invalid />
        </RadioGroup>
      </Frames>
      <h2>Switch</h2>
      <Frames>
        <div style={col}>
          <Switch label="Off" />
          <Switch label="On" defaultChecked />
          <Switch label="Hover" data-state="hover" />
          <Switch label="Error" aria-invalid />
          <Switch label="Focus" data-state="focus" />
          <Switch label="Disabled" disabled />
          <Switch label="Disabled on" disabled defaultChecked />
        </div>
      </Frames>
      <pre><code>{`<Checkbox label="Select all" indeterminate checked />
<Switch label="Auto deploy" checked={on} onCheckedChange={setOn} />`}</code></pre>
    </>
  );
}
