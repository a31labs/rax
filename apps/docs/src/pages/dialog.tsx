import { Button } from "@a31labs/rax/button";
import { Dialog } from "@a31labs/rax/dialog";
import { Field } from "@a31labs/rax/field";
import { Input } from "@a31labs/rax/input";
import { Select } from "@a31labs/rax/select";
import { useState } from "react";
import { ComponentPage, Host, Section } from "../ComponentPage";

const noop = () => {};

function Live() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Rename project</Button>
      <Dialog open={open} onOpenChange={setOpen} title="Rename project" description="Choose a name your team will recognise."
        footer={<><Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button><Button variant="primary" onClick={() => setOpen(false)}>Save</Button></>}>
        <Field label="Project name"><Input defaultValue="Billing API" /></Field>
      </Dialog>
    </>
  );
}

export function DialogPage() {
  return (
    <ComponentPage
      inUse={<Live />}
      states={
        <Host>{(c) => (
          <Dialog open onOpenChange={noop} modal={false} container={c} title="Rename project" description="Shown open for review."
            footer={<><Button variant="ghost">Cancel</Button><Button variant="primary">Save</Button></>}>
            <Field label="Project name"><Input defaultValue="Billing API" /></Field>
          </Dialog>
        )}</Host>
      }
      code={`<Dialog open={open} onOpenChange={setOpen} title="Rename project" footer={<Button variant="primary">Save</Button>}>
  <Field label="Project name"><Input /></Field>
</Dialog>`}
    >
      <Section title="Select inside a dialog" note="The Select popup sits on the floating layer, above the dialog.">
        <Host inline height={320}>{(c) => (
          <Dialog open onOpenChange={noop} modal={false} container={c} title="Change plan" footer={<Button variant="primary">Save</Button>}>
            <Field label="Size"><Select defaultOpen modal={false} container={c} value="medium" onValueChange={noop} items={[{ value: "small", label: "Small" }, { value: "medium", label: "Medium" }, { value: "large", label: "Large" }]} /></Field>
          </Dialog>
        )}</Host>
      </Section>
    </ComponentPage>
  );
}
