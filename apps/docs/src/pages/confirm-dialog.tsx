import { Button } from "@a31labs/rax/button";
import { ConfirmDialog } from "@a31labs/rax/confirm-dialog";
import { useState } from "react";
import { ComponentPage } from "../ComponentPage";

function Live() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="danger" onClick={() => setOpen(true)}>Delete service</Button>
      <ConfirmDialog open={open} onOpenChange={setOpen} title="Delete service" description="The worker service will be removed. This cannot be undone."
        confirmLabel="Delete service" onConfirm={() => new Promise((r) => setTimeout(r, 800))} />
    </>
  );
}

// A modal dialog hides the rest of the page by design, so the failed state opens on demand instead of being rendered open.
function Failing() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Show failed confirm</Button>
      <ConfirmDialog open={open} onOpenChange={setOpen} title="Delete service" description="A failed confirm stays open and shows the error."
        confirmLabel="Delete service" onConfirm={() => Promise.reject(new Error("Permission denied"))} />
    </>
  );
}

export function ConfirmDialogPage() {
  return (
    <ComponentPage
      inUse={<Live />}
      states={<Failing />}
      code={`<ConfirmDialog open={open} onOpenChange={setOpen} title="Delete service"
  description="The worker service will be removed. This cannot be undone."
  confirmLabel="Delete service" onConfirm={remove} />`}
    />
  );
}
