import { CopyButton } from "@a31labs/rax/copy-button";
import { KeyValueList } from "@a31labs/rax/key-value-list";
import { ComponentPage } from "../ComponentPage";

export function CopyButtonPage() {
  return (
    <ComponentPage
      inUse={
        <KeyValueList items={[
          { key: "Short URL", value: <span className="docs-row">1hop.link/launch <CopyButton value="https://1hop.link/launch" aria-label="Copy short URL" /></span> },
          { key: "Token ID", mono: true, value: <span className="docs-row">tok_8f2a91c4 <CopyButton value="tok_8f2a91c4" aria-label="Copy token ID" /></span> },
        ]} />
      }
      variants={
        <div className="docs-row">
          <CopyButton value="https://1hop.link/launch" />
          <CopyButton value="https://1hop.link/launch" label="Copy link" />
          <CopyButton value="https://1hop.link/launch" label="Copy link" size="default" />
        </div>
      }
      code={`<CopyButton value={url} aria-label="Copy short URL" />
<CopyButton value={url} label="Copy link" />`}
    />
  );
}
