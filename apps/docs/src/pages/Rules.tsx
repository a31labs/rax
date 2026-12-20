import { marked } from "marked";
import design from "../../../../packages/rax/DESIGN.md?raw";

// DESIGN.md is our own file, so rendering its HTML unsanitised is safe.
// the page title comes from the docs header, so the file's own h1 is dropped
const html = marked.parse(design.replace(/^# .*\n/, ""), { async: false }).replaceAll("<pre>", "<pre tabindex=\"0\">"); // scrollable code blocks must be keyboard-reachable

export function Rules() {
  return <article className="docs-rules" dangerouslySetInnerHTML={{ __html: html }} />;
}
