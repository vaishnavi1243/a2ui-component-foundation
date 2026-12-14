# Risks and compatibility considerations

| # | Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- | --- |
| 1 | Chart colours change when charts start reading tokens, so ARKA's dashboards look different | High if unmanaged | Visible regression | ARKA theme sets chart tokens to today's colours (ADR-0008); compare before and after in the browser per chart |
| 2 | Tailwind classes of moved components are not generated in ARKA (invisible bars, found 2026-11-18) | Low now | Components render blank | The package ships compiled `styles.css`, so the consumer does not scan component sources; a test asserts the compiled CSS contains the components' classes |
| 3 | zod 3 / zod 4 clash | Medium | Runtime errors in ARKA | A2UI libraries and zod 3 are bundled in the built output (ADR-0004) |
| 4 | A theme change in the foundation alters ARKA's look unexpectedly | Medium | Visual regression | ARKA selects its own theme; foundation theme edits are versioned; browser comparison before accepting an upgrade |
| 5 | `inPlace.ts` may encode ARKA drill semantics, not generic A2UI behaviour | Unknown | Wrong code moved | Review before moving; keep in ARKA if it is ARKA-specific |
| 6 | A start-up check ties renderers to catalogue names; renaming for neutrality could break ARKA's pinned catalogue 1.9.0 | Medium | App fails at start | Do not rename A2UI component names, only package and symbol names; test against ARKA's real catalogue document |
| 7 | Heavy dependencies (vega, flourish) pulled into every consumer | Medium | Bundle size | Extensions are opt-in components with their own npm dependencies |
| 8 | Large uncommitted ARKA work on the branch when migration starts | Certain today | Merge pain, lost work | Phase 6 only on a clean branch with a confirmed TASK ID (ADR-0010) |
| 9 | Test coupling: moved tests use `@arka/ui` test helpers | Medium | Tests do not run standalone | Foundation test setup provides its own render helper and jsdom stubs |
| 10 | Scope: the requested category list is larger than what exists | Certain | Empty or demo-only folders | ADR-0009: build only real components, mark the rest planned |
