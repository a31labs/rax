import { Button } from "@a31labs/rax/button";
import { Toast, ToastProvider, useToast } from "@a31labs/rax/toast";
import { ComponentPage, Stack } from "../ComponentPage";

function Live() {
  const t = useToast();
  return <Button onClick={() => t.show({ title: "Deploy finished", description: "worker is live.", tone: "ok", action: { label: "View", onClick: () => {} } })}>Deploy worker</Button>;
}

export function ToastPage() {
  return (
    <ComponentPage
      inUse={<ToastProvider><Live /></ToastProvider>}
      variants={
        <Stack narrow>
          <Toast title="Build queued" description="Waiting for a runner." />
          <Toast tone="ok" title="Deploy finished" description="worker is live." action={{ label: "View", onClick: () => {} }} />
          <Toast tone="warn" title="Quota at 90%" />
          <Toast tone="danger" title="Deploy failed" description="Health check timed out." />
        </Stack>
      }
      code={`<ToastProvider><App /></ToastProvider>

const toast = useToast();
toast.show({ title: "Deploy finished", tone: "ok", action: { label: "View", onClick: open } });`}
    />
  );
}
