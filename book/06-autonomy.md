# 06 · The autonomy ladder

Every agent project has human checkpoints. Most have them implicitly — "I usually look at
the diff" — which means they erode silently: each smooth session makes the human a little
more comfortable skipping one, and no record exists of what was skipped or why. The
autonomy ladder makes the checkpoints explicit, and makes *changing* them an act with a
paper trail.

## The file

`docs/AUTONOMY.md` in the project (template in the kit) is a table with three columns per
gate:

1. **The gate, today.** What the human currently approves: the plan before execution,
   each file before it's written, the push, anything touching production or secrets, plus
   the deterministic blocks (safety gate, review stamp).
2. **Evidence that would justify relaxing it.** Specific and countable, named *in
   advance*: "N consecutive steps where executed work matched the approved plan with zero
   scope corrections," "the reviewer catching real issues across N sessions with zero
   human-caught misses." Not "when it feels fine."
3. **The never-relax floor.** The part of the gate that no evidence moves: pushes of
   non-trivial code without human OK, migrations against real environments, secret
   handling, append-only decision records, the safety gate's existence and its
   fail-closed direction.

The file opens with the threat model ([chapter 00](00-why.md)) so every gate is judged
against what it actually defends against — forgetting and drift, not malice.

## The rules of the ladder

- **Nothing here changes behavior by existing.** The file documents; it does not enact.
  A gate relaxes only when a future session presents the named evidence *and* the human
  approves it *in that session*.
- **Relaxations are recorded, dated, append-only** — the relaxation, the evidence cited,
  the date. No gate ever relaxes implicitly, retroactively, or in bulk.
- **Some gates earn other gates' relaxations.** The review gate is the evidence *source*
  for relaxing per-file review — its track record is the data. Weakening it would destroy
  the measurement instrument, which is why its fail-closed direction sits on the floor.
- **The ladder goes both ways: hardening rungs.** The file also schedules *tightenings* —
  known-acceptable weaknesses with a named trigger for closing them. The kit's example:
  the manual stamp CLI is tolerable during bootstrap, and the moment the deterministic
  stamp path proves itself in the wild, the CLI's remaining use cases are zero and it
  becomes pure attack surface — so its restriction is queued *the day the evidence
  arrives*, marked READY, and implemented as its own step (a hook-behavior change is
  never a rider — [chapter 02](02-one-step.md)).

## The evidence has to be written down too

A gate's relaxation evidence is itself subject to the golden rule ([chapter 00](00-why.md)):
if it lives only in a chat or in memory, it evaporates before the streak completes. It is
tempting to keep it in STATE.md, but STATE is *rewritten and compressed every session* — the
running tally of "how many sessions has the reviewer caught real issues, with any misses?"
would be summarized away in a week. So the evidence for the per-file-review gate accrues in
its own **dedicated, append-only file** — the kit calls it `docs/REVIEWER-LOG.md` — one line
per reviewer run, deliberately outside STATE so it survives compaction. The appending
discipline *is* the value: a log that silently stops accruing is worse than none, because it
looks like evidence while being a gap.

Two honesty rules keep the log from lying to you. **A clean session is not a catch:** "the
reviewer ran and found nothing" and "the reviewer caught a real bug" are different data, and
only the second builds the case that the reviewer can be trusted with less supervision —
record which is which. **A miss resets the streak:** if a human later finds something the
reviewer waved through, that goes in the log too, and the count starts over. Evidence you
only let accrue in the flattering direction is not evidence.

## Relaxing a gate is a split, not a switch

When gate #2 finally relaxes, note what it relaxes *into*. Not "review is now off" — a
**two-tier** review. **Full-gate** (per-file review-in-chat + the reviewer + human push OK)
stays mandatory for the load-bearing set: schema, migrations, decision records, auth, the
core, gate-critical hooks. **Batch/lighter** review — the group reviewed together rather than
file-by-file — applies only to the lower-stakes lanes: tests, UI, content. The tiers can be
*designed* on paper the moment you can describe them; but the batch tier does not *activate*
until the log shows the streak **and** the human turns it on in a specific session. Adopting
a design and activating it are two different acts, and keeping them separate is exactly what
stops "we decided this shape months ago" from quietly sliding into "so it must be running by
now." Design early, activate late, on the record.

(A further rung above these — continuous execution between written pause-triggers, with
per-file review moving to full-diff-at-push — exists at this method's source project; it is
in pilot there and ships here only when its own pre-registered evidence bar is met.)

## Why pre-registered evidence matters

The ladder borrows a trick from experimental science: decide what would change your mind
*before* the data arrives. A human deciding in the moment "eh, the agent's been fine
lately" is exactly the erosion the ladder exists to prevent — recency-weighted, mood-
dependent, unrecorded. A human checking "have we had five consecutive clean steps? yes —
relaxing gate 1 for chore-sized steps, recorded, dated" is making the same call with the
drift removed.

The asymmetry is deliberate: relaxing requires evidence and a recorded decision;
hardening requires only a trigger. Supports come off the falsework slowly and on the
record; they go back on cheaply.
