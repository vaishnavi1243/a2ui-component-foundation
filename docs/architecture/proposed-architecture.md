# Proposed architecture

Status: proposal from Phase 1, to be confirmed by building Phase 2. Decisions are recorded in
[`../adr/decision-log.md`](../adr/decision-log.md).

## 1. Two distribution channels

The foundation separates what must be one shared, versioned thing from what a project should own.

| Channel | Contents | Why |
| --- | --- | --- |
| **Versioned packages** (`@a2ui-foundation/*`) | The A2UI integration layer: component definitions and prop schemas, the registry, the renderer bridge and message processor, shared types, and the design-token CSS and theme files | Contracts must not drift between projects; upgrades must be one version bump; the v1.0 bridge must stay a pre-built artefact (zod 3 isolation) |
| **Source-first components** (`npx a2ui-foundation add <name>`) | The React implementations: core, charts, financial, storytelling | A project can read, restyle and extend a component without forking a library, as with shadcn/ui |

A source-first component imports only from a small, stable surface: `@a2ui-foundation/core` (types and utilities),
`@a2ui-foundation/tokens` (CSS), and the component's declared npm dependencies. It never imports another project.

## 2. Repository layout

```text
a2ui-component-foundation/
├── packages/
│   ├── core/              # types, prop schemas, registry, A2UI bridge, message processor (published, versioned)
│   ├── tokens/            # design tokens and themes as CSS (published, versioned)
│   └── cli/               # `a2ui-foundation` init / add / diff / update
├── registry/              # source-first component sources, one folder per component + a manifest
│   ├── core/              # text, notice, kpi-card, data-table, button, follow-up, column
│   ├── charts/            # bar, line, area, donut, stacked, scatter, heatmap, treemap, gauge, ...
│   ├── financial/         # forecast, variance, scenario-comparison, waterfall
│   ├── storytelling/      # story-deck, story-step, scrollytelling, narrative-chart
│   └── extensions/        # vega-lite, flourish (heavy or third-party, opt-in)
├── playground/            # browse, theme-switch, inspect props, see A2UI JSON -> rendered
├── docs/                  # architecture, ADRs, component catalogue, adoption guide
├── examples/              # a consuming project, used by the integration tests
└── tests/                 # cross-package: registry mapping, CLI adoption, consumer integration
```

This follows the structure the product owner sketched (core, charts, financial, storytelling, design-system, a2ui, cli,
playground, docs, examples, tests) with two refinements: the `a2ui/` layer and the `design-system/` layer become the
published packages `core` and `tokens`, and the component folders live under `registry/` because they are copied, not
imported. Existing ARKA components keep their current names; new categories (area, combo, funnel, forecast, variance,
scenario-comparison, scrollytelling, narrative-chart) are added only when a real implementation exists, not as empty
folders.

## 3. Component registry contract

Each component folder holds: the React source, its `*.styles.ts`, its prop schema, its A2UI definition, an example
A2UI message, tests, and a `component.json` manifest:

```json
{
  "name": "kpi-card",
  "a2uiName": "KpiCard",
  "category": "core",
  "files": ["kpi-card.tsx", "kpi-card.styles.ts", "kpi-card.schema.ts"],
  "npmDependencies": [],
  "registryDependencies": ["card", "cn"],
  "tokens": ["--card", "--foreground", "--muted-foreground", "--border"]
}
```

`a2ui-foundation add kpi-card` resolves `registryDependencies` transitively, copies files into the project's configured
directory, adds npm dependencies, and checks the project defines the tokens listed.

## 4. A2UI integration layer (`packages/core`)

- **Definition**: a component's name, closed property schema and description (the shape the Catalog Service also holds).
- **Registry**: `registerComponent(definition, renderer)`; unknown names are refused with a named error, never drawn.
- **Bridge**: `buildCatalog(document, renderers)` attaches each renderer to the definition in a validated catalogue
  document, as `buildAnalyticsCatalog` does today. Startup check: a renderer without a definition, or a definition
  without a renderer, is a hard error.
- **Extensions**: a project registers extra components (its own names, its own schema) through the same call without
  touching the protocol; core components and extensions are listed separately in the registry.
- **Out of scope here**: choosing which catalogue version to pin, fetching it, interpreting questions, computing figures.
  Those stay in the consuming application and the Catalogue Service.

## 5. Design system (`packages/tokens`)

Semantic tokens only; components never name a colour.

- Core: `--background --foreground --card --card-foreground --popover --primary --primary-foreground --secondary
  --muted --muted-foreground --accent --border --input --ring --radius`.
- Semantic status: `--success --warning --danger --info` with matching `-foreground`.
- Chart: `--chart-1` to `--chart-8` (categorical), `--chart-sequential-1..5`, `--chart-diverging-neg/neu/pos`,
  `--chart-grid`, `--chart-axis`, `--chart-tooltip-bg`, `--chart-tooltip-fg`, `--chart-legend-fg`.
- Type, space, shadow, motion: `--font-sans --font-mono --text-xs..xl --space-* --shadow-* --duration-* --ease-*`.
- Themes are CSS files that set these variables: `default.css`, `arka.css` (ARKA's six-colour palette, `--radius: 0`,
  no status colours mapped), and a documented template for project themes. A project overrides tokens in its own CSS
  without editing a component.
- **Chart bridge**: a small module reads the active tokens (`getComputedStyle`) and builds the ECharts theme object
  (palette, axis, grid, tooltip, legend), re-reading when the theme class or attribute changes. Option builders take
  that theme instead of hard-coded hex. This is the one place chart colour enters.

## 6. Migration mapping (ARKA to foundation)

| From (ARKA) | To (foundation) | Notes |
| --- | --- | --- |
| `a2ui-renderer` parts and option builders | `registry/{core,charts,storytelling}` | Behaviour preserved; hex colours become token reads |
| `a2ui-renderer` `story/` | `registry/storytelling` | |
| `a2ui-renderer` `vegaLite/`, `flourish/` | `registry/extensions` | Opt-in, heavy dependencies |
| `a2ui-catalog` `catalog.tsx`, `rendererNames.ts`, `surface.tsx` | `packages/core` | Rename away from "analytics"/"arka"; catalogue id becomes a parameter |
| `a2ui-catalog` `catalogue.ts`, `pinned.ts`, `update-catalogue`, `e2e/` | stays in ARKA (`@arka/a2ui-catalog` slimmed) | Catalogue Service boundary |
| `a2ui-renderer` `A2uiSurface`, `readSurface`, v0.1 `types.ts` | stays in ARKA | ARKA's own proposed contract |
| `ui/theme/theme.css` values | `packages/tokens/themes/arka.css` | Structure generalised in `default.css` |
| `@arka/ui` Button, Alert, Card, `cn` | foundation's own minimal copies | ARKA keeps `@arka/ui` |
| `A2uiAnswerSurface`, `useA2uiAnswer`, `followUps.ts`, forecast lab | stays in ARKA | Consumers |

## 7. Phase plan

1. **Phase 1** audit and this proposal (done).
2. **Phase 2** repository foundation: workspace, build, lint, tokens and the default and ARKA themes, chart theme bridge.
3. **Phase 3** component extraction, one category at a time, with tests moving alongside.
4. **Phase 4** `packages/core` registry and bridge, proven against ARKA's real catalogue document.
5. **Phase 5** CLI (`init`, `add`, `diff`, `update`) with a consumer-project integration test.
6. **Phase 6** ARKA migration, on its own ARKA branch (needs a confirmed TASK ID).
7. **Phase 7** validation, documentation, playground.
