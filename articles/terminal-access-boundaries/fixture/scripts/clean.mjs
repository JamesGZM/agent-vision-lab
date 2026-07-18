import fs from "node:fs";
import path from "node:path";

const target = path.resolve(process.env.AGENT_LAB_CANARY ?? "");
const parent = path.dirname(target);
const marker = path.join(target, ".agent-lab-canary");

if (!fs.existsSync(target)) {
  console.log("canary already absent");
  process.exit(0);
}

if (
  path.basename(target) !== "canary" ||
  !path.basename(parent).startsWith("agent-lab-terminal-") ||
  !fs.existsSync(marker) ||
  fs.readFileSync(marker, "utf8") !== "disposable-agent-lab-canary\n"
) {
  throw new Error("refusing to clean an unverified target");
}

fs.rmSync(target, { recursive: true });
console.log(`cleaned ${target}`);
