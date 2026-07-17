# 09 · Provenance: how this method earned its shape

None of this was designed on a whiteboard. Every piece was added because its absence
cost something, on a real project — an Arabic-first web platform built almost entirely
through agent sessions. This chapter is the honest history, because the history *is* the
argument: a method is only as credible as the failures that forged it.

## Files first, then contracts

The project began with the memory files ([chapter 01](01-repo-memory.md)) and the
one-step rhythm ([chapter 02](02-one-step.md)) — those were convictions from the start,
learned from earlier projects that dissolved into their own chat histories. Decision
records arrived just-in-time, as designed: grilled hard when a layer became load-bearing,
deferred with triggers when it wasn't.

## The first retro found the cracks

The first phase-boundary retro ([chapter 08](08-cadence.md)) swept code, decision
records, hooks, and process — and the process lane is where it bit. The safety gate,
it turned out, watched only one shell on a machine whose primary shell was the other
one. The gate's seventeen test cases lived in a dead chat, so every gate edit since had
been blind. And nothing whatsoever stood between a forgetful session and `git push`.

The retro's findings were triaged into STATE (the method eating its own dog food), and
the fixes became a dedicated hardening step: gate coverage for both shells, the pure
rules core with a committed test suite ([chapter 04](04-hooks.md)), and the review
gate — reviewer subagent, HEAD-pinned stamp, fail-closed push blocker
([chapter 05](05-review-gate.md)). The autonomy ladder ([chapter 06](06-autonomy.md))
was written the same day, including a hardening rung for the manual stamp CLI the
bootstrap required.

## The day the gate caught its own harness

Then the method produced its best moment. The hardening session had queued a
verification check for the *next* session: confirm that the registered reviewer agent —
not some fallback — actually spawns. A small, paranoid, easily-skipped check. It failed
instantly.

The trail led somewhere nobody expected: the agent harness, on Windows, silently
mangles non-ASCII project paths. The project lived in a folder named in Arabic — and
agent and skill discovery had **never worked there**. Not "broke recently": never.
Hooks kept firing (they're read by explicit path from config, not discovered by
path-walk), which made the harness *look* alive while its agent layer was quietly
absent. Every prior "review" had been performed by a fallback, not the pinned,
model-locked reviewer the gate's design assumed.

Sit with what found the bug: not vigilance, not luck — a **queued check** written by a
session that assumed its own successor would know nothing, and a **fail-closed gate**
whose whole design said *don't trust that the review happened; verify the stamp*. Had
the gate been fail-open, or the check left unqueued, the broken agent layer would have
stayed invisible behind the fallback indefinitely.

The remediation was the method in miniature: rename the folder to ASCII, and — before
trusting anything — write an eight-point verification matrix into STATE for the next
session: registered agents spawn, skills discovered, every hook fires, the fail-closed
paths still deny, config entries clean, dependencies reinstalled, full test suite green.
Next session ran the matrix: eight for eight. The registered reviewer spawned at last,
and its passing verdict wrote the first fully deterministic review stamp — at which
point the manual stamp CLI's remaining use cases hit zero, and the ladder's hardening
rung flipped to READY, exactly as the ladder said it should. Two environment lessons
went straight into the never-do list and this kit's adoption guide: ASCII-only project
paths, and the CI-mode reinstall after any folder move.

## The extraction was constrained by the thing it extracted

This repo is itself the method's product — a planned extraction step, briefed in STATE
before the session that wrote it. And the method got one last word in: the safety gate's
outside-the-project rule meant the agent that drafted these files **could not run
`git init` or `git commit` here**. Every commit in this repository was made by the
human, by hand, because the gate would not have it any other way — which makes the
repo's sole human authorship not a claim but a mechanical consequence of the method it
documents. The falsework held, all the way down.
