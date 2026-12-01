#!/usr/bin/env bash
# Build complementary archives from the same committed tree.
set -euo pipefail
out="${1:?Usage: bash bin/package.sh <output-directory>}"
mkdir -p "$out"
out="$(cd "$out" && pwd)"
cd "$(dirname "$0")/.."
revision="$(git rev-parse HEAD)"
assets=(docs/kits docs/vibe-previews skills/vibe/preview)
exclude=()
for path in "${assets[@]}"; do exclude+=(":(exclude)$path"); done
git archive --format=tar.gz --prefix=ak/ -o "$out/ak-core.tar.gz" "$revision" -- . "${exclude[@]}"
git archive --format=tar.gz --prefix=ak/ -o "$out/ak-ui-kits.tar.gz" "$revision" -- "${assets[@]}"
echo "Packaged $revision in $out"
