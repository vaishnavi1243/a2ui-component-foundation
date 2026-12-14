# Phase 1 audit: ARKA's reusable A2UI component system

Audited from `/Users/vaishnavi/development/arka` on branch `feat/ARKA-350-p9c-story-states-a11y-e2e`
(2026-12-14). Read-only: nothing in ARKA was changed by this audit.

## 1. What exists today

Two ARKA packages hold all reusable A2UI rendering, plus one design-system package they lean on:

| Package | Size | Role |
| --- | --- | --- |
| `packages/typescript/a2ui-renderer` (`@arka/a2ui-renderer`) | 51 source files, 26 test files, about 7,900 lines | The display parts (React + ECharts / Vega-Lite), their option builders, the story deck, and a legacy closed-surface renderer (`A2uiSurface`, `readSurface`) |
| `packages/typescript/a2ui-catalog` (`@arka/a2ui-catalog`) | 8 source files, 6 test files, about 2,800 lines | The A2UI v1.0 bridge: one thin React renderer per component name wrapping a part, `buildAnalyticsCatalog(document)`, the message processor factory, and the Catalogue Service client / pin |
| `packages/typescript/ui` (`@arka/ui`) | n/a | shadcn-style primitives, `cn`, `theme/theme.css` (ARKA palette and tokens) |

Consumers in `apps/web-workspace`: `A2uiAnswerSurface`, `useA2uiAnswer`, `followUps.ts`, `AskArkaPage`, and the forecast
lab (`forecastSurfaces.ts`, `useLabSurface`, `ForecastAnswer`). The app's `globals.css` generates the renderer's and
catalogue's Tailwind classes with `@source` entries (a test, `tailwindSources.test.ts`, guards this).

## 2. Component inventory

Classification key: **G** generic reusable, **V** visualization, **I** A2UI integration or renderer,
**D** design-system infrastructure, **A** ARKA-specific application component, **B** business-specific, stays in ARKA.

A2UI compatibility is "v1.0 catalogue" when the component is in the 29-component analytics catalogue (`urn:arka:catalog:analytics:1.9.0`,
`RENDERER_COMPONENT_NAMES`), and "legacy surface" when it is also in the older `ComponentType` closed surface (v0.1).

| Component | Current location | Dependencies | A2UI compatibility | Class | Reusable? | Migration action |
| --- | --- | --- | --- | --- | --- | --- |
| Column | `a2ui-catalog/src/catalog.tsx` | `@a2ui/react` | v1.0 catalogue | G | Yes | Move (layout core) |
| Text | `a2ui-renderer/components/surfaceParts.tsx` (`TextPart`), `displayText.ts` | React | both | G | Yes | Move |
| Notice | `surfaceParts.tsx` (`NoticePart`) | `@arka/ui` Alert, AlertTone | both | G | Yes | Move; replace Alert with foundation primitive |
| KpiCard | `surfaceParts.tsx` (`KpiCardPart`) | `@arka/ui` Card; inline trend line | both | G / V | Yes | Move; replace Card with foundation primitive |
| DataTable | `surfaceParts.tsx` (`DataTablePart`) | `@arka/ui` Button (row actions) | both | G | Yes | Move |
| FollowUpButton | `catalog.tsx` | `@arka/ui` Button | v1.0 catalogue | G | Yes | Move the component; the follow-up id map (`followUps.ts`) stays in ARKA |
| BarChart | `surfaceParts.tsx` (`BarChartPart`), `barChartOption.ts`, `barChartDrill` | ECharts | both | V | Yes | Move |
| LineChart | `surfaceParts.tsx`, `lineChartOption.ts` | ECharts | both | V | Yes | Move |
| DonutChart | `chartParts.tsx`, `donutChartOption.ts` | ECharts | both | V | Yes | Move |
| WaterfallChart | `chartParts.tsx`, `waterfallChartOption.ts` | ECharts; 3 hard-coded hex colours | both | V | Yes | Move; tokenise colours |
| TreemapChart | `chartParts.tsx`, `treemapChartOption.ts` | ECharts | both | V | Yes | Move |
| ScatterChart | `chartParts.tsx`, `scatterChartOption.ts` | ECharts | both | V | Yes | Move |
| HeatmapChart | `chartParts.tsx`, `heatmapChartOption.ts` | ECharts | both | V | Yes | Move |
| StackedBarChart | `chartParts.tsx`, `stackedBarChartOption.ts` | ECharts | both | V | Yes | Move |
| GaugeChart | `chartParts.tsx`, `gaugeChartOption.ts` | ECharts | both | V | Yes | Move |
| BubbleChart | `moreChartParts.tsx`, `bubbleChartOption.ts` | ECharts | both | V | Yes | Move |
| PackedBubbleChart | `moreChartParts.tsx`, `packedBubbleChartOption.ts`, `packedBubbleLayout.ts`, `packedBubbleMorph.ts` | ECharts custom series, hard-coded hex | both | V | Yes | Move; tokenise colours |
| BulletChart | `moreChartParts.tsx`, `bulletChartOption.ts` | ECharts | both | V | Yes | Move |
| BumpChart | `moreChartParts.tsx`, `bumpChartOption.ts` | ECharts | both | V | Yes | Move |
| PictogramChart | `moreChartParts.tsx` | ECharts | both | V | Yes | Move |
| RadarChart | `moreChartParts.tsx`, `radarChartOption.ts` | ECharts | both | V | Yes | Move |
| SankeyChart | `moreChartParts.tsx`, `sankeyChartOption.ts` | ECharts | both | V | Yes | Move |
| SunburstChart | `moreChartParts.tsx`, `sunburstChartOption.ts` | ECharts | both | V | Yes | Move |
| BarRaceChart | `interactiveChartParts.tsx`, `barRaceChartOption.ts`, `useBarRace.ts` | ECharts | both | V | Yes | Move |
| YouDrawItChart | `interactiveChartParts.tsx`, `youDrawItChartOption.ts`, `useDrawOnChart.ts`, `drawEstimate.ts` | ECharts | both | V | Yes | Move |
| VegaLiteChart | `vegaLite/` (`VegaLiteChartPart`, `buildVegaLiteSpec`, `useVegaLite`) | vega, vega-embed, vega-lite | both | V | Yes | Move as an optional extension (heavy dependency) |
| FlourishChart | `flourish/` | Flourish embed (third-party service) | both | V | Yes, optional | Move as an optional extension |
| StoryDeck | `story/StoryDeckPart.tsx`, `useStoryDeck.ts`, `StoryHighlightContext.tsx`, `emphasiseFigures.tsx` | `@arka/ui` Button | both | V (storytelling) | Yes | Move |
| StoryStep | `story/StoryStepPart.tsx` | none beyond React | both | V (storytelling) | Yes | Move |
| Chart plumbing | `useChart.ts`, `chartMotion.ts`, `whenVisible.ts`, `linkedHighlight.ts`, `chartParts.tsx` helpers | ECharts, React | n/a | D / V | Yes | Move |
| Reveal animation | `styles.ts` (`reveal-stagger`), `theme.css` keyframes | Tailwind | n/a | D | Yes | Move to the design system |
| Legacy closed surface | `A2uiSurface.tsx`, `readSurface.ts`, `types.ts` (`ComponentType`, v0.1) | React | legacy surface | I / A | Partly | **Stays in ARKA for now** (contract `a2ui-ask-surface` is ARKA's proposed contract); revisit as a `legacy` adapter |
| v1.0 registry bridge | `catalog.tsx` (`buildAnalyticsCatalog`, `RENDERER_NAMES`), `rendererNames.ts` | `@a2ui/react`, `@a2ui/web_core`, zod 3 | v1.0 catalogue | I | Yes | Move; remove the "analytics" and "arka" naming |
| Message processor | `surface.tsx` (`createAnalyticsProcessor`), `inPlace.ts` | `@a2ui/web_core` | v1.0 | I | Yes | Move (review `inPlace.ts` for ARKA drill semantics first) |
| Catalogue Service client and pin | `catalogue.ts`, `pinned.ts`, `scripts/update-catalogue.ts`, `e2e/` | fetch, ARKA catalogue id, pinned snapshot | v1.0 | I / B | **No** | **Stays in ARKA** (Catalogue Service boundary, requirement 10) |
| Tokens and theme | `ui/src/theme/theme.css` | Tailwind v4 | n/a | D | Structure yes, values no | Split: token structure becomes the foundation default; ARKA values become the ARKA theme |
| UI primitives | `ui/src/components/*` (Button, Alert, Card) and `cn` | Radix, shadcn, tailwind-merge | n/a | D | Yes, a small subset | Foundation ships its own minimal Button, Alert, Card and `cn`; ARKA keeps `@arka/ui` |
| App wiring | `A2uiAnswerSurface`, `useA2uiAnswer`, `followUps.ts`, `AskArkaPage` | `@arka/a2ui-catalog`, Runtime responses | n/a | A / B | No | Stays in ARKA |
| Forecast lab | `forecastLab/` (surfaces, rules, hooks) | `@arka/a2ui-catalog` | n/a | B | No | Stays in ARKA; it is a consumer |

## 3. Dependency map

Renderer (`@arka/a2ui-renderer`):

- Runtime: `echarts` 6.1.0, `vega` 6.4.0, `vega-embed` 7.3.0, `vega-lite` 6.5.0, `@arka/ui`.
- Peer: `react` ^19.
- `@arka/ui` is imported in 7 source files and only for `Button`, `Alert`, `AlertTone`, `Card` and `cn`.
- No import of `@arka/api-client`, no network call, no storage, no tenant or workspace string. The renderer is already
  free of ARKA application coupling.

Catalogue (`@arka/a2ui-catalog`):

- Runtime: `@a2ui/react` 0.15.0, `@a2ui/web_core` 0.15.0, `zod` 3.25.76, `@arka/a2ui-renderer`, `@arka/ui`.
- Built with Vite to `dist/` so its zod 3 never meets the app's zod 4. This constraint travels with the code.
- Coupled to the Catalogue Service through `catalogue.ts`, `pinned.ts` and the update script.

Design system (`@arka/ui` theme):

- Tailwind v4 with a six-colour palette (ink, paper, wash, panel, hairline, neutral), `--radius: 0`, semantic tokens
  (`--background`, `--foreground`, `--card`, `--primary`, `--muted`, `--border`, `--ring`, `--surface-strong`), a dark
  palette block, and `@theme` animation definitions.
- There are **no chart tokens** (`--chart-1` and so on) and no success, warning, danger or info tokens by design.

## 4. Current rendering flow

1. Runtime produces A2UI v1.0 messages (catalogue 1.9.0, pinned `(catalogId, version, sha256)`).
2. The app's `useA2uiAnswer` feeds them to a processor created by `createAnalyticsProcessor`, whose catalogue comes from
   `buildAnalyticsCatalog(document)`: the Catalog Service's component definitions, each attached to its React renderer.
3. Each renderer is a thin wrapper around a display part from `@arka/a2ui-renderer`; data arrays arrive through
   `@path` bindings; figures are exact decimal strings and are never recomputed.
4. A part draws through `useChart` (ECharts SVG renderer) with `chartMotion` and `whenVisible` (draw-in on scroll), or
   through Vega-Lite or the Flourish iframe.
5. A name without a renderer, or a renderer without a name, stops the app at start-up (`RENDERER_COMPONENT_NAMES`
   check); a catalogue document that disagrees with the renderers is refused by `validateCatalogue`.

A second, older path (`A2uiSurface` with `readSurface`) renders the legacy v0.1 closed surface from the same parts.

## 5. Current styling architecture

- Components carry Tailwind classes in `*.styles.ts` using semantic token classes only (`bg-card`, `text-muted-foreground`).
- Classes are generated by the app: `globals.css` lists `@source` for `ui`, `a2ui-renderer` and `a2ui-catalog`.
  A consumer that forgets this gets invisible bars (found in browser validation on 2026-11-18).
- **Charts do not read the theme.** ECharts uses its default palette; three option builders hard-code hex
  (`waterfallChartOption.ts` `#475569 / #15803d / #b91c1c`, `packedBubbleChartOption.ts` `#ffffff / #6b7280`).
  Tooltips, legends and grid lines use ECharts defaults. A themeable foundation therefore needs a new token-to-ECharts
  layer; this is new work, not a move.
- Theme is light only in practice; the dark block exists but is not wired to a mode switch.

## 6. Findings that shape the design

1. The reusable code is already isolated: the renderer has no ARKA application imports. Extraction is mostly a move
   plus replacing five `@arka/ui` symbols.
2. The Catalogue Service client and pin must not move (boundary with the independent Catalogue Service).
3. Chart theming is absent today, so "charts respond to the active theme" is new implementation.
4. The source-first (copy) model and "ARKA stops owning the implementation" pull in different directions; see ADR-0003.
5. The zod 3 / zod 4 split means the v1.0 bridge must stay a pre-built artefact, which conflicts with pure
   source-copy for that one layer; see ADR-0004.
6. Tailwind class generation depends on consumers scanning the component sources, which a copy model satisfies
   naturally (the source is in the consumer's tree) but a package model does not (needs `@source`).
