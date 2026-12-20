import { Button } from "@a31labs/rax/button";
import { Drawer } from "@a31labs/rax/drawer";
import { Field } from "@a31labs/rax/field";
import { Input } from "@a31labs/rax/input";
import { useState } from "react";
import { ComponentPage, Host, Row } from "../ComponentPage";

function Demo() {
  const [side, setSide] = useState<"left" | "right" | "bottom" | null>(null);
  return (
    <Host height={360}>
      {(c) => (
        <>
          <Row><Button onClick={() => setSide("right")}>Open right</Button><Button onClick={() => setSide("left")}>Open left</Button><Button onClick={() => setSide("bottom")}>Open bottom (dirty guard)</Button></Row>
          <Drawer open={side !== null} onOpenChange={(o) => { if (!o) setSide(null); }} side={side ?? "right"} dirty={side === "bottom"} container={c}
            title="Edit service" description="Changes apply on the next deploy."
            footer={<><Button variant="ghost" onClick={() => setSide(null)}>Cancel</Button><Button variant="primary">Save</Button></>}>
            <Field label="Name"><Input defaultValue="worker" /></Field>
          </Drawer>
        </>
      )}
    </Host>
  );
}

export function DrawerPage() {
  return (
    <ComponentPage
      inUse={<Demo />}
      code={`<Drawer open={open} onOpenChange={setOpen} side="left" dirty={isDirty} title="Menu">…</Drawer>`}
    />
  );
}
