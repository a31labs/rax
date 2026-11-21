import { Avatar } from "@a31labs/rax/avatar";
import { ComponentPage, Row } from "../ComponentPage";

export function AvatarPage() {
  return (
    <ComponentPage
      inUse={<Row><Avatar name="Ada Lovelace" /><span>Ada Lovelace deployed worker 4 minutes ago</span></Row>}
      variants={<Row><Avatar name="Ada Lovelace" /><Avatar name="Grace Hopper" /><Avatar name="Plato" /></Row>}
      code={`<Avatar name="Ada Lovelace" />`}
    />
  );
}
