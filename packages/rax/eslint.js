/**
 * ESLint flat-config preset for apps built with @a31labs/rax: enforces the DESIGN.md rules in app code.
 * Usage: `import rax from "@a31labs/rax/eslint"`, then spread `...rax` into your config array.
 */
const HEX = "#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\\b";
const COLOUR_FN = "\\b(?:rgba?|hsla?|oklch|oklab|lab|lch)\\(";
const PALETTE =
  "\\b(?:bg|text|border|ring|fill|stroke|from|via|to|outline|divide|placeholder|shadow|decoration|accent|caret)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|white|black)\\b";
const DARK = /(?:^|[\s"'`{])dark:[\w[-]/;

// Matches string literals and template chunks against the raw value.
const str = (re, message) =>
  ["Literal[value=/" + re + "/]", "TemplateElement[value.raw=/" + re + "/]"].map((selector) => ({ selector, message }));

// Base UI primitive -> the Rax subpath that wraps it.
const WRAPPED = {
  accordion: "accordion", "alert-dialog": "confirm-dialog", button: "button", checkbox: "checkbox", combobox: "combobox",
  dialog: "dialog", drawer: "drawer", menu: "menu", "number-field": "number-input", "otp-field": "otp-input",
  popover: "popover", progress: "progress", radio: "radio", "radio-group": "radio", select: "select",
  separator: "separator", slider: "slider", switch: "switch", tabs: "tabs", "toggle-group": "segmented-control or chip-group",
  tooltip: "tooltip",
};

const stringValues = (node) => (node.type === "Literal" && typeof node.value === "string" ? node.value : node.value.raw);

export default [
  {
    files: ["**/*.{js,jsx,mjs,ts,tsx,mts}"],
    // ponytail: no-restricted-syntax has one severity per config, so the two warn-level rules are tiny inline rules.
    plugins: {
      rax: {
        rules: {
          "no-raw-button": {
            meta: { type: "suggestion", schema: [], messages: { raw: "Use Button or IconButton from @a31labs/rax." } },
            create: (ctx) => ({
              JSXOpeningElement(node) {
                if (node.name.type === "JSXIdentifier" && node.name.name === "button") ctx.report({ node, messageId: "raw" });
              },
            }),
          },
          "no-dark-variant": {
            meta: { type: "suggestion", schema: [], messages: { dark: "Rax roles switch with the mode by themselves; a dark: variant is only for non-colour swaps (e.g. dark:hidden on a logo)." } },
            create: (ctx) => {
              const check = (node) => { if (DARK.test(stringValues(node))) ctx.report({ node, messageId: "dark" }); };
              return { Literal: (n) => typeof n.value === "string" && check(n), TemplateElement: check };
            },
          },
        },
      },
    },
    rules: {
      "no-restricted-syntax": [
        "error",
        ...str(HEX, "Hard-coded hex colour: use a Rax role (bg-surface, text-ink-2, var(--rax-accent), ...)."),
        ...str(COLOUR_FN, "Hard-coded colour function: use a Rax role (var(--rax-*) or a Tailwind bridge utility)."),
        ...str(PALETTE, "Tailwind palette class: use a Rax role utility (bg-surface, text-ink-2, border-line, text-danger-ink, ...)."),
      ],
      "rax/no-raw-button": "warn",
      "rax/no-dark-variant": "warn",
      "no-restricted-imports": [
        "error",
        {
          patterns: Object.entries(WRAPPED).map(([name, rax]) => ({
            group: [`@base-ui/react/${name}`],
            message: `Use @a31labs/rax/${rax} instead of the raw Base UI primitive.`,
          })),
        },
      ],
    },
  },
];
