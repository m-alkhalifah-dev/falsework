# 02 · One step per session

A session does **exactly one step**. Not "one feature," not "as much as fits" — one
pre-written, pre-approved step with a testable completion gate. This is the method's unit
of work, and most of its discipline hangs off it.

## Why one step

- **Sessions end unpredictably.** Context fills, humans leave, laptops sleep. A session
  scoped to one step is interruptible: either the step's Definition of Done is met and
  recorded, or the step is cleanly "in progress" in STATE. A session scoped to "make
  progress" leaves an unrecorded frontier every time.
- **Scope creep is the agent's default failure.** An agent that discovers adjacent work
  will do adjacent work unless the method gives it somewhere cheaper to put it. The rule
  "log it, don't do it" only works if logging is a first-class act (STATE's Next-up or
  Deferred), and only sticks if the step boundary is hard.
- **Review is tractable.** One step produces one reviewable diff against one written
  contract. "What the session did" and "what the step said" are mechanically comparable —
  which is what makes the review gate of [chapter 05](05-review-gate.md) meaningful.

## The step file is a contract

Each step lives in `docs/steps/NN-name.md`, written **before** the session that executes
it, and approved by the human before any file is touched. The kit ships a template; the
load-bearing parts are:

- **Goal** — one sentence: what this step proves or produces.
- **Scope guard** — what this step deliberately does *not* touch.
- **Definition of Done** — a checklist of testable conditions. Not "auth works" but
  "sign-in against the deployed preview succeeds once, manually." The DoD always includes:
  right-layer tests green, STATE updated, decision record written if a decision was made.
- **Test plan** — which layer (pure unit / integration / e2e / manual checklist) and what
  exactly is asserted.
- **Notes / out-of-scope** — the pre-declared dumping ground for discoveries.

A step file that survives contact with the session unchanged is the norm, not the
exception. When execution genuinely diverges from the contract, that divergence is
recorded in the step file — the contract is amended in daylight, not ignored.

## Definition of Done is a gate, not a vibe

No step N+1 before step N's DoD is fully met. The gate is what prevents the most
corrosive drift of all: a project where "done" quietly means "mostly done" and every
step starts by finishing the last one. If a DoD item can't be met this session, the step
is *not done* — STATE says so, and the next session finishes it.

## The chore-lane rider rule

The one-step rule needs a pressure valve, or trivial fixes queue forever behind real work.
The valve is deliberately narrow:

> A trivial fix — roughly ≤5 lines, docs or config only, no schema change, no behavior
> change — MAY ride along with any session **only if it was listed in STATE.md before
> that session started.**

The "listed first" condition is the entire point. A trivial fix discovered mid-session is
never done silently in that session — it gets logged, and becomes ride-eligible from the
next session on. This makes the rider lane a **queue-drain, not a scope-creep license**:
nothing can enter the lane and exit it in the same session, so the lane cannot be used to
smuggle work past the step boundary.

Two more guards: at most a couple of riders per session, and if a rider grows beyond
trivial mid-edit, abort it and log it as real work. Anything that changes behavior —
including changes to the enforcement hooks themselves — is never rider-eligible; it gets
its own step with its own tests.

## Discovered work has exactly one destination

Mid-step, the agent will find bugs, smells, missing tests, better designs. Every one of
them goes to STATE.md — Next-up if it's scheduled, Deferred with a re-activation trigger
if it's not — or to the project's ideas file if it's a feature. **None of them get done
now.** This sounds bureaucratic until you watch it work: the queue becomes the project's
actual backlog, triaged at phase boundaries ([chapter 08](08-cadence.md)), and sessions
stay the size that reviews, tests, and attention spans can actually cover.
