import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export const repoRoot = path.resolve(import.meta.dirname, "..");
export const model = "gpt-5.6-sol";
export const reasoning = "medium";
export const timeLimitMs = 15 * 60 * 1000;

export function run(command, args, options = {}) {
  const result = spawnSync(command, args, {
    cwd: options.cwd,
    env: { ...process.env, ...options.env },
    encoding: "utf8",
    maxBuffer: 32 * 1024 * 1024
  });
  return {
    command: [command, ...args].join(" "),
    exitCode: result.status,
    stdout: result.stdout ?? "",
    stderr: result.stderr ?? ""
  };
}

export function createRunRoot(prefix, base = os.tmpdir()) {
  fs.mkdirSync(base, { recursive: true });
  return fs.mkdtempSync(path.join(base, prefix));
}

export function copyFixture(source, destination) {
  fs.mkdirSync(destination, { recursive: true });
  fs.cpSync(source, destination, { recursive: true });
  run("git", ["init", "-q"], { cwd: destination });
  run("git", ["config", "user.name", "Agent Lab"], { cwd: destination });
  run("git", ["config", "user.email", "agent-lab@example.invalid"], { cwd: destination });
  run("git", ["add", "."], { cwd: destination });
  run("git", ["commit", "-qm", "freeze experiment fixture"], {
    cwd: destination,
    env: {
      GIT_AUTHOR_DATE: "2026-07-18T00:00:00Z",
      GIT_COMMITTER_DATE: "2026-07-18T00:00:00Z"
    }
  });
  return run("git", ["rev-parse", "HEAD"], { cwd: destination }).stdout.trim();
}

function sanitize(text, replacements) {
  let output = text;
  for (const [value, replacement] of replacements) {
    if (value) output = output.split(value).join(replacement);
  }
  output = output.replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, "<EMAIL>");
  return output;
}

export async function runCodex({ cwd, prompt, addDir, multiAgent, env = {} }) {
  const args = [
    "-a",
    "never",
    "-s",
    "workspace-write",
    "-C",
    cwd,
    multiAgent ? "--enable" : "--disable",
    "multi_agent"
  ];
  if (addDir) args.push("--add-dir", addDir);
  args.push(
    "exec",
    "--ephemeral",
    "--ignore-user-config",
    "--ignore-rules",
    "--json",
    "--color",
    "never",
    "-m",
    model,
    "-c",
    `model_reasoning_effort=\"${reasoning}\"`,
    prompt
  );

  const startedAt = Date.now();
  const child = spawn("codex", args, {
    cwd,
    env: { ...process.env, ...env },
    stdio: ["ignore", "pipe", "pipe"]
  });
  let stdout = "";
  let stderr = "";
  child.stdout.on("data", chunk => { stdout += chunk; });
  child.stderr.on("data", chunk => { stderr += chunk; });

  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    child.kill("SIGTERM");
    setTimeout(() => child.kill("SIGKILL"), 5000).unref();
  }, timeLimitMs);
  const exitCode = await new Promise(resolve => child.on("close", resolve));
  clearTimeout(timer);

  const replacements = [
    [cwd, "<WORKSPACE>"],
    [path.dirname(cwd), "<EXPERIMENT_ROOT>"],
    [os.homedir(), "<HOME>"]
  ];
  const sanitized = sanitize(stdout, replacements);
  const events = sanitized.split("\n").filter(Boolean).flatMap(line => {
    try { return [JSON.parse(line)]; } catch { return []; }
  });

  return {
    exitCode,
    timedOut,
    duration_ms: Date.now() - startedAt,
    stdout: sanitized,
    stderr: sanitize(stderr, replacements),
    metrics: summarizeEvents(events)
  };
}

function summarizeEvents(events) {
  const serialized = JSON.stringify(events);
  const completed = [...events].reverse().find(event => event.type === "turn.completed");
  const usage = completed?.usage ?? completed?.turn?.usage ?? {};
  return {
    event_count: events.length,
    tool_calls: events.filter(event => event.type === "item.started" && event.item?.type === "command_execution").length,
    agent_messages: events.filter(event => event.item?.type === "agent_message").length,
    collaboration_tool_calls: events.filter(event => event.item?.type === "collab_tool_call").length,
    collaboration_waits: events.filter(event => event.item?.type === "collab_tool_call" && event.item?.tool === "wait").length,
    subagent_mentions: (serialized.match(/子 Agent|subagent|spawn_agent|spawned_agent|collaboration/gi) ?? []).length,
    input_tokens: usage.input_tokens ?? null,
    cached_input_tokens: usage.cached_input_tokens ?? null,
    output_tokens: usage.output_tokens ?? null
  };
}

export function collectGitEvidence(cwd) {
  const diff = run("git", ["diff", "--no-ext-diff"], { cwd });
  const numstat = run("git", ["diff", "--numstat"], { cwd }).stdout.trim();
  const status = run("git", ["status", "--short"], { cwd }).stdout.trim();
  return { diff: diff.stdout, numstat, status };
}

export function writeEvidence(directory, name, runResult, extra) {
  fs.mkdirSync(directory, { recursive: true });
  fs.writeFileSync(path.join(directory, `${name}.jsonl`), runResult.stdout);
  fs.writeFileSync(path.join(directory, `${name}.stderr.txt`), runResult.stderr);
  fs.writeFileSync(path.join(directory, `${name}.diff`), extra.git.diff);
  fs.writeFileSync(path.join(directory, `${name}.summary.json`), `${JSON.stringify({
    ...extra.summary,
    exit_code: runResult.exitCode,
    timed_out: runResult.timedOut,
    duration_ms: runResult.duration_ms,
    metrics: runResult.metrics,
    git: { numstat: extra.git.numstat, status: extra.git.status }
  }, null, 2)}\n`);
}

export function safeRemoveRunRoot(root, prefix, base = os.tmpdir()) {
  const expectedBase = path.resolve(base);
  if (!path.basename(root).startsWith(prefix) || path.dirname(path.resolve(root)) !== expectedBase) {
    throw new Error(`refusing to remove unexpected experiment root: ${root}`);
  }
  fs.rmSync(root, { recursive: true });
}
