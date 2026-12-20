import { Field } from "@a31labs/rax/field";
import { Form, type StandardSchema } from "@a31labs/rax/form";
import { Input } from "@a31labs/rax/input";
import { Button } from "@a31labs/rax/button";
import { useState } from "react";
import { ComponentPage, Stack } from "../ComponentPage";

const schema: StandardSchema<{ email: string }> = {
  "~standard": {
    validate: (v) => ((v as { email: string }).email?.includes("@") ? { value: v as { email: string } } : { issues: [{ message: "Enter a valid email", path: ["email"] }] }),
  },
};

function Demo() {
  const [saved, setSaved] = useState("");
  return (
    <Form schema={schema} onSubmit={async (v) => { await new Promise((r) => setTimeout(r, 800)); setSaved(v.email); }}>
      <Field label="Email" name="email" description="We send the receipt here" required><Input type="text" /></Field>
      <Field label="Nickname" name="nick" optional><Input /></Field>
      <Button type="submit">Save</Button>
      {saved && <p>Saved {saved}</p>}
    </Form>
  );
}

export function FormPage() {
  return (
    <ComponentPage
      inUse={<Stack narrow><Demo /></Stack>}
      states={
        <Stack narrow>
          <Field label="Horizontal" orientation="horizontal" description="Label left, control right"><Input /></Field>
          <Field label="Hidden label" hideLabel><Input placeholder="Search" /></Field>
          <Form onSubmit={() => {}} errors={{ user: "Already taken" }}><Field label="Username" name="user"><Input /></Field></Form>
        </Stack>
      }
      code={`<Form schema={zodSchema} onSubmit={async (values) => save(values)} errors={serverErrors}>
  <Field label="Email" name="email" description="We send the receipt here" required><Input /></Field>
  <Button type="submit">Save</Button>
</Form>`}
    />
  );
}
