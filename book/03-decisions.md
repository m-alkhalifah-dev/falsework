# 03 · Decisions: just-in-time grilling, append-only records

## The problem with decisions in agent projects

An agent makes dozens of micro-decisions per session and will happily re-make them —
differently — next session. Worse, an agent is agreeable: ask it to reconsider anything
and it will, including things that were settled for good reasons it no longer remembers.
Decision records (ADRs) fix the memory half. The *grilling* discipline fixes the quality
half.

## Just-in-time, not front-loaded

Do not write ten ADRs on day one. A decision gets its record **when it becomes
load-bearing** — when the next step would build on top of it — and not before. Two
reasons:

- **Front-loaded decisions are speculative.** You don't yet know the constraints that
  will actually bind. ADRs written before their layer exists get quietly invalidated by
  reality, and a wrong-but-written decision is worse than an open question, because it
  carries authority.
- **Deferral with a trigger is itself a decision.** "Collation strategy: deferred until
  real content arrives" is a legitimate, recordable position — STATE's Deferred section
  holds it, with the re-activation trigger. The open question is visible, scheduled, and
  not blocking.

The same just-in-time principle applies beyond ADRs: don't build abstractions for
hypothetical future cases, don't write agent skills for workflows that haven't repeated,
don't generalize a core component for cases no real requirement has produced. Speculation is drift
wearing a hard hat.

## The grill

When a decision does become load-bearing, it earns a **grilling**: a deliberate
adversarial pass before it's locked. Have the agent argue against the preferred option.
Enumerate the options honestly (a real ADR has at least two that could have won). Chase
the second-order consequences: what becomes easy, what becomes hard, what must never be
done afterward. If external docs bear on it, ground the grill in them rather than the
model's recollection. The output is an ADR whose "Options considered" section would let a
stranger disagree intelligently — that's the bar.

A decision that survives the grill is **locked**. Locked means: the agent does not
re-open it, sessions do not re-litigate it, and code that violates it is a review
failure — the reviewer agent ([chapter 05](05-review-gate.md)) checks diffs against
locked ADRs explicitly.

## Append-only, forever

ADRs are never edited once accepted. Reality changed? Write an **addendum** to the record
(dated, at the bottom) or a new ADR that supersedes it, with a pointer both ways. Never
rewrite history inside the file.

This is not ceremony. Append-only is what makes the records *trustworthy as memory*: a
future session (or a future you) reading ADR-0007 must be able to believe it reads as it
did when the decision was made. An edited ADR is a photograph with people airbrushed out.
The reviewer agent treats an in-place edit to an accepted ADR as an automatic failure —
mechanically, not as a suggestion.

Even sketches inside an ADR obey the rule: if an illustrative code sketch drifts from
what later ADRs decided, the fix is an addendum note saying so — the decisions are
binding, the sketches are illustrations, and the file still never gets rewritten.

## Where decisions live, by kind

- **Product/architecture decisions** → ADRs. The permanent record.
- **Process/harness decisions** (how the method itself is tuned for this project) → the
  step file that made them, plus the autonomy ladder ([chapter 06](06-autonomy.md)) if
  they touch a gate. Keeping these out of the ADR series keeps the series legible as
  *architecture* history.
- **Constraints future work must honor** → summarized in STATE's Binding-constraints
  section, pointing back at the full record. STATE is the working set; ADRs are the
  archive.
