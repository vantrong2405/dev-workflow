#!/usr/bin/env bash
# check-gates.sh — gate checker for ak (v0.4.0).
# Exit 0 = PASS. Exit 1 = FAIL. Exit 2 = usage/path error.
set -euo pipefail

PLUGIN_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
# shellcheck source=lib/resolve-paths.sh
source "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/lib/resolve-paths.sh"
source "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/lib/project-form.sh"
resolve_plugin_dir || AK_PLUGIN_DIR="$PLUGIN_DIR"
PLUGIN_DIR="${AK_PLUGIN_DIR:-$PLUGIN_DIR}"

TICKET=""
PROJECT_SLUG=""
MIN_GATE="G8"
STRICT=0
VERIFY_NET=0
JSON=0
REQUIRE_PLAN_REVIEW=0
FAILS=()
WARNS=()
WAIVES=()
RISK="P1"

usage() {
  cat <<EOF
Usage: $(basename "$0") <Ticket_ID> [--project <slug>] [--min G0|…|G9|AUDIT|tests|ready|final] [--strict] [--verify-net] [--require-plan-review] [--json]

--min also accepts plain-word aliases: tests=G8, ready=G9, final=AUDIT.
Default --min G8. Merge: --min G9 --strict (implies --verify-net).
Ship final: --min AUDIT (requires G9 PASS + 08-semantic-audit.md human sign-off).
--strict: CI-native verify; no P1/P2 soft; no G8 WAIVE; enable --verify-net.
--require-plan-review: enforce G4 redteam review even for plans created before this requirement.
G3 requires INDEX phrase + 03b-human-confirm.md (no AI names). P1/P2 without --strict: G3 soft (warn).
P0: 02b-security.md, always hard — --strict has no effect on P0's own gates, it only removes the
P1/P2 softening and other CI-native checks. Pilot:yes on INDEX requires pilot log row at G9.

Exit: 0 PASS · 1 FAIL · 2 usage/path error
EOF
}

gate_rank() {
  case "$1" in
    G0) echo 0 ;; G1) echo 1 ;; G2) echo 2 ;; G3) echo 3 ;;
    G4) echo 4 ;; G5) echo 5 ;; G6) echo 6 ;; G7) echo 7 ;;
    G8) echo 8 ;; G9) echo 9 ;; AUDIT) echo 10 ;;
    *) echo 99 ;;
  esac
}

need_gate() {
  local g="$1"
  [[ "$(gate_rank "$g")" -le "$(gate_rank "$MIN_GATE")" ]]
}

p2_soft_gate() {
  local g="$1"
  [[ ( "$RISK" == "P2" || "$RISK" == "P1" ) && "$STRICT" -eq 0 && ( "$g" == "G2" || "$g" == "G3" || "$g" == "G4" || "$g" == "G5" || "$g" == "G7" ) ]]
}

fail() { FAILS+=("$1"); }
warn() { WARNS+=("$1"); }

while [[ $# -gt 0 ]]; do
  case "$1" in
    --project) PROJECT_SLUG="${2:-}"; shift 2 ;;
    --min) MIN_GATE="${2:-G8}"; shift 2 ;;
    --strict) STRICT=1; shift ;;
    --verify-net) VERIFY_NET=1; shift ;;
    --require-plan-review) REQUIRE_PLAN_REVIEW=1; shift ;;
    --json) JSON=1; shift ;;
    -h|--help) usage; exit 0 ;;
    -*)
      echo "Unknown flag: $1" >&2
      usage
      exit 2
      ;;
    *)
      if [[ -z "$TICKET" ]]; then TICKET="$1"; shift
      else echo "Unexpected arg: $1" >&2; usage; exit 2
      fi
      ;;
  esac
done

[[ -n "$TICKET" ]] || { usage; exit 2; }

# Plain-word aliases for --min, so callers never have to type a G-code.
case "$MIN_GATE" in
  tests) MIN_GATE="G8" ;;
  ready) MIN_GATE="G9" ;;
  final) MIN_GATE="AUDIT" ;;
esac

if [[ -n "$PROJECT_SLUG" ]]; then
  export AK_PROJECT_SLUG="$PROJECT_SLUG"
fi
if ! WORKLOG="$(resolve_worklog_dir "$TICKET" "${PROJECT_SLUG:-}")"; then
  echo "ERROR: cannot resolve worklog for ticket=$TICKET" >&2
  exit 2
fi

PROJECT_HOME="${AK_PROJECT_HOME:-$(cd "$WORKLOG/../.." && pwd)}"
PROJECT_SLUG="${AK_PROJECT_SLUG_RESOLVED:-$(basename "$PROJECT_HOME")}"
echo "resolved: project=$PROJECT_SLUG home=$PROJECT_HOME worklog=$WORKLOG" >&2

INDEX="$WORKLOG/INDEX.md"
SPEC="$WORKLOG/02-spec.md"
SECURITY="$WORKLOG/02b-security.md"
HCONFIRM="$WORKLOG/03b-human-confirm.md"
CREPORT="$WORKLOG/03-clarify-report.md"
QALOG="$WORKLOG/03-qa-log.md"
PLAN="$WORKLOG/04-plan.md"
PLAN_REVIEW="$WORKLOG/04b-plan-review.md"
IMPL="$WORKLOG/05-impl-log.md"
REVIEW="$WORKLOG/06-review-qa.md"
FIXLOG="$WORKLOG/06c-fix-log.md"
TESTEV="$WORKLOG/06b-test-evidence.md"
SHIP="$WORKLOG/07-ship.md"
AUDIT="$WORKLOG/08-semantic-audit.md"
DK_INDEX="$PROJECT_HOME/domain-knowledge/INDEX.md"
PROJECT_MD="$PROJECT_HOME/PROJECT.md"
PROJECT_FORM="$PROJECT_HOME/PROJECT-FORM.md"
PILOT_DIR="$PROJECT_HOME/pilot"

file_ok() { [[ -f "$1" ]]; }

detect_risk() {
  RISK="P1"
  local f
  for f in "$SPEC" "$INDEX"; do
    file_ok "$f" || continue
    if grep -qE '☑ P0|\[x\] P0|\[X\] P0' "$f" 2>/dev/null; then RISK="P0"; return; fi
  done
  for f in "$SPEC" "$INDEX"; do
    file_ok "$f" || continue
    if grep -qE '☑ P2|\[x\] P2|\[X\] P2' "$f" 2>/dev/null; then RISK="P2"; return; fi
  done
  for f in "$SPEC" "$INDEX"; do
    file_ok "$f" || continue
    if grep -qE '☑ P1|\[x\] P1|\[X\] P1' "$f" 2>/dev/null; then RISK="P1"; return; fi
  done
}

table_val() {
  local file="$1" key="$2"
  local v
  # Templates use two shapes for the same field name: a `| Field | Value |`
  # pipe-table row (06b-test-evidence.md) and a `- **Field:** value` bold
  # bullet line (05-impl-log.md). Try pipe-table first, then fall back to
  # the bullet form — a template-conformant file in either shape must read.
  v="$(awk -F'|' -v k="$key" '
    tolower($0) ~ tolower(k) {
      v=$3
      gsub(/^[[:space:]]+|[[:space:]]+$/, "", v)
      print v
      exit
    }
  ' "$file" 2>/dev/null || true)"
  if [[ -z "$v" ]]; then
    v="$(grep -iE "^-[[:space:]]*\*\*[^*]*${key}[^*]*\*\*[[:space:]]*:?" "$file" 2>/dev/null | head -1 | \
      sed -E 's/^-[[:space:]]*\*\*[^*]*\*\*[[:space:]]*:?[[:space:]]*//' || true)"
  fi
  printf '%s' "$v"
}

detect_risk
if [[ "$(table_val "$INDEX" "Delivery mode")" == Strict ]]; then STRICT=1; fi
# --strict implies network verify when CI URLs are checked
if [[ "$STRICT" -eq 1 ]]; then
  VERIFY_NET=1
fi

REQUIRE_MACHINE=0
if [[ "$STRICT" -eq 1 || "$RISK" == "P0" || "$RISK" == "P1" ]]; then
  REQUIRE_MACHINE=1
fi
# --strict implies native verify of local artifacts
VERIFY_NATIVE=0
if [[ "$STRICT" -eq 1 || "$RISK" == "P0" ]]; then
  VERIFY_NATIVE=1
fi

if file_ok "$INDEX"; then
  while IFS= read -r line; do
    if [[ "$line" =~ ^[[:space:]]*-[[:space:]]*(G[0-9][^|]*)\| ]]; then
      WAIVES+=("$line")
    fi
  done < <(grep -E '^\s*-\s*G[0-9]' "$INDEX" 2>/dev/null || true)
fi

waived() {
  local gate="$1"
  local w
  if [[ "$gate" == "G8" ]]; then
    if [[ "$STRICT" -eq 1 || "$RISK" == "P0" ]] || ui_ticket; then
      return 1
    fi
  fi
  if [[ "$gate" == "G3" && "$RISK" == "P0" ]]; then
    return 1
  fi
  for w in "${WAIVES[@]:-}"; do
    if [[ "$w" == *"$gate"* ]]; then
      local pipes
      pipes="$(awk -F'|' '{print NF}' <<<"$w")"
      if [[ "$pipes" -ge 4 ]]; then
        if [[ "$w" =~ [Mm]oney|[Pp]ermission|[Ll]egacy|[Pp][Ii][Ii] ]]; then
          if [[ ! "$w" =~ [Pp][Mm] ]]; then
            continue
          fi
        fi
        return 0
      fi
    fi
  done
  return 1
}

maybe_fail() {
  local gate="$1"
  local msg="$2"
  if waived "$gate"; then
    warn "$gate WAIVED: $msg"
    return
  fi
  if p2_soft_gate "$gate"; then
    warn "$gate SOFT($RISK): $msg"
    return
  fi
  fail "$gate FAIL: $msg"
}

checked_flag() {
  local file="$1" label="$2" choice="$3"
  file_ok "$file" && grep -qiE \
    "^[[:space:]]*(-[[:space:]]*)?(\*\*)?${label}(\*\*)?:?.*(☑|\[x\])[[:space:]]*${choice}([[:space:]]|$)" "$file"
}

ui_ticket() {
  checked_flag "$SPEC" 'Touches UI\??' Yes ||
    checked_flag "$INDEX" 'Touches UI\??' Yes ||
    checked_flag "$TESTEV" 'Touches UI\??' Yes
}

verify_ui_evidence() {
  local gate="$1" phase="$2" source="${3:-}" bug=no visual=no guided=no output
  [[ "${spec_types:-}" != Bug ]] || bug=yes
  if checked_flag "$SPEC" 'Visual change\??' Yes; then visual=yes; fi
  if [[ "$REQUIRE_PLAN_REVIEW" -eq 1 ]]; then guided=yes; fi
  if ! command -v python3 >/dev/null 2>&1; then
    fail "$gate FAIL: UI evidence validation requires python3"
    return
  fi
  if ! output="$(python3 -B "$(dirname "${BASH_SOURCE[0]}")/lib/verify-ui-evidence.py" \
      "$WORKLOG" "$SPEC" "$phase" "$bug" "$visual" "$source" "$guided" 2>&1)"; then
    fail "$gate FAIL: $output"
  fi
}

placeholderish() {
  local v="$1"
  [[ -z "$v" || "$v" =~ ^\[.*\]$ || "$v" == "…" || "$v" == "..." ]]
}

field_nonempty() {
  local file="$1" label="$2"
  local line
  line="$(grep -i "$label" "$file" 2>/dev/null | head -1 || true)"
  [[ -n "$line" ]] || return 1
  [[ ! "$line" =~ \.\.\.|… ]] || return 1
  return 0
}

verify_plan_review() {
  if ! file_ok "$PLAN"; then
    fail "G4 FAIL: redteam review requires 04-plan.md"
    return
  fi
  if ! file_ok "$PLAN_REVIEW"; then
    fail "G4 FAIL: missing 04b-plan-review.md; run :redteam before build"
    return
  fi

  local current reviewed mode findings finding
  reviewed="$(table_val "$PLAN_REVIEW" "Plan review state")"
  if [[ "$REQUIRE_PLAN_REVIEW" -eq 1 || -n "$reviewed" ]] ||
     grep -qE '^- \*\*Review protocol:\*\* redteam-v2[[:space:]]*$' "$PLAN"; then
    local state_args=("$WORKLOG")
    if [[ "$REQUIRE_PLAN_REVIEW" == 0 && "$STRICT" == 0 && "$RISK" != P0 ]] &&
       grep -qE '^## Vibe implementation mapping[[:space:]]*$' "$PLAN" &&
       ! grep -qE '^- \*\*Vibe (mockup|schema) ' "$PLAN"; then
      state_args=(--historical "$WORKLOG")
      warn "G4: historical Vibe review predates visual input verification; bind inputs before build"
    fi
    if ! current="$(bash "$PLUGIN_DIR/bin/plan-review-state.sh" "${state_args[@]}" 2>&1)"; then
      fail "G4 FAIL: cannot fingerprint the plan and decisions for redteam review: $current"
      return
    fi
  else
    # Keep historical v1 records readable. Active builds always use the new state.
    reviewed="$(table_val "$PLAN_REVIEW" "Plan SHA")"
    if ! current="$(git -C "$WORKLOG" hash-object --no-filters -- 04-plan.md 2>/dev/null)"; then
      fail "G4 FAIL: cannot fingerprint the historical plan"
      return
    fi
  fi
  if [[ "$reviewed" != "$current" ]]; then
    fail "G4 FAIL: redteam review does not match the current plan and decisions; re-review before build"
  fi
  mode="$(table_val "$PLAN_REVIEW" "Review mode")"
  if [[ "$mode" != same-session && "$mode" != separate-agent ]]; then
    fail "G4 FAIL: redteam review must record the actual review mode"
  fi
  if [[ "$(table_val "$PLAN_REVIEW" "Review verdict")" != PASS ]]; then
    fail "G4 FAIL: redteam review requires a PASS verdict"
  fi

  findings="$(awk -F'|' '
    function trim(value) {
      gsub(/^[[:space:]]+|[[:space:]]+$/, "", value)
      return value
    }
    function missing(value) {
      value = tolower(trim(value))
      return value == "" || value ~ /^(…|[.][.][.]|tbd|todo|n\/a|[-]+)$/
    }
    /^## Counterexamples[[:space:]]*$/ { in_table = 1; next }
    /^##[[:space:]]/ { in_table = 0 }
    in_table && /^\|/ {
      id = trim($2)
      if (id == "ID" || id ~ /^[-:]+$/) next
      count++
      if (id !~ /^RT-[0-9]+$/ || seen[id]++ || NF != 9) {
        print "invalid or duplicate redteam row: " id
      } else if (trim($7) == "OPEN") {
        print "open redteam finding " id
      } else if (trim($7) !~ /^(CLEARED|FIXED)$/ || trim($6) !~ /^P[012]$/ ||
                 missing($3) || missing($4) || missing($5) || missing($8)) {
        print "incomplete redteam evidence or resolution for " id
      }
    }
    END { if (!count) print "redteam review needs at least one concrete counterexample" }
  ' "$PLAN_REVIEW")"
  if [[ -n "$findings" ]]; then
    while IFS= read -r finding; do fail "G4 FAIL: $finding"; done <<<"$findings"
  fi
}

verify_junit_file() {
  local path="$1" f output
  if [[ "$path" == \`*\` ]]; then path="${path:1:${#path}-2}"; fi
  case "$path" in
    /*) f="$path" ;;
    *)
      f="$WORKLOG/$path"
      if [[ ! -f "$f" && -f "$PROJECT_HOME/$path" ]]; then f="$PROJECT_HOME/$path"; fi
      if [[ ! -f "$f" && -f "$path" ]]; then f="$path"; fi
      ;;
  esac
  if [[ ! -f "$f" || ! -s "$f" ]]; then
    fail "G8 FAIL: missing or empty junit/log: $path"
    return
  fi
  if [[ "$f" == *.xml ]] || grep -qE '<testsuites?([[:space:]>])' "$f"; then
    if ! output="$(python3 "$PLUGIN_DIR/bin/lib/test_report.py" "$f" 2>&1)"; then
      fail "G8 FAIL: $output ($f)"
    fi
  fi
}


# Match the ticket prefix as text and keep human names verbatim, including Unicode.
recorded_confirmation() {
  local file="$1" prefix="$2"
  file_ok "$file" || return 1
  awk -v label="$prefix:" -v ticket="$TICKET" '
    {
      line = $0
      sub(/^[[:space:]]*/, "", line)
      sub(/[[:space:]]*$/, "", line)
      if (index(line, label) != 1) next
      signed = substr(line, length(label) + 1)
      sub(/^[[:space:]]+/, "", signed)
      if (index(signed, ticket " ") != 1) next
      signed = substr(signed, length(ticket) + 2)
      if (!match(signed, /[[:space:]][0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]$/)) next
      name = substr(signed, 1, RSTART - 1)
      sub(/^[[:space:]]+/, "", name)
      sub(/[[:space:]]+$/, "", name)
      if (name == "" || substr(name, 1, 1) == "<" || substr(name, 1, 1) == "[" ||
          name ~ /^[[:punct:][:space:]]+$/ ||
          tolower(name) ~ /^(ai|chatgpt|claude|copilot|cursor|assistant|bot)([[:space:]]|$)/) {
        invalid = 1
        next
      }
      signature = name " " substr(signed, RSTART + 1)
      if (previous != "" && signature != previous) invalid = 1
      previous = signature
    }
    END {
      if (invalid || previous == "") exit 1
      print previous
    }
  ' "$file"
}

check_confirmations_match() {
  local role="$1" from_index from_record
  if ! from_index="$(recorded_confirmation "$INDEX" "$role")"; then
    maybe_fail G3 "INDEX needs one valid human $role signature"
    return
  fi
  if ! from_record="$(recorded_confirmation "$HCONFIRM" "$role")"; then
    maybe_fail G3 "03b-human-confirm.md needs one valid human $role signature"
    return
  fi
  if [[ "$from_index" != "$from_record" ]]; then
    fail "G3 FAIL: $role signatures differ between INDEX.md and 03b-human-confirm.md"
  fi
}

verify_sha_git() {
  local sha="$1"
  local head="" root=""
  if git -C "$PROJECT_HOME" rev-parse --is-inside-work-tree >/dev/null 2>&1; then
    root="$PROJECT_HOME"
    head="$(git -C "$PROJECT_HOME" rev-parse HEAD 2>/dev/null || true)"
  else
    # No -C fallback to the invoking shell's cwd here on purpose: that repo
    # is not necessarily related to PROJECT_HOME (workspace-based layout by
    # design keeps them separate), so a bare `git rev-parse` would silently
    # verify the SHA against whatever unrelated repo the caller happens to
    # be sitting in — a false PASS or false FAIL that depends on invocation
    # context invisible from the worklog itself.
    warn "G8: PROJECT_HOME ($PROJECT_HOME) is not a git repo — cannot verify SHA against it"
    return
  fi
  [[ -n "$head" ]] || return
  if [[ "$head" == "$sha"* || "$sha" == "$head"* || "$head" == "${sha:0:7}"* ]]; then
    return
  fi
  if [[ "$WORKLOG" == *"/fixtures/"* ]]; then
    warn "G8: fixture SHA $sha != HEAD ${head:0:12} (skipped hard fail)"
    return
  fi
  maybe_fail G8 "CI-native: Commit SHA $sha does not match git HEAD ${head:0:12}…"
}

verify_recorded_source() {
  local tested_source="$1" checkout="$2" sha="$3"
  local kind="${tested_source%%:*}" hash="${tested_source#*:}" current_source
  if [[ ! "$tested_source" =~ ^(commit|worktree):[0-9a-f]{40}([0-9a-f]{24})?$ ]] ||
    [[ "$checkout" != /* ]]; then
    maybe_fail G8 "tested source and absolute evidence checkout are required together"
    return
  fi
  if [[ "$kind" == worktree && "$VERIFY_NATIVE" -eq 1 ]]; then
    maybe_fail G8 "CI-native: evidence only covers local changes; verify the committed source"
    return
  fi
  if [[ "$kind" == commit ]] && { placeholderish "$sha" || [[ "$hash" != "$sha"* ]]; }; then
    maybe_fail G8 "Commit SHA does not match tested source"
  fi
  current_source="$(bash "$PLUGIN_DIR/bin/source-state.sh" "$checkout" 2>/dev/null || true)"
  if [[ "$current_source" != "$tested_source" ]]; then
    maybe_fail G8 "tested source does not match the current evidence checkout"
  fi
}

# A length-only check ("must be >= N chars") passes any string that long,
# meaningless included ("abc abc abc abc" clears a 10-char minimum with
# room to spare). This cannot become true semantic validation with regex —
# that needs a human or an LLM reader — but it can catch the laziest,
# most common form of gaming a length gate: a single short token repeated,
# or a well-known placeholder word, standing in for real content. Anything
# that passes this is not proven meaningful; anything that fails it is
# provably not — a useful one-directional signal, not a quality score.
low_signal_text() {
  local text="$1"
  local lower
  lower="$(printf '%s' "$text" | tr '[:upper:]' '[:lower:]')"
  if [[ "$lower" =~ ^(tbd|todo|fixme|xxx|n/?a|lorem|placeholder|abc|test|asdf|foo|bar)([[:space:][:punct:]].*)?$ ]]; then
    return 0
  fi
  local word_count uniq_count
  word_count="$(printf '%s' "$lower" | tr -cs '[:alnum:]' '\n' | grep -cE '.' || true)"
  uniq_count="$(printf '%s' "$lower" | tr -cs '[:alnum:]' '\n' | grep -E '.' | sort -u | wc -l | tr -d ' ' || true)"
  word_count="${word_count:-0}"
  uniq_count="${uniq_count:-0}"
  if [[ "$word_count" -ge 3 && "$uniq_count" -le 1 ]]; then
    return 0
  fi
  return 1
}

# N/A-with-reason fields ("N/A — no on-call for a local library") are valid
# per template/skill instructions (P2/profile-based N/A). low_signal_text's
# placeholder match treats the whole string as low-signal once it starts with
# "N/A" + punctuation, which would reject every honest one. Extract the
# reason after "N/A" (if present) and score that instead of the raw field —
# same rule the Canary % check already applies.
low_signal_field() {
  local text="$1"
  if echo "$text" | grep -qiE 'N/?A'; then
    local reason
    reason="$(python3 -c "
import re,sys
s=sys.argv[1]
m=re.search(r'\bN/?A\b\s*[\(\[—:\-]*\s*(.*)', s, re.I)
print((m.group(1) if m else '').strip(' )]*'))
" "$text" 2>/dev/null || true)"
    if [[ ${#reason} -lt 10 ]]; then
      return 0
    fi
    low_signal_text "$reason"
    return $?
  fi
  low_signal_text "$text"
}

verify_ci_url() {
  local url="$1"
  [[ "$url" =~ ^https?:// ]] || return
  if [[ "$VERIFY_NET" -ne 1 ]]; then
    warn "G8: CI URL present (use --verify-net to HTTP-check)"
    return
  fi
  if command -v curl >/dev/null 2>&1; then
    if ! curl -fsI --max-time 8 "$url" >/dev/null 2>&1; then
      maybe_fail G8 "CI-native: CI URL not reachable: $url"
    fi
  else
    warn "G8: curl missing — skip --verify-net"
  fi
}

gate_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/lib/gates"
source "$gate_dir/intake.sh"
source "$gate_dir/implementation.sh"
source "$gate_dir/verification.sh"
source "$gate_dir/release.sh"

file_ok "$INDEX" || warn "missing worklog INDEX.md"
echo "risk=$RISK machine_required=$REQUIRE_MACHINE verify_native=$VERIFY_NATIVE verify_net=$VERIFY_NET" >&2

if [[ "$JSON" -eq 1 ]]; then
  python3 - <<PY
import json
print(json.dumps({
  "ticket": "$TICKET",
  "project": "$PROJECT_SLUG",
  "worklog": "$WORKLOG",
  "min_gate": "$MIN_GATE",
  "risk": "$RISK",
  "strict": bool($STRICT),
  "verify_native": bool($VERIFY_NATIVE),
  "verify_net": bool($VERIFY_NET),
  "machine_required": bool($REQUIRE_MACHINE),
  "fails": $(printf '%s\n' "${FAILS[@]:-}" | python3 -c 'import json,sys; print(json.dumps([l.strip() for l in sys.stdin if l.strip()]))'),
  "warns": $(printf '%s\n' "${WARNS[@]:-}" | python3 -c 'import json,sys; print(json.dumps([l.strip() for l in sys.stdin if l.strip()]))'),
  "fail_count": ${#FAILS[@]},
  "warn_count": ${#WARNS[@]},
  "ok": $([[ ${#FAILS[@]} -eq 0 ]] && echo True || echo False),
}, indent=2))
PY
else
  echo "check-gates: ticket=$TICKET project=$PROJECT_SLUG min=$MIN_GATE risk=$RISK strict=$STRICT"
  echo "worklog: $WORKLOG"
  if [[ ${#WARNS[@]} -gt 0 ]]; then
    echo "WARNINGS:"
    printf '  - %s\n' "${WARNS[@]}"
  fi
  if [[ ${#FAILS[@]} -gt 0 ]]; then
    echo "FAILURES:"
    printf '  - %s\n' "${FAILS[@]}"
    echo "RESULT: FAIL (${#FAILS[@]} issue(s))"
    exit 1
  fi
  echo "RESULT: PASS"
fi

if [[ ${#FAILS[@]} -gt 0 ]]; then
  exit 1
fi
exit 0
