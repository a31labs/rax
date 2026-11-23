import { Avatar } from "@a31labs/rax/avatar";
import { IconButton } from "@a31labs/rax/icon-button";
import { Indicator } from "@a31labs/rax/indicator";
import { Bell } from "lucide-react";
import { ComponentPage, Row } from "../ComponentPage";

const bell = <Bell size={16} aria-hidden />;

export function IndicatorPage() {
  return (
    <ComponentPage
      inUse={
        <Row>
          <Indicator label={3}><IconButton variant="ghost" label="Notifications, 3 unread" icon={bell} /></Indicator>
          <Indicator tone="ok" position="bottom-end" srLabel="Online"><Avatar name="Ada Lovelace" /></Indicator>
          <span>Ada Lovelace</span>
        </Row>
      }
      variants={
        <Row>
          <Indicator srLabel="New"><Avatar name="Accent" /></Indicator>
          <Indicator tone="ok" srLabel="Online"><Avatar name="Ok" /></Indicator>
          <Indicator tone="warn" srLabel="Away"><Avatar name="Warn" /></Indicator>
          <Indicator tone="danger" srLabel="Busy"><Avatar name="Danger" /></Indicator>
          <Indicator tone="info" srLabel="In a call"><Avatar name="Info" /></Indicator>
          <Indicator label={7}><IconButton label="7 alerts" icon={bell} /></Indicator>
          <Indicator label={128} tone="danger"><IconButton label="128 alerts" icon={bell} /></Indicator>
          <Indicator position="top-start" srLabel="New"><Avatar name="Top start" /></Indicator>
          <Indicator position="bottom-start" srLabel="New"><Avatar name="Bottom start" /></Indicator>
        </Row>
      }
      states={
        <Row>
          <Indicator pulse tone="danger" srLabel="Live incident"><IconButton label="Incidents, 1 live" icon={bell} /></Indicator>
          <Indicator disabled label={0}><IconButton label="Notifications" icon={bell} /></Indicator>
        </Row>
      }
      code={`<Indicator label={unread} disabled={!unread}><IconButton label={\`Notifications, \${unread} unread\`} icon={<Bell aria-hidden />} /></Indicator>
<Indicator tone="ok" position="bottom-end" srLabel="Online"><Avatar name="Ada Lovelace" /></Indicator>`}
    />
  );
}
