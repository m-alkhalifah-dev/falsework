# 04 · The deterministic hook layer

Everything so far is discipline — files the agent reads, protocols it follows. Discipline
enforced by prompting fails exactly when it matters: late in a long session, after a
compaction, when the model is confidently wrong. So the method's hard rules are enforced
by **hooks**: small deterministic programs the harness runs at fixed lifecycle points,
outside the model's control. The model can forget; the hook cannot.

The kit ships five hook registrations (Claude Code's `settings.json`) backed by seven
small Node scripts. No dependencies, no build step, each one readable in a minute.

## The cast

**Session-start hook** — injects the Session Start Protocol ([chapter 01](01-repo-memory.md))
into context at every session start, resume, clear, and compaction. The protocol exists
in `CLAUDE.md` too; the hook makes it *mechanical* — re-orientation happens even if
nobody remembers to ask for it.

**Pre-compaction hook** — fires right before the harness summarizes context: "run the
Session End Protocol and write STATE.md NOW." Compaction is where unwritten state goes to
die; this is the checkpoint alarm.

**Conditional stop hook** — fires when the agent stops, and checks git for one specific
failure: **tracked non-docs files modified while STATE.md is untouched** — code changed
but the memory wasn't updated. Only then does it nudge. Three design rules earned by
experience:

- *Conditional, not chatty.* The first version fired unconditionally and trained everyone
  to ignore it. An alarm that always rings is not an alarm.
- *Never blocking.* A stop hook that blocks can trap an agent in a stop-loop. Exit 0
  always; the nudge is a message, not a wall.
- *Silent on error.* A broken reminder must not become its own alarm.

**The safety gate** (pre-tool-use) — the centerpiece, with the review gate riding on it.
Covered below and in [chapter 05](05-review-gate.md).

**The stamp writer** (post-tool-use) — watches for the reviewer subagent's verdict and
writes the review stamp. [Chapter 05](05-review-gate.md).

## The safety gate: a pure core inside a thin shell

The gate intercepts every shell command the agent attempts, before it runs, and blocks
the destructive ones: recursive force deletes, `git push --force` (while explicitly
allowing `--force-with-lease`), `git reset --hard`, destructive SQL (`DROP TABLE`,
`DROP SCHEMA … CASCADE`), `git init`/`git commit` aimed outside the project folder, and
a project-specific section you fill in (your ORM's dev-only schema-push command, your
"never against prod" tools).

Its architecture is the point:

- **`gate-rules.mjs` — a pure decision function.** `decide({toolName, command, cwd,
  headSha, stamp}) → {block} | {block, why}`. No I/O, no environment reads, no
  `process.exit`. Same input, same output.
- **`safety-gate.mjs` — a thin impure wrapper.** Reads the hook payload from stdin,
  resolves HEAD and the review stamp only when the command might be a push, calls
  `decide`, exits 0 (allow) or 2 (block).

Because the core is pure, it is **table-testable**: the kit ships a committed vitest
suite of block/allow cases. This matters more than it looks. Before the tests were
committed, every gate edit was blind — the cases lived in a dead chat, and nobody could
prove an edit didn't break a rule. The standing rule: **every gate edit updates the
suite in the same commit.** Your safety net gets the same test discipline as your
product.

The stamp writer of [chapter 05](05-review-gate.md) later earned the *same* shape, and
for the same reason: its verdict logic moved into a pure `review-verdict.mjs` inside the
thin `post-agent-review-stamp.mjs` shell, with its own committed suite. Any hook whose
decision is more than one line belongs in a pure core you can table-test — the wrapper
keeps the I/O, the core keeps the judgment.

Two asymmetric failure policies, both deliberate:

- **Fail open on unparseable input.** Garbage on stdin → allow. A broken gate must not
  wedge all legitimate work.
- **Fail closed on the push check.** Can't resolve HEAD, can't read the stamp → block
  the push. When in doubt about the *dangerous* action, the answer is no.

## Cover every shell the agent actually has

The embarrassing version of this story: a gate that watched `Bash` for months on a
machine whose primary shell is PowerShell. If your harness exposes multiple shell tools,
the gate must match all of them — and the rules must speak each shell's syntax
(`rm -rf` *and* `Remove-Item -Recurse -Force`, including the alias forms and PowerShell's
abbreviated parameters). The kit's rules and tests cover both.

## Gotchas that will find you

**The hook-snapshot constraint.** Claude Code snapshots hook *configuration* at session
start, but re-reads the script *files* on every call. Consequences: editing an existing
hook script takes effect immediately, mid-session — but renaming a script or changing
`settings.json` matchers only lands next session. Plan hook work accordingly: ship
behavior changes into the existing filename, queue renames as next-session chores.

**Whole-text scanning.** The gate scans the entire command text, so a blocked pattern
inside legitimate content trips it — a commit message *mentioning* a forbidden command
(use `git commit -F <file>`), or editing a CI file that legitimately contains destructive
SQL (use the harness's file-edit tools, which don't pass through the shell gate). These
false positives are accepted: the workarounds are cheap, and loosening the scan to avoid
them would loosen it for real cases too. Document them where the agent will re-read.

**Sibling repos.** The outside-the-project rule means the agent cannot `git init` or
commit in a sibling folder — even when that's the task. Don't weaken the rule; let the
human run those commands. (This turns out to be a feature; see
[chapter 09](09-provenance.md).)

**The human `!` lane is un-hooked — hooks do not see everything a shell runs.** It is
tempting to think the pre-tool-use gate governs *all* shell activity. It does not: it
governs the **agent's tool-call lane**. When the human types a `!`-prefixed command in the
session (Claude Code's bash-mode), that command runs **without firing PreToolUse hooks at
all** — verified empirically. This is by design, and load-bearing: it is exactly what lets
a human-run escape hatch (the manual stamp CLI of [chapter 05](05-review-gate.md)) stay
reachable *by the human* even after the gate is hardened to block the agent's shells from
touching it. Say it precisely, then, in your docs: the gate covers everything the *agent*
runs; the human's `!` lane is deliberately outside it. A rule you believe is total, but
isn't, is worse than one whose edges you've mapped.
