import { AppShell } from "@a31labs/rax/app-shell";
import { Avatar } from "@a31labs/rax/avatar";
import { Badge } from "@a31labs/rax/badge";
import { Button } from "@a31labs/rax/button";
import { CopyField } from "@a31labs/rax/copy-field";
import { DataTable } from "@a31labs/rax/data-table";
import { Dialog } from "@a31labs/rax/dialog";
import { Field, useBlurValidation } from "@a31labs/rax/field";
import { Input } from "@a31labs/rax/input";
import { KeyValueList } from "@a31labs/rax/key-value-list";
import { PageHeader } from "@a31labs/rax/page-header";
import { Panel } from "@a31labs/rax/panel";
import { Select } from "@a31labs/rax/select";
import { Stat, StatGrid } from "@a31labs/rax/stat";
import { Switch } from "@a31labs/rax/switch";
import { ToastProvider, useToast } from "@a31labs/rax/toast";
import { useEffect, useState } from "react";
import { columns, nav, ROWS, sizes, validateUrl } from "./screens/Workspace";

export const MESSAGES = [
 {
  "unread": false,
  "from": "Acme <welcome@acme.dev>",
  "time": "5:36:27 PM",
  "subject": "Welcome to Acme!",
  "provider": "Resend",
  "snippet": "Welcome to Acme, Jane! Your account is ready. Here are a few things to get started."
 },
 {
  "unread": false,
  "from": "Acme Billing <billing@acme.dev>",
  "time": "5:34:32 PM",
  "subject": "Your invoice for June 2026",
  "provider": "Mailgun",
  "snippet": "Hi Jane, your invoice #2026-0614 over $49.00 is ready."
 },
 {
  "unread": true,
  "from": "Acme Orders <orders@acme.dev>",
  "time": "5:34:15 PM",
  "subject": "Order #10442 has shipped",
  "provider": "SendGrid",
  "snippet": "Good news, your order #10442 has shipped and will arrive on Thursday."
 },
 {
  "unread": true,
  "from": "Acme <no-reply@acme.dev>",
  "time": "5:34:15 PM",
  "subject": "Reset your password",
  "provider": "Postmark",
  "snippet": "Reset your password: https://acme.dev/reset"
 },
 {
  "unread": true,
  "from": "Acme Security <security@acme.dev>",
  "time": "5:34:15 PM",
  "subject": "New sign-in to your account",
  "provider": "Brevo",
  "snippet": "Hi Jane, we noticed a new sign-in to your account from Vienna."
 },
 {
  "unread": true,
  "from": "Digest Bot <digest@acme.dev>",
  "time": "5:34:15 PM",
  "subject": "Your weekly digest",
  "provider": "SMTP",
  "snippet": "Your weekly digest is ready: 3 new sign-ups, 12 emails caught."
 }
];

function Workspace() {
  const [selected, setSelected] = useState(() => new Set(["worker"]));
  return (
    <div className="docs-window docs-home__window">
      <AppShell brand="Workspace" nav={nav} actions={<Avatar name="Ada Lovelace" />}>
        <div className="docs-screen">
          <PageHeader title="Services" breadcrumbs={[{ label: "Production", href: "#/screens/workspace" }, { label: "Services" }]}
            actions={<><Button>Export</Button><Button variant="primary">New service</Button></>} />
          <StatGrid>
            <Stat label="Uptime" value="99.94%" />
            <Stat label="Requests, 24 h" value="1,285,300" />
            <Stat label="p95 latency" value="118 ms" />
            <Stat label="Failing services" value="1" />
          </StatGrid>
          <DataTable label="Services" rows={ROWS.slice(0, 5)} columns={columns.slice(0, 5)} getRowId={(s) => s.name}
            selectable selected={selected} onSelectedChange={setSelected} />
        </div>
      </AppShell>
    </div>
  );
}

function Settings() {
  const toast = useToast();
  const [url, setUrl] = useState("https://worker.example.com/health");
  const { error, onBlur } = useBlurValidation(url, validateUrl);
  const [size, setSize] = useState("medium");
  const [scale, setScale] = useState(true);
  const [saving, setSaving] = useState(false);
  const save = () => {
    if (validateUrl(url)) { onBlur(); return; }
    setSaving(true);
    setTimeout(() => { setSaving(false); toast.show({ title: "Settings saved", description: "worker restarts with the new size.", tone: "ok" }); }, 600);
  };
  return (
    <Panel className="docs-scene" title="Settings" description="Applies to worker"
      footer={<><Button variant="ghost">Discard</Button><Button variant="primary" loading={saving} onClick={save}>Save</Button></>}>
      <div className="docs-screen__stack">
        <Field label="Health check URL" error={error}><Input value={url} onChange={(e) => setUrl(e.target.value)} onBlur={onBlur} /></Field>
        <Field label="Instance size"><Select value={size} onValueChange={setSize} items={sizes} /></Field>
        <Switch label="Autoscaling" checked={scale} onCheckedChange={setScale} />
      </div>
    </Panel>
  );
}

function Delete() {
  const toast = useToast();
  const [open, setOpen] = useState(true);
  const [busy, setBusy] = useState(false);
  const [el, setEl] = useState<HTMLElement | null>(null);
  // ponytail: Dialog has no option to skip initial focus, so the first focus it moves into this preview is undone,
  // otherwise the start page would scroll down to the dialog on load. Remove once Dialog exposes initialFocus.
  useEffect(() => {
    if (!el) return;
    const y = scrollY;
    const undo = (e: FocusEvent) => { (e.target as HTMLElement).blur(); scrollTo(0, y); };
    el.addEventListener("focusin", undo);
    const t = setTimeout(() => el.removeEventListener("focusin", undo), 500);
    return () => { clearTimeout(t); el.removeEventListener("focusin", undo); };
  }, [el]);
  const remove = () => {
    setBusy(true);
    setTimeout(() => { setBusy(false); setOpen(false); toast.show({ title: "worker deleted", tone: "danger", action: { label: "Undo", onClick: () => {} } }); }, 600);
  };
  return (
    // the transform makes this box the containing block of the dialog and its scrim
    <div ref={setEl} className="docs-scene docs-scene--stage">
      <div className="docs-scene__behind">
        <div className="docs-scene__title">worker<Button variant="danger" size="sm" onClick={() => setOpen(true)}>Delete service</Button></div>
        <KeyValueList items={[{ key: "Region", value: "eu-central" }, { key: "Replicas", value: "3" }, { key: "Last deploy", value: "2026-11-21", mono: true }]} />
      </div>
      {el && (
        <Dialog open={open} onOpenChange={setOpen} modal={false} container={el} title="Delete service"
          description="worker and its 3 replicas will be removed. This cannot be undone."
          footer={<><Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button><Button variant="danger" loading={busy} onClick={remove}>Delete service</Button></>} />
      )}
    </div>
  );
}

function Inbox() {
  const [sel, setSel] = useState(2);
  const [read, setRead] = useState(() => new Set<number>());
  const list = MESSAGES.slice(1, 5).map((m, i) => ({ ...m, i: i + 1 }));
  const unread = list.filter((m) => m.unread && !read.has(m.i)).length;
  return (
    <Panel className="docs-scene" title="Inbox" flush actions={unread ? <Badge tone="accent">{unread} new</Badge> : undefined}>
      {list.map((m) => {
        const isNew = m.unread && !read.has(m.i);
        return (
          <button key={m.i} type="button" className={"docs-msg" + (isNew ? " is-unread" : "")} aria-current={m.i === sel ? "true" : undefined}
            onClick={() => { setSel(m.i); setRead((r) => new Set(r).add(m.i)); }}>
            <span className="docs-msg__row"><span className="docs-msg__from">{m.from.replace(/ <.*>/, "")}</span><span className="docs-msg__time">{m.time}</span></span>
            <span className="docs-msg__row"><span className="docs-msg__subj">{m.subject}</span>{isNew && <Badge tone="accent">New</Badge>}</span>
            <span className="docs-msg__snip">{m.snippet}</span>
          </button>
        );
      })}
    </Panel>
  );
}

export function Home() {
  return (
    <ToastProvider>
      <div className="docs-home">
        <section className="docs-hero">
          <h1>Calm components for data&#8209;heavy apps.</h1>
          <p>Rax is a small React 19 system with flat surfaces, strong contrast and one accent you choose, in light and dark.</p>
          <div className="docs-hero__actions">
            <a className="rax-btn rax-btn--primary" href="#/components/button">Browse components</a>
            <CopyField className="docs-hero__install" label="Install command" value="pnpm add @a31labs/rax" />
          </div>
        </section>
        <Workspace />
        <div className="docs-home__scenes">
          <Settings />
          <Delete />
          <Inbox />
        </div>
      </div>
    </ToastProvider>
  );
}
