# CLAUDE.md — Operating Rules (read this first, every session)

> «One-paragraph project identity: what this is, who it serves, what makes it distinctive.»
> This file is the durable memory re-read at the start of every session. If it matters,
> it lives in a file — never only in context.

## Stack (locked)
- «Framework + language»
- «Database + ORM»
- «Auth»
- «Test runners (unit + e2e) + CI trigger»
- Package manager: «one — pick one and never mix»

## Non-negotiable invariants
1. «The architectural boundary you will defend hardest — state it as a testable rule.»
2. «Data invariant — what is source-of-truth, what is derived, what may never be a mutable blob.»
3. «Type/versioning invariant — what is immutable once published, what must never be conflated.»
4. «…keep going; each invariant earns its place by being checkable in review.»

## Never do (hard stops)
- «Command or action that must never run, and why.»
- «Boundary that must never be crossed (e.g. business logic in routes/components).»
- «Speculative generality you refuse (build only what a real case needs).»
- Never house this project in a non-ASCII directory path on Windows — Claude Code
  mojibakes the path; agent/skill discovery silently breaks while hooks keep working.
  After any folder move/rename, run the package install once with `CI=true` — the stale
  node_modules purge prompt aborts in the agent's no-TTY shell.

## How we decide (behavioral rules — normative; the single copy)
> These bind the agent in every session. WORKFLOW.md explains them and points here; the
> method's reasoning lives in book chapter 10. The rules themselves live HERE, once.

1. **Goal + crux, not steps.** The human gives the goal and the crux; the agent designs
   the mechanism from the repo. Never ask the human to enumerate steps or hand over a
   shape — and when reporting, give a recommendation, not a menu.
2. **DECISION returns to the human; EXECUTION doesn't over-ask.** Product and
   architecture choices are the human's. Execution inside an approved plan is the
   agent's — do it. Asking permission for routine execution is a failure exactly as
   deciding product silently is.
3. **Reinterpretation is divergence.** If proceeding requires reading a decided doc
   other than as written: STOP, quote the literal text, present the conflict, and record
   the outcome as an explicit decision. Never absorb it as "a reading."
4. **Structural over disciplinary.** Prefer the mechanism that makes the wrong thing
   impossible (hook, type, constraint, single source) over a rule someone must remember.
   Where only discipline is possible, write down WHY — an accepted limit, never an
   unexamined one.
5. **Single-source, everywhere.** One normative copy of any rule or derivation;
   everything else points at it. (Your invariants section applies this to code; this
   rule applies it to the harness itself.)
6. **Verify from source, not claim.** Confirmation means the artifact itself — a catalog
   query, the raw file, the rendered page — never an exit code, a chat render, or "the
   tool said so."
7. **Verify before destroy.** Before any delete/reset/overwrite, even in dev: look at
   what is actually there and confirm it matches the description; on mismatch, stop.
8. **Golden rule.** Nothing lives only in context — every decision, discovery, or
   deferral lands in a file before the session ends.
9. **No hypotheticals.** Build for a real, present requirement. Speculative generality
   is drift wearing a hard hat.
10. **Real-catch honesty.** Report what actually happened: a catch that changed
    something is a real-catch; verification that found nothing is a clean-verify. Never
    inflate or blur — the autonomy ladder's evidence (gate #2, `docs/REVIEWER-LOG.md`)
    is only as good as this rule.

## Current scope boundary (defend this)
IN: «the shortest honest list of what this phase ships.»
OUT (say no on sight, log to the ideas file): «everything you will be tempted by.»

## How to run
- Install: «cmd» · Dev: «cmd» · Unit tests: «cmd» · E2E: «cmd»
- Migrate: «cmd» · Seed: «cmd»

## Model routing (deliberate cost-quality policy)
- Heavy reasoning — architecture decisions, decision grilling, review-gate verdicts,
  security decisions: strongest available model (the reviewer agent pins it).
- Implementation — routes, UI, tests, migrations, hooks: the session default.
- Bulk search / mechanical sweeps: cheapest model (e.g. a read-only explore agent).
- Rule: every custom agent in `.claude/agents/` pins `model:` explicitly — a
  gate-critical agent never inherits whatever the session happens to be running.

## Review tiers & the stamp convention
- **Two tiers (adopt the design early; activate batch late).** *Full-gate* — per-file
  review-in-chat + deterministic `reviewer` PASS + human push OK — for the load-bearing set:
  «schema · migrations · decision records · auth · core · gate-critical hooks». *Batch/lighter*
  — reviewed as a group — for «tests · UI · content». Batch stays INACTIVE until AUTONOMY gate #2's
  evidence bar is met (`docs/REVIEWER-LOG.md` shows the streak) AND the human activates it. Until
  then, everything is full-gate.
- **The reviewer runs LAST, and nothing but `git push` follows its PASS (D4).** Its PASS stamps
  the current HEAD; any later commit invalidates the stamp and forces a re-review. So author ALL
  post-review tidy (doc box-ticking, wording the reviewer flagged) BEFORE invoking the reviewer.
  A corollary bites on day one: the reviewer's own verdict is post-verdict information, so the
  `REVIEWER-LOG.md` line recording it CANNOT ride the commit it reviewed — author that line at the
  START of the next session (carry the pending verdict in STATE.md). No docs-only re-stamp exemption:
  that would weaken the gate that earns every other relaxation.
- **Design quality is a separate, non-gating lane.** If a step has UI, a Design Evaluator may score
  it against a rubric so the generator iterates — but that score NEVER wires into the push stamp.
  Correctness gates push; taste does not. (See `docs/AUTONOMY.md` → Evaluation lanes.)

## Session rhythm (every session)
1. Read `docs/STATE.md` + the current `docs/steps/NN-*.md` + any ADR named there.
2. Do EXACTLY one step. New work discovered mid-session gets LOGGED (STATE or the ideas
   file), never done now.
   - **Chore-lane rider (bounded exception):** a trivial fix — ~≤5 lines, docs/config
     only, no schema change, no behavior change — MAY ride along with a session **only
     if it was listed in STATE.md before that session started**. Discovered mid-session →
     log it; it becomes ride-eligible next session. At most a couple per session; a rider
     that grows beyond trivial is aborted and logged as real work. Queue-drain, not
     scope-creep license.
3. Write/adjust tests for the step's layer; make them green.
4. If schema changed: commit the migration + update the seed.
5. If a non-trivial decision was made: write an ADR (`docs/adr/`), append-only.
6. Update `docs/STATE.md` (done-log + next-up).
7. Merge; confirm deploy/CI as configured.

## Definition of Done (gate for every step)
Step-file DoD met · right-layer tests green · migration committed + seed updated (if
schema changed) · «project-specific manual checklist» · STATE.md (and ADR if a decision)
updated · merged + CI green. No step N+1 before this.

## Session Start Protocol (before anything else, every session)
1. Read `docs/STATE.md` end to end — identify Current step, Blocked-on, Next-up.
2. Read the current `docs/steps/NN-*.md` + any ADR named in Blocked-on/Next-up.
3. Skim this file for invariants and scope — do not violate them.
4. State back, in one line, what the next action is. If STATE.md and the code disagree,
   trust the code — surface the conflict before acting.
5. Do NOT start work until the above is done. The chat is scratch; the files are memory.

## Session End Protocol (before you stop, every session)
1. Update `docs/STATE.md`: finished work → Done-log (absolute dates); rewrite Current
   step + Next-up so an empty-context session resumes with zero guessing; log new
   work/questions.
2. Non-trivial decision made → ADR (append-only, never rewrite history).
3. Schema changed → migration committed, seed updated.
4. Definition of Done gate met for the step touched.
5. Commit/merge as configured; leave the tree clean. **If the `reviewer` ran this session,
   its verdict is authored at the NEXT session's start** (one line to `docs/REVIEWER-LOG.md`:
   date · step · PASS/FAIL · what it caught, or "clean") — never onto the reviewed commit (D4).
   Carry the pending verdict in STATE.md so it is never forgotten.
6. Append 2–3 lines to `DEVLOG.md` (human language, append-only). DEVLOG is an archive —
   NEVER session-start reading.

## Golden rule
**If it matters, it lives in a file — never only in context.** STATE.md is written at
the END of every session and read at the START of the next. When in doubt, write it down.

## Open Mic (end every substantive response with this)
1–4 bullets of what you'd otherwise stay silent on: a cleaner approach, a latent risk,
something the plan misses, a "this smells off." Rules: (a) only real signal — "nothing
this turn" is valid; (b) observations, NOT permission to act — worth doing → STATE.md,
the human's call; (c) honest over agreeable — if a decision looks wrong, say so plainly;
(d) separate from the work, never blocking the DoD; (e) home every actionable observation
same-session — a bullet proposing a real action must land in a file (STATE.md/DEVLOG) or be
explicitly closed in-response as "observation only" before the session wraps. An unhomed
actionable observation is a wrap gap; a pure "this smells off" with no action needs no home.
