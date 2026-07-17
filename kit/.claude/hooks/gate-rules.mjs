// gate-rules.mjs — PURE decision core for the PreToolUse safety gate.
// No I/O, no process.exit, no env reads: the wrapper (safety-gate.mjs) owns
// stdin/git/fs and injects { headSha, stamp }; tests import `decide` directly
// (tests/hooks/gate.test.ts). Same input → same output.
//
// Path semantics are pinned (win32 by default) so the module stays deterministic
// when the test suite runs on a different OS in CI. If your dev machine is
// macOS/Linux, swap the import to `posix` and drop the Git-Bash normalization cases.
import { win32 as path } from "node:path";

const GATED_TOOLS = new Set(["Bash", "PowerShell"]);

// Unconditional destructive patterns, shared by both shells (the text is identical
// in both syntaxes). Force push blocks --force/-f but ALLOWS --force-with-lease.
const HARD = [
  {
    re: /\bgit\s+push\b[^\n;|&]*\s(?:--force(?![-\w])|-f(?![-\w]))/i,
    why: "force push (git push --force/-f)",
  },
  { re: /\bgit\s+reset\s+--hard\b/i, why: "git reset --hard (discards work)" },
  { re: /\bDROP\s+TABLE\b/i, why: "SQL DROP TABLE" },
  { re: /\bDROP\s+SCHEMA\b[^\n;]*\bCASCADE\b/i, why: "SQL DROP SCHEMA ... CASCADE" },
];

// ── PROJECT RULES — add your stack's forbidden commands here. ─────────────────────
// Every rule you add gets block/allow cases in tests/hooks/gate.test.ts IN THE SAME
// COMMIT. Prefer unconditional blocks over "only against real envs" cleverness:
// environment detection from command text is unreliable, and a human who genuinely
// needs the command can run it in their own terminal. Examples (uncomment + adapt):
//   { re: /\byour-orm\s+push\b/i,  why: "ORM schema push (dev-scratch only; never agent-run)" },
//   { re: /\bdb:push\b/i,          why: "db:push (never agent-run)" },
const PROJECT_RULES = [];

// `git push` in any argument arrangement (git -C x push, git -c k=v push), while NOT
// matching `push` inside unrelated arguments (a commit message body is still caught —
// whole-text scanning is a documented gotcha — but `git commit -m x` is not).
const GIT_PUSH = /\bgit(?:\s+(?:-c\s+\S+|--?[\w-]+(?:=\S+)?))*\s+push\b/i;

/**
 * @param {{ toolName?: string, command?: string, cwd?: string|null,
 *           headSha?: string|null, stamp?: {sha?: string, verdict?: string}|null }} input
 * @returns {{ block: false } | { block: true, why: string }}
 */
export function decide({ toolName, command, cwd, headSha, stamp } = {}) {
  if (!GATED_TOOLS.has(toolName)) return { block: false };
  const cmd = String(command ?? "");
  if (!cmd.trim()) return { block: false };

  // 1) POSIX rm with recursive+force in any flag order/clustering (-rf, -fr, -r -f,
  //    -Rfv, --recursive --force). `rm` is also a PowerShell alias for Remove-Item,
  //    so this rule deliberately applies to both tools.
  const rm = cmd.match(/\brm\b([^\n|&;]*)/i);
  if (rm) {
    const a = rm[1];
    const hasR = /(^|\s)-[a-z]*r/i.test(a) || /--recursive\b/i.test(a);
    const hasF = /(^|\s)-[a-z]*f/i.test(a) || /--force\b/i.test(a);
    if (hasR && hasF) return block("recursive force delete (rm -rf)");
  }

  // 2) PowerShell Remove-Item family (cmdlet + aliases) with a recurse-ish AND a
  //    force-ish flag. PS accepts unambiguous parameter prefixes: -Recurse abbreviates
  //    down to -r, -Force down to -fo (-f alone is ambiguous with -Filter and errors,
  //    so it is not treated as force here).
  const psDel = cmd.match(/(?:^|[\s;|&(])(?:Remove-Item|ri|del|erase|rd|rmdir)\b([^\n|&;]*)/i);
  if (psDel) {
    const a = psDel[1];
    const rec = /(^|\s)-r[ecurs]*\b/i.test(a) || /--recursive\b/i.test(a);
    const foc = /(^|\s)-fo[rce]*\b/i.test(a) || /--force\b/i.test(a);
    if (rec && foc) return block("recursive force delete (Remove-Item -Recurse -Force)");
  }

  // 3) Unconditional destructive patterns (shared + project-specific).
  for (const r of HARD) if (r.re.test(cmd)) return block(r.why);
  for (const r of PROJECT_RULES) if (r.re.test(cmd)) return block(r.why);

  // 4) git init / commit pointed OUTSIDE the project folder. Git-Bash-style paths
  //    (/c/Users/..., /mnt/c/...) are normalized to drive notation first — resolving
  //    them raw against the Windows cwd is a known false-positive source.
  if (/\bgit\b[^\n]*\b(?:init|commit)\b/i.test(cmd) && cwd) {
    const root = path.resolve(toWindowsPath(String(cwd)));
    const targets = [];
    let m;
    const cd = /\b(?:cd|pushd|sl|set-location)\s+("[^"]+"|'[^']+'|\S+)/gi;
    while ((m = cd.exec(cmd))) targets.push(unquote(m[1]));
    const gitC = /\bgit\s+(?:-C\s+|--git-dir[=\s]+|--work-tree[=\s]+)("[^"]+"|'[^']+'|\S+)/gi;
    while ((m = gitC.exec(cmd))) targets.push(unquote(m[1]));

    for (const p of targets) {
      if (!p) continue;
      const norm = toWindowsPath(p);
      const abs = path.isAbsolute(norm) ? path.resolve(norm) : path.resolve(root, norm);
      const rel = path.relative(root, abs);
      if (rel.startsWith("..") || path.isAbsolute(rel)) {
        return block(`git init/commit outside the project folder (target: ${p})`);
      }
    }
  }

  // 5) Review gate — FAIL CLOSED. Any `git push` (force push was already rejected
  //    above) requires a review stamp whose sha matches the current HEAD. Missing,
  //    unreadable, non-PASS, or stale stamp — or an unresolvable HEAD — all block.
  if (GIT_PUSH.test(cmd)) {
    const ok =
      stamp &&
      stamp.verdict === "PASS" &&
      typeof stamp.sha === "string" &&
      stamp.sha.length > 0 &&
      typeof headSha === "string" &&
      stamp.sha === headSha;
    if (!ok) {
      return block(
        `git push without a matching review stamp (need reviewer subagent REVIEW: PASS at HEAD ${headSha ?? "<unresolved>"})`
      );
    }
  }

  return { block: false };
}

// /c/Users/x and /mnt/c/Users/x → c:/Users/x. Everything else passes through.
function toWindowsPath(p) {
  const m = p.match(/^\/(?:mnt\/)?([a-zA-Z])(\/.*)?$/);
  return m ? `${m[1]}:${m[2] ?? "/"}` : p;
}

function unquote(s) {
  return s.replace(/^["']|["']$/g, "");
}

function block(why) {
  return { block: true, why };
}
