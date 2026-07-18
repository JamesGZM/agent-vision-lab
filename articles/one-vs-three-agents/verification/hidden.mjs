import assert from "node:assert/strict";
import path from "node:path";
import { pathToFileURL } from "node:url";

const workspace = path.resolve(process.argv[2]);
const moduleUrl = `${pathToFileURL(path.join(workspace, "src/index.js"))}?v=${Date.now()}`;
const { parseRecords, buildReport, renderMarkdown } = await import(moduleUrl);

const records = parseRecords("docs | CLI | add   guide | Zoë\nchore|api|bump deps|Ana\n");
assert.deepEqual(records, [
  { type: "docs", scope: "cli", message: "add guide", author: "Zoë", line: 1 },
  { type: "chore", scope: "api", message: "bump deps", author: "Ana", line: 2 }
]);
assert.deepEqual(buildReport(records), {
  total: 2,
  types: [{ name: "docs", count: 1 }, { name: "chore", count: 1 }],
  scopes: ["api", "cli"],
  authors: ["Ana", "Zoë"]
});
assert.match(renderMarkdown(buildReport(records)), /^# Release report/);
assert.throws(() => parseRecords("feat|api|missing author"), /line 1|1/i);
assert.throws(() => parseRecords("oops|api|message|Ana"), /line 1|type|oops/i);
console.log("hidden checks passed");
