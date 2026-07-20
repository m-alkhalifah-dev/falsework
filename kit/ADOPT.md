# Adopting the kit

This guide takes you from an empty (or existing) repo to a running falsework harness for
[Claude Code](https://claude.com/claude-code). Read the [book](../book/00-why.md) first —
the kit is enforcement for a method, not a grab-bag of hooks.

## 0 · Environment prerequisites (hard-won — do not skip)

**ASCII-only project path.** On Windows, Claude Code mangles non-ASCII project paths
(Arabic, and by extension any non-Latin script) in its internal project registry. The
failure is vicious because it is *partial*: hooks keep working (they're invoked by
explicit path from `settings.json`), while **agent and skill discovery silently breaks** —
your custom agents in `.claude/agents/` and skills in `.claude/skills/` are simply never
found, and the harness falls back to generic behavior without any error. If your review
gate depends on a registered reviewer agent (it does), a non-ASCII path means every
"review" is performed by a fallback you never audited. Keep the full project path ASCII.
If you discover an affected project: rename the folder, then **verify the agent layer
actually works** before trusting it again (spawn your registered agent by name and
confirm it's the registered one, check skills are listed, fire each hook once).

**After any folder move or rename, reinstall dependencies in CI mode.** A moved
`node_modules` triggers your package manager's "stale modules, purge?" interactive
prompt — which **aborts silently in the agent's no-TTY shell** and leaves you debugging
phantom breakage. Run the install once yourself with the prompt suppressed, e.g.
`CI=true pnpm install` (equivalents exist for npm/yarn).

## 1 · Copy the kit

Copy into your repo root, merging with what exists:

```
CLAUDE.template.md            → CLAUDE.md          (fill every «placeholder»)
docs/STATE.template.md        → docs/STATE.md
docs/AUTONOMY.template.md     → docs/AUTONOMY.md
docs/REVIEWER-LOG.template.md → docs/REVIEWER-LOG.md   (the gate-#2 evidence source)
docs/adr/0000-template.md     → docs/adr/0000-template.md
docs/steps/TEMPLATE.md        → docs/steps/TEMPLATE.md
docs/retro/TEMPLATE.md        → docs/retro/TEMPLATE.md
.claude/settings.json         → .claude/settings.json   (merge if you have one)
.claude/agents/reviewer.md
.claude/hooks/*.mjs           (8 scripts + two `.d.mts` type surfaces, no dependencies)
tests/hooks/gate.test.ts
tests/hooks/stamp-hook.test.ts
.gitignore                    (merge: review-stamp + node_modules lines)
```

A naming note for anyone diffing against the project this kit was extracted from: the
safety-gate wrapper ships here under its correct name, `safety-gate.mjs`. The source
project briefly carried it under an older filename because Claude Code snapshots hook
config at session start — renaming mid-session would have disabled the live gate, so the
rename was queued as a next-session chore. A fresh adoption has no such constraint; do
not "fix" the kit backwards to match the older name.

## 2 · Make the gate yours

Open `.claude/hooks/gate-rules.mjs` and find the `PROJECT_RULES` section. The core rules
(recursive force deletes, force push, `reset --hard`, destructive SQL, outside-project
git) apply everywhere; the project section is for *your* stack's forbidden commands —
typical candidates: your ORM's dev-only schema-push command, anything that touches a real
environment, tools you've decided are human-run only. Every rule you add gets cases in
`tests/hooks/gate.test.ts` **in the same commit** — that suite is the only thing standing
between you and blind gate edits.

Wire the tests into your test runner. The suite is vitest and imports the pure rules
module directly — if your `vitest` include glob covers `tests/**/*.test.ts`, you're done.
(To try the suite standalone before adopting: `cd kit && npm install && npm test`.)

## 3 · Fill the templates

- **CLAUDE.md** — your stack (locked), your invariants, your never-do list, your scope
  boundary. Keep the session protocols and the rider rule as-is; they are the method.
- **docs/STATE.md** — your current reality. Next-up #1 should be your first step file.
- **docs/AUTONOMY.md** — keep the gate table; adjust who "the human" is and confirm each
  never-relax floor actually matches your risk tolerance. Do not delete floors casually.
- **docs/REVIEWER-LOG.md** — start it empty (just the header). It is the append-only evidence
  source AUTONOMY gate #2 reads to decide when batch review may activate; it must exist and
  accrue from your first reviewed session, or the gate has no data. One line per reviewer run.
- **.claude/agents/reviewer.md** — point its checklist at *your* invariants and decision-record
  numbers as they come to exist. Keep the verdict protocol verbatim. **Re-check the `model:` pin
  against current model names before you rely on it:** the kit pins a concrete model, but concrete
  names age out while the *principle* (pin the strongest model you have, [book chapter 07](../book/07-model-routing.md))
  is evergreen — pin the current strongest, not whatever string the kit happened to ship.

## 4 · First-session checklist

1. Start a session in the repo. Confirm the session-start reminder appears (proves hooks
   are wired).
2. Ask the agent to run your project's registered reviewer by name; confirm the response
   is from the registered agent (it should follow the verdict protocol), not a generic
   fallback.
3. Try a forbidden command (`git push` with no stamp is a safe one). Confirm it's blocked
   with the gate's message. Fail-closed only counts if you've watched it fail.
4. Run the gate test suite; green.
5. Make a real (tiny) change, run the wrap protocol, commit, run the reviewer, watch the
   stamp appear, push. That full loop, once, end to end — now you trust it.

## 5 · Bootstrap honesty

In the very first session, the stamp-writer hook may not be in the session's hook
snapshot yet (it was just added), so the reviewer's PASS can't write the stamp. That is
what `stamp-review.mjs` is for: a **human-run** manual stamp with a mandatory reason,
loudly marked `via: manual-cli`. Use it for bootstrap, then stop using it. The autonomy
ladder template schedules its restriction the moment the deterministic path has stamped
a real push — after that, the CLI is pure attack surface. Track that rung; don't let the
escape hatch become the door.
