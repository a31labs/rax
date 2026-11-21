import { Alert } from "@a31labs/rax/alert";
import { Avatar } from "@a31labs/rax/avatar";
import { Badge } from "@a31labs/rax/badge";
import { Kbd } from "@a31labs/rax/kbd";
import { Separator } from "@a31labs/rax/separator";
import { Skeleton } from "@a31labs/rax/skeleton";
import { Frames } from "../Frames";

const row = { display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" } as const;
const col = { display: "grid", gap: 12, minWidth: 280 } as const;
const tones = ["neutral", "accent", "ok", "warn", "danger", "idle"] as const;
const alerts = ["info", "ok", "warn", "danger"] as const;

export function DisplayPage() {
  return (
    <>
      <p>Small display primitives. Status is always glyph plus word, never colour alone.</p>
      <h2>Badge</h2>
      <Frames><div style={row}>{tones.map(t => <Badge key={t} tone={t}>{t}</Badge>)}</div></Frames>
      <h2>Alert</h2>
      <Frames>
        <div style={col}>
          {alerts.map(t => <Alert key={t} tone={t}>One replica failed its health check ({t}).</Alert>)}
          {alerts.map(t => <Alert key={`${t}-t`} tone={t} title={`Title (${t})`}>Restarting usually clears this.</Alert>)}
        </div>
      </Frames>
      <h2>Kbd</h2>
      <Frames><div style={row}><Kbd>⌘K</Kbd><Kbd>Esc</Kbd></div></Frames>
      <h2>Avatar</h2>
      <Frames><div style={row}><Avatar name="Ada Lovelace" /><Avatar name="Plato" /></div></Frames>
      <h2>Skeleton</h2>
      <Frames><div style={col}><Skeleton width="100%" /><Skeleton width="70%" /><Skeleton width="40%" /></div></Frames>
      <h2>Separator</h2>
      <Frames>
        <div style={col}>
          <Separator />
          <div style={{ ...row, height: 24 }}>Left<Separator orientation="vertical" />Right</div>
        </div>
      </Frames>
      <pre><code>{`<Badge tone="ok">Healthy</Badge>
<Alert tone="danger" title="Deploy failed">Check the logs.</Alert>
<Avatar name="Ada Lovelace" /> <Kbd>⌘K</Kbd> <Skeleton width="60%" /> <Separator />`}</code></pre>
    </>
  );
}
