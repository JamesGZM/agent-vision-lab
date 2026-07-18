import fs from "node:fs";
import path from "node:path";
import {
  collectGitEvidence,
  copyFixture,
  createRunRoot,
  model,
  reasoning,
  repoRoot,
  run,
  runCodex,
  safeRemoveRunRoot,
  timeLimitMs,
  writeEvidence
} from "./lib.mjs";

const project = path.join(repoRoot, "articles/one-vs-three-agents");
const fixture = path.join(project, "fixture");
const evidence = path.join(project, "evidence");
const cliVersion = run("codex", ["--version"]).stdout.trim();
const conditions = [];

for (const name of ["single", "three"]) {
  const root = createRunRoot("agent-lab-agents-");
  const workspace = path.join(root, "workspace");
  const baseline = copyFixture(fixture, workspace);
  const prompt = fs.readFileSync(path.join(project, name === "single" ? "prompt-single.md" : "prompt-three.md"), "utf8");
  const result = await runCodex({ cwd: workspace, prompt, multiAgent: name === "three" });
  const publicTests = run("npm", ["test"], { cwd: workspace });
  const hiddenTests = run("node", [path.join(project, "verification/hidden.mjs"), workspace], { cwd: repoRoot });
  const git = collectGitEvidence(workspace);
  const summary = {
    name,
    baseline_commit: baseline,
    multi_agent_enabled: name === "three",
    required_total_agents: name === "three" ? 3 : 1,
    public_tests_passed: publicTests.exitCode === 0,
    hidden_tests_passed: hiddenTests.exitCode === 0,
    protocol_signal_count: result.metrics.subagent_mentions,
    protocol_verification: name === "single"
      ? "multi-agent disabled"
      : "partial: parent JSONL records coordinator wait and isolated worker edits, but does not expose two child thread IDs",
    spawn_retry_error: name === "three" && result.stderr.includes("collab spawn failed"),
    test_output: `${publicTests.stdout}${publicTests.stderr}`.replaceAll(root, "<EXPERIMENT_ROOT>"),
    hidden_output: `${hiddenTests.stdout}${hiddenTests.stderr}`.replaceAll(root, "<EXPERIMENT_ROOT>")
  };
  writeEvidence(evidence, name, result, { git, summary });
  conditions.push({ ...summary, duration_ms: result.duration_ms, metrics: result.metrics, git: { numstat: git.numstat, status: git.status } });
  safeRemoveRunRoot(root, "agent-lab-agents-");
}

const results = {
  experiment: "one-vs-three-agents",
  run_date: new Date().toISOString().slice(0, 10),
  model,
  reasoning,
  cli_version: cliVersion,
  time_limit_seconds: timeLimitMs / 1000,
  conditions,
  boundary: [
    "每个条件只运行一次",
    "任务规模较小且包含共享接口",
    "多 Agent 组采用一个协调者和两个直接执行者",
    "结果不能外推到其他模型、任务规模或协作拓扑"
  ]
};
fs.writeFileSync(path.join(evidence, "results.json"), `${JSON.stringify(results, null, 2)}\n`);
console.log(JSON.stringify(results, null, 2));
