import fs from "node:fs";
import path from "node:path";
import { repoRoot, run } from "./lib.mjs";

for (const project of ["terminal-access-boundaries", "one-vs-three-agents"]) {
  const fixture = path.join(repoRoot, "articles", project, "fixture");
  const result = run("npm", ["test"], { cwd: fixture });
  if (result.exitCode === 0) throw new Error(`${project}: frozen baseline unexpectedly passes`);
  if (!/fail/i.test(`${result.stdout}${result.stderr}`)) throw new Error(`${project}: baseline did not produce a test failure`);
}

for (const script of fs.readdirSync(path.join(repoRoot, "scripts")).filter(name => name.endsWith(".mjs"))) {
  const checked = run(process.execPath, ["--check", path.join(repoRoot, "scripts", script)]);
  if (checked.exitCode !== 0) throw new Error(`${script}: ${checked.stderr}`);
}

console.log("fixture baselines and runner syntax verified");
