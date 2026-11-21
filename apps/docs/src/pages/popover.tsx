import { Button } from "@a31labs/rax/button";
import { Popover } from "@a31labs/rax/popover";
import { ComponentPage, Host } from "../ComponentPage";

// Popover has no prop for the dialog's accessible name yet, so the docs set it on the popup (reported upstream).
const name = (label: string) => (el: HTMLDivElement | null) => el?.setAttribute("aria-label", label);

export function PopoverPage() {
  return (
    <ComponentPage
      inUse={<Popover ref={name("Deploy details")} trigger={<Button>Details</Button>}>Last deployed 4 minutes ago by Ada.</Popover>}
      states={<Host height={140}>{(c) => <Popover ref={name("Deploy details")} defaultOpen container={c} trigger={<Button>Details</Button>}>Shown open for review.</Popover>}</Host>}
      code={`<Popover ref={name("Deploy details")} trigger={<Button>Details</Button>}>Last deployed 4 minutes ago.</Popover>`}
    />
  );
}
