#!/usr/bin/env node
// PostToolUse(Agent|Task|SendMessage) — deterministic review-stamp writer.
// When a completed subagent call is the `reviewer` AND its final message contains
// the exact marker `REVIEW: PASS`, write .claude/review-stamp.json pinned to the
// CURRENT git HEAD. The safety gate refuses `git push` unless a PASS stamp matches
// HEAD — so no marker → no stamp → push blocked (fail closed). A `REVIEW: FAIL`
// deletes any existing stamp so a stale PASS at the same HEAD cannot outlive a
// failed re-review. All errors → exit 0 silently (a stamping failure only means
// the push stays blocked — the safe direction).
import { readFileSync, writeFileSync, unlinkSync } from "node:fs";
import { execSync } from "node:child_process";
import { resolve } from "node:path";

try {
  const payload = JSON.parse(readFileSync(0, "utf8") || "{}");
  const tool = payload.tool_name;
  if (tool !== "Agent" && tool !== "Task" && tool !== "SendMessage") process.exit(0);

  const input = payload.tool_input ?? {};
  const isReviewer = ["subagent_type", "agent_name", "agent", "name", "recipient"].some(
    (k) => input[k] === "reviewer"
  );
  if (!isReviewer) process.exit(0);

  const text = JSON.stringify(payload.tool_response ?? "");
  const pass = /REVIEW:\s*PASS/.test(text) && !/REVIEW:\s*FAIL/.test(text);
  const cwd = payload.cwd ? String(payload.cwd) : process.cwd();
  const stampPath = resolve(cwd, ".claude/review-stamp.json");

  if (!pass) {
    if (/REVIEW:\s*FAIL/.test(text)) {
      try {
        unlinkSync(stampPath);
      } catch {}
    }
    process.exit(0); // no PASS marker → no stamp → push stays blocked
  }

  const sha = execSync("git rev-parse HEAD", {
    cwd,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  }).trim();
  writeFileSync(
    stampPath,
    JSON.stringify(
      { sha, verdict: "PASS", at: new Date().toISOString(), via: "reviewer-subagent" },
      null,
      2
    )
  );
} catch {
  // silent — see header
}
process.exit(0);
