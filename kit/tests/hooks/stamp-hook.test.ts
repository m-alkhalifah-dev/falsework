// Committed test set for the reviewer-PASS stamp hook's pure core
// (.claude/hooks/review-verdict.mjs). The stamp hook shipped its first version with ZERO
// tests, which is exactly why a marker-poisoning + stamp-deletion bug stayed invisible: a
// naive regex over the whole tool_response let any *mention* of the marker flip the verdict,
// and its FAIL branch deleted a live stamp. Pure module — no hooks fire, no I/O (the
// wrapper's fs/git side effects are proven by a live end-to-end probe, matching the
// safety-gate wrapper's untested-shell precedent).
import { describe, expect, it } from "vitest";
import {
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
];

describe("classifyVerdict — last non-empty line, anchored", () => {
  for (const c of cases) {
    it(c.name, () => {
      expect(classifyVerdict(c.response)).toBe(c.expect);
    });
  }
});
