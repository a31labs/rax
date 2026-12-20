import { CodeBlock } from "@a31labs/rax/code-block";

const provider = `import { LabelsProvider } from "@a31labs/rax/labels";

<LabelsProvider
  locale="de-DE"
  labels={{
    pagination: { previous: "Zurück", next: "Weiter", pageOf: (page, total) => \`Seite \${page} von \${total}\` },
    dataTable: { retry: "Erneut versuchen", columns: "Spalten", loadMore: "Mehr laden" },
  }}
>
  <App />
</LabelsProvider>`;

const perInstance = `<Pagination labels={{ next: "Weiter" }} page={0} pageCount={3} onPageChange={setPage} />`;

export function LabelsPage() {
  return (
    <article className="docs-rules">
      <p>
        Every built-in string (aria-labels, button texts, empty and error messages) lives in <code>defaultLabels</code>, one camelCase namespace per
        component. Wrap the app in <code>LabelsProvider</code> once to translate it; nested providers merge namespace by namespace.
      </p>
      <CodeBlock code={provider} language="tsx" />
      <h2>Per instance</h2>
      <p>
        Components with strings take <code>labels</code>. Precedence: defaults, then the provider, then the <code>labels</code> prop. A value of{" "}
        <code>undefined</code> never overrides. Existing string props such as <code>emptyText</code> and <code>placeholder</code> still win.
      </p>
      <CodeBlock code={perInstance} language="tsx" />
      <h2>Plurals and numbers</h2>
      <p>
        Texts with numbers are functions that receive pre-formatted strings, e.g. <code>pageOf(page, total)</code>. The component formats the number with{" "}
        <code>Intl.NumberFormat</code> for the current locale, so the translation owns the word order and plural rule.
      </p>
      <h2>Locale</h2>
      <p>
        <code>useLocale()</code> returns the provider&apos;s locale (canonicalised; an invalid tag falls back) and a fixed <code>en-US</code> without one, never the
        runtime locale, so server and client markup agree. DatePicker, NumberInput, Slider, RelativeTime and BarList use it unless their <code>locale</code> prop is set.
      </p>
    </article>
  );
}
