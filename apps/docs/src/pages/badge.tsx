import { Badge } from "@a31labs/rax/badge";
import { KeyValueList } from "@a31labs/rax/key-value-list";
import { Sparkles } from "lucide-react";
import { ComponentPage, Row } from "../ComponentPage";

export function BadgePage() {
  return (
    <ComponentPage
      inUse={
        <KeyValueList items={[
          { key: "gateway", value: <Badge tone="ok">Healthy</Badge> },
          { key: "worker", value: <Badge tone="warn">Degraded</Badge> },
          { key: "billing", value: <Badge tone="danger">Failing</Badge> },
          { key: "Inbox", value: <Badge tone="accent">4 new</Badge> },
          { key: "search", value: <Badge tone="accent-2">Beta</Badge> },
          { key: "Log level", value: <Row><Badge tone="danger">error</Badge><Badge tone="warn">warning</Badge><Badge tone="info">info</Badge><Badge tone="idle">debug</Badge></Row> },
        ]} />
      }
      variants={
        <Row>
          <Badge>Neutral</Badge>
          <Badge tone="accent">Accent</Badge>
          <Badge tone="accent-2">Accent 2</Badge>
          <Badge tone="accent"><Sparkles aria-hidden />With icon</Badge>
          <Badge tone="ok">Ok</Badge>
          <Badge tone="warn">Warn</Badge>
          <Badge tone="danger">Danger</Badge>
          <Badge tone="info">Info</Badge>
          <Badge tone="idle">Idle</Badge>
        </Row>
      }
      code={`<Badge tone="ok">Healthy</Badge>
<Badge tone="accent">4 new</Badge>`}
    />
  );
}
