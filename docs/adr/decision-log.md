# Architecture decision log

Format: context, decision, consequences. Status is `accepted` (chosen as the safest option consistent with the
requirements), `needs confirmation` (a human decision is still wanted), or `superseded`.

## ADR-0001 Independent repository, sibling to ARKA

- Context: the foundation must build, test and run without ARKA.
- Decision: a separate git repository at `/Users/vaishnavi/development/a2ui-component-foundation`, its own history,
  its own pnpm workspace. No remote yet; publishing commands are in the README.
- Consequences: ARKA consumes it as a dependency; nothing in the foundation may import an ARKA path.
- Status: accepted.

## ADR-0002 Keep the A2UI v1.0 catalogue protocol unchanged

- Context: ARKA renders A2UI v1.0 through `@a2ui/react` and `@a2ui/web_core` 0.15.0 against catalogue 1.9.0.
- Decision: the foundation builds on the same libraries and the same message shapes; it adds a registry and bridge but
  no new protocol. Extensions register extra component names through the same call.
- Consequences: ARKA's existing generated UI keeps rendering; the Catalog Service remains the owner of definitions.
- Status: accepted.

## ADR-0003 Two distribution channels: versioned packages and source-first components

- Context: the requirement asks for shadcn-style source ownership, and also for ARKA to stop owning the implementation.
  A copy model puts a copy of every adopted component back in ARKA, which contradicts "remove duplicated reusable
  implementations".
- Decision: contracts, the registry/bridge, tokens and themes are versioned packages; component implementations are
  source-first via the CLI. **For ARKA's first migration only**, ARKA consumes the components through a workspace or
  git dependency on a package build of the same sources (the smallest safe migration, no behaviour change), and
  other projects adopt by copy. The same sources feed both, so there is one implementation.
- Consequences: a build target that emits the registry sources as a package must exist (Phase 2/3). ARKA can later
  switch to copy-adoption without changing component code.
- Status: needs confirmation (the alternative is ARKA also adopting by copy, accepting that ARKA owns local copies).

## ADR-0004 The v1.0 bridge stays a pre-built artefact

- Context: `@a2ui/react` needs zod 3; ARKA's app uses zod 4. ARKA solves it by shipping `@arka/a2ui-catalog` built.
- Decision: `packages/core` keeps the bridge in a built, versioned package with zod 3 bundled; it is not copied as source.
- Consequences: the bridge is not source-first; components it wraps are.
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
- Decision: the foundation carries its own small, token-driven copies (shadcn-style) and never depends on `@arka/ui`.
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

- Context: ARKA's rules require a confirmed TASK ID before any branch or commit, and `feature/forecasting` and the
  current branch hold uncommitted work from another effort.
- Decision: Phase 6 (changing ARKA) does not start until a TASK ID is confirmed and a branch is chosen. Phases 1 to 5
  touch only the new repository.
- Status: needs confirmation (TASK ID and branch for Phase 6).
