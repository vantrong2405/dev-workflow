# Global entries belong to this checkout only if their destination matches.
collision() {
  echo "Existing path belongs to another installation or user: $1. Move it aside to install here." >&2
  exit 1
}

ensure_link() {
  if [[ -L "$1" && "$(readlink "$1")" == "$2" ]]; then return; fi
  if [[ -e "$1" || -L "$1" ]]; then collision "$1"; fi
  ln -s "$2" "$1"
}

remove_link() {
  if [[ -L "$1" && "$(readlink "$1")" == "$2" ]]; then rm -f "$1"; fi
}

owned_command() {
  if [[ -L "$1" ]]; then [[ "$(readlink "$1")" == "$2" ]]; return; fi
  [[ -f "$1" && -f "$2" ]] || return 1
  cmp -s "$1" "$2" && return 0
  # Older installers copied commands. Recognize an exact published version.
  local blob relative
  relative="${2#"$PLUGIN_DIR"/}"
  blob="$(git -C "$PLUGIN_DIR" hash-object -- "$1" 2>/dev/null)" || return 1
  git -C "$PLUGIN_DIR" rev-list --objects HEAD -- "$relative" 2>/dev/null |
    awk -v blob="$blob" -v path="$relative" '$1 == blob && $2 == path { found=1 } END { exit !found }'
}

remove_command() {
  if owned_command "$1" "$2"; then rm -f "$1"; fi
}

remove_legacy_stage_links() {
  local dest="$1" s
  for s in "${ALL_STAGES[@]}" qa; do
    remove_link "$dest/dev-workflow-$s" "$PLUGIN_DIR/skills/$s"
  done
  remove_link "$dest/ak-qa" "$PLUGIN_DIR/skills/qa"
  remove_link "$dest/dev-workflow" "$PLUGIN_DIR"
}
