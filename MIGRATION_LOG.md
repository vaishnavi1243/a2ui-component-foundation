# Migration log

Newest entries last. This log records what moved, what stayed, dependency changes, compatibility changes, tests run,
known limitations and remaining work.

## 2026-12-14 Phase 1: audit and architecture proposal

Completed:

- Read-only audit of ARKA's `a2ui-renderer`, `a2ui-catalog` and `ui` packages and their consumers.
- Component inventory, dependency map, rendering flow, styling architecture: `docs/architecture/phase-1-audit.md`.
- Proposed architecture and migration mapping: `docs/architecture/proposed-architecture.md`.
- Risks: `docs/architecture/risks.md`. Decisions: `docs/adr/decision-log.md` (ADR-0001 to ADR-0010).
- Created this independent repository at `/Users/vaishnavi/development/a2ui-component-foundation` (own git history,
  no remote).

Files moved: none. Files retained in ARKA: all. New dependencies: none. Removed dependencies: none.
Compatibility changes: none. ARKA was not modified.

Tests executed: none (documentation only).

Known limitations:

- Charts do not read the theme today; the token bridge is new work (ADR-0008).
- No remote repository exists; publish commands are in the README.

Remaining work: Phases 2 to 7. Open confirmations: ADR-0003 (ARKA consumption mode), ADR-0010 (TASK ID and branch).

## 2026-12-14 Phase 2: foundation build, themes, chart theme bridge

Decision: one repository, one package, themes in the same repository, versioned-package consumption, no CLI
(ADR-0011 to ADR-0014; architecture revision 2).

Completed (new repository only; ARKA unchanged):

- Single package `a2ui-component-foundation`: Vite library build (ESM plus declarations) and a Tailwind-compiled
  `dist/styles.css` with no preflight; `build`, `typecheck`, `test`, `lint`, `format` scripts.
- Design systems in `styles/themes/`: `default` (also on `:root`), `arka` (ARKA's palette, square corners, ECharts 6
  chart colours so ARKA's charts keep their look), `midnight` (dark, to prove selectable systems). Selected by
  `data-theme`, overridable per project; token-to-Tailwind mapping in `styles/base.css`.
- Primitives replacing the five `@arka/ui` symbols the renderer uses: `cn`, `Button`, `Alert`/`AlertTone`, `Card`.
- Chart theme bridge: `readChartTheme`, `toEChartsTheme`, `useChartTheme`, token list `REQUIRED_THEME_TOKENS`.
- `docs/theming.md`.

Files moved from ARKA: none yet (Phase 3). Files retained in ARKA: all.
New dependencies (foundation): class-variance-authority, clsx, tailwind-merge; dev: vite, vitest, jsdom, tailwindcss,
@tailwindcss/cli, React 19 and testing libraries, oxlint, prettier, TypeScript. Versions match ARKA's. Removed: none.
Install note: `undici` is pinned to 8.11.2 (ARKA's version); 8.14 breaks jsdom on Node 22.14.

Tests executed (all in the foundation, `pnpm test`): 8 files, 29 tests passed: primitives (3 files), chart theme read and
ECharts mapping, `useChartTheme` refresh on token change, every theme defines every required token, theme selection by
`data-theme`, restyle on theme switch, project override of one token, compiled CSS contains the components' classes and
ships no reset. `pnpm typecheck` clean; `pnpm lint` clean; `pnpm build` produces `dist/index.js`, `dist/types`,
`dist/styles.css`.

Known limitations:

- No A2UI component has moved yet; charts still live in ARKA and still use ECharts defaults.
- Theme tests run against jsdom's cascade, not a browser; a browser check comes with the playground (Phase 5).
- No remote repository; nothing is published.

Remaining work: Phase 3 (move components by category), Phase 4 (registry and bridge against ARKA's real catalogue
document), Phase 5 (playground, examples, catalogue docs), Phase 6 (ARKA migration, needs a TASK ID, ADR-0010),
Phase 7 (validation).
