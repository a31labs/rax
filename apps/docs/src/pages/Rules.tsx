import { marked } from "marked";
import design from "../../../../packages/rax/DESIGN.md?raw";

// DESIGN.md is our own file, so rendering its HTML unsanitised is safe.
const html = marked.parse(design, { async: false });

export function Rules() {
  return <article className="docs-rules" dangerouslySetInnerHTML={{ __html: html }} />;
}
