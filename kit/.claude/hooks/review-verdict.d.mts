// Type surface for review-verdict.mjs so the TypeScript test (tests/hooks/stamp-hook.test.ts)
// can `import { type Verdict }` and typecheck under your project's build, while the runtime
// module stays plain .mjs (the hook wrapper runs it with node directly, untranspiled).
// Mirrors the gate-rules type-surface pattern.
export type Verdict = "PASS" | "FAIL" | null;

export declare function isReviewerCall(toolInput?: Record<string, unknown> | null): boolean;
export declare function extractFinalText(toolResponse?: unknown): string;
export declare function lastNonEmptyLine(text?: string): string;
export declare function classifyVerdict(toolResponse?: unknown): Verdict;
export declare function auditLine(input: {
  verdict: "PASS" | "FAIL";
  headSha?: string | null;
  at: string;
}): string;
