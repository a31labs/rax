import { BASE } from "../registry";
import { Badge } from "@a31labs/rax/badge";
import { Button } from "@a31labs/rax/button";
import { Card, CardGrid } from "@a31labs/rax/card";
import { IconButton } from "@a31labs/rax/icon-button";
import { Rocket, Star } from "lucide-react";
import { ComponentPage, Stack } from "../ComponentPage";

export function CardPage() {
  return (
    <ComponentPage
      inUse={
        <CardGrid>
          <Card href={`${BASE}components/card`} title="Billing service" description="Handles invoices, payment retries and dunning emails for every workspace."
            media={<div style={{ height: "100%", display: "grid", placeItems: "center" }} aria-hidden><Rocket size={32} /></div>}
            meta={<><Badge tone="ok">Healthy</Badge><span>Updated 3 days ago</span></>}
            actions={<IconButton size="sm" variant="ghost" icon={<Star aria-hidden />} label="Star Billing service" />} />
          <Card title="Not linked" description="Without href the card is static and shows no hover outline." meta={<Badge>Draft</Badge>}
            actions={<Button size="sm">Open</Button>} />
        </CardGrid>
      }
      variants={
        <Stack narrow>
          <Card href={`${BASE}components/card`} title="A very long project title that wraps onto a second line and then gets clamped right here"
            description="Descriptions clamp to three lines so a grid of cards keeps an even rhythm, even when one of them has far more text than the rest of the row." />
        </Stack>
      }
      code={`<CardGrid><Card title="Billing" href="/billing" renderLink={(p) => <Link to={p.href} className={p.className}>{p.children}</Link>} /></CardGrid>`}
    />
  );
}
