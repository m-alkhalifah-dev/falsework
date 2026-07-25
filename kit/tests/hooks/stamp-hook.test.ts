// Committed test set for the reviewer-PASS stamp hook's pure core
// (.claude/hooks/review-verdict.mjs). The stamp hook shipped its first version with ZERO
// tests, which is exactly why a marker-poisoning + stamp-deletion bug stayed invisible: a
// naive regex over the whole tool_response let any *mention* of the marker flip the verdict,
// and its FAIL branch deleted a live stamp. Pure module — no hooks fire, no I/O (the
// wrapper's fs/git side effects are proven by a live end-to-end probe, matching the
// safety-gate wrapper's untested-shell precedent).
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  auditLine,
  isReviewerCall,
  classifyVerdict,
  type Verdict,
} from "../../.claude/hooks/review-verdict.mjs";

describe("isReviewerCall — reviewer routing keys", () => {
  const yes: Array<[string, Record<string, unknown>]> = [
    ["subagent_type", { subagent_type: "reviewer" }],
    ["to (SendMessage — the resumed-reviewer regression)", { to: "reviewer" }],
    ["recipient", { recipient: "reviewer" }],
    ["name", { name: "reviewer" }],
    ["agent", { agent: "reviewer" }],
    ["agent_name", { agent_name: "reviewer" }],
  ];
  for (const [label, input] of yes) {
    it(`recognizes reviewer via ${label}`, () => {
      expect(isReviewerCall(input)).toBe(true);
    });
  }

  const no: Array<[string, Record<string, unknown> | null]> = [
    ["a different subagent", { subagent_type: "Explore" }],
    ["a different SendMessage recipient", { to: "planner" }],
    ["empty input", {}],
    ["null input", null],
  ];
  for (const [label, input] of no) {
    it(`does NOT recognize ${label}`, () => {
      expect(isReviewerCall(input)).toBe(false);
    });
  }
});

interface VCase {
  name: string;
  response: unknown;
  expect: Verdict;
}

const cases: VCase[] = [
  // --- PASS: the marker is the last non-empty line ---
  { name: "plain string, marker only", response: "REVIEW: PASS", expect: "PASS" },
  {
    name: "body then marker on last line",
    response: "Checked invariants and decision records.\nAll clear.\nREVIEW: PASS",
    expect: "PASS",
  },
  { name: "no space after colon", response: "REVIEW:PASS", expect: "PASS" },
  {
    name: "trailing blank lines after marker",
    response: "REVIEW: PASS\n\n   \n",
    expect: "PASS",
  },
  {
    name: "content-block array ending in the marker",
    response: [{ type: "text", text: "notes\nREVIEW: PASS" }],
    expect: "PASS",
  },
  {
    name: "object with .content block array",
    response: { content: [{ type: "text", text: "analysis\nREVIEW: PASS" }] },
    expect: "PASS",
  },
  {
    name: "object with bare .text",
    response: { text: "looks good\nREVIEW: PASS" },
    expect: "PASS",
  },

  // --- FAIL: the marker is the last non-empty line ---
  {
    name: "FAIL with inline findings on the last line",
    response: "Found issues.\nREVIEW: FAIL — 1. routes/handler.ts:42 puts decision logic in the shell",
    expect: "FAIL",
  },

  // --- null: the marker-poisoning regressions (NO whole-payload match) ---
  {
    name: "body mentions PASS marker but last line is prose",
    response: "The marker REVIEW: PASS unlocks push.\nI still need to verify one migration.",
    expect: null,
  },
  {
    name: "body mentions FAIL marker but last line is prose (the stamp-deleting bug)",
    response: "Earlier drafts said REVIEW: FAIL.\nEverything is fine now, checking one thing.",
    expect: null,
  },
  {
    name: "marker embedded in a sentence on the last line (not anchored)",
    response: "the marker is REVIEW: PASS by convention",
    expect: null,
  },
  { name: "empty string", response: "", expect: null },
  { name: "empty object", response: {}, expect: null },
  { name: "null response", response: null, expect: null },

  // --- last line wins over anything earlier ---
  {
    name: "FAIL earlier, PASS on the last line → PASS",
    response: "A prior pass said REVIEW: FAIL — foo.\nRe-reviewed clean.\nREVIEW: PASS",
    expect: "PASS",
  },
  {
    name: "PASS earlier, FAIL on the last line → FAIL",
    response: "I nearly wrote REVIEW: PASS.\nBut then:\nREVIEW: FAIL — 1. scope creep in the OUT list",
    expect: "FAIL",
  },

  // --- the CATCH-CLASS self-classification line (reviewer.md) sits immediately
  // --- BEFORE the verdict line and must never disturb last-line verdict parsing.
  {
    name: "CATCH-CLASS penultimate line does not disturb a PASS verdict",
    response: "Notes (non-blocking): none.\nCATCH-CLASS: clean-verify\nREVIEW: PASS",
    expect: "PASS",
  },
  {
    name: "CATCH-CLASS penultimate line does not disturb a FAIL verdict",
    response: "CATCH-CLASS: real-catch — caught X\nREVIEW: FAIL — 1. x.ts:1 rule violated",
    expect: "FAIL",
  },
];

describe("classifyVerdict — last non-empty line, anchored", () => {
  for (const c of cases) {
    it(c.name, () => {
      expect(classifyVerdict(c.response)).toBe(c.expect);
    });
  }
});

// ---------------------------------------------------------------------------
// The verdict audit trail (book/05 — "the verdict leaves a machine trail")
// ---------------------------------------------------------------------------

describe("auditLine — single-source docs/REVIEWER-AUDIT.log format", () => {
  it("PASS line", () =>
    expect(auditLine({ verdict: "PASS", headSha: "abc1234", at: "2026-01-01T12:00:00.000Z" })).toBe(
      "2026-01-01T12:00:00.000Z · PASS · HEAD abc1234\n"
    ));
  it("FAIL line", () =>
    expect(auditLine({ verdict: "FAIL", headSha: "abc1234", at: "2026-01-01T12:00:00.000Z" })).toBe(
      "2026-01-01T12:00:00.000Z · FAIL · HEAD abc1234\n"
    ));
  it("unresolvable HEAD → '?' — never skip the audit", () =>
    expect(auditLine({ verdict: "FAIL", headSha: null, at: "t" })).toBe("t · FAIL · HEAD ?\n"));
});

// One wrapper-level test — a deliberate, reasoned deviation from the untested-wrapper
// precedent: the audit path's entire value is the trail's existence, and it is testable
// with ZERO stamp-forgery surface. The forgery-safe probe pattern, BOTH guards at once:
// a FAIL payload AND a pointed-away cwd, so this test can never write a real stamp.
// (Never probe a stamp hook with a PASS-bearing payload against your real repo — a
// test that can mint a real stamp is itself the vulnerability.) The temp dir is
// `git init`ed with zero commits: rev-parse HEAD fails DETERMINISTICALLY (and the repo
// boundary stops any parent-directory walk-up), pinning the "?" audit path.
describe("wrapper FAIL-audit path (spawned with pointed-away cwd)", () => {
  const WRAPPER = fileURLToPath(
    new URL("../../.claude/hooks/post-agent-review-stamp.mjs", import.meta.url)
  );

  it("appends the FAIL audit line and writes NO stamp", () => {
    const tmp = mkdtempSync(join(tmpdir(), "stamp-audit-probe-"));
    try {
      mkdirSync(join(tmp, "docs"));
      execFileSync("git", ["init", "-q"], { cwd: tmp });
      const payload = JSON.stringify({
        tool_name: "Agent",
        tool_input: { subagent_type: "reviewer" },
        cwd: tmp,
        tool_response: "probe findings\nREVIEW: FAIL — 1. probe.ts:1 deliberate probe",
      });
      execFileSync(process.execPath, [WRAPPER], { input: payload }); // exit 0 or this throws
      const audit = readFileSync(join(tmp, "docs", "REVIEWER-AUDIT.log"), "utf8");
      expect(audit).toMatch(/^\S+ · FAIL · HEAD \?\n$/);
      expect(existsSync(join(tmp, ".claude", "review-stamp.json"))).toBe(false);
    } finally {
      rmSync(tmp, { recursive: true, force: true, maxRetries: 3 });
    }
  });
});
