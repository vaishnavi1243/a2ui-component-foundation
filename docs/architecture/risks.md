# Risks and compatibility considerations

| # | Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- | --- |
| 1 | Chart colours change when charts start reading tokens, so ARKA's dashboards look different | High if unmanaged | Visible regression | ARKA theme sets chart tokens to today's colours (ADR-0008); compare before and after in the browser per chart |
| 2 | Tailwind classes of moved components are not generated in ARKA (invisible bars, found 2026-11-18) | Medium | Components render blank | Keep the `@source` entry for the foundation's sources; keep the guard test; add the same check to the CLI's `init` |
| 3 | zod 3 / zod 4 clash if the bridge is copied as source | Medium | Runtime errors in ARKA | Bridge stays pre-built (ADR-0004) |
| 4 | Two implementations drift (package build for ARKA, copies elsewhere) | Medium | Behaviour differs per project | One set of sources feeds both; the CLI records the upstream version of each adopted file |
| 5 | `inPlace.ts` may encode ARKA drill semantics, not generic A2UI behaviour | Unknown | Wrong code moved | Review before moving; keep in ARKA if it is ARKA-specific |
| 6 | A start-up check ties renderers to catalogue names; renaming for neutrality could break ARKA's pinned catalogue 1.9.0 | Medium | App fails at start | Do not rename A2UI component names, only package and symbol names; test against ARKA's real catalogue document |
| 7 | Heavy dependencies (vega, flourish) pulled into every consumer | Medium | Bundle size | Extensions are opt-in components with their own npm dependencies |
| 8 | Large uncommitted ARKA work on the branch when migration starts | Certain today | Merge pain, lost work | Phase 6 only on a clean branch with a confirmed TASK ID (ADR-0010) |
| 9 | Test coupling: moved tests use `@arka/ui` test helpers | Medium | Tests do not run standalone | Foundation test setup provides its own render helper and jsdom stubs |
| 10 | Scope: the requested category list is larger than what exists | Certain | Empty or demo-only folders | ADR-0009: build only real components, mark the rest planned |
