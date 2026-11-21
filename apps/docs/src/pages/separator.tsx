import { Separator } from "@a31labs/rax/separator";
import { ComponentPage, Row } from "../ComponentPage";

export function SeparatorPage() {
  return (
    <ComponentPage
      inUse={<div className="docs-stack docs-stack--fill"><span>Production</span><Separator /><span>Staging</span></div>}
      variants={<Row><span>eu-central</span><Separator orientation="vertical" /><span>3 replicas</span></Row>}
      code={`<Separator />
<Separator orientation="vertical" />`}
    />
  );
}
