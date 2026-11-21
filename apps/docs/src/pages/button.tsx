import { Button } from "@a31labs/rax/button";
import { Plus } from "lucide-react";
import { useState } from "react";
import { ComponentPage, Row, Stack } from "../ComponentPage";

function Save() {
  const [saving, setSaving] = useState(false);
  return <Button variant="primary" loading={saving} onClick={() => { setSaving(true); setTimeout(() => setSaving(false), 1200); }}>Save changes</Button>;
}

export function ButtonPage() {
  return (
    <ComponentPage
      inUse={<Row><Button variant="ghost">Cancel</Button><Button>Preview</Button><Save /></Row>}
      variants={
        <Stack>
          <Row>
            <Button variant="primary">Primary</Button>
            <Button>Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Danger</Button>
          </Row>
          <Row>
            <Button variant="primary" size="sm">Small</Button>
            <Button size="sm">Small</Button>
            <Button variant="primary"><Plus aria-hidden /> New service</Button>
          </Row>
        </Stack>
      }
      states={
        <Row>
          <Button data-state="hover">Secondary hover</Button>
          <Button data-state="focus">Focus</Button>
          <Button disabled>Disabled</Button>
          <Button loading>Loading</Button>
          <Button variant="primary" data-state="hover">Primary hover</Button>
          <Button variant="danger" data-state="hover">Danger hover</Button>
        </Row>
      }
      code={`<Button variant="primary" loading={saving} onClick={save}>Save changes</Button>
<Button variant="ghost">Cancel</Button>`}
    />
  );
}
