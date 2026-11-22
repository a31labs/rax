import { Progress } from "@a31labs/rax/progress";
import { ComponentPage, Stack } from "../ComponentPage";

export function ProgressPage() {
  return (
    <ComponentPage
      inUse={<Stack narrow><Progress label="Uploading" value={42} /><Progress label="Steps done" value={3} max={5} valueLabel="3 of 5" tone="ok" /></Stack>}
      variants={<Stack narrow><Progress label="Backups" value={38} tone="accent-2" /><Progress label="Reindexing" value={64} tone="info" /><Progress label="Storage" value={88} valueLabel="4.4 GB of 5 GB" tone="warn" /><Progress label="Error budget used" value={97} tone="danger" /></Stack>}
      states={<Stack narrow><Progress label="Preparing" value={null} /></Stack>}
      code={`<Progress label="Uploading" value={42} />
<Progress label="Steps" value={3} max={5} valueLabel="3 of 5" tone="ok" />`}
    />
  );
}
