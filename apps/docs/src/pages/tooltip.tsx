import { IconButton } from "@a31labs/rax/icon-button";
import { Tooltip } from "@a31labs/rax/tooltip";
import { Copy } from "lucide-react";
import { ComponentPage, Host } from "../ComponentPage";

const icon = <Copy size={16} aria-hidden />;

export function TooltipPage() {
  return (
    <ComponentPage
      inUse={<Tooltip content="Copy the deploy ID"><IconButton variant="ghost" label="Copy" icon={icon} /></Tooltip>}
      states={<Host height={100}>{(c) => <Tooltip defaultOpen container={c} content="Copy the deploy ID"><IconButton variant="ghost" label="Copy, tooltip open" icon={icon} /></Tooltip>}</Host>}
      code={`<Tooltip content="Copy the deploy ID"><IconButton label="Copy" icon={<Copy aria-hidden />} /></Tooltip>`}
    />
  );
}
