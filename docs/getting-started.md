# Getting started

## Install

```bash
pnpm add a2ui-component-foundation   # or from a path / git URL until it is published
```

Peer dependencies: `react` and `react-dom` 19.

## Styles and a design system

```ts
import 'a2ui-component-foundation/styles.css'; // component classes, no reset
import 'a2ui-component-foundation/themes/arka.css'; // import every design system you may use
```

Choose one with `data-theme` on `<html>` or any ancestor (`default`, `arka`, `midnight`). Override tokens in your own CSS
(see [theming](theming.md)). The stylesheet has no reset, so it never restyles your application.

## Components

```tsx
import { Card, Button, Alert, AlertTone } from 'a2ui-component-foundation';
```

The display components (`BarChartPart`, `KpiCardPart`, `StoryDeckPart` and the rest) and the chart theme helpers
(`useChartTheme`, `readChartTheme`, `toEChartsTheme`) come from the same entry.

## A2UI surfaces

A separate entry carries the A2UI v1.0 bridge, so projects that do not use A2UI never load its libraries:

```tsx
import { A2uiSurface, buildCatalog, createProcessor } from 'a2ui-component-foundation/a2ui';

const catalog = buildCatalog(catalogueDocument); // the document your catalogue service published and you verified
const processor = createProcessor(catalog, (action) => handle(action));
processor.processMessages(messages);
const surface = processor.model.surfacesMap.get(surfaceId);
// <A2uiSurface surface={surface} />
```

`buildCatalog` refuses a document that does not list exactly the components the renderers cover. Fetching, hashing and
pinning a catalogue is the host project's job. See [components](components.md) for every component's properties and an
example.

## Using it inside a Tailwind app

`styles.css` is a precompiled Tailwind stylesheet for projects **without** Tailwind. Do not import it into a project that
has its own Tailwind: both stylesheets then define the same utility classes, and whichever loads last wins, even against
that project's responsive variants (in ARKA it collapsed the whole page layout). Instead, let the project's own Tailwind
compile the foundation's classes once, and import only a theme:

```css
/* the project's Tailwind entry (v4, with the standard shadcn colour mapping) */
@import 'a2ui-component-foundation/tailwind.css';
```

```ts
import 'a2ui-component-foundation/themes/arka.css'; // tokens only, scoped to [data-theme='arka']
```

`tailwind.css` has the project's Tailwind scan the package and adds only the status colours (success, warning, danger,
info) that a shadcn mapping lacks; it remaps nothing the project already defines.

Put `data-theme="arka"` on an ancestor of the surface. With a `file:` dependency, rebuild the foundation (`pnpm build`)
and re-add it (`pnpm add a2ui-component-foundation@file:...`) after each change: pnpm installs a copy.

## Core, analytics and embeds

The official A2UI Basic Catalog (all 18 standard components) is built in: `buildBasicCatalog()` gives it alone, and
`buildFoundationCatalog(document)` adds a catalogue document's own components to it. Bind inputs with `@path`.

Renderers are grouped by kind, in `src/a2ui/renderers/`: `core/` (the official Basic Catalog), `analytics/`
(the closed set of analytics components) and `extensions/` (Vega-Lite and Flourish, which wrap outside engines). The
registry records each component's kind (`RENDERER_KINDS`, `rendererNamesOfKind`), the generated
[component reference](components.md) shows it, and each module loads only when a surface uses it.

## Try it

```bash
pnpm playground          # browse components, switch design systems, edit A2UI JSON
pnpm verify:consumer     # pack, install into a separate project, type-check and build it
pnpm docs:components     # regenerate docs/components.md
```
