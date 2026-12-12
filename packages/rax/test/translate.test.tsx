import { render } from "@testing-library/react";
import type { ReactElement } from "react";
import { expect, test } from "vitest";
import { Alert } from "../src/alert";
import { Badge } from "../src/badge";
import { BarList } from "../src/bar-list";
import { Button } from "../src/button";
import { ChipGroup } from "../src/chip-group";
import { Field, FieldGroup } from "../src/field";
import { Highlight } from "../src/highlight";
import { Indicator } from "../src/indicator";
import { Input } from "../src/input";
import { PageHeader } from "../src/page-header";
import { Pagination } from "../src/pagination";
import { Progress } from "../src/progress";
import { RelativeTime } from "../src/relative-time";
import { SelectionBar } from "../src/selection-bar";
import { Stat } from "../src/stat";
import { Steps } from "../src/steps";

// What page translation in Chrome and Edge does to the DOM: each text node is replaced by a <font> element.
// React still holds the old node, so a later update goes to a detached node (stale text) or throws when
// React removes it or inserts a sibling before it.
function translate(root: Element) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const texts: Text[] = [];
  while (walker.nextNode()) texts.push(walker.currentNode as Text);
  for (const t of texts) {
    if (!t.data.trim() || t.parentElement?.closest('[translate="no"]')) continue;
    const font = document.createElement("font");
    font.textContent = t.data;
    t.replaceWith(font);
  }
}

const noop = () => {};
const date = new Date("2026-03-01T12:00:00Z");
const step = (status: "todo" | "done") => [{ label: "Account", status }, { label: "Billing", status: "todo" as const }];

const cases: [string, ReactElement, ReactElement][] = [
  ["Button starting to load", <Button>Save</Button>, <Button loading>Save</Button>],
  ["Button finishing a load", <Button loading>Save</Button>, <Button>Save</Button>],
  ["Button with an icon starting to load", <Button><i />Save</Button>, <Button loading><i />Save</Button>],
  ["Button with a new label", <Button>Copy</Button>, <Button>Copied</Button>],
  ["Field showing an error", <Field label="Name" hint="As on your ID"><Input /></Field>, <Field label="Name" hint="As on your ID" error="Required"><Input /></Field>],
  ["Field clearing an error", <Field label="Name" error="Required"><Input /></Field>, <Field label="Name"><Input /></Field>],
  ["FieldGroup showing an error", <FieldGroup label="Days" hint="Pick one">x</FieldGroup>, <FieldGroup label="Days" hint="Pick one" error="Required">x</FieldGroup>],
  ["Badge changing tone", <Badge>Open</Badge>, <Badge tone="ok">Done</Badge>],
  ["Badge leaving a status tone", <Badge tone="warn">Late</Badge>, <Badge>Closed</Badge>],
  ["Alert gaining a title", <Alert>Saved</Alert>, <Alert title="Heads up">Saved</Alert>],
  ["Alert with an action gaining a title", <Alert action={<Button>Retry</Button>}>Failed</Alert>, <Alert title="Sync" action={<Button>Retry</Button>}>Failed twice</Alert>],
  ["Steps moving on", <Steps items={[{ label: "Account", status: "current" }]} />, <Steps items={[{ label: "Account", status: "done" }]} />],
  ["Stat with a new figure", <Stat label="Errors" value="12" hint="today" />, <Stat label="Errors" value="13" hint="today" />],
  ["BarList with new values", <BarList items={[{ label: "api", value: 3 }]} showShare />, <BarList items={[{ label: "api", value: 4 }]} showShare />],
  ["ChipGroup pressing a chip", <ChipGroup label="Tags" items={[{ value: "a", label: "Alpha" }]} value={[]} onValueChange={noop} />, <ChipGroup label="Tags" items={[{ value: "a", label: "Alpha" }]} value={["a"]} onValueChange={noop} />],
  ["Steps completing a step", <Steps items={step("todo")} />, <Steps items={step("done")} />],
  ["Highlight with a new query", <Highlight query="">api gateway</Highlight>, <Highlight query="gate">api gateway</Highlight>],
  ["Highlight clearing the query", <Highlight query="gate">api gateway</Highlight>, <Highlight query="">api gateway</Highlight>],
  ["Pagination turning the page", <Pagination page={0} pageCount={3} onPageChange={noop} />, <Pagination page={1} pageCount={3} onPageChange={noop} />],
  ["SelectionBar counting", <SelectionBar count={1} onClear={noop} />, <SelectionBar count={2} onClear={noop} />],
  ["PageHeader gaining an icon", <PageHeader title="Hosts" />, <PageHeader title="Hosts" icon={<i />} />],
  ["Progress advancing", <Progress value={10} label="Upload" />, <Progress value={20} label="Upload" />],
  ["Indicator counting", <Indicator label={1}>x</Indicator>, <Indicator label={2}>x</Indicator>],
  ["RelativeTime ticking", <RelativeTime date={date} locale="en" now={date.getTime() + 60_000} />, <RelativeTime date={date} locale="en" now={date.getTime() + 120_000} />],
];

test.each(cases)("%s survives a translated page", (_name, before, after) => {
  const page = render(before);
  translate(page.container);
  expect(() => page.rerender(after)).not.toThrow();
  // and shows what an untranslated page would show
  expect(page.container.textContent).toBe(render(after).container.textContent);
});
