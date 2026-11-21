import { Steps } from "@a31labs/rax/steps";
import { ComponentPage, Stack } from "../ComponentPage";

const steps = [
  { label: "Account", description: "Name and email", status: "done" },
  { label: "Billing", description: "Payment method", status: "current" },
  { label: "Review", status: "todo" },
] as const;

export function StepsPage() {
  return (
    <ComponentPage
      inUse={<Steps items={[...steps]} />}
      variants={<Stack><Steps orientation="vertical" items={[...steps]} /></Stack>}
      code={`<Steps items={[{ label: "Account", status: "done" }, { label: "Billing", status: "current" }]} />`}
    />
  );
}
