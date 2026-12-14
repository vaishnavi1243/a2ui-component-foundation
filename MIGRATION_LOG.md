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
