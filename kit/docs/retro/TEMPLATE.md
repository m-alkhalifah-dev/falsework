# RETRO — phase «N» boundary («date»)

> Run at phase boundaries only. The output is TRIAGE, not feelings: every finding lands
> in STATE.md (Next-up / Deferred-with-trigger / explicit won't-fix), or it doesn't exist.

## Lane 1 — the code shipped this phase
«Sweep the diff of the phase. Boundary violations? Invariants honored? Test coverage at
the right layers? List findings with file pointers.»

## Lane 2 — the decision records
«Are locked ADRs still true in the code? Any decision made in chat that never got a
record? Any sketch that drifted from later decisions (→ addendum, never an edit)?»

## Lane 3 — hooks & CI
«Did every gate fire when it should have this phase? Any false positives worth a rule
change (test-committed)? Any near-miss the gates didn't cover? CI still proving what it
claims to prove?»

## Lane 4 — the process itself
«Where did the method leak this phase: steps that overran their contract, riders that
weren't pre-listed, STATE entries a fresh session couldn't execute, DEVLOG gaps?»

## Triage (the only output that counts)
| Finding | Severity | Destination | Trigger (if Deferred) |
|---|---|---|---|
| «…» | «high/med/low» | «Next-up #N / Deferred / won't-fix + reason» | «…» |

## Rider queue refill
«Pre-list trivial fixes into STATE.md now — the chore lane's listed-first condition
means retro time is when the rider queue legitimately fills.»
