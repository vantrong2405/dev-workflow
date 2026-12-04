#!/usr/bin/env bash
set -euo pipefail

bundle="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
root="$(cd "$bundle/../.." && pwd)"
for entry in bin references templates; do
  if [[ -e "$bundle/$entry" && ! -L "$bundle/$entry" ]]; then
    echo "Refusing to replace the existing $bundle/$entry" >&2
    exit 1
  fi
  ln -sfn "../../$entry" "$bundle/$entry"
done
# skills/ is generated: one link per skill, plus the vendored skills (grilling, tdd) that other
# skills rely on, which live one level deeper under skills/_vendor/. Unlike the other hosts there is
# no "skip if the user already has one" check here, so a user's own grilling/tdd may sit beside these.
if [[ -L "$bundle/skills" ]]; then
  rm "$bundle/skills"
fi
mkdir -p "$bundle/skills"
find "$bundle/skills" -mindepth 1 -maxdepth 1 -type l -delete
for skill in "$root"/skills/*/SKILL.md "$root"/skills/_vendor/*/SKILL.md; do
  [[ -f "$skill" ]] || continue
  dir="$(dirname "$skill")"
  if [[ -e "$bundle/skills/$(basename "$dir")" && ! -L "$bundle/skills/$(basename "$dir")" ]]; then
    echo "Refusing to replace the existing $bundle/skills/$(basename "$dir")" >&2
    exit 1
  fi
  ln -sfn "../../..${dir#"$root"}" "$bundle/skills/$(basename "$dir")"
done
# Antigravity exposes the skill entry points directly. Remove an old generated
# command link so the native validator does not treat those files as commands.
if [[ -L "$bundle/commands" ]]; then
  rm "$bundle/commands"
fi

mkdir -p "$bundle/flat-skills"
for skill in "$root"/skills/*/SKILL.md; do
  [[ -f "$skill" ]] || continue
  name="$(basename "$(dirname "$skill")")"
  ln -sfn "../../../skills/$name/SKILL.md" "$bundle/flat-skills/$name.md"
done
echo "Antigravity bundle ready: $bundle"
