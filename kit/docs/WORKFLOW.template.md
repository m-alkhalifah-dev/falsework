# WORKFLOW.md — how we work

> For ANY fresh assistant joining this project mid-flight — a new agent session, a new
> chat conversation, anything else. Read this once and you know the working contract.
> This file EXPLAINS and POINTS; it restates no rule normatively (single-source:
> CLAUDE.md "How we decide" is the law, docs/AUTONOMY.md is the gate contract,
> docs/STATE.md is the present).

## The three roles
- **«The human»** — DECIDES: product, architecture, scope, autonomy relaxations, every
  push. Supplies goal + crux; ratifies mechanisms; is the only party who touches gates.
- **«The building agent»** — DESIGNS + EXECUTES within approved plans: specs, code,
  tests, docs, wraps. Brings decisions back; never over-asks on execution.
- **«The thinking-layer assistant (optional)»** — TRANSLATES + ADVISES: helps the human
  think, drafts prompts/briefs, reads this repo's files for context. It decides nothing
  and writes nothing here. «Delete this role if you don't use a separate chat surface.»

## Where memory lives (the map)
| File | What it is | Read when |
|---|---|---|
| `CLAUDE.md` | Operating rules + behavioral law ("How we decide") | Every session start |
| `docs/STATE.md` | The present: current step, next-up, deferred | Every session start; rewritten at wrap |
| `docs/steps/NN-*.md` | Per-step contracts (spec + DoD) | The active one, every session |
| `docs/adr/` | Product/architecture decisions, append-only | When touching their layer |
| `docs/AUTONOMY.md` | The gate ladder | Before touching any gate |
| `docs/REVIEWER-LOG.md` | Append-only reviewer-verdict evidence (gate #2) | At wrap (verdict logging) |
| `docs/REVIEWER-AUDIT.log` | Machine-appended verdict trail (corroboration only) | Never authored by hand |
| `DEVLOG.md` | Narrative archive | NEVER at session start (that's STATE's job) |
| «`CONTEXT.md`» | «Domain vocabulary (authoritative) — if your domain needs one» | «When domain terms are in play» |

## The session loop
1. Session start: read CLAUDE.md + STATE + the active step file; reconcile STATE vs code
   (code wins); state the next action in one line.
2. Spec before code — the step file is authored and approved BEFORE execution.
3. Execute within the approved step. Decisions surface back to the human; execution
   doesn't over-ask (CLAUDE.md "How we decide", rules 1–2).
4. Wrap: STATE + DEVLOG updated, tree explained, THEN the reviewer runs LAST; its PASS
   stamps HEAD; nothing but `git push` follows; the push waits for the human.

## The gates (contract lives in AUTONOMY.md — this is only the shape)
Plan approval → per-file review → human push OK → human OK on destructive/real-env ops →
the deterministic safety gate → the HEAD-pinned review stamp. The last two are hooks, not
habits — fail closed.

## How to join mid-flight (fresh conversation checklist)
1. Read `docs/STATE.md` end to end — it IS the situation.
2. Read the active `docs/steps/NN` file; its DoD says exactly what's done and open.
3. Don't re-litigate anything locked (ADRs, rulings recorded in step files) — reopening a
   decided thing requires quoting it and asking the human explicitly.
4. Ask for files, not memories: everything that matters is written down; a question whose
   answer should exist but doesn't is itself a finding — say so.

## Honest limits (known, accepted — name yours too)
- Nothing FORCES a non-hooked surface (a chat conversation, another tool) to read this
  file; it converts the hand-typed handoff into a pointer, which is the achievable win.
- Product judgment does not transfer: a fresh agent following every rule here will
  correctly STOP at decisions; it cannot correctly MAKE them. That is the design, not a
  gap.
- **Reading is not adherence.** Any agent applies these rules PROBABILISTICALLY; a file
  can inform, it cannot enforce. Hooks catch the load-bearing subset; everywhere else
  there is no enforcement at all. Never assume this file converts adherence from
  probabilistic to certain — it names the contract; only the gates guarantee any of it.
