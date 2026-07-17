# 01 · Repo-resident memory

The agent's context is disposable, so the project keeps its memory where the agent can't
lose it: in committed files with fixed roles. Five files (or small sets of files) carry
everything a fresh, empty-context session needs to resume work with zero guessing.

## The memory files

**`CLAUDE.md` — the operating rules.** Read first, every session. It holds what never
changes between sessions: the tech stack (locked, so it can't be re-litigated), the
project's non-negotiable invariants, a "never do" list of hard stops, the current scope
boundary (what's IN, what's OUT and gets refused on sight), the session rhythm, and the
Definition of Done gate. Keep it short enough to actually be read; anything long-form
gets its own file and a pointer. *(Claude Code reads this file automatically; other
harnesses have equivalents — the role matters, not the filename.)*

**`docs/STATE.md` — where the project is right now.** The single source of truth for
resuming. Written at the END of every session, read at the START of the next. Sections
that have earned their place:

- **Current step** — what is in flight, in one paragraph.
- **Binding constraints** — the short list of decisions that future work must honor,
  each pointing at its decision record.
- **Next-up** — ordered, concrete, self-contained. Each entry is written so a session
  that has read nothing else can execute it. When a piece of work is briefed in chat,
  the brief gets captured here *because the chat is scratch*.
- **Deferred** — logged-but-not-scheduled work, each item with an explicit
  **re-activation trigger** ("revisit when X happens"), so deferral is a decision, not
  a euphemism for forgetting.
- **Done-log** — dated, newest first, absolute dates only (an agent reading "yesterday"
  three weeks later is being lied to).
- **Open questions** — with a pointer to where each answer will land.

**`docs/steps/NN-*.md` — one contract per step.** What a session is about to do, written
*before* it does it. [Chapter 02](02-one-step.md) is about these.

**`docs/adr/NNNN-*.md` — decision records.** Why the project is shaped the way it is,
append-only. [Chapter 03](03-decisions.md).

**A domain vocabulary file** *(optional until it isn't)*. The project's ubiquitous
language: precise definitions of the terms that code, docs, and conversation must use
consistently, including the *avoid* list for each term. The day two files use the same
word for different things, this file has paid for itself.

There is also a sixth file that is deliberately **not** memory: `DEVLOG.md`, the
human-language session log. It is an archive for building in public, never session-start
reading — see [chapter 08](08-cadence.md).

## The Session Start Protocol

Every session, before anything else:

1. Read `CLAUDE.md`, `docs/STATE.md`, and the current step file end to end.
2. Reconcile STATE against the actual code. **Trust the code over STATE** — STATE is
   written by the previous session and can be stale; the code cannot. Surface any
   conflict before acting on either.
3. State back, in one line, what the next action is.
4. Do not start work until the human confirms.

Don't rely on the agent remembering to do this: the kit wires it as a session-start hook
that injects the protocol into context mechanically ([chapter 04](04-hooks.md)).

## The Session End Protocol

Before stopping:

1. Update `STATE.md`: finished work into the Done-log with an absolute date; rewrite
   Current step and Next-up so an empty-context session can resume with zero guessing;
   capture anything discovered but not done.
2. Write or extend a decision record if a non-trivial decision was made.
3. If schema changed: migration committed, seed updated.
4. Confirm the step's Definition of Done gate is met.
5. Leave the tree clean.
6. Append 2–3 human-language lines to `DEVLOG.md`.

The protocols are symmetric on purpose: the end protocol writes exactly what the start
protocol reads. A session that skips step 1 of the end protocol has stolen from the next
session — which is why the kit's conditional stop hook exists to catch the specific case
of "code changed but STATE untouched."

## Why this beats bigger context windows

It's tempting to treat growing context windows as the fix. They aren't, for three reasons.
Files are **selective** — STATE.md is a curated summary, not a transcript; recovering
state from a 400-message transcript is an archaeology project. Files are **shared** — a
human, a second agent, or a code reviewer reads the same memory the agent does. And files
are **versioned** — memory that lives in git has diffs, history, and blame; you can
watch a decision change and ask why.
