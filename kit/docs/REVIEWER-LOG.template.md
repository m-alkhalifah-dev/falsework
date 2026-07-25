# REVIEWER-LOG.md — what the `reviewer` agent actually caught

> Append-only. One line per `reviewer` run. This is the **deliberate evidence source** for
> `docs/AUTONOMY.md` gate #2 (batch/lighter review activates only after the reviewer has caught
> real issues across ≥«N» sessions with zero human-caught misses it missed). A tiny dedicated
> file — NOT a STATE.md section — because STATE is rewritten/compressed each session and this
> evidence must OUTLIVE that compaction. Never rewrite past lines; only append.
>
> **Format (normative — parse-friendly by design):**
> `- YYYY-MM-DD · <step ref> (<context>) · PASS|FAIL at <sha> · <class>[ — detail]`
> Keep the leading `- YYYY-MM-DD · … · PASS|FAIL at <sha>` shape stable: these entries are
> the raw material for any future mechanical check, and a shape that drifts per-entry can
> only be read by the person who wrote it. Continuation lines are indented; only column-0
> `- ` lines are entries.
>
> **Three classes (streak counting), derived from the reviewer's CATCH-CLASS line + its
> Notes — COPY the reviewer's self-classification, never reconstruct it:**
> - **real-catch** — reviewer said `CATCH-CLASS: real-catch`: the review changed the
>   work. COUNTS toward the gate-#2 streak.
> - **pass-with-real-notes** — reviewer said `clean-verify` AND left substantive
>   non-blocking Notes. A clean session (never counts as a catch).
> - **clean-verify** — reviewer said `clean-verify`, no substantive notes. A clean session.
> Any issue the reviewer MISSED that a human caught later resets the streak — record it
> here. Count by DISTINCT wrap event, not by date (two wraps in one day are two entries).
> `docs/REVIEWER-AUDIT.log` is machine-written corroboration (every verdict, with HEAD);
> THIS file remains the SOLE gate-#2 evidence source — machine facts and human judgment
> must not share a file, or they drift into one blurred source.
>
> **Timing (the day-one edge — see book/05):** a reviewer verdict is post-verdict by nature — it
> cannot be authored before the review that produces it, so it NEVER rides the reviewed wrap commit
> (that would move HEAD off the stamped commit → stale stamp → re-review). Author the entry at the
> START of the NEXT session, where it rides that session's normal wrap; carry the pending verdict
> forward in STATE.md so it is never forgotten. A log that silently stops accruing is worse than
> none; the appending discipline is the whole value.

## Log
- «YYYY-MM-DD» · «docs/steps/NN» («context») · «PASS|FAIL» at «sha» · «real-catch — what it
  caught | pass-with-real-notes | clean-verify»
