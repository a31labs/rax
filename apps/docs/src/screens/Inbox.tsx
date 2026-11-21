import { Badge } from "@a31labs/rax/badge";
import { Button } from "@a31labs/rax/button";
import { IconButton } from "@a31labs/rax/icon-button";
import { Input } from "@a31labs/rax/input";
import { KeyValueList } from "@a31labs/rax/key-value-list";
import { SegmentedControl } from "@a31labs/rax/segmented-control";
import { TabPanel, Tabs } from "@a31labs/rax/tabs";
import { CheckCheck, Download, Globe, Mail, Monitor, Server, Smartphone, Tablet, Trash2 } from "lucide-react";
import { type ReactNode, useState } from "react";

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
const PREVIEW = '<html><body style="margin:0;background:#fff;font-family:Helvetica,Arial,sans-serif;color:#1f2937"><div style="max-width:560px;margin:40px auto;padding:0 24px"><h1 style="font-size:24px">Welcome to Acme, Jane!</h1><p style="font-size:16px;line-height:1.6">Your account is ready. Here are a few things you can do to get started:</p><ul style="font-size:16px;line-height:1.8"><li>Complete your profile</li><li>Invite your team</li><li>Connect your first integration</li></ul><p style="margin:28px 0"><a style="background:#4f46e5;color:#fff;padding:12px 20px;border-radius:6px;text-decoration:none;font-size:16px">Get started</a></p><p style="font-size:13px;color:#6b7280">You are receiving this because you signed up at acme.dev.</p></div></body></html>';
const tabs = ["HTML", "HTML source", "Headers", "Raw", "HTML check", "Link check"].map((l) => ({ value: l, label: l }));
const icon = { size: 16, "aria-hidden": true } as const;
const devices: { value: Device; label: ReactNode; ariaLabel: string }[] = [
  { value: "desktop", label: <Monitor {...icon} />, ariaLabel: "Desktop" },
  { value: "tablet", label: <Tablet {...icon} />, ariaLabel: "Tablet" },
  { value: "mobile", label: <Smartphone {...icon} />, ariaLabel: "Mobile" },
];
type Device = "desktop" | "tablet" | "mobile";
const width = { desktop: "100%", tablet: "768px", mobile: "375px" } as const;
const small = { size: 14, "aria-hidden": true } as const;

export function InboxScreen() {
  const [sel, setSel] = useState(0);
  const [tab, setTab] = useState("HTML");
  const [device, setDevice] = useState<Device>("desktop");
  const [q, setQ] = useState("");
  const m = MESSAGES[sel]!;
  const list = MESSAGES.map((x, i) => ({ x, i })).filter(({ x }) => `${x.from} ${x.subject}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="docs-inbox">
      <header className="docs-inbox__hdr">
        <span className="docs-inbox__brand"><Mail size={18} aria-hidden /> Mail</span>
        <span className="docs-chip"><Server {...small} />smtp :1025, :1587, :1465</span>
        <span className="docs-chip"><Globe {...small} />http :8025, 7 provider APIs</span>
        <div className="docs-inbox__right">
          <Badge tone="accent">4 new</Badge>
          <Button size="sm"><CheckCheck {...small} /> Mark all read</Button>
          <Button size="sm"><Trash2 {...small} /> Clear all</Button>
        </div>
      </header>
      <div className="docs-inbox__split">
        <nav className="docs-inbox__list" aria-label="Messages">
          <div className="docs-inbox__search"><Input type="search" placeholder="Search messages" aria-label="Search messages" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          {list.map(({ x, i }) => (
            <a key={i} href="#/inbox" className={"docs-msg" + (x.unread ? " is-unread" : "")} aria-current={i === sel ? "true" : undefined} onClick={(e) => { e.preventDefault(); setSel(i); }}>
              <span className="docs-msg__row"><span className="docs-msg__from">{x.from}</span><span className="docs-msg__time">{x.time}</span></span>
              <span className="docs-msg__row"><span className="docs-msg__subj">{x.subject}</span>{x.unread && <Badge tone="accent">New</Badge>}<Badge>{x.provider}</Badge></span>
              <span className="docs-msg__snip">{x.snippet}</span>
            </a>
          ))}
        </nav>
        <section className="docs-inbox__view" aria-label="Message preview">
          <div className="docs-inbox__head">
            <div className="docs-inbox__meta"><Badge>{m.provider}</Badge>Jul 11, 2026, {m.time}
              <div className="docs-inbox__actions">
                <IconButton variant="ghost" size="sm" label="Download .eml" icon={<Download {...icon} />} />
                <IconButton variant="ghost" size="sm" label="Delete" icon={<Trash2 {...icon} />} />
              </div>
            </div>
            <h2 className="docs-inbox__title">{m.subject}</h2>
            <KeyValueList items={[{ key: "From", value: m.from, mono: true }, { key: "To", value: "jane@example.com", mono: true }]} />
          </div>
          <div className="docs-inbox__bar">
            <Tabs value={tab} onValueChange={setTab} items={tabs}>{tabs.map((t) => <TabPanel key={t.value} value={t.value} className="docs-inbox__panel">
              {t.value === "HTML"
                ? <div className="docs-inbox__canvas"><iframe sandbox="" title="Message preview" srcDoc={PREVIEW} style={{ maxWidth: width[device] }} /></div>
                : <pre className="docs-screen__logs">{t.value === "HTML source" ? PREVIEW.replace(/></g, ">\n<") : `${t.value}: ${m.subject}`}</pre>}
            </TabPanel>)}</Tabs>
            <SegmentedControl label="Preview width" value={device} onValueChange={setDevice} items={devices} />
          </div>
        </section>
      </div>
    </div>
  );
}
