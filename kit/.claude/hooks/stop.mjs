#!/usr/bin/env node
// Stop — conditional STATE.md nudge. Fires ONLY on the exact failure it exists to
// catch: tracked non-docs files are modified while docs/STATE.md is untouched.
// Silent otherwise (an unconditional version trains everyone to ignore it).
// NEVER blocks — exit 0 only; exit 2 here would trap the agent in a stop-loop.
// Any git error → silent (a broken reminder must not become its own alarm).
import { execSync } from "node:child_process";

try {
  // Tracked changes only (staged + unstaged vs HEAD). Untracked files never
  // trigger — they are not yet work the log must reflect.
  const out = execSync("git diff --name-only HEAD", {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  });
  const changed = out.split(/\r?\n/).filter(Boolean);
  const nonDocs = changed.filter((f) => !f.startsWith("docs/") && !/\.md$/i.test(f));
  const stateTouched = changed.includes("docs/STATE.md");

  if (nonDocs.length > 0 && !stateTouched) {
    process.stdout.write(
      JSON.stringify({
        systemMessage:
          `📝 ${nonDocs.length} tracked non-docs file(s) modified but docs/STATE.md is untouched — ` +
          `update STATE.md before wrapping (e.g. ${nonDocs.slice(0, 3).join(", ")}).`,
      })
    );
  }
} catch {
  // silent — see header
}
process.exit(0);
