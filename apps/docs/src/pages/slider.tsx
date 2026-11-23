import { Slider } from "@a31labs/rax/slider";
import { useState } from "react";
import { ComponentPage, Stack } from "../ComponentPage";

function Live() {
  const [cpu, setCpu] = useState(60);
  const [price, setPrice] = useState<[number, number]>([20, 80]);
  return (
    <Stack narrow>
      <Slider label="CPU limit" value={cpu} onValueChange={setCpu} step={5} showValue format={{ style: "unit", unit: "percent" }} />
      <Slider label="Price" value={price} onValueChange={setPrice} max={200} showValue format={{ style: "currency", currency: "EUR", maximumFractionDigits: 0 }} />
    </Stack>
  );
}

export function SliderPage() {
  return (
    <ComponentPage
      inUse={<Live />}
      states={
        <Stack narrow>
          <Slider label="Hover" defaultValue={40} data-state="hover" />
          <Slider label="Focus" defaultValue={40} data-state="focus" />
          <Slider label="Disabled" defaultValue={40} disabled />
        </Stack>
      }
      code={`<Slider label="CPU limit" value={cpu} onValueChange={setCpu} step={5} showValue />
<Slider label="Price" value={[lo, hi]} onValueChange={([a, b]) => { setLo(a); setHi(b); }} />`}
    />
  );
}
