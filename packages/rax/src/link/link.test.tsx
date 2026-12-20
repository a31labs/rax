/* eslint-disable jsx-a11y/anchor-has-content -- content comes from children props / Base UI render */
import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { BarList } from "../bar-list";
import { Breadcrumbs } from "../breadcrumbs";
import { ButtonLink } from "../button";
import { Card } from "../card";
import { Menu } from "../menu";
import { LinkProvider } from "./link";

const routed = (p: { href: string }) => <a data-routed="" {...p} />;

test("components render their links through the nearest LinkProvider", async () => {
  render(
    <LinkProvider render={routed}>
      <ButtonLink href="/a">Button</ButtonLink>
      <Card title="Card" href="/b" />
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Here" }]} />
      <BarList label="Top" items={[{ label: "Row", value: 1, href: "/c" }]} />
      <Menu defaultOpen trigger={<button>Open</button>} items={[{ label: "Item", href: "/d" }]} />
    </LinkProvider>,
  );
  for (const name of ["Button", "Card", "Home", /Row/]) expect(screen.getByRole("link", { name })).toHaveAttribute("data-routed");
  expect(await screen.findByRole("menuitem", { name: "Item" })).toHaveAttribute("data-routed");
});

test("a renderLink prop wins over the provider, and without a provider links are plain anchors", () => {
  render(
    <>
      <LinkProvider render={routed}>
        <ButtonLink href="/a" renderLink={(p) => <a data-own="" {...p} />}>Own</ButtonLink>
      </LinkProvider>
      <ButtonLink href="/b">Plain</ButtonLink>
    </>,
  );
  expect(screen.getByRole("link", { name: "Own" })).toHaveAttribute("data-own");
  expect(screen.getByRole("link", { name: "Own" })).not.toHaveAttribute("data-routed");
  expect(screen.getByRole("link", { name: "Plain" })).not.toHaveAttribute("data-routed");
});
