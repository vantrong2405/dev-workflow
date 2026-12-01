#!/usr/bin/env bash
# Uninstall ak from one coding agent, or all supported agents.
set -euo pipefail

PLUGIN_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$PLUGIN_DIR/bin/lib/stages.sh"
source "$PLUGIN_DIR/bin/lib/install-ownership.sh"
TARGET_HOST="claude"
TARGET_EXPLICIT=0
PROJECT_CLAUDE_CMDS="${AK_PROJECT_CLAUDE_COMMANDS:-}"

usage() {
  cat <<'EOF'
Usage: bash uninstall.sh [--claude|--cursor|--codex|--agy|--all]
       bash uninstall.sh [--host|--agent] claude|cursor|codex|antigravity|all

Default: claude

Options:
  --claude               Uninstall only from Claude Code
  --cursor               Uninstall only from Cursor
  --codex                Uninstall only from Codex
  --agy, --antigravity   Uninstall only from Antigravity
  --all                  Uninstall from every supported coding agent
  --host, --agent <name>  Uninstall only from that coding agent, or all
  --list-hosts            Print supported coding agents
  -h, --help              Show this help

Examples:
  bash uninstall.sh                         # Claude only
  bash uninstall.sh --cursor                # Cursor only
  bash uninstall.sh --codex                 # Codex only
  bash uninstall.sh --agy                   # Antigravity only
  bash uninstall.sh --all                   # Every supported agent
EOF
}

select_target() {
  local requested="$1"
  if [[ "$TARGET_EXPLICIT" -eq 1 && "$TARGET_HOST" != "$requested" ]]; then
    echo "ERROR: conflicting uninstall targets '$TARGET_HOST' and '$requested'; choose exactly one target" >&2
    usage >&2
    exit 2
  fi
  TARGET_HOST="$requested"
  TARGET_EXPLICIT=1
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --host|--agent)
      [[ $# -ge 2 ]] || { echo "ERROR: $1 requires a host" >&2; usage >&2; exit 2; }
      select_target "$2"
      shift 2
      ;;
    --claude) select_target claude; shift ;;
    --cursor) select_target cursor; shift ;;
    --codex) select_target codex; shift ;;
    --agy|--antigravity) select_target antigravity; shift ;;
    --all) select_target all; shift ;;
    --list-hosts)
      echo "claude cursor codex antigravity all"
      exit 0
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    claude|cursor|codex|antigravity|all)
      select_target "$1"
      shift
      ;;
    *)
      echo "ERROR: unsupported host '$1'" >&2
      usage >&2
      exit 2
      ;;
  esac
done

case "$TARGET_HOST" in
  claude|cursor|codex|antigravity|all) ;;
  *) echo "ERROR: unsupported host '$TARGET_HOST'" >&2; usage >&2; exit 2 ;;
esac

if [[ "$TARGET_HOST" == "antigravity" || "$TARGET_HOST" == "all" ]]; then
  command -v agy >/dev/null 2>&1 || {
    echo "ERROR: agy CLI not found; no host was uninstalled" >&2
    exit 1
  }
fi

remove_colon_commands() {
  local dest="$1" label="$2" f
  [[ -d "$dest" ]] || return 0
  for f in "$PLUGIN_DIR"/commands/ak.md "$PLUGIN_DIR"/commands/ak:*.md; do
    remove_command "$dest/${f##*/}" "$f"
  done
}

remove_stage_entries() {
  local dest_root="$1" label="$2" s
  for s in "${ALL_STAGES[@]}"; do
    remove_link "$dest_root/ak-$s" "$PLUGIN_DIR/skills/$s"
  done
}

codex_marketplace_seed() {
  cat <<'EOF'
{
  "name": "personal",
  "interface": { "displayName": "Personal" },
  "plugins": [
    {
      "name": "ak",
      "source": { "source": "local", "path": "./plugins/ak" },
      "policy": { "installation": "AVAILABLE", "authentication": "ON_INSTALL" },
      "category": "Productivity"
    }
  ]
}
EOF
}

uninstall_claude() {
  echo "==> Claude Code"
  remove_link "$HOME/.claude/skills/dev-workflow-plugin" "$PLUGIN_DIR"
  remove_link "$HOME/.claude/plugins/dev-workflow" "$PLUGIN_DIR"
  remove_link "$HOME/.claude/skills/ak-plugin" "$PLUGIN_DIR"
  remove_link "$HOME/.claude/plugins/ak" "$PLUGIN_DIR"
  remove_colon_commands "$HOME/.claude/commands" "claude-command"
  if [[ -n "$PROJECT_CLAUDE_CMDS" ]]; then
    remove_colon_commands "$PROJECT_CLAUDE_CMDS" "project-claude-command"
  fi
}

uninstall_cursor() {
  echo "==> Cursor"
  remove_legacy_stage_links "$HOME/.cursor/skills"
  remove_stage_entries "$HOME/.cursor/skills" "cursor-skill"
  remove_colon_commands "$HOME/.cursor/commands" "cursor-command"
}

uninstall_codex() {
  local marketplace="$HOME/.agents/plugins/marketplace.json"
  echo "==> Codex"
  remove_link "$HOME/.agents/plugins/plugins/dev-workflow" "$PLUGIN_DIR"
  remove_legacy_stage_links "$HOME/.codex/skills"
  remove_link "$HOME/.codex/plugins/dev-workflow" "$PLUGIN_DIR"
  remove_stage_entries "$HOME/.codex/skills" "codex-skill"
  remove_link "$HOME/.codex/plugins/ak" "$PLUGIN_DIR"
  remove_link "$HOME/.agents/plugins/plugins/ak" "$PLUGIN_DIR"
  if [[ -f "$marketplace" && ! -L "$marketplace" ]]; then
    if cmp -s "$marketplace" <(codex_marketplace_seed); then
      rm -f "$marketplace"
    else
      echo "  [codex-marketplace] preserved modified Codex marketplace: $marketplace"
    fi
  fi
}

uninstall_antigravity() {
  echo "==> Antigravity"
  agy plugin uninstall ak
}

echo "==> Target: $TARGET_HOST"

case "$TARGET_HOST" in
  claude) uninstall_claude ;;
  cursor) uninstall_cursor ;;
  codex) uninstall_codex ;;
  antigravity) uninstall_antigravity ;;
  all)
    uninstall_claude
    uninstall_cursor
    uninstall_codex
    uninstall_antigravity
    ;;
esac

echo "==> Uninstall complete: $TARGET_HOST"
echo "    The repository clone and worklogs were not removed."
