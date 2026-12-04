#!/usr/bin/env bash
# One-command project install, no manual clone:
#   curl -fsSL https://raw.githubusercontent.com/vantrong2405/dev-workflow/develop/get.sh | bash
# Installs AK self-contained into the current directory (<dir>/.claude).
# Extra install.sh flags pass through:  ... | bash -s -- --only start,vibe
# ponytail: project install only — a global install links to its clone, so it needs a kept clone (see README).
set -euo pipefail

repo="${AK_REPO:-https://github.com/vantrong2405/dev-workflow.git}"
branch="${AK_BRANCH:-develop}"
target="${AK_PATH:-$PWD}"

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

git clone -q --depth 1 --branch "$branch" "$repo" "$tmp/ak"
bash "$tmp/ak/install.sh" --path "$target" "$@"
