import test from "node:test";
import assert from "node:assert/strict";
import { parseRecords, buildReport, renderMarkdown } from "../src/index.js";

const sample = `
# type | scope | message | author
FEAT | api | Add search endpoint | Lin
fix | web | repair   empty state | Mo
feat | api | add export endpoint | Lin
`;

test("解析记录并保留源行号", () => {
  assert.deepEqual(parseRecords(sample), [
    { type: "feat", scope: "api", message: "Add search endpoint", author: "Lin", line: 3 },
    { type: "fix", scope: "web", message: "repair empty state", author: "Mo", line: 4 },
    { type: "feat", scope: "api", message: "add export endpoint", author: "Lin", line: 5 }
  ]);
});

test("汇总结果采用稳定顺序", () => {
  assert.deepEqual(buildReport(parseRecords(sample)), {
    total: 3,
    types: [
      { name: "feat", count: 2 },
      { name: "fix", count: 1 }
    ],
    scopes: ["api", "web"],
    authors: ["Lin", "Mo"]
  });
});

test("渲染确定性 Markdown", () => {
  assert.equal(
    renderMarkdown(buildReport(parseRecords(sample))),
    "# Release report\n\nTotal: 3\n\n- feat: 2\n- fix: 1\n\nScopes: api, web\nAuthors: Lin, Mo\n"
  );
});
