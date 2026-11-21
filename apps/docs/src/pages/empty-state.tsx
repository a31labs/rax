import { Button } from "@a31labs/rax/button";
import { EmptyState } from "@a31labs/rax/empty-state";
import { ComponentPage } from "../ComponentPage";

export function EmptyStatePage() {
  return (
    <ComponentPage
      inUse={<EmptyState title="No services yet" description="Services you create appear here with their health and traffic." action={<Button variant="primary">New service</Button>} />}
      variants={<EmptyState title="No results" description="Try a different filter." />}
      code={`<EmptyState title="No services yet" description="…" action={<Button variant="primary">New service</Button>} />`}
    />
  );
}
