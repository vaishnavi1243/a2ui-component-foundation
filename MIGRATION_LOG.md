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

## 2026-12-14 Phase 3: display components moved into the foundation

Moved (copied, not yet removed from ARKA; ARKA is unchanged) from `packages/typescript/a2ui-renderer/src` to
`src/renderer`: all display parts (Text, Notice, KpiCard, DataTable, BarChart, LineChart, Donut, Gauge, Heatmap, Scatter,
StackedBar, Treemap, Waterfall, Bubble, PackedBubble, Bullet, Bump, Radar, Sankey, Sunburst, PictogramChart, BarRace,
YouDrawIt, Flourish embed, Vega-Lite chart, StoryDeck, StoryStep), every chart option builder, `useChart`, story and
linked-highlight helpers, the types, and 24 of ARKA's 26 renderer test files. Fixtures the tests read are copied to
`tests/fixtures/` (`ask-surface-examples.json`, `a2ui-v1-visual-forms.json`).

Left in ARKA on purpose (ADR-0006): `A2uiSurface`, `readSurface`, `renderPart`, the legacy v0.1 surface types and their two
test files. ARKA keeps the Catalogue Service client, pin and `update-catalogue` (ADR-0005).

Changed on the way in (behaviour intended to be identical in ARKA's theme):

- `@arka/ui` imports became the foundation's own `Button`, `Alert`, `Card`, `cn`; the button gained an `xs` size.
- Charts take their colours from the design system: `useChart` reads the chart's own element through `useChartTheme`,
  initialises ECharts with `toEChartsTheme`, and passes the theme to option builders; it redraws when the theme changes.
  Hard-coded colours were removed from waterfall (`--chart-positive/negative/total`), packed bubble (label text and the
  label on a bubble) and bullet (new `--chart-band` token, with the band depth now an opacity). Builders default to a neutral
  fallback theme when called without one (tests, direct use).
- `reveal-stagger` and `reveal-up` moved into `styles/base.css` so the package carries them.
- Two tests that exercised the legacy surface were not moved; `lineChartDrill.test.tsx` lost its `readSurface` case.

Dependencies added to the foundation: echarts 6.1.0, vega 6.4.0, vega-embed 7.3.0, vega-lite 6.5.0 (ARKA's versions).

Checks (foundation): `pnpm typecheck` clean; `pnpm test` 33 files, 197 tests passed (adds waterfall theming tests and an
independence guard: no `@arka/` import, no network call, no colour value outside `chartTheme.ts`); `pnpm build` clean;
`pnpm lint` exit 0 with 53 warnings; Prettier clean.

Known limitations:

- Lint uses ARKA's rules. Rules the moved code already breaks in ARKA are warnings here, not errors, so the move changes no
  behaviour: `react/no-array-index-key`, `jsx-a11y/prefer-tag-over-role`, `vitest/require-mock-type-parameters`,
  `typescript/no-non-null-assertion`, `no-explicit-any`, `no-nested-ternary`, `triple-slash-reference`, and a false
  positive on ECharts' `use()` in `useChart.ts`. To burn down.
- The shared chart chunk is large (1.1 MB, gzip 323 kB), mostly ECharts. (Phase 3 note corrected in Phase 5: Vega is
  not part of it; see below.)
- Charts were checked in jsdom only; the visual comparison against ARKA in a browser is Phase 5 and 7.
- Category folders (`core`, `charts`, `storytelling`) are not created yet: the code sits under `src/renderer` as in ARKA
  to keep the move reviewable. Regrouping is a rename-only step planned with the playground.

Remaining: Phase 4 (registry and bridge against ARKA's real catalogue), Phase 5, Phase 6 (ARKA, needs a TASK ID), Phase 7.

## 2026-12-14 Phase 4: A2UI registry and bridge

Added `src/a2ui` and the `a2ui-component-foundation/a2ui` entry point (ADR-0015 to ADR-0017). ARKA is unchanged.

Moved from `@arka/a2ui-catalog` (copied, not removed): the renderer table (29 components, one thin renderer each, now
built on the foundation's parts and primitives), the component name list, layout styles, `inPlace` (and its test), and the
catalogue and engine tests. Not moved, by decision (ADR-0005): the Catalogue Service client, pin, hash, update tool and
`pinned.ts`.

New API: `buildCatalog(document, renderers?)`, `CatalogueMismatchError` (reasons: NOT_A_CATALOGUE,
INCOMPATIBLE_PROTOCOL, MISSING_RENDERER, MISSING_DEFINITION), `createProcessor(catalog, onAction?)`, `A2uiSurface`,
`RENDERERS`, `RENDERER_NAMES`, `answerAsUpdate`, `canUpdateInPlace`.

Proof against ARKA's real catalogue: the pinned `arka` catalogue document (1.9.0, 29 components) is copied into
`tests/fixtures` and the ported tests build it, render real answer messages through the official A2UI renderer, enforce
the strict processor, apply answers in place, and check every component's schema accepts a minimal valid props object,
rejects unknown props and enforces the enums.

Defect found and fixed during the move (introduced in Phase 3): `useChartTheme` observed the chart element's own inline
style, which ECharts writes on init, so each chart was rebuilt once after drawing. It now ignores the element's own style
and only returns a new theme when a token value changes (new test). The ported "untouched chart stays" test caught it.

Checks (foundation): `pnpm typecheck` clean; `pnpm test` 36 files, 229 tests passed; `pnpm lint` exit 0; `pnpm build`
clean with two entries (`index.js` 1.7 kB plus shared chart chunks; `a2ui.js` 421 kB, 100 kB gzip); zod and the A2UI SDK
appear only in `a2ui.js`; `npm pack --dry-run` lists dist, `styles.css` and the three theme files.

Known limitations:

- The pinned document is a copied fixture, so it does not follow ARKA's pin automatically. Phase 6 should make ARKA's own
  tests build its pinned document with the foundation, which is the check that keeps them in step.
- Fixtures copied from ARKA (`tests/fixtures`) are a snapshot of contracts that ARKA owns.
- Not yet tested from a separate consumer project through `npm pack` (planned in Phase 5 as an example app).

Remaining: Phase 5 (playground, example consumer, catalogue docs), Phase 6 (ARKA, needs TASK ID), Phase 7.

## 2026-12-14 Phase 5: playground, example consumer, documentation

New (foundation only; ARKA unchanged):

- `examples/samples`: one synthetic A2UI sample per component (28 entries: all 29 catalogue components, the story
  deck in click and scroll modes). `tests/samples.test.tsx` proves every sample fits its component's schema from the
  real catalogue document, renders through the strict processor, and that the samples cover every catalogue component.
- `playground/` (`pnpm playground`, Vite, port 5199, dev only, not published): sample browser, design-system switcher,
  a project-override toggle, an editable A2UI JSON pane that re-renders (errors shown as text), and a log of actions
  the surface sends. Uses the library from source.
- `examples/consumer` and `scripts/verify-consumer.sh` (`pnpm verify:consumer`): packs the package, installs the
  tarball into a copy of a small separate project, type-checks and builds it, and checks the chosen and imported
  themes reached the build. Passed.
- `docs/components.md` generated by `pnpm docs:components` from the catalogue document and the samples; a test fails if
  the committed file is stale. `docs/getting-started.md`.

Browser check of the playground (Browser pane): same chart under default, arka and midnight themes; the project
override recoloured the chart and rounded the card without a rebuild; the follow-up button's action reached the log;
an unknown component showed the strict-validation error; no console errors.

Defects found and fixed: chart value labels carried an outline from ECharts' defaults, which looked heavy on the dark
theme; the ECharts theme now sets label colour and no outline for bar, line, scatter, pie and heatmap series.

Checks (foundation): typecheck clean; `pnpm test` 38 files, 289 tests; `pnpm lint` exit 0 (same inherited warnings);
`pnpm build` clean; Prettier clean; `pnpm verify:consumer` OK.

Known limitations:

- A consumer that imports the A2UI entry gets all chart libraries: a single bar chart built to 1.47 MB (449 kB gzip),
  because the renderer table references every component. Correction: Vega-Lite is already split (`vega-embed` is its own
  chunk, loaded by a dynamic import only when a Vega chart renders); the weight in the main chunk is ECharts. Loading
  ECharts lazily, or a per-component renderer registry, is the real size lever and is not done.
- The playground and the component docs use ARKA's published catalogue document as their demo document (a test
  fixture); the library ships no document.
- The playground is checked by hand and by the sample tests, not by its own automated browser test.
- Visual comparison with ARKA's own rendering (same data, both apps) is part of Phase 7.

Remaining: Phase 6 (ARKA migration, needs a confirmed TASK ID and branch, ADR-0010), Phase 7 (validation).

## 2026-12-14 Phase 6 deferred

Decision by the project owner: skip reconnecting ARKA for now. ARKA keeps its own `@arka/a2ui-renderer` and
`@arka/a2ui-catalog` unchanged, so there is nothing to regress there. Phase 7's ARKA regression and side-by-side browser
comparison depend on Phase 6 and wait with it; the foundation's own validation (typecheck, lint, tests, build, packed
consumer) is complete as of Phase 5. To resume: confirm a TASK ID and branch (ADR-0010), then ARKA selects
`data-theme="arka"` and imports from the package.

## 2026-12-14 ECharts loads on demand

`useChart` now loads ECharts through `echartsLoader` (dynamic import of core, charts, components and the SVG renderer,
registered once; a failed load can be retried) and mounts the chart when it arrives; cleanup before arrival mounts
nothing. `useDrawOnChart` reads the loaded module instead of importing it. A chart therefore draws one tick later on
first use; the parts already print their data as text beside the canvas, which is what a failed load leaves.

Measured: shared chart-parts chunk 1,142 kB to 130 kB; ECharts is now five lazy chunks (about 1.1 MB, fetched when the
first chart draws). Example consumer entry chunk 1,471 kB (449 kB gzip) to 733 kB (200 kB gzip). Vega stays its own lazy
chunk.

Tests: two tests that assumed a synchronous chart now wait for it; async waits in the test setup have an 8 s budget
because the first dynamic import is slow under a busy parallel run (three full runs stable, 289 tests). Typecheck, lint
and build clean; `pnpm verify:consumer` OK; playground checked in the browser (charts draw, lazy chunks requested, no
console errors).

Remaining weight in the entry chunk is the A2UI SDK, zod 3 and the renderer table; a per-component registry would be the
next lever and is not done.

## 2026-12-14 Per-component renderer registry

`src/a2ui/renderers.tsx` (one table importing every part) was split mechanically into one module per component
(`src/a2ui/renderers/<Name>.tsx`, each exporting `render`, importing only what it uses) and replaced by
`src/a2ui/registry.tsx`: `RENDERER_LOADERS` (name to dynamic import), `lazyRender` / `lazyRenderers` (load on first use;
a load failure shows a notice in that component's place, not a crashed surface), and `RENDERERS` (the built-in table,
wrapped). `buildCatalog(document, renderers)` is unchanged; a project adds a component by adding a loader. The start-up
check that loaders and `RENDERER_COMPONENT_NAMES` agree is kept.

Tests: new `registry.test.tsx` (every name has a loader; a surface with only Text loads only the Text module; a custom
loader replaces a built-in; a failing module leaves a notice and the rest of the surface). Two existing tests now await
lazily loaded buttons and the Flourish frame. 293 tests, typecheck, lint clean.

Measured (example consumer): entry chunk 733 kB to 641 kB (200 kB to 175 kB gzip); each part file (basic, chart, more
chart, interactive, story, Flourish, Vega) is its own chunk, fetched when first used. The entry still carries the A2UI
SDK, zod 3 and the catalogue schema code, which a registry cannot remove.

Known limitation: granularity follows the part files (for example Donut, Gauge and Heatmap share one chunk), not one
chunk per component.

## 2026-12-14 Playground redesigned after Tremor's docs page

Referenced https://www.tremor.so/docs/visualizations/area-chart (not copied): each component is now a docs page with a
category eyebrow, large title, one-line description, Preview and Code tabs, the framed preview, the actions the surface
sent, and a Properties table (name, required, type) read from the catalogue document. The design system is a segmented
control in a top bar next to the project-override toggle; the sidebar scrolls on its own and becomes a select on narrow
screens. Tokens only, so all three themes restyle the page itself.

Defect found and fixed: `Button` relied on a CSS reset for its border and background, so without one (the library ships
none) the browser's native button chrome showed on ghost buttons. `Button` now sets `border-transparent bg-transparent`
itself, and a variant's own classes replace them (tests added).

Shared: `examples/catalogueProps.ts` (property reading) now serves both the playground and the generated docs; the docs
are byte-identical. Checked in the browser at 1280 wide (default and midnight themes, Code edit shows in Preview, no
console errors).

Known: the line chart's target label ("Target") is clipped at the right edge of the plot. That is the renderer's own
grid margin, unchanged from ARKA, and not addressed here.

## 2026-12-14 Core, analytics and extension renderers separated

`src/a2ui/renderers/` is now `core/` (Column, Text), `analytics/` (25 components) and `extensions/` (VegaLiteChart,
FlourishChart); the registry's `RENDERER_ENTRIES` gives every component a `RendererKind` (core, analytics, extension),
with `RENDERER_KINDS` and `rendererNamesOfKind` exported. The generated component reference has a Kind column read from
the folders, and each playground page shows a Kind badge. Tests: kinds and folder contents agree (every component has a
module in the folder of its kind, none elsewhere). The split of "standard" versus "added" is a judgement: only Column and
Text mirror the protocol's own components; the rest are this catalogue's additions.

Not done: a separate entry point for the extensions. They already load on demand (and Vega's engine is its own chunk),
so an entry point would add an import path without removing downloaded code.

## 2026-12-14 Phase 6: ARKA reconnected behind a flag

ARKA branch `feat/arka-350-a2ui-foundation-adoption` (from `feat/arka-350-p9c-story-states-a11y-e2e`, TASK ARKA-350, user
confirmed; nothing committed, pushed or deployed in ARKA). Changes in `apps/web-workspace` only:

- `package.json` and `pnpm-lock.yaml`: `a2ui-component-foundation` as `file:` dependency (a directory, so React resolves from
  ARKA, not from the foundation).
- `features/ask-arka/a2uiEngine/`: `a2uiEngine` (picks one engine by `VITE_A2UI_FOUNDATION_ENABLED`, a top-level `await import`),
  `catalogEngine` (today's `@arka/a2ui-catalog`), `foundationEngine` (pinned catalogue document narrowed, `buildCatalog`,
  foundation styles and the `arka` theme), the engine type, and a contract test run once per engine.
- `useA2uiAnswer` and `A2uiAnswerSurface` go through the engine; the processor is now made inside the refusing `try`, so an
  engine whose catalogue cannot be joined falls back to the legacy surface instead of crashing the page.
- `vite-env.d.ts`: the new flag.

Found on the way: both SDK copies register the same custom elements, so both engines cannot load in one page; tests run one
engine per file and the build keeps one chunk (flag off: only `catalogEngine`; on: only `foundationEngine`, verified from
real builds).

Checks (ARKA): type check clean; engine tests 9, hook and surface tests green; full web-workspace suite 6164 passed, 2 failed
(structure rule: fixed here by giving each engine its own folder; types rule: `componentGallery/.../gallerySurface.ts` from
another session's untracked work, not mine); oxlint no errors (inherited warnings); production builds with the flag off and on.

NOT done: a real answer drawn by the foundation engine in the browser. In mock mode Ask ARKA still calls the Gateway
(403), so the comparison needs the full stack: Phase 7.

## 2026-12-14 Phase 7: compared against ARKA with the full stack

Ran the same answers through ARKA's own renderer (existing dev server on 5173, flag off) and the foundation engine (a
second dev server on 5174, `VITE_A2UI_FOUNDATION_ENABLED=true`), against the already running backend (Runtime, Gateway,
Analytics, Catalogue Service 1.9.0, signed in as the local test member). Questions: "Revenue by business unit" (KPI card,
follow-up buttons, table, bar chart with drill) and "Monthly revenue by business unit" (KPI, line chart, table).

Found and fixed:

1. Precompiled `styles.css` next to ARKA's Tailwind duplicated every utility and collapsed ARKA's shell layout. ARKA now
   compiles the foundation's classes with its own Tailwind (`@source`) and imports only the `arka` theme (ADR-0019).
2. KPI card was 24px shorter: foundation `Card` gap 16px vs ARKA's 24px. Aligned (`gap-6`).
3. Follow-up buttons had an ink border and no shadow: ARKA's outline button is hairline-bordered with `shadow-xs` and an
   accent hover text. Aligned.

After the fixes, for both answers: same component test ids (19 on the first), same column height (878 and 1120), same card
height (266), same tile, table and chart sizes, same borders and fills, same series colours (`#5070dd`, `#b6d634`,
`#505372`). A follow-up click asked the next question and the foundation engine drew the answer. No console errors from
the foundation path.

NOT covered: the other 25 components in a live answer (only KPI, buttons, table, bar and line charts were produced by the
questions asked; the rest are covered by the foundation's own samples and tests), pixel-level image diff (compared computed
styles and sizes, plus screenshots by eye), dark mode and phone widths, the story deck.

## Basic Catalog: the other 16 official components

Audit finding: only Column and Text of the 18 standard components existed, as reduced copies from ARKA's catalogue; the
playground's "Basics" group was those two plus four custom ones. The SDK defined all 18 but shipped no React renderer.
Done (ADR-0020): renderers for Row, List, Card, Tabs, Modal, Divider, Image, Icon, Video, AudioPlayer, Button,
TextField, CheckBox, ChoicePicker, Slider and DateTimeInput; Column gained `justify`/`align`, Text gained `variant`;
`buildFoundationCatalog` / `buildBasicCatalog`; samples for all 18; playground sections Official A2UI / Custom built from
the registry; generated reference lists the specification's own properties. Checked: 352 tests (including behaviour:
tab switching, modal open and close, button actions, two-way binding of each input into the data model, URL refusal),
typecheck, lint (0 errors), build, packed-consumer install; the playground draws chips, tabs, icon and image in a real
browser. Not done: `weight`, validation `checks` display, video and audio playback with real media (jsdom cannot), dark
theme review of the new components, ARKA is not yet switched to the combined catalogue.

## Theme playground and theme consumption API

Added a theme system on top of the unchanged components (ADR-0021). `src/theme/config`: schema and validation,
OKLCH colour derivation (contrast checked), radius, scaling and type tokens, `resolveTheme`, `themeToCss`,
`ThemeProvider` and `useTheme`, built-in themes, JSON Schema (`schema/theme.schema.json`). Components read
`--a2ui-<component>-<property>` variables with fallbacks to their old look (KpiCard, DataTable, Button, TextField, Card,
charts); charts gained an adapter (grid, legend position, label size, bar width, line width, point size, palette,
tooltip, height). Playground: Theme panel (global theme and component tabs), a theme gallery of the registered
components, per-preview scoping of component overrides, saved themes, import and export. Consumer: `examples/consumer`
applies `examples/themes/acme.theme.json`, exported from the playground, through the packed package. Docs:
`docs/theme-api.md`. Checked: 389 tests, typecheck, lint (0 errors), format, `pnpm verify:consumer`; in a real browser
the playground changes appearance, radius, scaling and component values live, and the packed consumer switches
light, dark and accent at runtime. Not done: the Notice, Alert, Tabs and Modal component panels (they follow global
tokens), per-instance overrides, dark and system review of every component by eye, ARKA does not use the theme
provider yet.
