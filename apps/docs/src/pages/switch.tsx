import { Switch } from "@a31labs/rax/switch";
import { useState } from "react";
import { ComponentPage, Row, Stack } from "../ComponentPage";

function Live() {
  const [scale, setScale] = useState(true);
  const [mail, setMail] = useState(false);
  return (
    <Stack>
      <Switch label="Autoscaling" checked={scale} onCheckedChange={setScale} />
      <Switch label="Email me on failures" checked={mail} onCheckedChange={setMail} />
    </Stack>
  );
}

export function SwitchPage() {
  return (
    <ComponentPage
      inUse={<Live />}
      states={
        <Row>
          <Switch label="Hover" data-state="hover" />
          <Switch label="Focus" data-state="focus" />
          <Switch label="Error" aria-invalid />
          <Switch label="Disabled" disabled />
          <Switch label="Disabled on" disabled defaultChecked />
        </Row>
      }
      code={`<Switch label="Autoscaling" checked={on} onCheckedChange={setOn} />`}
    />
  );
}
