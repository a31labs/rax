import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Card, CardGrid } from "./card";

test("plain Card: heading, description, meta, actions, no link", () => {
  const { container } = render(<Card title="Billing" description="Invoices" meta={<span>3 days ago</span>} actions={<button>Edit</button>} />);
  expect(screen.getByRole("heading", { name: "Billing" })).toBeInTheDocument();
  expect(screen.getByText("Invoices")).toBeInTheDocument();
  expect(screen.getByText("3 days ago")).toBeInTheDocument();
  expect(screen.queryByRole("link")).toBeNull();
  expect(container.firstChild).not.toHaveClass("rax-card--linked");
});

test("linked Card: title is the link, actions stay separate controls", () => {
  const { container } = render(<Card title="Docs" href="/docs" actions={<button>Star</button>} />);
  expect(screen.getByRole("link", { name: "Docs" })).toHaveAttribute("href", "/docs");
  expect(screen.getByRole("link")).not.toContainElement(screen.getByRole("button", { name: "Star" }));
  expect(container.firstChild).toHaveClass("rax-card--linked");
});

test("renderLink plugs in a router link", () => {
  render(<Card title="Docs" href="/docs" renderLink={({ href, className, children }) => <a data-router href={href} className={className}>{children}</a>} />);
  expect(screen.getByRole("link", { name: "Docs" })).toHaveAttribute("data-router");
});

test("CardGrid passes className and children", () => {
  const { container } = render(<CardGrid className="x"><Card title="A" /></CardGrid>);
  expect(container.firstChild).toHaveClass("rax-card-grid", "x");
});

test("mediaAspect and mediaFit shape the media box", () => {
  const { container, rerender } = render(<Card title="QR" media={<img alt="" src="x.png" />} />);
  const media = () => container.querySelector(".rax-card__media")!;
  expect(media().className).toBe("rax-card__media");
  rerender(<Card title="QR" media={<img alt="" src="x.png" />} mediaAspect="square" mediaFit="contain" />);
  expect(media()).toHaveClass("rax-card__media--square", "rax-card__media--contain");
});
