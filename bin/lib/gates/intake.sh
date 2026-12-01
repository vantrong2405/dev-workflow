# --- G0 ---
if need_gate G0; then
  file_ok "$PROJECT_MD" || maybe_fail G0 "missing PROJECT.md at $PROJECT_HOME"
  if [[ -e "$PROJECT_FORM" ]]; then
    project_form_ready "$PROJECT_FORM" "$PROJECT_SLUG" || \
      maybe_fail G0 "PROJECT-FORM.md incomplete or invalid — finish project onboarding"
  elif ! file_ok "$DK_INDEX"; then
    maybe_fail G0 "missing PROJECT-FORM.md or legacy domain-knowledge/INDEX.md"
  else
    # File existing is not knowledge — an empty INDEX.md with the template
    # skeleton still passed the old check. Require the two signals the
    # template's own "G0 DoD" section defines as done: "Needs learning" must
    # be explicitly "no", and the Present table must have at least one area
    # actually ticked (not every row still "☐").
    # Two valid shapes coexist: a plain "no"/"yes" answer (no checkbox at
    # all) and the template's "☐ no  ☐ yes" both-options-shown default,
    # where the ticked option is marked ☑/[x]. Either a ticked "yes" glyph,
    # or the bare word "yes" with NO checkbox glyphs on the line at all
    # (meaning the answer was written free-form, not left as the unticked
    # template skeleton), counts as yes. Un-ticked "☐ yes" alone must not.
    needs_learning_line="$(grep -i 'Needs learning' "$DK_INDEX" | head -1 || true)"
    has_checkbox_glyph=0
    if [[ -n "$needs_learning_line" ]] && echo "$needs_learning_line" | grep -qE '☐|☑'; then
      has_checkbox_glyph=1
    fi
    is_yes=0
    if [[ -n "$needs_learning_line" ]]; then
      if [[ "$has_checkbox_glyph" -eq 1 ]]; then
        echo "$needs_learning_line" | grep -qiE '(☑|\[x\]|\[X\])[[:space:]]*yes' && is_yes=1
      else
        echo "$needs_learning_line" | grep -qiE '\byes\b' && is_yes=1
      fi
    fi
    is_no=0
    if [[ -n "$needs_learning_line" ]]; then
      if [[ "$has_checkbox_glyph" -eq 1 ]]; then
        echo "$needs_learning_line" | grep -qiE '(☑|\[x\]|\[X\])[[:space:]]*no' && is_no=1
      else
        echo "$needs_learning_line" | grep -qiE '\bno\b' && is_no=1
      fi
    fi
    if [[ "$is_yes" -eq 1 ]]; then
      maybe_fail G0 "domain-knowledge/INDEX Needs learning = yes — run :learning first"
    elif [[ "$is_no" -ne 1 ]]; then
      maybe_fail G0 "domain-knowledge/INDEX Needs learning not set to explicit no"
    fi
    present_ticked="$(grep -cE '☑|\[x\]|\[X\]' "$DK_INDEX" 2>/dev/null || true)"
    present_ticked="${present_ticked:-0}"
    dk_lines="$(wc -l < "$DK_INDEX" 2>/dev/null | tr -d ' ' || echo 0)"
    if [[ "$present_ticked" -eq 0 && "$dk_lines" -gt 8 ]]; then
      maybe_fail G0 "domain-knowledge/INDEX Present/Coverage table has no area marked done (all ☐)"
    fi
    # references/locale.md: the first /ak:* command in a workspace
    # must ask the user's preferred chat language once and store it here —
    # not re-derive it by guessing from message text on every turn. Soft
    # warn (not hard fail): this field is additive to worklogs created
    # before locale-ask existed, and a missing value degrades to English
    # fallback per locale.md rather than blocking the pipeline.
    if ! grep -qE 'Chat locale:\*{0,2}[[:space:]]*(vi|en|ja|[a-z]{2})\b' "$DK_INDEX" 2>/dev/null; then
      warn "G0: domain-knowledge/INDEX Chat locale not set — should have been asked on first /ak:* command (see references/locale.md)"
    fi
    # DoD line 5 of the template: "Last learning or Last coaching within 90
    # days if touching that domain". A ticked Present area from a session 2
    # years ago is not current knowledge — check the more recent of the two
    # dates against a 90-day window. Only enforced once a real date is
    # recorded (a still-templated "…" date means the session never
    # happened, which is already caught by present_ticked above).
    last_learning_date="$(grep -A2 -i '## Last learning session' "$DK_INDEX" 2>/dev/null | grep -iE '^-?\s*Date:' | head -1 | sed -E 's/.*Date:[[:space:]]*//' || true)"
    last_coaching_date="$(grep -A2 -i '## Last coaching session' "$DK_INDEX" 2>/dev/null | grep -iE '^-?\s*Date:' | head -1 | sed -E 's/.*Date:[[:space:]]*//' || true)"
    newest_date=""
    for d in "$last_learning_date" "$last_coaching_date"; do
      if [[ "$d" =~ ^[0-9]{4}-[0-9]{2}-[0-9]{2}$ ]]; then
        if [[ -z "$newest_date" || "$d" > "$newest_date" ]]; then newest_date="$d"; fi
      fi
    done
    if [[ -n "$newest_date" ]]; then
      days_old=""
      if days_old="$(python3 -c "
import datetime,sys
try:
    d = datetime.date.fromisoformat(sys.argv[1])
    print((datetime.date.today() - d).days)
except Exception:
    pass
" "$newest_date" 2>/dev/null)"; then
        if [[ -n "$days_old" && "$days_old" =~ ^[0-9]+$ && "$days_old" -gt 90 ]]; then
          warn "G0: domain-knowledge last learning/coaching was $days_old days ago (>90) — confirm still accurate for this ticket"
        fi
      fi
    fi
  fi
fi

# --- G1 ---
if need_gate G1; then
  file_ok "$SPEC" || maybe_fail G1 "missing 02-spec.md"
  if file_ok "$SPEC"; then
    extract_ticket_type() {
      local src="$1"
      awk '
        /Type:/ {
          if ($0 ~ /(☑|\[x\]|\[X\])[[:space:]]*Bug/) print "Bug"
          if ($0 ~ /(☑|\[x\]|\[X\])[[:space:]]*New feature/) print "New feature"
          if ($0 ~ /(☑|\[x\]|\[X\])[[:space:]]*Spec change/) print "Spec change"
          if ($0 ~ /(☑|\[x\]|\[X\])[[:space:]]*Requirement change/) print "Requirement change"
          if ($0 ~ /(☑|\[x\]|\[X\])[[:space:]]*Refactor/) print "Refactor"
        }
      ' "$src" 2>/dev/null
    }
    index_types="$(extract_ticket_type "$INDEX")"
    spec_types="$(extract_ticket_type "$SPEC")"
    index_type_count="$(printf '%s\n' "$index_types" | grep -cE '.' || true)"
    spec_type_count="$(printf '%s\n' "$spec_types" | grep -cE '.' || true)"
    [[ "$index_type_count" -eq 1 ]] || maybe_fail G1 "INDEX must select exactly one ticket Type"
    [[ "$spec_type_count" -eq 1 ]] || maybe_fail G1 "02-spec must select exactly one ticket Type"
    if [[ "$index_type_count" -eq 1 && "$spec_type_count" -eq 1 && "$index_types" != "$spec_types" ]]; then
      maybe_fail G1 "ticket Type mismatch: INDEX=$index_types 02-spec=$spec_types"
    fi
    if ui_ticket; then
      if [[ "$index_type_count" -ne 1 || "$spec_type_count" -ne 1 || "$index_types" != "$spec_types" ]]; then
        fail "G1 FAIL: UI tickets require matching ticket Type in INDEX and 02-spec.md"
      fi
      if ! checked_flag "$SPEC" 'Touches UI\??' Yes || checked_flag "$SPEC" 'Touches UI\??' No; then
        fail "G1 FAIL: UI tickets must select only Yes for Touches UI? in 02-spec.md"
      fi
      if ! checked_flag "$SPEC" 'Visual change\??' Yes && ! checked_flag "$SPEC" 'Visual change\??' No; then
        fail "G1 FAIL: UI tickets must set Visual change? in 02-spec.md"
      elif checked_flag "$SPEC" 'Visual change\??' Yes && checked_flag "$SPEC" 'Visual change\??' No; then
        fail "G1 FAIL: select exactly one Visual change? value"
      fi
    elif checked_flag "$SPEC" 'Visual change\??' Yes; then
      fail "G1 FAIL: Visual change? Yes requires Touches UI? Yes"
    fi
    if [[ "$REQUIRE_MACHINE" -eq 1 ]]; then
      grep -qiE '^##[[:space:]]+Requirement provenance' "$SPEC" || \
        maybe_fail G1 "02-spec missing Requirement provenance"
      grep -qE '\|[[:space:]]*(AC|NEG|PERM|EDGE)-[0-9]+[[:space:]]*\|[[:space:]]*(OBSERVED|DOCUMENTED|INFERRED|UNVERIFIED|CONFLICTING)' "$SPEC" || \
        maybe_fail G1 "02-spec has no requirement row with a truth label and provenance"
    fi
    # Old check accepted "Given" appearing anywhere in the file (even inside
    # unrelated prose) as proof the AC section exists. Require the actual
    # heading — both the fixture's minimal schema and the full template use
    # "## Scenario AC", so this is not a schema-specific tightening.
    grep -qE '^##[[:space:]]*Scenario AC' "$SPEC" || maybe_fail G1 "02-spec missing '## Scenario AC' heading"
    if ! grep -qE '\|[[:space:]]*AC-[0-9]+[[:space:]]*\|[[:space:]]*[^|[:space:]]+' "$SPEC"; then
      maybe_fail G1 "no filled AC-xx row (Given empty / template only)"
    fi
    if ! grep -qiE '☑ P[012]|\[x\] P[012]|\[X\] P[012]' "$SPEC" && \
       ! grep -qiE '☑ P[012]|\[x\] P[012]|\[X\] P[012]' "$INDEX" 2>/dev/null; then
      maybe_fail G1 "Risk tier P0/P1/P2 not set on spec or INDEX"
    fi
    if ui_ticket; then
      grep -qE 'UI states|Happy' "$SPEC" || maybe_fail G1 "Touches UI=Yes but UI states section missing"
    fi
    # NEG/PERM/EDGE are the branches code-review.md's "missing" defect class
    # hunts for after the fact (P1: "Spec NEG/PERM/EDGE with no code or test
    # path"). Catching the omission at G1 — before a task is even planned —
    # is much cheaper than catching it at G7 after code is written. Do not
    # force every ticket to invent negative/permission/edge cases that don't
    # apply (a copy-only P2 change may have none) — but force an explicit
    # statement: either a real filled row, or an explicit "N/A" with a
    # one-line reason, not a section silently left as the empty template
    # (single placeholder row with every cell blank) or missing entirely.
    check_spec_section() {
      local heading="$1" id_prefix="$2" label="$3"
      if ! grep -qiE "^##[[:space:]]*$heading" "$SPEC"; then
        warn "G1: 02-spec has no '$label' section — confirm this scope truly has none"
        return
      fi
      local filled
      filled="$(awk -v h="$heading" -v pfx="$id_prefix" -F'|' '
        BEGIN { IGNORECASE = 1 }
        $0 ~ ("^##[[:space:]]*" h) { in_sec = 1; next }
        /^##[[:space:]]/ { in_sec = 0 }
        in_sec && $0 ~ ("\\|[[:space:]]*" pfx "-[0-9]+[[:space:]]*\\|") {
          has_content = 0
          for (i = 3; i <= NF; i++) {
            c = $i
            gsub(/^[[:space:]]+|[[:space:]]+$/, "", c)
            # Strip unticked checkbox option pairs like "☐ Yes ☐ No" down to
            # nothing — the leftover "Yes  No" is the template label, not an
            # answer. A *ticked* box (☑/[x]) still counts as real content
            # since it is an actual recorded decision.
            if (c ~ /^☐[[:space:]]*[A-Za-z]+([[:space:]]+☐[[:space:]]*[A-Za-z]+)*$/) { c = "" }
            gsub(/☑|\[x\]|\[X\]/, "", c)
            gsub(/^[[:space:]]+|[[:space:]]+$/, "", c)
            if (c != "") has_content = 1
          }
          if (has_content) print "filled"
        }
        in_sec && tolower($0) ~ /n\/?a/ { print "na" }
      ' "$SPEC" 2>/dev/null || true)"
      if ! printf '%s' "$filled" | grep -qE 'filled|na'; then
        maybe_fail G1 "'$label' section present but empty (no filled row, no explicit N/A)"
      fi
    }
    check_spec_section 'Negative[[:space:]]*/[[:space:]]*Error' 'NEG' 'Negative/Error'
    check_spec_section 'Permission[[:space:]]*/[[:space:]]*Authz' 'PERM' 'Permission/Authz'
    check_spec_section 'Edge[[:space:]]*[Cc]ases' 'EDGE' 'Edge cases'
    # QA handoff table: independent QA (human or qa-intelligence-style tool)
    # must be able to build test cases from this spec alone, with no need to
    # ask the dev what a field is called or what "success" looks like on
    # screen. A row with no field/action label and no oracle value is not
    # bindable to a real page element or a machine-checkable signal — same
    # failure mode expert-tester-workflow.md calls out ("Search returns
    # correct results" is not a testcase, it's a wish). Only enforced when
    # Touches UI = Yes; a pure-backend ticket has no screen to bind to.
    if ui_ticket; then
      if grep -qiE 'QA handoff' "$SPEC"; then
        qa_handoff_gaps="$(awk -F'|' '
          /^##.*QA handoff/ { in_qa = 1; next }
          /^##[[:space:]]/ && !/QA handoff/ { in_qa = 0 }
          in_qa && $0 ~ /^\|[[:space:]]*(AC|NEG|PERM|EDGE)-[0-9]+[[:space:]]*\|/ {
            labels = $3; oracle_type = $4; oracle_val = $5
            gsub(/^[[:space:]]+|[[:space:]]+$/, "", labels)
            gsub(/^[[:space:]]+|[[:space:]]+$/, "", oracle_type)
            gsub(/^[[:space:]]+|[[:space:]]+$/, "", oracle_val)
            deferred = (labels ~ /TBD/ || oracle_val ~ /TBD/)
            if (!deferred && (labels == "" || oracle_val == "" || oracle_val == "…" || oracle_val == "...")) {
              print "row missing field label or oracle value: " $0
            }
          }
        ' "$SPEC" 2>/dev/null || true)"
        qa_handoff_count="$(printf '%s\n' "$qa_handoff_gaps" | grep -cE '.' || true)"
        qa_handoff_count="${qa_handoff_count:-0}"
        if [[ -n "$qa_handoff_gaps" && "$qa_handoff_count" -gt 0 ]]; then
          maybe_fail G1 "$qa_handoff_count QA handoff row(s) missing field/action label or oracle value (not TBD-deferred)"
        fi
      else
        warn "G1: Touches UI=Yes but 02-spec has no 'QA handoff' oracle table — independent QA cannot build test cases without asking the dev"
      fi
    fi
  fi
  # P0 security mini-gate
  if [[ "$RISK" == "P0" ]]; then
    file_ok "$SECURITY" || maybe_fail G1 "P0 requires 02b-security.md (see references/security.md)"
    if file_ok "$SECURITY"; then
      grep -qiE 'Threat note|Abuse cases|Mitigations' "$SECURITY" || maybe_fail G1 "02b-security missing threat note"
      if grep -qiE 'Threat note|Asset at risk' "$SECURITY" && grep -qE 'other: …|other: \.\.\.|Asset at risk:.*…' "$SECURITY"; then
        maybe_fail G1 "02b-security threat note still placeholder"
      fi
      if ! grep -qE '☑ PASS|\[x\] PASS' "$SECURITY"; then
        maybe_fail G1 "02b-security needs at least one PASS in Secrets/PII or contract table"
      fi
    fi
  fi
fi

# --- G2 ---
if need_gate G2; then
  file_ok "$CREPORT" || maybe_fail G2 "missing 03-clarify-report.md"
  if file_ok "$CREPORT"; then
    if grep -qE '## G2' "$CREPORT" && grep -qE 'G2.*☑ FAIL' "$CREPORT"; then
      maybe_fail G2 "03-clarify-report marks G2 FAIL"
    fi
    # Count claim rows whose Match/Status column is NO or UNCLEAR with no
    # Decision recorded — an unconfirmed clarify claim. Table shapes vary
    # (5-col fixture "Status"/"Decision" vs 8-col template "Match?"/"Decision
    # (verbatim)"), so locate columns by header name instead of a fixed
    # index: find the "Match" or "Status" column (the verdict) and the
    # "Decision" column (or reuse Status as both if there is no separate
    # Decision column), then only inspect those exact cells per data row.
    unconfirmed_claims="$(awk -F'|' '
      $0 ~ /^\|[[:space:]]*[Cc]laim[_ ][Ii][Dd][[:space:]]*\|/ {
        for (i = 1; i <= NF; i++) {
          h = $i
          gsub(/^[[:space:]]+|[[:space:]]+$/, "", h)
          hl = tolower(h)
          if (hl ~ /^match/ || hl == "status") verdict_col = i
          if (hl ~ /^decision/) decision_col = i
        }
        if (!decision_col) decision_col = verdict_col
        next
      }
      /^\|[[:space:]]*C-[0-9]+/ && verdict_col {
        verdict = $verdict_col
        gsub(/^[[:space:]]+|[[:space:]]+$/, "", verdict)
        if (verdict ~ /MATCH/ && verdict !~ /NO|UNCLEAR/) next
        if (verdict !~ /NO|UNCLEAR/) next
        decision = (decision_col == verdict_col) ? "" : $decision_col
        gsub(/^[[:space:]]+|[[:space:]]+$/, "", decision)
        gsub(/☐|☑|\[x\]|\[X\]|\[ \]/, "", decision)
        gsub(/^[[:space:]]+|[[:space:]]+$/, "", decision)
        if (decision == "" || tolower(decision) ~ /^(n\/?a|tbd|todo|pending|…|[.][.][.])$/) print $0
      }
    ' "$CREPORT" 2>/dev/null || true)"
    unconfirmed_count="$(printf '%s\n' "$unconfirmed_claims" | grep -cE '.' || true)"
    unconfirmed_count="${unconfirmed_count:-0}"
    if [[ -n "$unconfirmed_claims" && "$unconfirmed_count" -gt 0 ]]; then
      fail "G2 FAIL: $unconfirmed_count claim row(s) marked NO/UNCLEAR with no recorded Decision"
    fi
  fi
fi

# --- G3 ---
if need_gate G3; then
  check_confirmations_match "CONFIRM G3"
  if file_ok "$HCONFIRM"; then
    grep -qiE 'Source:.*user-message' "$HCONFIRM" || maybe_fail G3 "03b-human-confirm must set Source: user-message"
  fi
  if [[ "$RISK" == "P0" ]]; then
    check_confirmations_match "CONFIRM G3-PM"
  fi
fi
