#!/usr/bin/env node
// PreToolUse(Bash|PowerShell) SAFETY GATE — thin impure wrapper around gate-rules.mjs.
// All decision logic lives in gate-rules.mjs (pure, unit-tested); this file only does
// I/O: read stdin, resolve HEAD + review stamp when relevant, exit 0 (allow) / 2 (block).
//
// Fail-open on unparseable input (never wedge legitimate work); the git-push review
// check fails CLOSED inside gate-rules (unresolved HEAD / missing stamp → block).
import { readFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { resolve } from "node:path";
import { decide } from "./gate-rules.mjs";

let payload;
try {
  payload = JSON.parse(readStdin() || "{}");
} catch {
  process.exit(0); // can't parse → never interfere
}

const toolName = payload.tool_name;
if (toolName !== "Bash" && toolName !== "PowerShell") process.exit(0);

const command = String(payload.tool_input?.command ?? "");
const cwd = payload.cwd ? String(payload.cwd) : process.cwd();

// Resolve HEAD + stamp only when the command could be a push — keeps the hot path
// free of child-process spawns. Failures leave null → gate-rules blocks the push.
let headSha = null;
let stamp = null;
if (/\bpush\b/i.test(command)) {
  try {
    headSha = execSync("git rev-parse HEAD", {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {}
  try {
    stamp = JSON.parse(readFileSync(resolve(cwd, ".claude/review-stamp.json"), "utf8"));
  } catch {}
}

const verdict = decide({ toolName, command, cwd, headSha, stamp });
if (verdict.block) {
  process.stderr.write(
    `⛔ BLOCKED by safety hook: ${verdict.why}.\n` +
      `Command: ${command}\n` +
      `If this is genuinely intended, run it yourself in a terminal — the agent is not permitted to.\n`
  );
  process.exit(2);
}
process.exit(0);

function readStdin() {
  try {
    return readFileSync(0, "utf8");
  } catch {
    return "";
  }
}
