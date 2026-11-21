import { IconButton } from "@a31labs/rax/icon-button";
import { Copy, MoreHorizontal, Trash2, X } from "lucide-react";
import { ComponentPage, Row } from "../ComponentPage";

const icon = { size: 16, "aria-hidden": true } as const;

export function IconButtonPage() {
  return (
    <ComponentPage
      inUse={
        <Row>
          <IconButton variant="ghost" label="Copy deploy ID" icon={<Copy {...icon} />} />
          <IconButton variant="ghost" label="More actions" icon={<MoreHorizontal {...icon} />} />
          <IconButton variant="ghost" label="Close" icon={<X {...icon} />} />
        </Row>
      }
      variants={
        <Row>
          <IconButton variant="primary" label="Close" icon={<X {...icon} />} />
          <IconButton label="Close" icon={<X {...icon} />} />
          <IconButton variant="ghost" label="Close" icon={<X {...icon} />} />
          <IconButton variant="danger" label="Delete" icon={<Trash2 {...icon} />} />
          <IconButton size="sm" label="Close small" icon={<X {...icon} />} />
        </Row>
      }
      states={
        <Row>
          <IconButton label="Hover" icon={<X {...icon} />} data-state="hover" />
          <IconButton label="Focus" icon={<X {...icon} />} data-state="focus" />
          <IconButton label="Disabled" icon={<X {...icon} />} disabled />
          <IconButton label="Loading" icon={<X {...icon} />} loading />
        </Row>
      }
      code={`<IconButton label="Close" icon={<X aria-hidden />} variant="ghost" />`}
    />
  );
}
