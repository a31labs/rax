import { Field } from "@a31labs/rax/field";
import { OtpInput } from "@a31labs/rax/otp-input";
import { useState } from "react";
import { ComponentPage, Stack } from "../ComponentPage";

function Live() {
  const [v, setV] = useState("");
  const [done, setDone] = useState(false);
  return (
    <Field label="Verification code" hint={done ? "Code entered" : "Sent to your phone"}>
      <OtpInput value={v} onValueChange={(x) => { setV(x); setDone(false); }} onComplete={() => setDone(true)} />
    </Field>
  );
}

export function OtpInputPage() {
  const noop = () => {};
  return (
    <ComponentPage
      inUse={<Stack narrow><Live /></Stack>}
      variants={<Stack narrow><Field label="Masked, 4 characters"><OtpInput length={4} mask value="12" onValueChange={noop} /></Field></Stack>}
      states={
        <Stack narrow>
          <Field label="Hover"><OtpInput value="123" onValueChange={noop} data-state="hover" /></Field>
          <Field label="Focus"><OtpInput value="" onValueChange={noop} data-state="focus" /></Field>
          <Field label="Disabled"><OtpInput value="123456" onValueChange={noop} disabled /></Field>
          <Field label="Error" error="That code has expired"><OtpInput value="123456" onValueChange={noop} /></Field>
        </Stack>
      }
      code={`<Field label="Verification code"><OtpInput value={code} onValueChange={setCode} onComplete={verify} /></Field>`}
    />
  );
}
