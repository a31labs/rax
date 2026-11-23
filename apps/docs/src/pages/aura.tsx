import { Aura } from "@a31labs/rax/aura";
import type { CSSProperties } from "react";
import { Button } from "@a31labs/rax/button";
import { KeyValueList } from "@a31labs/rax/key-value-list";
import { Panel } from "@a31labs/rax/panel";
import { ComponentPage, Row, Stack } from "../ComponentPage";

const ctl = { "--rax-aura-r": "var(--rax-r-ctl)" } as CSSProperties;

export function AuraPage() {
  return (
    <ComponentPage
      inUse={
        <Stack narrow>
          <Aura>
            <Panel title="Upgrade to Team" description="Recommended for your workspace">
              <KeyValueList items={[{ key: "Seats", value: "Unlimited" }, { key: "Audit log", value: "90 days" }]} />
            </Panel>
          </Aura>
        </Stack>
      }
      variants={
        <Row>
          <Aura inline style={ctl}><Button variant="primary">Accent</Button></Aura>
          <Aura inline tone="ok" style={ctl}><Button>Ok</Button></Aura>
          <Aura inline tone="warn" style={ctl}><Button>Warn</Button></Aura>
          <Aura inline tone="danger" style={ctl}><Button>Danger</Button></Aura>
          <Aura inline tone="info" style={ctl}><Button>Info</Button></Aura>
        </Row>
      }
      states={<Row><Aura inline active={false} style={ctl}><Button>Inactive</Button></Aura></Row>}
      code={`<Aura><Panel title="Upgrade to Team">…</Panel></Aura>
<Aura inline tone="ok" style={{ "--rax-aura-r": "var(--rax-r-ctl)" }}><Button>Deploy</Button></Aura>`}
    />
  );
}
