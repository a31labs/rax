import { CopyField } from "@a31labs/rax/copy-field";
import { ComponentPage, Stack } from "../ComponentPage";

export function CopyFieldPage() {
  return (
    <ComponentPage
      inUse={<Stack narrow><CopyField label="API key" value="rax_live_8f2a91c4d7" /></Stack>}
      code={`<CopyField label="API key" value={key} />`}
    />
  );
}
