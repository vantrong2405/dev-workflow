# --- G4 ---
if need_gate G4; then
  if [[ "$REQUIRE_PLAN_REVIEW" -eq 1 ]] || file_ok "$PLAN_REVIEW" ||
    { file_ok "$PLAN" && grep -qE '^- \*\*Review protocol:\*\* redteam-v[12][[:space:]]*$' "$PLAN"; }; then
    verify_plan_review
  fi
  file_ok "$PLAN" || maybe_fail G4 "missing 04-plan.md"
  if file_ok "$PLAN"; then
    grep -qE '\|[[:space:]]*[0-9]+[[:space:]]*\|' "$PLAN" || maybe_fail G4 "04-plan has no task rows"
    # A task row existing is not enough — each must actually reference an
    # AC/claim id and carry a real (non-placeholder) test command, or the
    # plan is traceability theater (row present, columns empty). Locate the
    # "AC" / "claim" column and the "DoD"/"test command" column by header
    # name (schema varies: fixture has no DoD column, template has one) and
    # inspect only numbered task rows (col 1 is an integer).
    plan_gaps="$(awk -F'|' '
      $0 ~ /^\|[[:space:]]*#[[:space:]]*\|/ {
        for (i = 1; i <= NF; i++) {
          h = $i
          gsub(/^[[:space:]]+|[[:space:]]+$/, "", h)
          hl = tolower(h)
          if (hl ~ /ac.*claim|claim.*ac/) ac_col = i
          if (hl ~ /dod|test command/) dod_col = i
        }
        next
      }
      ac_col && /^\|[[:space:]]*[0-9]+[[:space:]]*\|/ {
        ac = $ac_col
        gsub(/^[[:space:]]+|[[:space:]]+$/, "", ac)
        if (ac == "" || ac == "…" || ac == "...") { print "row missing AC/claim id: " $0; next }
        if (dod_col) {
          dod = $dod_col
          gsub(/^[[:space:]]+|[[:space:]]+$/, "", dod)
          gsub(/`/, "", dod)
          if (dod == "" || dod == "…" || dod == "...") print "row missing DoD/test command: " $0
        }
      }
    ' "$PLAN" 2>/dev/null || true)"
    plan_gap_count="$(printf '%s\n' "$plan_gaps" | grep -cE '.' || true)"
    plan_gap_count="${plan_gap_count:-0}"
    if [[ -n "$plan_gaps" && "$plan_gap_count" -gt 0 ]]; then
      maybe_fail G4 "$plan_gap_count plan task row(s) missing AC/claim id or DoD/test command"
    fi
    if [[ "$REQUIRE_MACHINE" -eq 1 ]]; then
      grep -qiE '\|[^|]*(Command discovery|Discovery proof)[^|]*\|' "$PLAN" || \
        maybe_fail G4 "04-plan missing Command discovery proof column"
      # The previous check anchored the keyword to the row's *last* |...|
      # segment via a greedy `.*` — the template's own column layout puts a
      # trailing Status column after Discovery proof, pushing a correctly
      # placed keyword out of reach. Match the keyword anywhere on a numbered
      # task row instead of pinning it to one column position.
      grep -qE '\|[[:space:]]*[0-9]+[[:space:]]*\|.*(checked|dry-run|--list|existing command)' "$PLAN" || \
        maybe_fail G4 "04-plan has no verified command discovery proof"
    fi
  fi
fi

# --- G5 ---
if need_gate G5; then
  if [[ "${spec_types:-}" == Bug ]] && ui_ticket; then verify_ui_evidence G5 before; fi
  file_ok "$QALOG" || maybe_fail G5 "missing 03-qa-log.md"
  if file_ok "$QALOG"; then
    # The old check scanned whole lines for "OPEN" not co-occurring with
    # "CONFIRMED"/"ANSWERED" anywhere on the line. That has a real false
    # negative: a question whose *text* happens to contain the word
    # "CONFIRMED" (e.g. "Is this CONFIRMED by legacy behavior or still
    # open?") gets excluded from the count even though its Status column is
    # still OPEN — the row survives by accident of phrasing, not by actual
    # resolution. Status is reliably the last column in both schemas
    # (3-col fixture "ID|Question|Status" and 5-col template
    # "#|claim_id|Agent question|Dev answer|Status"), so read that column
    # specifically instead of the whole line.
    pure_open="$(awk -F'|' '
      /^\|/ && $0 !~ /^\|[[:space:]]*-+[[:space:]]*\|/ && $0 !~ /^\|[[:space:]]*(ID|#)[[:space:]]*\|/ {
        status = $(NF-1)
        gsub(/^[[:space:]]+|[[:space:]]+$/, "", status)
        # Status cell can be a single plain word ("OPEN"/"ANSWERED") or a
        # multi-checkbox option list ("☐ OPEN ☑ CONFIRMED ☐ WAIVED"). For
        # the latter, only the *ticked* option matters — an untouched "☐
        # OPEN" sitting next to a ticked "☑ CONFIRMED" is not an open item,
        # it is the unselected template option. Find which option (if any)
        # is ticked; fall back to plain-word match when there is no
        # checkbox at all.
        ticked = ""
        n = split(status, opts, /☑[[:space:]]*/)
        if (n > 1) {
          split(opts[2], w, /[[:space:]☐]/)
          ticked = w[1]
        } else if (status ~ /\[x\]|\[X\]/) {
          if (status ~ /\[x\][[:space:]]*OPEN|\[X\][[:space:]]*OPEN/) ticked = "OPEN"
          else if (status ~ /\[x\][[:space:]]*CONFIRMED|\[X\][[:space:]]*CONFIRMED/) ticked = "CONFIRMED"
          else if (status ~ /\[x\][[:space:]]*ANSWERED|\[X\][[:space:]]*ANSWERED/) ticked = "ANSWERED"
          else if (status ~ /\[x\][[:space:]]*WAIVED|\[X\][[:space:]]*WAIVED/) ticked = "WAIVED"
        } else if (status ~ /☐/) {
          # Only unticked checkbox options present — no option selected at
          # all is not a resolved state, regardless of which option words
          # appear in the unticked list.
          print $0
          next
        } else {
          ticked = status
        }
        if (ticked == "OPEN") print $0
      }
    ' "$QALOG" 2>/dev/null || true)"
    pure_open_count="$(printf '%s\n' "$pure_open" | grep -cE '.' || true)"
    pure_open_count="${pure_open_count:-0}"
    if [[ -n "$pure_open" && "$pure_open_count" -gt 0 ]]; then
      fail "G5 FAIL: $pure_open_count OPEN question(s) in 03-qa-log.md"
    fi
  fi
fi

# --- G6 ---
if need_gate G6; then
  file_ok "$IMPL" || maybe_fail G6 "missing 05-impl-log.md"
  if file_ok "$IMPL"; then
    grep -qE 'Coverage map' "$IMPL" || maybe_fail G6 "05-impl-log missing Coverage map section"
    if grep -qE '☐ MISSING|\| MISSING \|' "$IMPL"; then
      maybe_fail G6 "coverage map still has MISSING"
    fi
    if ! grep -qE '☑ PASS|\[x\] PASS|Result:.*PASS' "$IMPL"; then
      maybe_fail G6 "no PASS evidence in 05-impl-log"
    fi
    if [[ "$REQUIRE_MACHINE" -eq 1 ]]; then
      grep -qiE 'RED command' "$IMPL" || maybe_fail G6 "05-impl-log missing RED command evidence"
      grep -qiE 'Why RED proves' "$IMPL" || maybe_fail G6 "05-impl-log missing explanation of the RED failure"
      grep -qiE 'GREEN (command|result)' "$IMPL" || maybe_fail G6 "05-impl-log missing GREEN evidence"
    fi
    # A row can claim Result=PASS while leaving the Test path column blank —
    # that is an unverifiable claim (which test? never actually run?), not
    # evidence. Locate the "Test" (path) and "Result" columns by header name
    # under the Coverage map table specifically (schema varies: fixture uses
    # "AC | Test | Result", template uses "ID | Test path | Command |
    # Result") and require any row claiming PASS to have a non-empty test
    # reference.
    unverifiable_pass="$(awk -F'|' '
      /^##[[:space:]]*Coverage map/ { in_cov = 1; next }
      /^##[[:space:]]/ && !/Coverage map/ { in_cov = 0 }
      in_cov && $0 ~ /^\|/ && $0 ~ /[Tt]est/ {
        for (i = 1; i <= NF; i++) {
          h = $i
          gsub(/^[[:space:]]+|[[:space:]]+$/, "", h)
          hl = tolower(h)
          if (hl ~ /^test/) test_col = i
          if (hl ~ /^result/) result_col = i
        }
        next
      }
      in_cov && test_col && result_col && /^\|/ && $0 !~ /^\|[[:space:]]*-/ {
        result = $result_col
        gsub(/^[[:space:]]+|[[:space:]]+$/, "", result)
        if (result ~ /PASS/) {
          t = $test_col
          gsub(/^[[:space:]]+|[[:space:]]+$/, "", t)
          gsub(/`/, "", t)
          if (t == "" || t == "…" || t == "...") print "PASS claimed with empty Test path: " $0
        }
      }
    ' "$IMPL" 2>/dev/null || true)"
    unverifiable_count="$(printf '%s\n' "$unverifiable_pass" | grep -cE '.' || true)"
    unverifiable_count="${unverifiable_count:-0}"
    if [[ -n "$unverifiable_pass" && "$unverifiable_count" -gt 0 ]]; then
      maybe_fail G6 "$unverifiable_count coverage row(s) claim PASS with no test path — unverifiable"
    fi
    # Commit SHA is the strongest evidence G6 has (same class of check G8
    # already treats as mandatory: proof the PASS claim was recorded against
    # the code that actually exists, not a stale or imagined state). It was
    # previously optional — "not penalized if absent" — which meant the one
    # field able to prove a build claim wasn't fabricated could simply be
    # skipped. Now required whenever REQUIRE_MACHINE is set (P0/P1 or
    # --strict), matching G8's bar exactly.
    impl_sha="$(table_val "$IMPL" "Commit SHA")"
    if [[ "$REQUIRE_MACHINE" -eq 1 ]]; then
      if placeholderish "$impl_sha" || [[ ! "$impl_sha" =~ [0-9a-fA-F]{7,} ]]; then
        maybe_fail G6 "machine evidence: 05-impl-log Commit SHA missing/invalid (required for P0/P1/--strict)"
      else
        head=""
        if git -C "$PROJECT_HOME" rev-parse --is-inside-work-tree >/dev/null 2>&1; then
          head="$(git -C "$PROJECT_HOME" rev-parse HEAD 2>/dev/null || true)"
        fi
        if [[ -n "$head" && "$WORKLOG" == *"/fixtures/"* ]]; then
          warn "G6: fixture SHA $impl_sha != HEAD ${head:0:12} (skipped hard fail)"
        elif [[ -n "$head" ]]; then
          if [[ "$head" != "$impl_sha"* && "$impl_sha" != "$head"* ]]; then
            maybe_fail G6 "05-impl-log Commit SHA $impl_sha does not match git HEAD ${head:0:12}…"
          fi
        fi
      fi
    fi
  fi
fi
