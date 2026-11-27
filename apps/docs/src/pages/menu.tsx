import { Button } from "@a31labs/rax/button";
import { Menu } from "@a31labs/rax/menu";
import { ComponentPage, Host } from "../ComponentPage";

const noop = () => {};
const items = [{ label: "Rename", onSelect: noop }, { label: "Duplicate", onSelect: noop }, { label: "Delete", onSelect: noop, danger: true }];

export function MenuPage() {
  return (
    <ComponentPage
      inUse={<Menu trigger={<Button>Actions</Button>} items={items} />}
      states={<Host height={180}>{(c) => <Menu defaultOpen modal={false} container={c} trigger={<Button>Actions</Button>} items={items} />}</Host>}
      code={`<Menu trigger={<Button>Actions</Button>} items={[{ label: "Rename", onSelect: rename }, { label: "Delete", onSelect: remove, danger: true }]} />`}
    />
  );
}
