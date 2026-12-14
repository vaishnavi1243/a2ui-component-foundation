// vega-embed's own declaration file imports `fast-json-patch/index.mjs`, which ships no types for
// that path; only the library's internal types reference it, so a loose declaration is enough.
declare module 'fast-json-patch/index.mjs' {
  export type Operation = Record<string, unknown>;
  export const applyPatch: (document: unknown, patch: unknown[]) => unknown;
  export const compare: (left: unknown, right: unknown) => unknown[];
}
