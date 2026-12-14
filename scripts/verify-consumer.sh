#!/usr/bin/env bash
# Proves the package works from outside this repository: packs it, installs the tarball into a copy of
# examples/consumer in a temporary folder, type-checks and builds that project, and checks what shipped.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

cd "$ROOT"
pnpm build >/dev/null
pnpm pack --pack-destination "$WORK" >/dev/null
TARBALL="$(ls "$WORK"/a2ui-component-foundation-*.tgz)"

cp -R examples/consumer "$WORK/consumer"
cp tests/fixtures/a2ui-analytics-catalog.v1.json "$WORK/consumer/src/catalogue.json"
cd "$WORK/consumer"
pnpm add "$TARBALL" >/dev/null
pnpm typecheck
pnpm build

grep -q "data-theme=.arka." dist/index.html || { echo "FAIL: theme attribute missing"; exit 1; }
CSS="$(cat dist/assets/*.css)"
echo "$CSS" | grep -Eq 'data-theme=.?midnight' || { echo "FAIL: midnight theme not in the build"; exit 1; }
echo "$CSS" | grep -Eq 'data-theme=.?arka' || { echo "FAIL: arka theme not in the build"; exit 1; }
echo "OK: the packed package installs, type-checks and builds in a separate project"
