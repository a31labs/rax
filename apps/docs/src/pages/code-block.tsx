import { CodeBlock } from "@a31labs/rax/code-block";
import { InstallCommand } from "../InstallCommand";
import { ComponentPage, Stack } from "../ComponentPage";

const json = `{
  "service": "api",
  "replicas": 3,
  "region": "eu-central-1"
}`;

export function CodeBlockPage() {
  return (
    <ComponentPage
      inUse={<Stack><CodeBlock title="config.json" language="json" code={json} /></Stack>}
      variants={
        <Stack>
          <InstallCommand block pkg="@a31labs/rax react react-dom lucide-react" />
          <CodeBlock title="Wrapped" wrap code={"curl -H 'Authorization: Bearer rax_live_0123456789abcdef0123456789abcdef' https://api.example.com/v1/services?include=replicas,regions,owners"} />
        </Stack>
      }
      code={`<CodeBlock title="config.json" language="json" code={json} />`}
    />
  );
}
