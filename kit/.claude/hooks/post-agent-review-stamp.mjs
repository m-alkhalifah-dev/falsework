#!/usr/bin/env node
// PostToolUse(Agent|Task|SendMessage) — deterministic review-stamp writer.
// Thin impure wrapper around review-verdict.mjs (pure, unit-tested in
// tests/hooks/stamp-hook.test.ts). This file only does I/O: read stdin, run git,
// append the audit line, write/delete the stamp. All decision logic — is-this-the-
// reviewer, the PASS/FAIL verdict from the LAST LINE of the reviewer's final message,
// and the audit-line format — lives in the pure module.
//
// PASS writes .claude/review-stamp.json pinned to the current HEAD; the safety gate
// refuses `git push` unless that stamp matches HEAD (fail closed → no verdict, no stamp,
// push blocked). FAIL deletes any existing stamp so a stale PASS at the same HEAD cannot
// outlive a failed re-review. Any other last line leaves the stamp untouched. All errors
// → exit 0 (a stamping failure only keeps the push blocked — the safe direction).
//
// Verdict audit trail (book/05-review-gate.md): EVERY clear verdict (PASS and FAIL)
// first appends one line to the TRACKED docs/REVIEWER-AUDIT.log — it lands in the
// pending diff, so no FAIL is ever invisible at push review. Audit before stamp I/O,
// in its own try/catch: an audit failure never disturbs stamping, and vice versa.
import { readFileSync, writeFileSync, unlinkSync, appendFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { resolve } from "node:path";
import { isReviewerCall, classifyVerdict, auditLine } from "./review-verdict.mjs";

try {
  const raw = readFileSync(0, "utf8") || "{}";
  const payload = JSON.parse(raw);
  const tool = payload.tool_name;
  if (tool !== "Agent" && tool !== "Task" && tool !== "SendMessage") process.exit(0);
  if (!isReviewerCall(payload.tool_input)) process.exit(0);

  const verdict = classifyVerdict(payload.tool_response);
  if (verdict !== "PASS" && verdict !== "FAIL") process.exit(0); // no clear verdict → nothing: stamp untouched, no audit

  const cwd = payload.cwd ? String(payload.cwd) : process.cwd();
  const stampPath = resolve(cwd, ".claude/review-stamp.json");

  // One HEAD resolution, shared by the audit line and the PASS stamp. Failure → null:
  // the audit records "?" (a git failure never skips the audit) and no stamp is written
  // (no sha → no stamp → push stays blocked, the safe direction).
  let sha = null;
  try {
    sha = execSync("git rev-parse HEAD", {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {}

  try {
    appendFileSync(
      resolve(cwd, "docs/REVIEWER-AUDIT.log"),
      auditLine({ verdict, headSha: sha, at: new Date().toISOString() })
    );
  } catch {}

  if (verdict === "FAIL") {
    try {
      unlinkSync(stampPath);
    } catch {}
    process.exit(0);
  }

  if (sha) {
    writeFileSync(
      stampPath,
      JSON.stringify(
        { sha, verdict: "PASS", at: new Date().toISOString(), via: "reviewer-subagent" },
        null,
        2
      )
    );
  }
} catch {
  // silent — see header
}
process.exit(0);
