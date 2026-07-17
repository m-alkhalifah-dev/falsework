# 00 · Why this exists

## The failure mode

A coding agent is brilliant for four hours and then forgets everything. The context window
is the only place its understanding lives, and the context window is disposable: it fills
up, gets summarized, or simply ends with the session. The next session starts empty.

On a one-evening script this doesn't matter. On a real project — months of sessions, a
schema, an architecture, decisions with reasons — it produces two compounding failures:

- **Forgetting.** Session N+1 re-derives what session N knew, re-opens what session N
  decided, or quietly contradicts it. The cost isn't just wasted tokens; it's decisions
  that stop being decisions because nothing remembers they were made.
- **Drift.** The project slowly stops matching its own rules. The boundary that was sacred
  in week one is casually crossed in week six, not out of rebellion but because the rule
  lived in a chat that no longer exists.

Both are memory problems, and the industry's default answer — "write a better prompt" —
treats them as prompting problems. They aren't. They're engineering problems, and they have
engineering answers: durable state, written contracts, and mechanical enforcement.

## The stance

This method rests on one rule, and everything else is derived from it:

> **If it matters, it lives in a file — never only in context. The repo is the memory;
> the chat is scratch.**

From that rule:

- Operating rules live in a file the agent re-reads every session ([chapter 01](01-repo-memory.md)).
- Work is cut into one-session steps with written completion contracts ([chapter 02](02-one-step.md)).
- Decisions are interrogated when they become load-bearing and then recorded append-only
  ([chapter 03](03-decisions.md)).
- The dangerous parts — destructive commands, unreviewed pushes — are enforced by
  deterministic hooks, not by the model's goodwill ([chapters 04](04-hooks.md)–[05](05-review-gate.md)).
- Human checkpoints are explicit, and each one names the evidence that would relax it —
  or the reason it never will ([chapter 06](06-autonomy.md)).

## The threat model (read this before judging any gate)

Every gate in this method defends against **forgetting and drift — not against an
adversarial agent**. This is a deliberate, recorded scoping decision, and it changes what
"secure enough" means:

- A gate that an agent *could* circumvent with effort is still valuable if it reliably
  catches the accidental case — the forgotten review, the reflexive `rm -rf`, the push
  that skipped the checklist.
- Escape hatches for humans are acceptable, provided they are loud, logged, and scheduled
  for hardening once the normal path has proven itself.
- What must never be assumed is model *memory* or model *discipline*. If a rule matters,
  it is enforced by a hook or written in a file the session mechanically re-reads. Anything
  else is hope.

If you need protection against a genuinely adversarial agent, this method is a floor, not
a ceiling — its fail-closed skeleton is the right starting point, but you will need to
harden the hatches.

## Why "falsework"

Falsework is the temporary structure that holds up a bridge while it is being built. It is
not the bridge; it is what makes building the bridge safe. And crucially, it is removed
**deliberately** — piece by piece, when the arch can bear its own load, never because the
crew got tired of looking at it.

That is the posture toward human oversight here. The gates are scaffolding, not theology:
each one names the evidence that would justify removing it. But removal is an explicit,
recorded act — and some supports (the ones holding up things that don't get second
chances) are load-bearing forever and say so in writing.
