// Publishes @a31labs/rax with the npm CLI (trusted publishing via OIDC needs npm >= 11.5.1; no token).
// Skips when the version is already on the registry, so pushes without a release stay green.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const dir = new URL("../packages/rax/", import.meta.url);
const { name, version } = JSON.parse(readFileSync(new URL("package.json", dir), "utf8"));
const run = (cmd, args, cwd) => execFileSync(cmd, args, { cwd, stdio: "inherit" });

let published = false;
try {
  published = execFileSync("npm", ["view", `${name}@${version}`, "version"], { encoding: "utf8" }).trim() === version;
} catch { /* E404: not published yet */ }

if (published) {
  console.log(`${name}@${version} is already on npm, nothing to publish`);
} else {
  run("pnpm", ["--filter", name, "build"]);
  run("npm", ["publish", "--access", "public"], dir);
  run("pnpm", ["changeset", "git-tag"]);
  // changesets v3 reports tags in a new format; the release action still looks for this line to push the tag and create the GitHub release
  console.log(`New tag: ${name}@${version}`);
}
