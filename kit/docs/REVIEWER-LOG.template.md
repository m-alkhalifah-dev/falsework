# REVIEWER-LOG.md — what the `reviewer` agent actually caught

> Append-only. One line per `reviewer` run. This is the **deliberate evidence source** for
> `docs/AUTONOMY.md` gate #2 (batch/lighter review activates only after the reviewer has caught
> real issues across ≥«N» sessions with zero human-caught misses it missed). A tiny dedicated
> file — NOT a STATE.md section — because STATE is rewritten/compressed each session and this
> evidence must OUTLIVE that compaction. Never rewrite past lines; only append.
>
> Format: `YYYY-MM-DD · step NN · PASS|FAIL · <what it caught, or "clean — nothing to catch">`
> Note honestly whether a catch was a REAL issue (counts toward the streak) or a style/non-blocking
> note (does not). Also note any issue the reviewer MISSED that a human caught later — that resets
> the streak. A log that silently stops accruing is worse than none; the appending discipline is
> the whole value.
>
> **Timing (the day-one edge — see book/05):** a reviewer verdict is post-verdict by nature — it
> cannot be authored before the review that produces it, so it NEVER rides the reviewed wrap commit
> (that would move HEAD off the stamped commit → stale stamp → re-review). Author the entry at the
> START of the NEXT session, where it rides that session's normal wrap; carry the pending verdict
> forward in STATE.md so it is never forgotten.

## Log
- «YYYY-MM-DD» · step «NN» · «PASS|FAIL» · «what it caught, or "clean — nothing to catch"»
