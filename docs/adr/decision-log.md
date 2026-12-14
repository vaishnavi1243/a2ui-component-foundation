# Architecture decision log

Format: context, decision, consequences. Status is `accepted` (chosen as the safest option consistent with the
requirements), `needs confirmation` (a human decision is still wanted), or `superseded`.

## ADR-0001 Independent repository, sibling to ARKA

- Context: the foundation must build, test and run without ARKA.
- Decision: a separate git repository at `/Users/vaishnavi/development/a2ui-component-foundation`, its own history,
  one package (not a workspace, ADR-0011). No remote yet; publishing commands are in the README.
- Consequences: ARKA consumes it as a dependency; nothing in the foundation may import an ARKA path.
- Status: accepted.

## ADR-0002 Keep the A2UI v1.0 catalogue protocol unchanged

- Context: ARKA renders A2UI v1.0 through `@a2ui/react` and `@a2ui/web_core` 0.15.0 against catalogue 1.9.0.
- Decision: the foundation builds on the same libraries and the same message shapes; it adds a registry and bridge but
  no new protocol. Extensions register extra component names through the same call.
- Consequences: ARKA's existing generated UI keeps rendering; the Catalog Service remains the owner of definitions.
- Status: accepted.

## ADR-0003 Two distribution channels: versioned packages and source-first components (superseded)

- Context: the requirement asks for shadcn-style source ownership, and also for ARKA to stop owning the implementation.
  A copy model puts a copy of every adopted component back in ARKA, which contradicts "remove duplicated reusable
  implementations".
- Decision: contracts, the registry/bridge, tokens and themes are versioned packages; component implementations are
  source-first via the CLI. **For ARKA's first migration only**, ARKA consumes the components through a workspace or
  git dependency on a package build of the same sources (the smallest safe migration, no behaviour change), and
  other projects adopt by copy. The same sources feed both, so there is one implementation.
- Consequences: a build target that emits the registry sources as a package must exist (Phase 2/3). ARKA can later
  switch to copy-adoption without changing component code.
- Status: superseded on 2026-12-14 by ADR-0011 to ADR-0013 (single repository, one package, no CLI for now).

## ADR-0004 The v1.0 bridge stays a pre-built artefact

- Context: `@a2ui/react` needs zod 3; ARKA's app uses zod 4. ARKA solves it by shipping `@arka/a2ui-catalog` built.
- Decision: the A2UI libraries and zod 3 are bundled into the foundation's built output (`src/a2ui`), never copied as source.
- Consequences: a consumer on zod 4 is unaffected, as ARKA's app is today.
- Status: accepted.

## ADR-0005 Catalogue Service client and pin stay in ARKA

- Context: requirement 10 keeps the Component Catalogue Service separate; `catalogue.ts`, `pinned.ts` and
  `update-catalogue` fetch, pin and hash ARKA's catalogue.
- Decision: they do not move. The foundation's `buildCatalog(document, renderers)` accepts an already validated
  document; where it comes from is the consumer's concern.
- Status: accepted.

## ADR-0006 The legacy v0.1 closed surface stays in ARKA for now

- Context: `A2uiSurface` / `readSurface` implement ARKA's proposed `a2ui-ask-surface` contract, not the shared protocol.
- Decision: leave it in ARKA; it keeps using parts that now come from the foundation. Revisit as an optional
  `legacy` adapter once the v1.0 path is migrated.
- Status: accepted.

## ADR-0007 The foundation ships its own minimal primitives

- Context: the renderer uses only `Button`, `Alert`, `AlertTone`, `Card` and `cn` from `@arka/ui`.
- Decision: the foundation carries its own small, token-driven copies (shadcn-style) in `src/primitives` and never depends on `@arka/ui`.
- Consequences: ARKA's Button and the foundation's Button may diverge visually until ARKA's theme is applied; the ARKA
  theme exists to remove that difference.
- Status: accepted.

## ADR-0008 Chart colour enters through a token-driven ECharts theme

- Context: charts use ECharts defaults and three hard-coded hex sets; nothing responds to a theme.
- Decision: add a chart theme bridge that reads CSS tokens and builds the ECharts theme; option builders stop naming
  colours. This is new implementation, with tests, not a move.
- Consequences: ARKA's charts may change colour once the bridge is on. To keep ARKA's look unchanged, the ARKA theme
  sets chart tokens to the colours ARKA's charts show today (ECharts default palette values and the three hex sets),
  and the visual diff is verified in the browser before the migration is accepted.
- Status: accepted.

## ADR-0009 No placeholder components

- Context: the requested tree lists many chart and financial components, only some of which exist.
- Decision: a folder exists only with a working, tested component. New components (area, combo, funnel, forecast,
  variance, scenario-comparison, scrollytelling, narrative-chart) are built when they have a real implementation and a
  consumer need, and are listed in the catalogue as "planned" until then.
- Status: accepted.

## ADR-0010 ARKA changes need a task ID and a branch

- Context: ARKA's rules require a confirmed TASK ID before any branch or commit, and the current ARKA branch holds
  uncommitted work from another effort.
- Decision: Phase 6 (changing ARKA) does not start until a TASK ID is confirmed and a branch is chosen. Phases 1 to 5
  touch only the new repository.
- Status: needs confirmation (TASK ID and branch for Phase 6).

## ADR-0011 One repository, one package, no design-system or CSS packages

- Context: the product owner decided (2026-12-14) to keep components, CSS, tokens, typography, spacing, colours and
  themes together for now and to avoid unnecessary package boundaries.
- Decision: one repository holding one published package, `a2ui-component-foundation`, with subpath entry points
  (`.`, `./extensions`, `./styles.css`, `./themes/*.css`). Supersedes revision 1's `packages/core`, `packages/tokens`
  and `packages/cli`. Components, the A2UI integration layer, primitives, the chart theme bridge and all CSS live in
  `src/` and `styles/` of that package.
- Consequences: a later split is possible because the folders map to the old package boundaries; none is needed now.
- Status: accepted (instructed).

## ADR-0012 Versioned package, not a registry or CLI

- Context: the decision asked for the simplest maintainable consumption fit and not both mechanisms. The evaluation is in
  `proposed-architecture.md` section 1.
- Decision: consume as a versioned package. It keeps one implementation (ARKA stops owning it), avoids the zod 3 and
  Tailwind class-generation problems found in Phase 1, and needs one build. ARKA first consumes it by path or git
  dependency.
- Consequences: no local source ownership of components; customisation is through theme tokens and CSS overrides, deeper
  changes by contribution. The per-component folder layout keeps a registry possible later.
- Status: accepted.

## ADR-0013 No CLI in the first versions

- Context: revision 1 planned `a2ui-foundation add`. With a package there is nothing to copy.
- Decision: drop the CLI phase. Re-open only if a consumer needs to fork a component's internals.
- Status: accepted.

## ADR-0014 Themes are CSS files selected by `data-theme`, overridable per project

- Context: multiple design systems, per-project overrides without foundation changes, components must not hard-code
  colours, spacing or type.
- Decision: a theme is one CSS file under `styles/themes/` that sets semantic tokens inside `[data-theme='<name>']`
  (`default` also on `:root`). A consumer selects it with the attribute on any ancestor, so subtrees can differ, and
  overrides any token in its own CSS. `styles.css` (compiled) maps tokens to Tailwind semantic classes; components
  carry classes only. ARKA's existing `:root` tokens already use the same names, so foundation components render
  against them before migration; `arka.css` carries ARKA's values plus the chart and status tokens ARKA lacks.
- Consequences: charts read tokens from their own element through the chart theme bridge (ADR-0008) and refresh when
  the theme attribute changes; theme changes need no rebuild.
- Status: accepted.

## ADR-0015 The A2UI bridge is a second entry point, `a2ui-component-foundation/a2ui`

- Context: the A2UI libraries need zod 3 and are bundled into the build (ADR-0004). Putting them in the main entry
  would make every consumer, including those that only want components and themes, carry them.
- Decision: two build entries. `.` holds primitives, theme, chart bridge and display components; `./a2ui` holds the
  renderers, `buildCatalog`, the strict processor and the in-place helpers. Only `./a2ui` contains zod and the A2UI SDK
  (verified in the built files).
- Consequences: a project not using A2UI never loads them; a project using A2UI imports one extra path.
- Status: accepted.

## ADR-0016 `buildCatalog(document, renderers)` replaces ARKA's `buildAnalyticsCatalog`

- Context: ARKA's builder was welded to its pin, its catalogue client and its component list.
- Decision: the foundation exports `buildCatalog(document, renderers = RENDERERS)`. It checks only what building needs
  (a catalogue with id, protocol 1.0, and exactly the components the renderer table covers; otherwise
  `CatalogueMismatchError` with a reason) and joins definitions to renderers by name. Fetching, hashing and pinning stay
  in ARKA (ADR-0005), which verifies a document first and then passes it in. A project can add components by passing its
  own table. `createProcessor(catalog, onAction)` takes the catalogue explicitly: the foundation ships no catalogue
  document.
- Consequences: ARKA's `buildAnalyticsCatalog` becomes a thin wrapper (verify, then `buildCatalog`). The check that
  every renderer has a definition and every definition a renderer is the same as before.
- Status: accepted.

## ADR-0017 `inPlace` moves unchanged

- Context: the plan called for reviewing `inPlace.ts` for ARKA-specific drill semantics before moving it.
- Decision: reviewed; it only re-addresses a `createSurface` as `updateDataModel` + `updateComponents` and compares
  component ids. It knows no ARKA concept, so it moves as is with its test.
- Status: accepted.

## ADR-0019 A Tailwind project compiles the foundation's classes itself

- Context: Phase 7 ran the foundation engine against ARKA's real answers. Importing the precompiled `styles.css` next to
  ARKA's own Tailwind put every utility in the page twice; the later copy won, including over `lg:` variants, and ARKA's
  shell layout collapsed.
- Decision: `styles.css` stays for projects without Tailwind. A Tailwind project imports `a2ui-component-foundation/tailwind.css`
  (it scans the package's `dist` and adds only the status colours a shadcn mapping lacks, remapping nothing the host
  defines) and a theme (tokens), so there is one copy of every utility. ARKA does this (`globals.css`). The foundation's
  `Card` (`gap-6`) and outline `Button` (`border-border`, `shadow-xs`, accent hover text) were aligned with the ARKA
  originals they were extracted from; with that, card and column heights, borders and chart colours match to the pixel on
  the two answers compared.
- Consequences: no change to the package's exports. Documented in the getting-started guide.
- Status: accepted.

## ADR-0018 ARKA adopts the foundation behind a flag, one engine at a time

- Context: Phase 6 reconnects ARKA. ARKA's renderer had uncommitted work (charts drawn when first on screen, staggered
  answer reveal) that a switch must not lose, and replacing ARKA's renderer outright is not non-destructive (ADR-0010).
  The two packages each bundle their own copy of the A2UI SDK, which registers custom elements when imported; loading
  both into one page throws a tag-name collision (found by the first side-by-side test).
- Decision: ARKA (branch `feat/arka-350-a2ui-foundation-adoption`, TASK ARKA-350, confirmed by the user) depends on the
  foundation by a local `file:` directory and gets an engine seam in Ask ARKA: `a2uiEngine`, chosen at build time by
  `VITE_A2UI_FOUNDATION_ENABLED` (off by default, effective only with `VITE_A2UI_ENABLED`). Exactly one engine is
  imported (`await import`), and the build drops the other. The foundation engine joins ARKA's pinned catalogue document
  to the foundation's renderers with `buildCatalog`, and draws under `data-theme="arka"`. ARKA's own renderer and catalogue
  packages are untouched.
- Consequences: the in-view and reveal behaviour was already in the foundation (copied from ARKA's working tree in
  Phase 3), so nothing needed porting. A `file:` dependency is for local development only: it is not CI-ready and the
  lockfile points outside the repository until the package is hosted (ADR-0003 chose versioned-package consumption, no
  registry yet). The visual and behavioural comparison with a real answer is Phase 7.
- Status: accepted.

## ADR-0020 The official Basic Catalog is built in, beside the analytics catalogue and never inside its table

- Context: the playground showed six components under "Basics" because the foundation had been extracted around ARKA's
  analytics catalogue, which lists only two of the 18 standard components of the official A2UI Basic Catalog (Column
  and Text, with fewer properties than the specification gives them). The other 16 had a definition in the SDK
  (`@a2ui/web_core/catalogs/basic/v1`) but no React renderer anywhere: `@a2ui/react` ships none. `buildCatalog` demands
  that a document and the renderer table list exactly the same components, so putting the 16 into `RENDERER_ENTRIES`
  would have made every analytics-only catalogue (ARKA's pinned one) fail with `MissingDefinition`.
- Decision: the 16 renderers live in `renderers/core/` (kind `core` now means "official Basic Catalog") but in their own
  table, `BASIC_RENDERER_ENTRIES`. `buildFoundationCatalog(document)` joins the SDK's official definitions of all 18
  with the document's custom components under the document's catalogue id; `buildBasicCatalog()` is the 18 alone under
  the specification's id. `buildCatalog` and `RENDERERS` are unchanged, so ARKA's path is unaffected. Column and Text
  take the specification's definitions in the combined catalogue (a superset of the analytics catalogue's), so messages
  written for that catalogue still validate. The playground builds its sections from the registry (Official A2UI, then
  Custom), reads property tables from the specification's schemas for the official ones, and a test fails when a
  registered component has no sample.
- Consequences: inputs bind to the data model through the SDK's generated setters (`@path` binding, tested both ways)
  and keep their value locally when given a literal. Media URLs are limited to http(s), relative paths and `data:image/`.
  Icons are a drawn line-art set in `renderers/core/icons.ts` (replaceable by a project's own). Known gaps: `weight`
  (flex-grow of a child) is accepted but not applied; `checks` (validation rules) are accepted but their errors are not
  shown; Video and AudioPlayer carry no caption track because the specification gives them none.
- Status: accepted.

## ADR-0021 Themes are a validated configuration object applied through CSS variables, edited by the playground

- Context: the playground could switch between three CSS files and set three variables. The request was a Radix-style
  theme playground (colour, appearance, radius, scaling, panel background, typography, per-component styling) and, as a
  hard requirement, a way for another application to apply what the playground exports without the playground and
  without recreating styles.
- Decision: three layers. (1) The components are unchanged in behaviour and read only CSS variables (`--primary`,
  `--radius`, `--spacing`, `--text-*`, and `--a2ui-<component>-<property>` with fallbacks to the old look). (2) The
  theme layer, `src/theme/config`, holds a versioned `ThemeConfig`, a hand-written validator (`parseThemeConfig`, no
  schema library in the main entry), and a pure `resolveTheme(config)` that derives every required token for light and
  dark from intent values (accent and neutral colours, role overrides, radius step, scale, type) using OKLCH, with
  contrast-checked foregrounds. `ThemeProvider` writes the result as properties on its element through the style object
  (no inline style attribute, so it works under a strict CSP; charts re-read on the resulting mutation), or on `<html>`.
  `themeToCss` produces the same as a stylesheet. (3) The playground owns the controls, live preview, scoping of a
  component override to one preview, saved themes (browser storage), import and export; it adds no styling code of its
  own and previews the registered components, not copies.
- Choices: scaling overrides Tailwind's own `--spacing` and `--text-*` variables on the themed subtree, so every
  utility scales, with no browser zoom or transform. Radius has two tokens, `--radius` for containers and
  `--radius-control` for buttons and inputs, so `Full` makes controls pills while cards stay rounded. Translucent panels
  set the card and popover surfaces to an alpha colour and a backdrop blur; chart tooltips stay solid. Charts take an
  adapter beside the variables: `readChartTheme(element, kind)` reads per-chart options, `toEChartsTheme` applies the
  generic ones, and `applyChartOptions` adjusts legend position, bar width and line style of the built option. Only
  properties a component genuinely supports are in `COMPONENT_STYLE_SCHEMA`; anything else follows the global theme.
  Existing CSS design-system files are untouched and still work without a provider.
- Unsupported or poor choices, recorded: arbitrary pixel values inside charts (some mark sizes) do not scale; a legend
  moved to a side or the bottom reserves space only in charts whose builder sets a grid; per-component colours on
  Notice, Alert, Tabs and Modal are not offered (they follow the status and brand colours, which are themeable);
  "System" appearance cannot be previewed side by side with light or dark; a per-instance override (two KPI cards styled
  differently on one page) is not offered, because an override applies to every instance under a provider (nest a
  `ThemeProvider` or a variable on a wrapper for that).
- Status: accepted.
