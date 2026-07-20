# 08 · Cadence: retros, the devlog, and Open Mic

The step loop ([chapter 02](02-one-step.md)) is the method's heartbeat. Three practices
run at longer wavelengths and keep the loop itself honest.

## Phase-boundary retros

At each phase boundary — not per-step, not "when things feel off" — run a deliberate
retrospective over four lanes: the code shipped this phase, the decision records, the
hooks and CI, and the process itself. The output is not a feelings document; it is
**triage**: every finding lands in STATE.md as either Next-up (scheduled), Deferred (with
a re-activation trigger), or an explicit won't-fix with the reason. A retro finding that
lives only in the retro conversation doesn't exist — same golden rule as everything else.

Retros are also where the queues drain by design: the Deferred section gets re-read, and
riders get pre-listed for upcoming steps (the listed-first condition of the chore lane
means retro time is when the rider queue fills). The kit ships a retro template.

## DEVLOG.md: the archive that is never operating memory

Append-only, human-language, 2–3 lines per session: what happened, what was decided, why.
Two rules give it its character:

- **It is written at every session wrap** (the Session End Protocol's last line).
- **It is never session-start reading.** STATE.md is the operating memory; the devlog is
  an archive. An agent that needs the devlog to resume work is a sign STATE.md failed.

Why keep it at all? Because it's the raw material for building in public — honest,
dated, written when the details were fresh — and because it captures the *narrative*
that STATE deliberately compresses away. STATE says where the project is; the devlog
says how it got there, including the wrong turns. When you later want to explain your
method (this book is proof), the devlog is the primary source.

## Open Mic: a standing slot for dissent

Every substantive session response ends with a short **Open Mic** section — one to four
bullets where the agent surfaces what it would otherwise stay silent about: a cleaner
approach it noticed, a latent risk, something the plan seems to be missing, a "this
smells off." Four rules make it work:

- **Only real signal.** "Nothing this turn" is a valid and common entry. The moment Open
  Mic entries are manufactured to fill the slot, the channel is dead.
- **Observations, never actions.** An Open Mic idea is not permission to act. If it's
  worth doing, it goes to STATE's Deferred or a new step — the human's call. This is
  what lets the agent think out loud without scope-creeping.
- **Honest over agreeable.** If something the human decided looks wrong, the agent says
  so plainly, with the reason. Agreeableness is a failure mode of these models; a
  designated slot for disagreement partially compensates, because dissent becomes a
  fulfilled expectation instead of a social risk.
- **Separate from the work.** Open Mic never blocks a Definition of Done; it rides after
  the work, so honesty costs nothing.
- **Home every actionable one, same session.** An Open Mic bullet that proposes a real
  action must, before the session wraps, either land in a file (STATE's Deferred or Next-up,
  or the devlog) or be explicitly closed in the response as "observation only." An unhomed
  actionable observation is a wrap gap — it looks like the concern was raised, but by next
  session it exists nowhere. A pure "this smells off" with no action attached needs no home;
  the rule is about the ones that ask for something.

In practice Open Mic is where some of a project's best catches come from — it
institutionalizes the throwaway remark that would otherwise be swallowed by the step
boundary. And the boundary still holds: the remark gets *logged*, not enacted, which is
exactly the difference between an advisor and a loose cannon.
