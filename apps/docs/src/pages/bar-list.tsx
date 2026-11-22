import { BarList } from "@a31labs/rax/bar-list";
import { ComponentPage, Stack } from "../ComponentPage";

const pages = [
  { label: "/", value: 4210, href: "#" },
  { label: "/docs/getting-started", value: 2380, href: "#" },
  { label: "/pricing", value: 1460, href: "#" },
  { label: "/blog/a-very-long-post-title-that-truncates-with-an-ellipsis", value: 820, href: "#" },
  { label: "/changelog", value: 310, href: "#" },
  { label: "/about", value: 120, href: "#" },
];

export function BarListPage() {
  return (
    <ComponentPage
      inUse={<Stack narrow><BarList label="Top pages" items={pages} showShare limit={4} /></Stack>}
      variants={<Stack narrow><BarList label="Referrers" items={[{ label: "google.com", value: 912 }, { label: "github.com", value: 403 }, { label: "Direct", value: 88 }]} showShare total={1600} /><BarList label="Top links" items={[{ label: "/launch", value: 640, href: "#", description: "https://example.com/blog/launch" }]} /><BarList label="Countries" items={[]} empty={{ title: "No clicks yet", description: "Share a link to see where visitors come from." }} /></Stack>}
      code={`<BarList label="Top pages" items={[{ label: "/", value: 4210, href: "/" }]} showShare limit={5} />`}
    />
  );
}
