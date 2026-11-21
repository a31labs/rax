import { Button } from "@a31labs/rax/button";
import { ConfirmDialog } from "@a31labs/rax/confirm-dialog";
import { useState } from "react";
import { ComponentPage, Host } from "../ComponentPage";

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

export function ConfirmDialogPage() {
  return (
    <ComponentPage
      inUse={<Live />}
      states={
        <Host>{(c) => (
          <ConfirmDialog open onOpenChange={() => {}} container={c} title="Delete service" description="A failed confirm stays open and shows the error."
            confirmLabel="Delete service" onConfirm={() => Promise.reject(new Error("Permission denied"))} />
        )}</Host>
      }
      code={`<ConfirmDialog open={open} onOpenChange={setOpen} title="Delete service"
  description="The worker service will be removed. This cannot be undone."
  confirmLabel="Delete service" onConfirm={remove} />`}
    />
  );
}
