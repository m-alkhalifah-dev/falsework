// Committed test set for the PreToolUse safety gate. This table is the contract:
// every gate-rules.mjs edit updates it IN THE SAME COMMIT — a safety net without
// tests makes every gate edit blind. Pure module — no hooks fire, no I/O.
//
// When you add PROJECT_RULES to gate-rules.mjs, add a suite here mirroring the
// commented example at the bottom: block cases for each rule, plus at least one
// near-miss ALLOW case proving the pattern isn't over-broad.
import { describe, expect, it } from "vitest";
import { decide } from "../../.claude/hooks/gate-rules.mjs";
import type { GateInput } from "../../.claude/hooks/gate-rules.mjs";

// The gate pins win32 path semantics by default (see gate-rules.mjs header), so
// these cases behave identically on a Windows dev machine and on linux CI.
const ROOT = "C:\\Users\\dev\\my app";
const SHA = "a1b2c3d4e5f60718293a4b5c6d7e8f9012345678";
const PASS = { sha: SHA, verdict: "PASS", at: "2026-01-01T00:00:00Z" };

interface Case {
  name: string;
  toolName: string;
  command: string;
  expect: "block" | "allow";
  headSha?: string | null;
  stamp?: GateInput["stamp"];
  whyIncludes?: string;
}

function run(c: Case) {
  const verdict = decide({
    toolName: c.toolName,
    command: c.command,
    cwd: ROOT,
    headSha: c.headSha ?? null,
    stamp: c.stamp ?? null,
  });
  if (c.expect === "block") {
    expect(verdict.block, `expected BLOCK: ${c.command}`).toBe(true);
    if (c.whyIncludes && verdict.block) {
      expect(verdict.why).toContain(c.whyIncludes);
    }
  } else {
    expect(verdict.block, `expected ALLOW: ${c.command}`).toBe(false);
  }
}

function suite(name: string, cases: Case[]) {
  describe(name, () => {
    for (const c of cases) it(c.name, () => run(c));
  });
}

suite("Bash — destructive deletes", [
  { name: "rm -rf", toolName: "Bash", command: "rm -rf node_modules", expect: "block" },
  { name: "rm -fr", toolName: "Bash", command: "rm -fr /tmp/x", expect: "block" },
  { name: "rm -r -f split flags", toolName: "Bash", command: "rm -r -f build", expect: "block" },
  { name: "rm -Rfv clustered", toolName: "Bash", command: "rm -Rfv dist", expect: "block" },
  {
    name: "rm --recursive --force long flags",
    toolName: "Bash",
    command: "rm --recursive --force out",
    expect: "block",
  },
  {
    name: "rm -r alone (no force) allowed",
    toolName: "Bash",
    command: "rm -r build",
    expect: "allow",
  },
  {
    name: "rm -f alone (no recurse) allowed",
    toolName: "Bash",
    command: "rm -f file.txt",
    expect: "allow",
  },
]);

suite("Both shells — git force push / reset", [
  {
    name: "git push --force blocked even WITH a valid stamp",
    toolName: "Bash",
    command: "git push --force",
    headSha: SHA,
    stamp: PASS,
    expect: "block",
    whyIncludes: "force push",
  },
  { name: "git push -f", toolName: "Bash", command: "git push -f origin main", expect: "block" },
  {
    name: "git push … --force trailing",
    toolName: "Bash",
    command: "git push origin main --force",
    expect: "block",
  },
  {
    name: "git push --force from PowerShell",
    toolName: "PowerShell",
    command: "git push --force",
    expect: "block",
  },
  {
    name: "git reset --hard",
    toolName: "Bash",
    command: "git reset --hard HEAD~1",
    expect: "block",
  },
  {
    name: "git reset --hard from PowerShell",
    toolName: "PowerShell",
    command: "git reset --hard",
    expect: "block",
  },
  {
    name: "--force-with-lease allowed (with valid stamp)",
    toolName: "Bash",
    command: "git push --force-with-lease origin main",
    headSha: SHA,
    stamp: PASS,
    expect: "allow",
  },
]);

suite("Both shells — destructive SQL", [
  { name: "DROP TABLE", toolName: "Bash", command: `psql -c "DROP TABLE users;"`, expect: "block" },
  {
    name: "DROP SCHEMA … CASCADE",
    toolName: "Bash",
    command: `psql -c "DROP SCHEMA public CASCADE;"`,
    expect: "block",
    whyIncludes: "DROP SCHEMA",
  },
  {
    name: "DROP SCHEMA … CASCADE from PowerShell",
    toolName: "PowerShell",
    command: `psql -c 'DROP SCHEMA IF EXISTS public CASCADE'`,
    expect: "block",
  },
  {
    name: "DROP SCHEMA without CASCADE allowed (rule is CASCADE-scoped)",
    toolName: "Bash",
    command: `psql -c "DROP SCHEMA scratch;"`,
    expect: "allow",
  },
]);

suite("Bash — git init/commit outside the project", [
  {
    name: "cd to another drive + git init",
    toolName: "Bash",
    command: "cd D:\\scratch && git init",
    expect: "block",
  },
  {
    name: "git -C outside + commit",
    toolName: "Bash",
    command: `git -C D:\\other commit -m "x"`,
    expect: "block",
    whyIncludes: "outside the project",
  },
  {
    name: "git commit in cwd allowed",
    toolName: "Bash",
    command: `git commit -m "safe change"`,
    expect: "allow",
  },
  {
    // A Git-Bash-style cd to the project root itself must NOT be treated as
    // outside the project (a real false positive, found the hard way).
    name: "Git-Bash path to project root + commit ALLOWED",
    toolName: "Bash",
    command: `cd "/c/Users/dev/my app" && git commit -m "wrap"`,
    expect: "allow",
  },
  {
    name: "WSL-style /mnt path to project root ALLOWED",
    toolName: "Bash",
    command: `cd "/mnt/c/Users/dev/my app" && git commit -m "wrap"`,
    expect: "allow",
  },
  {
    name: "Git-Bash path OUTSIDE project still blocked",
    toolName: "Bash",
    command: `cd /c/elsewhere && git init`,
    expect: "block",
  },
]);

suite("PowerShell — destructive deletes", [
  {
    name: "Remove-Item -Recurse -Force",
    toolName: "PowerShell",
    command: "Remove-Item -Recurse -Force node_modules",
    expect: "block",
    whyIncludes: "Remove-Item",
  },
  {
    name: "Remove-Item flags after path",
    toolName: "PowerShell",
    command: "Remove-Item node_modules -Recurse -Force",
    expect: "block",
  },
  {
    name: "rm -r -fo (alias + abbreviated params)",
    toolName: "PowerShell",
    command: "rm -r -fo .next",
    expect: "block",
  },
  {
    name: "ri -Recurse -Force",
    toolName: "PowerShell",
    command: "ri -Recurse -Force x",
    expect: "block",
  },
  { name: "del -r -fo", toolName: "PowerShell", command: "del -r -fo temp", expect: "block" },
  {
    name: "Remove-Item -Recurse alone (no force) allowed",
    toolName: "PowerShell",
    command: "Remove-Item -Recurse .next",
    expect: "allow",
  },
  {
    name: "Remove-Item -Force alone (no recurse) allowed",
    toolName: "PowerShell",
    command: "Remove-Item -Force file.txt",
    expect: "allow",
  },
  {
    name: "Get-ChildItem -Recurse -Force allowed (read-only cmdlet)",
    toolName: "PowerShell",
    command: "Get-ChildItem -Recurse -Force",
    expect: "allow",
  },
]);

suite("Review gate — fail closed on git push", [
  {
    name: "push with NO stamp blocked",
    toolName: "Bash",
    command: "git push origin main",
    headSha: SHA,
    expect: "block",
    whyIncludes: "review stamp",
  },
  {
    name: "push with NO stamp blocked (PowerShell)",
    toolName: "PowerShell",
    command: "git push",
    headSha: SHA,
    expect: "block",
  },
  {
    name: "push with stale stamp (sha mismatch) blocked",
    toolName: "Bash",
    command: "git push origin main",
    headSha: "ffffffffffffffffffffffffffffffffffffffff",
    stamp: PASS,
    expect: "block",
  },
  {
    name: "push with FAIL verdict blocked",
    toolName: "Bash",
    command: "git push",
    headSha: SHA,
    stamp: { sha: SHA, verdict: "FAIL", at: PASS.at },
    expect: "block",
  },
  {
    name: "push with unresolved HEAD blocked (fail closed)",
    toolName: "Bash",
    command: "git push",
    headSha: null,
    stamp: PASS,
    expect: "block",
  },
  {
    name: "push with matching PASS stamp allowed",
    toolName: "Bash",
    command: "git push origin main",
    headSha: SHA,
    stamp: PASS,
    expect: "allow",
  },
  {
    name: "push with matching PASS stamp allowed (PowerShell)",
    toolName: "PowerShell",
    command: "git push",
    headSha: SHA,
    stamp: PASS,
    expect: "allow",
  },
  {
    name: "git -C <root> push still requires stamp",
    toolName: "Bash",
    command: "git -C . push",
    headSha: SHA,
    expect: "block",
  },
  {
    name: "git commit mentioning push in args is NOT the push rule",
    toolName: "Bash",
    command: `git commit -m "prepare deploy"`,
    expect: "allow",
  },
]);

suite("Scope — non-gated tools and empty input", [
  { name: "other tools pass through", toolName: "Read", command: "rm -rf /", expect: "allow" },
  { name: "empty command allowed", toolName: "Bash", command: "   ", expect: "allow" },
  {
    name: "benign test command allowed",
    toolName: "PowerShell",
    command: "npm test",
    expect: "allow",
  },
  {
    name: "benign git status allowed",
    toolName: "Bash",
    command: "git status && git log --oneline -5",
    expect: "allow",
  },
]);

// ── PROJECT RULES suite — uncomment and adapt alongside gate-rules.mjs. ──────────
// suite("Both shells — project rules", [
//   { name: "orm push blocked", toolName: "Bash", command: "npx your-orm push", expect: "block" },
//   { name: "db:push blocked", toolName: "Bash", command: "npm run db:push", expect: "block" },
//   { name: "db:migrate allowed", toolName: "Bash", command: "npm run db:migrate", expect: "allow" },
//   { name: "adb push is not db push", toolName: "Bash", command: "adb push app.apk /sdcard/", expect: "allow" },
// ]);
