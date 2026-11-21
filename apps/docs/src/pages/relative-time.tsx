import { KeyValueList } from "@a31labs/rax/key-value-list";
import { RelativeTime } from "@a31labs/rax/relative-time";
import { ComponentPage } from "../ComponentPage";

const now = Date.now();

export function RelativeTimePage() {
  return (
    <ComponentPage
      inUse={
        <KeyValueList items={[
          { key: "Deployed", value: <RelativeTime date={now - 5 * 60_000} /> },
          { key: "Created", value: <RelativeTime date={now - 3 * 86_400_000} /> },
          { key: "Expires", value: <RelativeTime date={now + 2 * 86_400_000} /> },
        ]} />
      }
      code={`<RelativeTime date={deployedAt} />`}
    />
  );
}
