import { Button } from "@a31labs/rax/button";
import { Toast, ToastProvider, useToast } from "@a31labs/rax/toast";
import { Frames } from "../Frames";

function Live() {
  const t = useToast();
  return <Button onClick={() => t.show({ title: "Deploy finished", description: "api is live.", tone: "ok", action: { label: "View", onClick: () => {} } })}>Show toast</Button>;
}

export function ToastPage() {
  return (
    <>
      <p>Toasts never auto-dismiss. Each has a Dismiss button; an optional action sits under the text.</p>
      <h2>Tones</h2>
      <Frames>
        <div style={{ display: "grid", gap: 8 }}>
          <Toast title="Build queued" description="Waiting for a runner." />
          <Toast tone="ok" title="Deploy finished" description="api is live." action={{ label: "View", onClick: () => {} }} />
          <Toast tone="warn" title="Quota at 90%" />
          <Toast tone="danger" title="Deploy failed" description="Health check timed out." />
        </div>
      </Frames>
      <h2>Live</h2>
      <ToastProvider><Live /></ToastProvider>
      <h2>Usage</h2>
      <pre><code>{`<ToastProvider><App /></ToastProvider>
const toast = useToast();
const id = toast.show({ title: "Saved", tone: "ok" });
toast.dismiss(id);`}</code></pre>
    </>
  );
}
