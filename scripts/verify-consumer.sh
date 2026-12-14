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
# The theme the consumer applies is the one exported from the playground, copied as a plain file.
cp examples/themes/acme.theme.json "$WORK/consumer/src/acme.theme.json"
cd "$WORK/consumer"
pnpm add "$TARBALL" >/dev/null
pnpm typecheck
pnpm build

# The consumer depends on the package only: no import of the playground or of this repository's sources.
if grep -rEq "from '[^']*(playground|\.\./|a2ui-component-foundation/src)" src; then
  echo "FAIL: the consumer reaches into the playground or the sources"; exit 1
fi
grep -q -- '--a2ui-kpi-card-padding' dist/assets/*.css || { echo "FAIL: component style variables missing from the stylesheet"; exit 1; }
grep -q '#7c3aed' dist/assets/*.js || { echo "FAIL: the exported theme is not in the build"; exit 1; }
echo "OK: the packed package installs, type-checks and builds in a separate project, with a playground-exported theme"
