import { Radio, RadioGroup } from "@a31labs/rax/radio";
import { ComponentPage } from "../ComponentPage";

export function RadioPage() {
  return (
    <ComponentPage
      inUse={
        <RadioGroup defaultValue="rolling" aria-label="Deploy strategy">
          <Radio value="rolling" label="Rolling, one replica at a time" />
          <Radio value="blue-green" label="Blue-green, switch all at once" />
          <Radio value="manual" label="Manual approval" />
        </RadioGroup>
      }
      states={
        <RadioGroup defaultValue="a" aria-label="Radio states">
          <Radio value="a" label="Selected" />
          <Radio value="b" label="Hover" data-state="hover" />
          <Radio value="c" label="Error" aria-invalid />
          <Radio value="d" label="Disabled" disabled />
        </RadioGroup>
      }
      code={`<RadioGroup value={strategy} onValueChange={setStrategy} aria-label="Deploy strategy">
  <Radio value="rolling" label="Rolling" />
  <Radio value="blue-green" label="Blue-green" />
</RadioGroup>`}
    />
  );
}
