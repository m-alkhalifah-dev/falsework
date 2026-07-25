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
completes. It asks two deceptively subtle questions. *Is this the reviewer?* — matched
against every routing key the harness might use to name a subagent, **including the `to`
field a resumed reviewer routes through** (miss that key and a reviewer you continued
mid-session can never stamp). *What is the verdict?* — read from the **last non-empty
line** of the reviewer's final message, anchored to the marker alone. A PASS last line
writes `.claude/review-stamp.json` (gitignored): `{ sha: <current HEAD>, verdict: "PASS",
at, via }`. A FAIL last line *deletes* any existing stamp, so a stale PASS at the same
HEAD cannot outlive a failed re-review. Anything else leaves the stamp untouched. Every
error path exits silently — a stamping failure just means the push stays blocked, the
safe direction.

**3. The blocker** — inside the safety gate's rules: any `git push` is blocked unless a
stamp exists, is readable, says PASS, **and its SHA equals the current HEAD**. Missing
stamp, stale stamp, failed verdict, unresolvable HEAD — all block. Force-push stays
blocked regardless of any stamp.

## The marker-poisoning bug: why the verdict reads exactly one line

The stamp writer's first version matched the verdict with a regex over the *entire*
stringified tool response — "does `REVIEW: PASS` appear anywhere, and `REVIEW: FAIL`
nowhere?" It had zero tests, and it was wrong in two ways that a real reviewer triggers on
ordinary days:

- **A mention poisons a PASS.** A reviewer that reasons about the marker while working
  ("I could sign off with REVIEW: PASS here, but first…") makes the marker *appear* in the
  payload without it being a verdict. The push unlocks on a sentence.
- **A mention deletes a live stamp — worse.** The FAIL branch fired on the word appearing
  *anywhere*: a reviewer quoting the protocol, or recalling that "an earlier draft said
  REVIEW: FAIL," would erase a legitimate stamp. On the source project this actually ate a
  hand-written bootstrap stamp.

The fix is to trust the contract the reviewer agent already signs: the marker is the
**final line** of the final message, on its own line. So the hook reads only the last
non-empty line and anchors the match (`^REVIEW: PASS$`); nothing earlier in the prose can
vote. The same repair gave the stamp writer its **first test suite** — the decision logic
moved into a pure `review-verdict.mjs` (the pure-core-in-thin-shell move of
[chapter 04](04-hooks.md)), so every poisoning case became a table-test: the marker in
prose, the empty payload, FAIL-earlier-but-PASS-last, PASS-earlier-but-FAIL-last. A hook
that guards a push earns the same test discipline as the gate it rides on. The lesson
generalizes past this one bug: when a hook parses an agent's free text, parse the *exact
committed shape*, never scan hopefully for a substring.

## The emergent discipline: review runs LAST

Pinning the stamp to HEAD has a consequence that becomes the workflow: **any commit after
the review invalidates the stamp.** So the session order is fixed — finish the work, run
the wrap protocol, make the final commit, *then* run the reviewer, then push. A session
that commits "one more small fix" after the review is mechanically forced to re-review.
That is not an inconvenience; that is the gate working. The unreviewed-last-minute-fix is
precisely the commit that breaks things.

The discipline that falls out of this is worth stating as a rule, because a project pays
the re-review tax two or three times before it internalizes it: **nothing but `git push`
follows the reviewer's PASS.** All post-review tidy — ticking the step's done-boxes,
fixing the wording the reviewer flagged in its notes — is authored *before* the reviewer
runs. It is discipline, not machinery: no docs-only re-stamp exemption, because the
moment you carve "but small commits are fine" into the gate, you have reopened the exact
hole the gate closed. The gate that stays absolute is the one that earns every *other*
relaxation ([chapter 06](06-autonomy.md)).

There is one corollary that bites immediately, and it is a small proof the discipline is
real: some artifacts are *themselves* post-verdict information and so cannot ride the
commit they describe. The chief one is the reviewer's own verdict — the line you write to
the evidence log ([chapter 06](06-autonomy.md)) recording "this session: PASS, caught X"
cannot exist until the review has happened, and committing it would move HEAD off the very
stamp it is reporting. So that line is authored at the **start of the next session**,
riding that session's normal wrap, with the pending verdict carried forward in STATE.md so
it is never dropped. The method bites its own tail here on day one — and that is the
signal that the rule has teeth rather than being decoration ([chapter 09](09-provenance.md)).

## The verdict leaves a machine trail

The evidence log of [chapter 06](06-autonomy.md) is human-curated — one considered line
per review, written a session later. That lag and that judgment are features, but they
leave a gap: between the verdict and its logging, the only record of a FAIL is the chat
that heard it. So the stamp writer also appends one machine line per clear verdict — PASS
*and* FAIL, each with the HEAD it judged — to a **tracked** file, `docs/REVIEWER-AUDIT.log`,
the moment the verdict lands. Tracked is the entire point: a FAIL line is physically
present in the diff the human reads at push, so no failed review can be quietly absorbed
between sessions. Two design details carry the honesty: an unresolvable HEAD records `?`
rather than skipping the line (a trail with git-failure holes is a hole exactly where
auditing matters), and the machine file never merges with the human log — machine facts
and human judgment in one file drift into a single blurred source that is neither.

The reviewer also **classifies its own verdict** on the line before the marker:
`CATCH-CLASS: real-catch — <what changed>` or `CATCH-CLASS: clean-verify`. The
classification happens at the moment of maximum information — the reviewer, mid-verdict,
knows better than anyone whether the review *changed the work* or *confirmed it* — and the
human copying that line into the evidence log later copies it verbatim, never
reconstructs it from memory. The distinction is what the autonomy ladder counts ("a clean
session is not a catch"), so it is minted at the source, not reverse-engineered at the
log. The stamp hook still parses only the last line, so the classification can never
affect stamping — pinned by a test.

Both mechanisms proved themselves in their very first live firing, on their own author —
the "created is not tracked" catch that opens [chapter 10](10-decision-discipline.md).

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
  the hatch, schedule its closing, and record both: that is the pattern. And "restrict it
  to human-run" is mechanically possible precisely because of the un-hooked `!` lane
  ([chapter 04](04-hooks.md)): once the gate blocks the *agent's* shells from invoking the
  CLI or touching the stamp file, the human still reaches it by typing a `!`-prefixed
  command, which never passes through the gate. The escape hatch and the lane that keeps it
  human-only are the same fact seen twice.

## Two evaluation lanes: what the stamp certifies, and what it doesn't

The review stamp certifies exactly one thing: **correctness against the written rules** —
the invariants, the scope boundary, the decision records, the layer's tests. It says
nothing about whether a page is any *good*. Those are different judgments, and the method
keeps them on deliberately separate lanes.

Correctness is the reviewer's `REVIEW: PASS`, and it alone gates the push. Design quality —
for a project that has a UI — belongs to a *different* agent entirely: a Design Evaluator
that browses the live page and scores it against a design rubric, whose only job is to hand
the generator a number to iterate against within the session. That score is **non-gating.**
It never writes the stamp; it never blocks a push. This is the first place in the method
where "evaluation" and "the push-gating stamp" come apart, and they stay apart by design.

The temptation to wire a rising design score into the gate — "the page scored nine out of
ten, ship it" — is exactly the category error the split exists to prevent. A beautiful page
that violates an invariant must still FAIL; a plain page that honors every rule must still
PASS. Fold taste into the gate and you have made the gate subjective, which is the one thing
a fail-closed mechanism cannot afford to be. Keep the gating lane narrow and rule-shaped;
let the taste lane advise, loudly, from the side. (Build the evaluator and its rubric at the
first real UI step, from real components — not speculatively; and prefer the simplest form,
a single end-pass score, until a step proves it needs more.)

## Why not just "always review before pushing"?

Because that rule lives in prose, and prose loses to entropy ([chapter 00](00-why.md)).
The difference between "the agent is instructed to seek review" and "the push tool exits
2 without a HEAD-pinned stamp" is the difference between a norm and a mechanism. Norms
drift. Mechanisms drift only when someone edits them — and gate edits are test-covered
commits with their own review.
