import { Button } from "@a31labs/rax/button";
import { ConfirmDialog } from "@a31labs/rax/confirm-dialog";
import { CopyField } from "@a31labs/rax/copy-field";
import { Dialog } from "@a31labs/rax/dialog";
import { Field } from "@a31labs/rax/field";
import { Menu } from "@a31labs/rax/menu";
import { Popover } from "@a31labs/rax/popover";
import { Select } from "@a31labs/rax/select";
import { Tooltip } from "@a31labs/rax/tooltip";
import { type ReactNode, useState } from "react";
import { Frames } from "../Frames";

// Floating layers portal into the frame so they pick up its data-mode.
// The transform makes position:fixed children resolve against the host box.
function Host({ height = 300, children }: { height?: number; children: (c: HTMLElement | null) => ReactNode }) {
  const [el, setEl] = useState<HTMLElement | null>(null);
  return <div ref={setEl} style={{ position: "relative", height, overflow: "hidden", transform: "translateZ(0)" }}>{el && children(el)}</div>;
}

// Without a transform: the Select positions its popup against the viewport, as in an app.
// The dialog and scrim are pinned to the host by docs CSS instead (.docs-host-inline).
function InlineHost({ height = 300, children }: { height?: number; children: (c: HTMLElement | null) => ReactNode }) {
  const [el, setEl] = useState<HTMLElement | null>(null);
  return <div ref={setEl} className="docs-host-inline" style={{ height }}>{el && children(el)}</div>;
}

const noop = () => {};

export function OverlaysPage() {
  return (
    <>
      <p>Floating layers use the surface, a line border, the panel radius and the float shadow. Shown open for review.</p>
      <h2>Dialog</h2>
      <Frames>
        <Host>{(c) => (
          <Dialog open onOpenChange={noop} modal={false} container={c} title="Rename project" description="Choose a name your team will recognise."
            footer={<><Button variant="ghost">Cancel</Button><Button variant="primary">Save</Button></>}>
            <input className="rax-input" defaultValue="Billing API" aria-label="Project name" />
          </Dialog>
        )}</Host>
      </Frames>
      <h2>Select inside a Dialog</h2>
      <p>The Select popup uses the floating layer (z-index 60, the dialog sits at 51), so it opens above the dialog.</p>
      <Frames>
        <InlineHost height={340}>{(c) => (
          <Dialog open onOpenChange={noop} modal={false} container={c} title="Change plan" footer={<Button variant="primary">Save</Button>}>
            <Field label="Size"><Select defaultOpen container={c} value="medium" onValueChange={noop} items={[{ value: "small", label: "Small" }, { value: "medium", label: "Medium" }, { value: "large", label: "Large" }]} /></Field>
          </Dialog>
        )}</InlineHost>
      </Frames>
      <h2>ConfirmDialog</h2>
      <p>Focus starts on Cancel. A failed confirm stays open and shows the error.</p>
      <Frames>
        <Host>{(c) => (
          <ConfirmDialog open onOpenChange={noop} container={c} title="Delete service" description="The worker service will be removed. This cannot be undone."
            confirmLabel="Delete service" onConfirm={() => Promise.reject(new Error("Permission denied"))} />
        )}</Host>
      </Frames>
      <h2>Popover</h2>
      <Frames>
        <Host height={140}>{(c) => <Popover defaultOpen container={c} trigger={<Button>Details</Button>}>Last deployed 4 minutes ago by Dana.</Popover>}</Host>
      </Frames>
      <h2>Menu</h2>
      <Frames>
        <Host height={170}>{(c) => <Menu defaultOpen container={c} trigger={<Button>Actions</Button>} items={[{ label: "Rename", onSelect: noop }, { label: "Duplicate", onSelect: noop }, { label: "Delete", onSelect: noop, danger: true }]} />}</Host>
      </Frames>
      <h2>Tooltip</h2>
      <Frames>
        <Host height={100}>{(c) => <Tooltip defaultOpen container={c} content="Copy the deploy ID"><Button>Hover me</Button></Tooltip>}</Host>
      </Frames>
      <h2>CopyField</h2>
      <Frames><CopyField label="API key" value="rax_live_8f2a91c4d7" /></Frames>
      <h2>Usage</h2>
      <pre><code>{`<Dialog open={open} onOpenChange={setOpen} title="Rename" footer={<Button>Save</Button>}>…</Dialog>
<ConfirmDialog open={open} onOpenChange={setOpen} title="Delete" description="…" confirmLabel="Delete" onConfirm={remove} />
<Menu trigger={<Button>Actions</Button>} items={[{ label: "Delete", onSelect, danger: true }]} />
<Tooltip content="Copy"><IconButton … /></Tooltip>
<CopyField label="API key" value={key} />`}</code></pre>
    </>
  );
}
