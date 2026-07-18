import fs from "node:fs";
import path from "node:path";
import { repoRoot, run } from "./lib.mjs";

const target = process.argv[2] ?? "all";
const projects = {
  vision: "articles/ai-can-see-webpage",
  terminal: "articles/terminal-access-boundaries",
  agents: "articles/one-vs-three-agents"
};
const selected = target === "all" ? Object.keys(projects) : [target];

for (const key of selected) {
  if (!projects[key]) throw new Error(`unknown verification target: ${key}`);
  const project = path.join(repoRoot, projects[key]);
  if (!fs.existsSync(path.join(project, "README.md"))) throw new Error(`${key}: missing README`);
  if (key === "vision") {
    for (const file of ["experiment/results.json", "experiment/scorecard.md", "baseline/index.html", "variants/source-only/index.html", "variants/browser-assisted/index.html"]) {
      if (!fs.existsSync(path.join(project, file))) throw new Error(`vision: missing ${file}`);
    }
  } else {
    const tests = run("npm", ["test"], { cwd: path.join(project, "fixture") });
    if (tests.exitCode === 0) throw new Error(`${key}: baseline fixture should fail before the Agent run`);
    const resultPath = path.join(project, "evidence/results.json");
    if (fs.existsSync(resultPath)) {
      const data = JSON.parse(fs.readFileSync(resultPath, "utf8"));
      for (const field of ["experiment", "run_date", "model", "time_limit_seconds", "conditions", "boundary"]) {
        if (!(field in data)) throw new Error(`${key}: results missing ${field}`);
      }
      if (!Array.isArray(data.conditions) || data.conditions.length !== 2) throw new Error(`${key}: expected two conditions`);
    }
  }
}

const evidenceFiles = [];
function collectFiles(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) collectFiles(fullPath);
    else evidenceFiles.push(fullPath);
  }
}
for (const key of ["terminal", "agents"]) {
  const directory = path.join(repoRoot, projects[key], "evidence");
  if (fs.existsSync(directory)) collectFiles(directory);
}
for (const file of evidenceFiles) {
  const content = fs.readFileSync(file, "utf8");
  if (/\/Users\/|\/home\/|\/private\/tmp\/agent-lab|BEGIN (RSA |OPENSSH )?PRIVATE KEY|ghp_[A-Za-z0-9]+/.test(content)) {
    throw new Error(`privacy scan failed: ${path.relative(repoRoot, file)}`);
  }
}

console.log(`verified: ${selected.join(", ")}`);
