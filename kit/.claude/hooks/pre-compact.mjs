#!/usr/bin/env node
// PreCompact — save checkpoint fired right before context is compacted.
const msg = [
  "💾 PRE-COMPACT CHECKPOINT — run the Session End Protocol and WRITE docs/STATE.md NOW.",
  "Move finished work to Done-log (absolute date), rewrite Current step + Next-up,",
  "log any new work/open questions. Context is about to be summarized — the file is the memory.",
].join("\n");

process.stdout.write(JSON.stringify({ systemMessage: msg }));
