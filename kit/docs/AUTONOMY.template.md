# AUTONOMY.md — the autonomy ladder

> The contract for reduced-human-in-the-loop operation. Documentation only: nothing here
> changes behavior by existing — a gate relaxes only when a future session presents the
> evidence named below AND the human approves it in that session. Append-only in spirit:
> relaxations are recorded here with a date, never silently.

## Threat model (read this before touching any gate)
The gates below defend against **forgetting and drift**, not against an adversarial
agent. Record every known consequence of that scoping deliberately, so nobody mistakes
a prompt-enforced promise for a hard guarantee. Known accepted weaknesses today:
- The manual stamp CLI (`.claude/hooks/stamp-review.mjs`) can mint a review stamp
  without a review. Acceptable during bootstrap; hardening rung scheduled below.
- The reviewer agent's read-only-git constraint is **prompt-enforced, not deterministic**
  (its destructive commands are still caught by the safety gate, but "read-only" itself
  is a promise, not a mechanism).

## The gates, today → relaxation evidence → floor

| # | Gate (today) | Evidence that would justify relaxing | NEVER-relax floor |
|---|---|---|---|
| 1 | **Plan approval before execution** — step file authored first; human approves before any file is touched. | ≥«N» consecutive steps where executed work matched the approved plan with zero scope corrections → pre-approved execution for chore-lane-sized steps only. | Steps touching «schema, auth, decision records, core boundary» always get plan approval. |
| 2 | **Per-file review-in-chat** — the human reviews each file before it's written. | The reviewer agent catching real issues across ≥«N» sessions with zero human-caught misses it missed → **two-tier review**: batch/lighter for «tests/UI/content», full-gate for the load-bearing set. The streak is counted in the append-only `docs/REVIEWER-LOG.md` (the evidence source that outlives STATE compaction), NOT from memory. The tier design may be adopted on paper before the bar is met; the batch tier stays INACTIVE until the log shows the streak AND the human activates it in a session. | «Schema, migrations, ADRs, auth, core, gate-critical hooks» stay full-gate. |
| 3 | **Human OK before push** — agent holds at end of session. | A long green streak (CI + reviewer PASS + no post-push reverts across ≥«N» pushes) → agent may push docs-only commits after reviewer PASS. | **Push of anything non-docs always requires human OK. Never relax.** |
| 4 | **Human OK before prod-touching ops** (migrations against real envs, secrets, deploy config). | None foreseeable — revisit only with a staging environment that makes mistakes cheap. | **Always human. Never relax.** |
| 5 | **Safety-gate blocks** (`.claude/hooks/gate-rules.mjs`). | Never. Patterns may be *added*; a pattern is removed only if it proves a false-positive source, with the removal test-committed. | **The gate itself and its fail-closed direction. Never relax.** |
| 6 | **Review-stamp requirement** — `git push` blocked unless the reviewer's PASS stamp matches HEAD (fail closed). | n/a — this gate EARNS the other relaxations; weakening it removes the evidence source. | **Fail-closed direction never flips. Decision records stay append-only regardless of any rung.** |

## Evaluation lanes (not a gate — recorded so the boundary is never blurred)
If your project has a UI, consider a separate **Design Evaluator** lane for UI-bearing steps: an
agent that scores design quality against a written rubric so the generator can iterate within a
session. It is **non-gating** — the design score NEVER feeds the push stamp. Only the `reviewer`'s
correctness `REVIEW: PASS` gates `git push` (gate #6). Keep these decoupled: a future session must
not wire a design score into the stamp. (Build the evaluator + its rubric at your first real UI step,
from real components — not speculatively.)

## Scheduled hardening rungs (tighten, not relax)
1. **Stamp CLI becomes human-run only.** Today `stamp-review.mjs` demands only a reason
   string, which the agent itself could supply. Rung: restrict it to human invocation
   (or an interactive confirm a non-interactive shell cannot answer). Trigger: the first
   successfully stamped push with no manual CLI involved — after that the CLI has zero
   remaining use cases and is pure attack surface.
2. **Reviewer command allowlist.** If the harness ever supports deterministic per-agent
   command scoping (allow only `git diff/log/show/status`), adopt it and delete the
   prompt-enforced caveat above.

## How a future session uses this file
Present the evidence for the specific rung, get the human's explicit approval in that
session, record the relaxation here with the date and the evidence cited, then update
CLAUDE.md if the operating rules change. No gate ever relaxes implicitly, retroactively,
or in bulk.

## Relaxation log (append-only)
- «date» — «gate #» — «what changed» — «evidence cited» — «approved by».
