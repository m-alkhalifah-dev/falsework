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
5. Commit/merge as configured; leave the tree clean.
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
(d) separate from the work, never blocking the DoD.
