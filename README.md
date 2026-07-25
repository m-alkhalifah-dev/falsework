# falsework

**A fail-closed method for building real software with coding agents.**

*Falsework* is the temporary structure that supports a bridge or an arch until it can bear
its own load — and is then deliberately removed. That is this method in one word: durable,
repo-resident memory and fail-closed gates that hold a project up while an AI coding agent
does the building, plus an explicit ladder for removing supports only when the evidence
says the arch stands.

> **بالعربية:** هذا المستودع يوثّق منهجية عملية لبناء برمجيات حقيقية بمساعدة وكلاء البرمجة
> (مثل Claude Code) دون أن يضيع المشروع بين الجلسات: ذاكرة المشروع تعيش في ملفات داخل
> المستودع لا في المحادثة، وكل جلسة تنجز خطوة واحدة محكومة بتعريفٍ واضحٍ للاكتمال، وبوابات
> مراجعة «مغلقة افتراضيًا» تمنع الدفع إلى المستودع دون مراجعة ناجحة. الكتاب بالإنجليزية
> حاليًا؛ الترجمة الكاملة مؤجلة حتى يظهر اهتمام حقيقي من المجتمع العربي.

## The problem

An agent session starts with an empty context window and ends by throwing that context
away. Everything the agent "knew" — why a decision was made, what was half-finished, which
command must never run — evaporates unless it was written to a file. Left unmanaged, this
produces the two failure modes every agent-built project eventually hits: **forgetting**
(the next session re-derives, re-decides, or contradicts the last one) and **drift** (the
project slowly stops matching its own rules because nothing enforces them).

This method treats both as engineering problems, not prompting problems:

- **The repo is the memory; the chat is scratch.** Operating rules, current state,
  decisions, and step contracts live in committed files that every session re-reads.
- **One step per session**, defined before the session starts, gated by a written
  Definition of Done.
- **Deterministic hooks** — not model goodwill — enforce the dangerous parts: a safety
  gate blocks destructive commands, and `git push` is impossible without a reviewer's
  passing verdict pinned to the exact commit being pushed. Fail closed, by construction.
- **An autonomy ladder** records which human checkpoints exist, what evidence would
  justify relaxing each one, and which ones never move.

## What's in this repo

| Path | What it is |
|---|---|
| [`book/`](book/) | The method, in eleven short chapters. Read it start to finish; it explains *why* every piece exists, in the order the pieces depend on each other. |
| [`kit/`](kit/) | The working implementation for Claude Code: hooks, the reviewer agent, templates, and a test suite. Copy it into your repo and replace the placeholders. |
| [`kit/ADOPT.md`](kit/ADOPT.md) | The setup guide — start here if you want to run the method today. |

The book is tool-agnostic in its ideas; the kit is built for
[Claude Code](https://claude.com/claude-code) (hooks, subagents, `CLAUDE.md`). Porting the
kit to another agent harness means porting the enforcement points, not the method.

## The shortest possible summary

1. Write the rules once (`CLAUDE.md`), the state every session (`STATE.md`), and every
   decision when it becomes load-bearing (ADRs, append-only).
2. Do exactly one pre-written step per session. New work discovered mid-step gets logged,
   not done.
3. Let hooks — not habits — block destructive commands and unreviewed pushes.
4. Relax a human checkpoint only with recorded evidence, and never the ones on the floor.

## License

[MIT](LICENSE). Take the kit, gut it, ship it — attribution appreciated, not required.

*A full Arabic translation is deferred until there is real interest from the Arabic-speaking
community — if that's you, open an issue.*
