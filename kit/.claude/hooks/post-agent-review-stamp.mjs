#!/usr/bin/env node
// PostToolUse(Agent|Task|SendMessage) — deterministic review-stamp writer.
// Thin impure wrapper around review-verdict.mjs (pure, unit-tested in
// tests/hooks/stamp-hook.test.ts). This file only does I/O: read stdin, run git,
// write/delete the stamp. All decision logic — is-this-the-reviewer, and the PASS/FAIL
// verdict from the LAST LINE of the reviewer's final message — lives in the pure module.
//
// PASS writes .claude/review-stamp.json pinned to the current HEAD; the safety gate
// refuses `git push` unless that stamp matches HEAD (fail closed → no verdict, no stamp,
// push blocked). FAIL deletes any existing stamp so a stale PASS at the same HEAD cannot
// outlive a failed re-review. Any other last line leaves the stamp untouched. All errors
// → exit 0 (a stamping failure only keeps the push blocked — the safe direction).
import { readFileSync, writeFileSync, unlinkSync } from "node:fs";
import { execSync } from "node:child_process";
import { resolve } from "node:path";
import { isReviewerCall, classifyVerdict } from "./review-verdict.mjs";

try {
  const payload = JSON.parse(readFileSync(0, "utf8") || "{}");
  const tool = payload.tool_name;
  if (tool !== "Agent" && tool !== "Task" && tool !== "SendMessage") process.exit(0);
  if (!isReviewerCall(payload.tool_input)) process.exit(0);

  const verdict = classifyVerdict(payload.tool_response);
  const cwd = payload.cwd ? String(payload.cwd) : process.cwd();
  const stampPath = resolve(cwd, ".claude/review-stamp.json");

  if (verdict === "FAIL") {
    try {
      unlinkSync(stampPath);
    } catch {}
    process.exit(0);
  }
  if (verdict !== "PASS") process.exit(0); // no clear verdict → stamp untouched, push stays blocked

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
