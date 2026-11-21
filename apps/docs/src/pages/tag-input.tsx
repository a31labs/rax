import { Field } from "@a31labs/rax/field";
import { TagInput } from "@a31labs/rax/tag-input";
import { useState } from "react";
import { ComponentPage, Stack } from "../ComponentPage";

function Demo() {
  const [v, setV] = useState(["api", "prod"]);
  return (
    <Field label="Labels" hint="Enter or comma adds, up to 5">
      <TagInput value={v} onValueChange={setV} max={5} suggestions={["api", "web", "worker", "prod", "staging"]} placeholder="Add a label"
        validate={(t) => (/^[a-z0-9-]+$/.test(t) ? undefined : "Use lowercase letters, digits and dashes")} />
    </Field>
  );
}

export function TagInputPage() {
  const noop = () => {};
  return (
    <ComponentPage
      inUse={<Stack narrow><Demo /></Stack>}
      variants={<Stack narrow><Field label="Hosts, monospace"><TagInput mono value={["a31-api-eu-1"]} onValueChange={noop} /></Field></Stack>}
      states={<Stack narrow><Field label="Disabled"><TagInput value={["api", "prod"]} onValueChange={noop} disabled /></Field></Stack>}
      code={`<Field label="Labels"><TagInput value={tags} onValueChange={setTags} max={5} /></Field>`}
    />
  );
}
