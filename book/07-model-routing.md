# 07 · Model routing

Agent harnesses let you choose which model runs what. Most projects either run everything
on the biggest model (expensive, and mostly wasted) or everything on the session default
(cheap, until a judgment-dense decision goes to a model that shouldn't make it). Routing
deserves a written policy — three lines in the operating rules — because it is a
cost-quality decision you'll otherwise re-make ad hoc forever.

## The policy shape

- **Heavy reasoning** — architecture decisions, decision-record grilling, review-gate
  verdicts, security judgments: the strongest model available. These are low-frequency,
  judgment-dense, and expensive to get wrong. The reviewer runs once per push; saving
  cents there is optimizing the cheapest part of the loop against the most expensive
  failure.
- **Implementation** — routes, UI, tests, migrations, hooks, content wiring: the session's
  default mid-tier model. This is where volume lives and where the written contracts
  (step files, DoD, tests) already bound the damage of a mediocre call.
- **Bulk search and mechanical sweeps** — locating code, summarizing many files: the
  cheapest model, usually via a read-only explore-style subagent. High volume, low
  judgment; paying frontier prices to grep is throwing money at the problem sideways.

## The one hard rule

> **Every custom agent definition pins its model explicitly.** A gate-critical agent
> never inherits whatever the session happens to be running.

This is the part that isn't preference. A session might be running in a fast, cheap mode
for mechanical work; if the reviewer *inherits* that mode, your review gate silently
became a rubber stamp with the same file format. Inheritance is fine for agents whose
failure is cheap; anything whose verdict feeds a gate names its model in its own
definition, so the guarantee travels with the file, not with the session's mood.

The corollary runs the other way too: when the default model *is* the strongest one, the
routing policy is what reminds you to push bulk work *down* — the discipline is having a
policy, not the specific tier names, which will be stale in a year anyway. Write the
policy in terms of classes ("strongest available," "session default," "cheapest"), review
it when your provider's lineup changes, and keep the pin rule forever.
