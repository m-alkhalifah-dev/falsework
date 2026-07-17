#!/usr/bin/env node
// SessionStart (startup|resume|clear|compact) — re-orient the agent automatically.
// Injects a durable reminder into context. Pure, deterministic, no side effects.
const reminder = [
  "🧭 SESSION START — re-orient before doing anything:",
  "1. Read CLAUDE.md and docs/STATE.md end to end (plus your domain vocabulary file, if the project keeps one).",
  "2. Run STATE Reconciliation (STATE.md vs. the actual code — trust the code; surface any conflict).",
  "3. State back, in ONE line, what the next action is.",
  "4. DO NOT start work until the user confirms.",
].join("\n");

process.stdout.write(
  JSON.stringify({
    hookSpecificOutput: {
      hookEventName: "SessionStart",
      additionalContext: reminder,
    },
  })
);
