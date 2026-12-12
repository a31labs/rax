import { Alert } from "@a31labs/rax/alert";
import { Button } from "@a31labs/rax/button";
import { ComponentPage, Stack } from "../ComponentPage";

export function AlertPage() {
  return (
    <ComponentPage
      inUse={<Alert tone="warn" title="Elevated latency">p95 is 118 ms, above the 100 ms target since the last deploy.</Alert>}
      variants={
        <Stack>
          <Alert tone="info">A new region is available in ap-south.</Alert>
          <Alert tone="ok">All checks passed.</Alert>
          <Alert tone="warn">Quota at 90%.</Alert>
          <Alert tone="danger" title="Deploy failed">Health check timed out after 30 seconds.</Alert>
          <Alert tone="danger" action={<Button size="sm">Retry</Button>}>Could not load the services.</Alert>
        </Stack>
      }
      code={`<Alert tone="danger" title="Deploy failed">Health check timed out.</Alert>
<Alert tone="danger" action={<Button size="sm" onClick={retry}>Retry</Button>}>Could not load the services.</Alert>`}
    />
  );
}
