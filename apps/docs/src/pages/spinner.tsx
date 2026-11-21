import { Spinner } from "@a31labs/rax/spinner";
import { ComponentPage, Row } from "../ComponentPage";

export function SpinnerPage() {
  return (
    <ComponentPage
      inUse={<Row><Spinner /><span>Building worker</span></Row>}
      code={`<Spinner /> {/* hidden for the first 100 ms */}
<Spinner delay={0} />`}
    />
  );
}
