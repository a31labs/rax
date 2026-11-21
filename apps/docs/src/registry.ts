import type { ComponentType } from "react";
import { ButtonPage } from "./pages/button";
import { Tokens } from "./pages/Tokens";

export type DocPage = { slug: string; title: string; group: "Foundations" | "Primitives" | "Patterns" | "Screens"; Component: ComponentType };

export const pages: DocPage[] = [{ slug: "tokens", title: "Tokens", group: "Foundations", Component: Tokens },
  { slug: "button", title: "Button", group: "Primitives", Component: ButtonPage },
];
