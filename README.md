# a2ui-component-foundation

A reusable, project-agnostic component foundation for A2UI-compatible applications: standard components, a visualization
library (including financial and storytelling charts), a token-driven design system with swappable themes, and a
shadcn-inspired way to adopt only the components a project needs.

ARKA is the first consumer. It does not own this implementation, and this repository never imports ARKA.

## Status

Phase 1 (audit) is complete and the architecture was revised on 2026-12-14 (one repository, one package, themes in the same repository). Phase 2 (foundation build, themes, chart theme bridge, primitives) is complete; Phase 3 (display components moved in, charts themed) is complete; Phase 4 (A2UI registry and bridge, `./a2ui` entry) is complete; Phase 5 (playground, example consumer, docs) is complete; Phase 6 (reconnecting ARKA) needs a TASK ID and branch.

- [Phase 1 audit](docs/architecture/phase-1-audit.md): inventory, dependencies, rendering flow, styling.
- [Proposed architecture](docs/architecture/proposed-architecture.md): layout, distribution, registry, tokens, mapping.
- [Risks](docs/architecture/risks.md)
- [Decision log](docs/adr/decision-log.md)
- [Migration log](MIGRATION_LOG.md)

## What this repository is not

It does not interpret questions, compute figures, run forecasts, fetch data or check permissions, and it does not hold
the Component Catalogue Service. It renders descriptions and data a consuming application supplies.

## Publishing (no remote exists yet)

```bash
git remote add origin <your-remote-url>
git push -u origin main
```

## Develop

```bash
pnpm install
pnpm typecheck && pnpm lint && pnpm test && pnpm build
```

See [docs/theming.md](docs/theming.md) for design systems and overrides, and [docs/theme-api.md](docs/theme-api.md) for the theme provider, the exported-theme file format and the playground's theme panel.

More: [getting started](docs/getting-started.md), [components](docs/components.md), [theming](docs/theming.md).
