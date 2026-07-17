#!/usr/bin/env node
// stamp-review.mjs — MANUAL review-stamp CLI. Human-run escape hatch ONLY.
//
// ⚠️  MATURITY WARNING — READ BEFORE KEEPING THIS FILE.
// The deterministic path is post-agent-review-stamp.mjs (fires when the reviewer
// subagent ends with the PASS marker). This CLI exists for exactly two moments:
// bootstrap (the stamp hook isn't in the very first session's hook snapshot yet)
// and recovery. It requires a reason and prints loudly — but nothing stops an
// agent from running it: it is a hole in the review gate, acceptable ONLY under
// the anti-forgetting threat model and ONLY temporarily. The autonomy ladder
// (docs/AUTONOMY.md, hardening rung #1) schedules its restriction the moment the
// deterministic path stamps its first real push — after that, restrict this to
// human invocation or delete it. Do not let the escape hatch become the door.
//
// Usage: node .claude/hooks/stamp-review.mjs "<why this manual stamp is justified>"
import { writeFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { resolve } from "node:path";

const reason = (process.argv[2] ?? "").trim();
if (!reason) {
  process.stderr.write(
    "stamp-review: REFUSED — a reason is required.\n" +
      'Usage: node .claude/hooks/stamp-review.mjs "<why this manual stamp is justified>"\n'
  );
  process.exit(1);
}

const sha = execSync("git rev-parse HEAD", { encoding: "utf8" }).trim();
const stamp = {
  sha,
  verdict: "PASS",
  at: new Date().toISOString(),
  via: "manual-cli",
  reason,
};
writeFileSync(resolve(process.cwd(), ".claude/review-stamp.json"), JSON.stringify(stamp, null, 2));
process.stdout.write(
  `🖐️  MANUAL review stamp written (via=manual-cli — NOT a reviewer verdict)\n` +
    `    sha:    ${sha}\n` +
    `    reason: ${reason}\n` +
    `    git push is now permitted at this HEAD only.\n`
);
