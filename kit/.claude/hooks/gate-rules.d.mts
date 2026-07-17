// Type surface for gate-rules.mjs so tests/hooks/gate.test.ts typechecks in
// projects where allowJs is off (the runtime module must stay plain .mjs because
// the hook wrapper runs it with node directly, untranspiled).
export interface ReviewStamp {
  sha?: string;
  verdict?: string;
  at?: string;
}

export interface GateInput {
  toolName?: string;
  command?: string;
  cwd?: string | null;
  headSha?: string | null;
  stamp?: ReviewStamp | null;
}

export type GateVerdict = { block: false } | { block: true; why: string };

export declare function decide(input?: GateInput): GateVerdict;
