import { Badge } from "@a31labs/rax/badge";
import { KeyValueList } from "@a31labs/rax/key-value-list";
import { ComponentPage } from "../ComponentPage";

export function KeyValueListPage() {
  return (
    <ComponentPage
      inUse={
        <KeyValueList items={[
          { key: "Status", value: <Badge tone="warn">Degraded</Badge> },
          { key: "Region", value: "eu-central" },
          { key: "Owner", value: "Platform team" },
          { key: "Deploy ID", value: "dep_8f2a91c4", mono: true },
        ]} />
      }
      code={`<KeyValueList items={[{ key: "Region", value: "eu-central" }, { key: "Deploy ID", value: "dep_8f2a91c4", mono: true }]} />`}
    />
  );
}
