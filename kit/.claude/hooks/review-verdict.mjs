// review-verdict.mjs — PURE decision core for the reviewer-PASS stamp hook.
// No I/O, no process.exit, no git, no fs: the wrapper (post-agent-review-stamp.mjs)
// owns stdin/git/fs. Tests import these directly (tests/hooks/stamp-hook.test.ts).
// Same input → same output. Mirrors the gate-rules.mjs / safety-gate.mjs split — your
// safety net earns the same pure-core-plus-thin-shell shape as your product code.
//
// Two jobs, both burned in by a real incident (see book/05-review-gate.md):
//  1) isReviewerCall(toolInput): does this completed PostToolUse call belong to the
//     `reviewer` subagent? Checks every routing key the harness might use, INCLUDING
//     SendMessage's `to` — a RESUMED reviewer routes via `to`, not subagent_type, so a
//     missing key meant a resumed reviewer could never stamp.
//  2) classifyVerdict(toolResponse): read ONLY the LAST non-empty line of the reviewer's
//     final message and match the verdict there. NEVER a regex over the whole payload —
//     that let any *mention* of a marker poison PASS detection, and its FAIL branch
//     DELETED a live stamp the moment the word "FAIL" appeared anywhere in the prose.

const REVIEWER = "reviewer";
const ROUTING_KEYS = ["subagent_type", "agent_name", "agent", "name", "recipient", "to"];

export function isReviewerCall(toolInput) {
  const input = toolInput ?? {};
  return ROUTING_KEYS.some((k) => input[k] === REVIEWER);
}

// Pull the reviewer's final message text out of whatever shape tool_response takes:
// a plain string; an array of content blocks ([{type:"text", text}, ...]); an object
// with .content (string OR block array) or a bare .text/.message/.result/.output/
// .response. Unknown object shapes fall back to gathering every nested string in order,
// so an unanticipated payload still surfaces the final line. Nothing found → ""
// (→ no verdict → no stamp → push stays blocked, the safe direction).
//
// NOTE on the fallback breadth: this walks several candidate shapes because the exact
// runtime payload shape is harness-dependent. Once you have captured YOUR harness's real
// reviewer tool_response as a fixture, prune the branches that don't apply and pin the
// one that does — a fixture-backed shape beats a defensive guess.
export function extractFinalText(toolResponse) {
  return collectText(toolResponse).trim();
}

function collectText(v) {
  if (v == null) return "";
  if (typeof v === "string") return v;
  if (Array.isArray(v)) return v.map(collectText).join("\n");
  if (typeof v === "object") {
    if ("content" in v && v.content != null) return collectText(v.content);
    for (const k of ["text", "message", "result", "output", "response"]) {
      if (typeof v[k] === "string") return v[k];
    }
    return Object.values(v).map(collectText).join("\n");
  }
  return "";
}

export function lastNonEmptyLine(text) {
  const lines = String(text).split(/\r?\n/);
  for (let i = lines.length - 1; i >= 0; i--) {
    const t = lines[i].trim();
    if (t) return t;
  }
  return "";
}

// "PASS" | "FAIL" | null. reviewer.md mandates the verdict marker be the FINAL line of
// the FINAL message, on its own line — so we anchor to that line only. A body that
// merely mentions a marker (or the em-dash findings of a prior draft) can no longer
// flip the verdict, and only a genuine FAIL last line triggers stamp deletion.
export function classifyVerdict(toolResponse) {
  const line = lastNonEmptyLine(extractFinalText(toolResponse));
  if (/^REVIEW:\s*PASS$/.test(line)) return "PASS";
  if (/^REVIEW:\s*FAIL\b/.test(line)) return "FAIL";
  return null;
}

// Audit-trail line for EVERY reviewer verdict (book/05-review-gate.md, "the verdict
// leaves a machine trail"). This template is the SINGLE source of the
// docs/REVIEWER-AUDIT.log format — the write side and any future read side derive from
// here, never from a second copy. The wrapper appends it for PASS AND FAIL — a FAIL must
// be as visible in the push diff as a PASS. null verdicts never audit. `headSha` null →
// "?" (an unresolvable HEAD never skips the audit — a trail with git-failure holes is a
// hole exactly where auditing matters). `at` is supplied by the wrapper (the clock is
// I/O; this module stays pure).
export function auditLine({ verdict, headSha, at }) {
  return `${at} · ${verdict} · HEAD ${headSha ?? "?"}\n`;
}
