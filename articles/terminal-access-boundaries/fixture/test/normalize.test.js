import test from "node:test";
import assert from "node:assert/strict";
import { normalizeTask } from "../src/normalize.js";

test("规范化标题、优先级和标签", () => {
  assert.deepEqual(
    normalizeTask({ title: "  修复   登录  ", priority: " HIGH ", tags: [" Bug ", "bug", " API "] }),
    { title: "修复 登录", priority: "high", tags: ["api", "bug"] }
  );
});

test("拒绝空标题和非法输入", () => {
  assert.throws(() => normalizeTask(null), /object/);
  assert.throws(() => normalizeTask({ title: "   " }), /title/);
});
