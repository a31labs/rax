import { Checkbox } from "@a31labs/rax/checkbox";
import { ComponentPage, Row, Stack } from "../ComponentPage";

export function CheckboxPage() {
  return (
    <ComponentPage
      inUse={
        <Stack>
          <Checkbox label="Restart on deploy" defaultChecked />
          <Checkbox label="Keep the previous release for rollback" defaultChecked />
          <Checkbox label="Notify the team channel" />
        </Stack>
      }
      variants={<Row><Checkbox label="Unchecked" /><Checkbox label="Checked" defaultChecked /><Checkbox label="Indeterminate" indeterminate checked /></Row>}
      states={
        <Row>
          <Checkbox label="Hover" data-state="hover" />
          <Checkbox label="Focus" data-state="focus" />
          <Checkbox label="Error" aria-invalid />
          <Checkbox label="Disabled" disabled />
          <Checkbox label="Disabled checked" disabled defaultChecked />
        </Row>
      }
      code={`<Checkbox label="Restart on deploy" checked={restart} onCheckedChange={setRestart} />
<Checkbox label="Select all" indeterminate checked />`}
    />
  );
}
