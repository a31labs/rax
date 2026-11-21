import { Accordion } from "@a31labs/rax/accordion";
import { ComponentPage } from "../ComponentPage";

const faq = [
  { value: "billing", title: "How is usage billed?", content: "Usage is metered per hour and billed at the end of the month." },
  { value: "limits", title: "What are the rate limits?", content: "1,000 requests per minute per key. Contact us for more." },
  { value: "regions", title: "Which regions are available?", content: "Frankfurt, Virginia and Singapore." },
];

export function AccordionPage() {
  return (
    <ComponentPage
      inUse={<Accordion items={faq} defaultValue={["billing"]} />}
      code={`<Accordion items={[{ value: "a", title: "Question", content: "Answer" }]} multiple />`}
    />
  );
}
