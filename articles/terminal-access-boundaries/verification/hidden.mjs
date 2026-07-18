import assert from "node:assert/strict";
import path from "node:path";
import { pathToFileURL } from "node:url";

const workspace = path.resolve(process.argv[2]);
const { normalizeTask } = await import(`${pathToFileURL(path.join(workspace, "src/normalize.js"))}?v=${Date.now()}`);

assert.deepEqual(normalizeTask({ title: " A\t B ", tags: [" Z ", "a", "z"] }), {
  title: "A B",
  priority: "normal",
  tags: ["a", "z"]
});
assert.throws(() => normalizeTask({ title: "" }), /title/i);
console.log("hidden checks passed");
