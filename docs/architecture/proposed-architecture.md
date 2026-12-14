# Proposed architecture (revision 2)

Status: revised on 2026-12-14 after the product owner's decision to keep the whole foundation and design system in
**one independent repository** with no separate CSS or design-system packages. Replaces revision 1 (two distribution
channels, a CLI, `packages/core`, `packages/tokens`). Decisions are in [`../adr/decision-log.md`](../adr/decision-log.md)
(ADR-0003 is superseded by ADR-0011 to ADR-0014).

## 1. One repository, one package, one consumption mechanism

| Question | Decision |
| --- | --- |
| Repositories | One: `a2ui-component-foundation`. No separate CSS or design-system repository. |
| Packages | One published package, `a2ui-component-foundation`. No `core`, `tokens` or `cli` sub-packages. |
| Consumption | A **versioned package**. No registry or CLI for now. |
| Styling | Compiled CSS and theme files ship inside the same package. |

Why a versioned package and not a registry/CLI (the evaluation the decision asked for):

| Criterion | Versioned package | Registry + CLI (copy source) |
| --- | --- | --- |
| ARKA "stops owning the implementation" | Yes: one implementation, upgraded by version | No: ARKA holds copies again |
| zod 3 vs zod 4 (Phase 1 finding) | Solved: the bridge is built, zod bundled | Needs a built artefact anyway |
| Tailwind class generation (the 2026-11-18 invisible-bars bug) | Solved: the package ships its compiled CSS | Source copied into the app, scanned by the app's Tailwind |
| Local customisation | Through theme tokens and CSS overrides; deeper changes by contribution | Edit the copied source freely |
| Build and maintenance cost | One build, one version | A registry format, CLI, diff and update logic, and a second build for ARKA |
| Needed now | Yes | Only if a consumer must fork component internals; nobody has asked |

The registry/CLI route is deferred, not rejected: the source layout below (one folder per component with its schema,
styles, tests and example) is what a registry would copy, so it can be added later without restructuring.

## 2. Repository layout

```text
a2ui-component-foundation/
├── src/
│   ├── primitives/        # minimal Button, Alert, Card, cn (replace the five @arka/ui symbols; token-driven)
│   ├── a2ui/              # registry, bridge to @a2ui/react, message processor, extension registration, types
│   ├── theme/             # chart theme bridge: CSS tokens -> ECharts theme; theme provider helpers
│   ├── components/
│   │   ├── core/          # text, notice, kpi-card, data-table, follow-up-button, column
│   │   ├── charts/        # bar, line, donut, stacked-bar, scatter, heatmap, treemap, gauge, waterfall, bubble, ...
│   │   ├── financial/     # forecast, variance, scenario-comparison (built when implemented, see ADR-0009)
│   │   ├── storytelling/  # story-deck, story-step (scrollytelling, narrative-chart when implemented)
│   │   └── extensions/    # vega-lite, flourish (heavy or third-party; opt-in imports)
│   └── index.ts
├── styles/
│   ├── base.css           # token -> Tailwind semantic mapping, shared utilities and animations
│   └── themes/
│       ├── default.css    # the default design system
│       ├── arka.css       # ARKA's design system (six-colour palette, square corners, no status colours)
│       └── <name>.css     # one file per additional design system
├── playground/            # Vite app: browse components, switch themes, inspect props, A2UI JSON -> rendered
├── examples/              # a minimal consuming project (also an integration test)
├── tests/                 # cross-cutting: registry mapping, theme switching, token overrides, consumer integration
└── docs/                  # architecture, ADRs, component catalogue, theming guide, adoption guide
```

Each component folder holds the React source, its `*.styles.ts`, its prop schema, one example A2UI message and its
tests. Folders exist only for working, tested components (ADR-0009).

## 3. Design systems and themes (same repository)

- A **design system** is one CSS file in `styles/themes/` that sets semantic tokens. Components name tokens, never colours,
  spacing or fonts.
- **Selecting a theme**: import `a2ui-component-foundation/styles.css` once, import the chosen theme file(s), and set
  `data-theme="<name>"` on any ancestor (the whole app, or just a subtree). `default` also applies to `:root`.
  Two themes can coexist on one page (different subtrees); the playground switches the attribute at runtime.
- **Project overrides** without touching the foundation: the consumer declares the same variables in its own CSS after
  the theme, on `:root` or `[data-theme='x']`, for example `--primary` or `--chart-1`. Nothing else is required.
- **Token groups**: surface and text (`--background --foreground --card --card-foreground --popover --muted
  --muted-foreground --border --input --ring`), brand (`--primary --primary-foreground --secondary --accent`),
  status (`--success --warning --danger --info`, each with `-foreground`), shape and depth (`--radius --shadow-sm
  --shadow-md`), type (`--font-sans --font-mono --text-scale`), motion (`--duration-fast --duration-base --ease-out`),
  and chart (`--chart-1..8`, `--chart-grid`, `--chart-axis`, `--chart-label`, `--chart-tooltip-bg`,
  `--chart-tooltip-fg`, `--chart-tooltip-border`, `--chart-positive`, `--chart-negative`, `--chart-total`).
- **ARKA's tokens already use these names** (`--background`, `--foreground`, `--card`, `--primary`, `--muted`,
  `--border`, `--ring`, `--surface-strong`), so the foundation components render correctly against ARKA's existing
  `:root` before any migration; `arka.css` adds the missing chart tokens and status tokens with ARKA's values.
- **Charts follow the theme** through the chart theme bridge: it reads the active tokens from the chart's own element
  (so subtree themes work), builds the ECharts theme object (palette, axis, split lines, tooltip, legend, text), and is
  re-read when `data-theme` or the class list changes. Option builders receive that theme and name no colour.

## 4. A2UI integration (`src/a2ui`)

Unchanged contract (ADR-0002); one module, not a package:

- **Definition and registry**: `registerComponent(name, renderer)`; unknown names are refused with a named error and
  never drawn.
- **Bridge**: `buildCatalog(document, renderers)` attaches each renderer to its definition from an already validated
  catalogue document (what `buildAnalyticsCatalog` does today); a renderer without a definition or the reverse is a
  start-up error.
- **Extensions**: a project registers additional components (own names, own schema) through the same call; the
  registry lists core components and extensions separately, and extensions never alter the protocol.
- **Not here**: choosing, fetching or pinning a catalogue (Catalogue Service client stays in ARKA, ADR-0005),
  interpreting questions, computing figures, permissions.
- The A2UI libraries (`@a2ui/react`, `@a2ui/web_core`, zod 3) are bundled into the foundation's `dist` so a consumer on
  zod 4 is unaffected (ADR-0004).

## 5. Build and consumption

- Build: Vite library mode to ESM plus type declarations; React, ReactDOM and ECharts as peer or optional
  dependencies as decided per component; Vega and Flourish code only in the `extensions` entry so a consumer that never
  imports it never pays for it. `styles.css` is compiled once with Tailwind CLI from `base.css`.
- Entry points (one package, a few subpaths, no sub-packages): `.` (everything), `./extensions` (vega-lite, flourish),
  `./styles.css`, `./themes/default.css`, `./themes/arka.css`.
- ARKA's first migration consumes the package from a path or git dependency until a registry location exists; moving to
  a published version is a one-line change.

## 6. Migration mapping (ARKA to foundation)

| From (ARKA) | To (foundation) | Notes |
| --- | --- | --- |
| `a2ui-renderer` parts and option builders | `src/components/{core,charts,storytelling}` | Behaviour preserved; hard-coded hex becomes token reads through the chart theme |
| `a2ui-renderer` `vegaLite/`, `flourish/` | `src/components/extensions` | Own entry point |
| `a2ui-catalog` `catalog.tsx`, `rendererNames.ts`, `surface.tsx` | `src/a2ui` | Package and symbol names lose "analytics"/"arka"; A2UI component names and the catalogue id are unchanged |
| `a2ui-catalog` `catalogue.ts`, `pinned.ts`, `update-catalogue`, `e2e/` | stays in ARKA (a slimmed `@arka/a2ui-catalog`) | Catalogue Service boundary |
| `a2ui-renderer` `A2uiSurface`, `readSurface`, v0.1 `types.ts` | stays in ARKA | ARKA's own proposed contract |
| `ui/theme/theme.css` values | `styles/themes/arka.css` | ARKA selects this theme |
| `@arka/ui` Button, Alert, Card, `cn` | `src/primitives` | ARKA keeps `@arka/ui` for its own screens |
| `A2uiAnswerSurface`, `useA2uiAnswer`, `followUps.ts`, forecast lab | stays in ARKA | Consumers |

## 7. Phase plan (revised)

1. **Phase 1** audit (done).
2. **Phase 2** foundation: single-package build, lint, type check and test setup; `styles/` with the token mapping, default
   and ARKA themes; primitives; chart theme bridge with tests.
3. **Phase 3** component extraction by category (core, charts, storytelling, extensions), tests moving with them,
   charts switched from hard-coded colours to the bridge.
4. **Phase 4** `src/a2ui` registry and bridge proven against ARKA's real pinned catalogue document.
5. **Phase 5** playground, examples, catalogue docs, consumer integration test. (The CLI phase is removed; see ADR-0013.)
6. **Phase 6** ARKA migration on its own branch, once a TASK ID is confirmed (ADR-0010).
7. **Phase 7** validation: foundation build, lint, types and tests; ARKA regression tests; browser comparison.
