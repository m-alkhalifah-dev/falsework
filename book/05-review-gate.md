# 05 · The review gate: no pass, no push

The safety gate blocks what must never run. The review gate blocks something subtler:
**pushing work nobody reviewed.** Its design goal is fail-closed *by construction* — not
"the agent should request review before pushing" but "a push without a passing review is
mechanically impossible."

## The three parts

**1. The reviewer subagent.** A separate agent definition (`kit/.claude/agents/reviewer.md`)
whose only job is reviewing the session's pending work against the project's written
rules: the operating-rules invariants and never-do list, the scope boundary, the locked
ADRs, and right-layer test coverage. Its design choices are all load-bearing:

- **Read-only.** Tool allowlist of Read/Grep/Glob/Bash — no write, no edit, no
  sub-spawning. Reviewers that can modify things aren't reviewers.
- **It scopes its own review.** It has shell access precisely so it can run `git status`
  and `git diff HEAD` itself. A reviewer that must trust the reviewee to hand it the
  diff is reviewing a press release. (Its shell commands pass through the same safety
  gate as everyone else's — hooks fire inside subagents.)
- **Honest caveat:** "read-only" here is prompt-enforced, not deterministic — the
  allowlist keeps Write/Edit out, but Bash could write. Under this method's threat model
  (anti-forgetting, not anti-adversarial) that is acceptable and *recorded as such* in
  the autonomy ladder, so nobody mistakes it for a hard guarantee.
- **Model pinned, and pinned high.** Review is judgment-dense, runs once per push, and a
  miss is expensive — the exact profile that justifies the strongest model you have
  ([chapter 07](07-model-routing.md)). Pinned explicitly in the agent definition, never
  inherited from whatever the session happens to run.
- **A strict verdict protocol.** The final message ends with exactly `REVIEW: PASS` or
  `REVIEW: FAIL — <numbered findings>`. The marker is machine-parsed, so the agent
  definition treats emitting it like signing a name — including the rule that the PASS
  marker appears *nowhere* except as a genuine final verdict (when discussing the
  protocol, the colon is dropped). Non-blocking judgment calls go in a notes section
  before the verdict — never inflated into a FAIL, never omitted.

**2. The stamp writer** — a post-tool-use hook that fires when a subagent call
completes. If the completed agent is the reviewer *and* its final message contains the
PASS marker, the hook writes `.claude/review-stamp.json` (gitignored):
`{ sha: <current HEAD>, verdict: "PASS", at, via }`. No marker → no stamp. A FAIL
verdict *deletes* any existing stamp, so a stale PASS at the same HEAD cannot outlive a
failed re-review. Every error path exits silently — a stamping failure just means the
push stays blocked, which is the safe direction.

**3. The blocker** — inside the safety gate's rules: any `git push` is blocked unless a
stamp exists, is readable, says PASS, **and its SHA equals the current HEAD**. Missing
stamp, stale stamp, failed verdict, unresolvable HEAD — all block. Force-push stays
blocked regardless of any stamp.

## The emergent discipline: review runs LAST

Pinning the stamp to HEAD has a consequence that becomes the workflow: **any commit after
the review invalidates the stamp.** So the session order is fixed — finish the work, run
the wrap protocol, make the final commit, *then* run the reviewer, then push. A session
that commits "one more small fix" after the review is mechanically forced to re-review.
That is not an inconvenience; that is the gate working. The unreviewed-last-minute-fix is
precisely the commit that breaks things.

## Expected friction, priced in

- **The chatty reviewer.** A reviewer that paraphrases its verdict instead of emitting
  the exact marker fails to stamp → push blocked → re-run the reviewer. Annoying, never
  dangerous — the failure direction is the safe one. Expect occasional re-runs until the
  agent definition proves itself.
- **The manual escape hatch.** The kit includes a small CLI that writes a stamp by hand,
  for bootstrap (the stamp hook can't stamp in the very session that created it — the
  hook-snapshot constraint of [chapter 04](04-hooks.md)) and for recovery. It demands a
  reason string, prints loudly, and marks the stamp `via: manual-cli` so a hand-stamp is
  never mistaken for a review. It is also, honestly, a hole: an agent could run it. The
  ladder ([chapter 06](06-autonomy.md)) schedules its hardening — restrict it to
  human-run, or delete it — the moment the deterministic path has proven itself. Ship
  the hatch, schedule its closing, and record both: that is the pattern.

## Why not just "always review before pushing"?

Because that rule lives in prose, and prose loses to entropy ([chapter 00](00-why.md)).
The difference between "the agent is instructed to seek review" and "the push tool exits
2 without a HEAD-pinned stamp" is the difference between a norm and a mechanism. Norms
drift. Mechanisms drift only when someone edits them — and gate edits are test-covered
commits with their own review.
