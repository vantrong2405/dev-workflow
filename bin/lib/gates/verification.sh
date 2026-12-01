# --- G7 ---
independent_review=0
if [[ "$STRICT" -eq 1 || "$RISK" == P0 || "$(table_val "$INDEX" "Independent review required")" == Yes ]]; then
  independent_review=1
fi

verify_independent_review() {
  local reviewer kind checkout reviewed current report
  kind="$(table_val "$REVIEW" "Reviewer kind")"
  reviewer="$(table_val "$REVIEW" "Reviewer identity")"
  reviewed="$(table_val "$REVIEW" "Reviewed source")"
  checkout="$(table_val "$REVIEW" "Reviewed checkout")"
  report="$WORKLOG/06-independent-review.md"

  if [[ "$kind" != human && "$kind" != agent ]] || placeholderish "$reviewer"; then
    fail "G7 FAIL: name the separate human or agent session that reviewed the diff"
  fi
  if [[ "$checkout" != /* ]] || ! current="$(bash "$PLUGIN_DIR/bin/source-state.sh" "$checkout" 2>/dev/null)" ||
     [[ "$current" != "$reviewed" ]]; then
    fail "G7 FAIL: independent review must match the current source of the reviewed checkout"
  fi
  if [[ ! -s "$report" ]]; then
    fail "G7 FAIL: missing the separate reviewer's returned report in 06-independent-review.md"
  fi
}

if need_gate G7; then
  if [[ "$independent_review" == 1 ]]; then verify_independent_review; fi
  file_ok "$REVIEW" || maybe_fail G7 "missing 06-review-qa.md"
  if file_ok "$REVIEW"; then
    # code-review.md and :review's own SKILL.md are explicit: "Any P0/P1
    # finding still OPEN -> Result FAIL". Nothing previously checked this —
    # a review file with a P0 injection finding left at Status=OPEN and a
    # hand-written "Result: PASS" checkbox at the bottom passed G7 clean
    # (verified: 0 of 7 failures referenced G7 in that exact scenario). This
    # is the review stage's core promise and the one most under pressure to
    # be rushed; check it first, before any of the softer AC-evidence or
    # sweep-table checks below.
    # Header match accepts a couple of reasonable spellings (Sev/Severity,
    # Status/State) — not just the exact template wording. A reviewer who
    # writes a findings table by hand instead of copying the template
    # verbatim (a likely path, since :review's own SKILL.md describes the
    # fields in prose, not "copy this table exactly") should not silently
    # disable the P0/P1-OPEN check just for using a synonym header.
    p0p1_result="$(awk -F'|' '
      /^##.*Code review findings/ { in_findings = 1; next }
      /^##[[:space:]]/ && !/Code review findings/ { in_findings = 0 }
      in_findings && $0 ~ /^\|[[:space:]]*ID[[:space:]]*\|/ {
        for (i = 1; i <= NF; i++) {
          h = $i
          gsub(/^[[:space:]]+|[[:space:]]+$/, "", h)
          hl = tolower(h)
          if (hl ~ /^sev(erity)?$/) sev_col = i
          if (hl ~ /^(status|state)$/) status_col = i
        }
        header_seen = 1
        next
      }
      in_findings && $0 ~ /^\|/ && $0 !~ /^\|[[:space:]]*-+[[:space:]]*\|/ {
        if (!sev_col || !status_col) { data_row_seen = 1; next }
        sev = $sev_col; status = $status_col
        gsub(/^[[:space:]]+|[[:space:]]+$/, "", sev)
        gsub(/^[[:space:]]+|[[:space:]]+$/, "", status)
        sev = tolower(sev); status = tolower(status)
        if ((sev == "p0" || sev == "p1") && status == "open") print "OPEN\t" $0
      }
      END {
        if (header_seen && !(sev_col && status_col) && data_row_seen) print "NOCOL\t(no Sev/Status-like columns found)"
      }
    ' "$REVIEW" 2>/dev/null || true)"
    if printf '%s\n' "$p0p1_result" | grep -q '^NOCOL'; then
      warn "G7: Code review findings table has data rows but no recognizable Sev/Status columns — P0/P1-OPEN check could not run, verify manually"
    fi
    open_p0p1="$(printf '%s\n' "$p0p1_result" | grep '^OPEN' || true)"
    open_p0p1_count="$(printf '%s\n' "$open_p0p1" | grep -cE '.' || true)"
    open_p0p1_count="${open_p0p1_count:-0}"
    if [[ -n "$open_p0p1" && "$open_p0p1_count" -gt 0 ]]; then
      fail "G7 FAIL: $open_p0p1_count P0/P1 finding(s) still OPEN — run /ak:fix before G7 can PASS"
    fi
    grep -qE 'AC evidence|How verified' "$REVIEW" || maybe_fail G7 "06-review-qa missing AC evidence / How verified"
    empty_how="$(grep -E '\|[[:space:]]*(AC|NEG|PERM|EDGE)-[0-9]+[[:space:]]*\|[[:space:]]*\|' "$REVIEW" 2>/dev/null | wc -l | tr -d ' ' || true)"
    empty_how="${empty_how:-0}"
    if [[ "${empty_how}" -gt 0 ]]; then
      maybe_fail G7 "$empty_how AC evidence row(s) missing How verified"
    fi
    if ui_ticket; then
      grep -qE 'UI checklist|Happy' "$REVIEW" || maybe_fail G7 "UI ticket but UI checklist section missing"
    fi
    # The defect-class sweep (500/missing/injection/case/other) is the most
    # differentiated part of code-review.md — the taxonomy that actually
    # catches the silent-bug classes (case/locale bugs in particular). A
    # reviewer can currently pass G7 with just the AC evidence table filled
    # and the sweep table deleted entirely, which throws away exactly the
    # part of the review most likely to find a real defect. Only enforce
    # when the file declares the sweep table at all (older/minimal review
    # logs without it are warned, not hard-failed, to avoid breaking a
    # different documented schema) — but once declared, every one of the 5
    # classes must be marked hit/none, not left blank.
    if grep -qiE 'Defect class sweep' "$REVIEW"; then
      sweep_gaps="$(awk -F'|' '
        /^##.*Defect class sweep/ { in_sweep = 1; next }
        /^##[[:space:]]/ && !/Defect class sweep/ { in_sweep = 0 }
        in_sweep && $0 ~ /^\|/ && $0 !~ /^\|[[:space:]]*-+[[:space:]]*\|/ && $0 !~ /^\|[[:space:]]*[Cc]lass[[:space:]]*\|/ {
          verdict = $3
          gsub(/^[[:space:]]+|[[:space:]]+$/, "", verdict)
          checked = (verdict ~ /☑[[:space:]]*(none|hit)/ || verdict ~ /\[x\][[:space:]]*(none|hit)/ || verdict ~ /\[X\][[:space:]]*(none|hit)/)
          if (!checked) print $0
        }
      ' "$REVIEW" 2>/dev/null || true)"
      sweep_gap_count="$(printf '%s\n' "$sweep_gaps" | grep -cE '.' || true)"
      sweep_gap_count="${sweep_gap_count:-0}"
      if [[ -n "$sweep_gaps" && "$sweep_gap_count" -gt 0 ]]; then
        maybe_fail G7 "$sweep_gap_count defect-class row(s) not marked none/hit"
      fi
    else
      warn "G7: 06-review-qa has no Defect class sweep table (500/missing/injection/case/other) — using older/minimal review schema"
    fi
    # A finding whose Status was moved off OPEN (to FIXED/SKIPPED/DEFERRED)
    # is a claim that triage happened — :fix's own SKILL.md requires
    # 06c-fix-log.md to record the FIX/SKIP/DEFER decision and reasoning for
    # every former-OPEN finding. Nothing previously checked that file exists
    # at all: a P0 finding could be hand-edited straight from OPEN to FIXED
    # in this table with zero triage evidence anywhere, and G7 would still
    # pass — the exact "AI self-declares PASS with no evidence" failure
    # mode this whole gate system exists to catch, reachable at the one
    # stage (fix) most likely to be rushed under review-cycle pressure.
    triaged_ids="$(awk -F'|' '
      /^##.*Code review findings/ { in_findings = 1; next }
      /^##[[:space:]]/ && !/Code review findings/ { in_findings = 0 }
      in_findings && $0 ~ /^\|/ && $0 !~ /^\|[[:space:]]*-+[[:space:]]*\|/ && $0 !~ /^\|[[:space:]]*ID[[:space:]]*\|/ {
        id = $2; status = $(NF-1)
        gsub(/^[[:space:]]+|[[:space:]]+$/, "", id)
        gsub(/^[[:space:]]+|[[:space:]]+$/, "", status)
        if (tolower(status) ~ /fixed|skipped|deferred/) print id
      }
    ' "$REVIEW" 2>/dev/null || true)"
    triaged_count="$(printf '%s\n' "$triaged_ids" | grep -cE '.' || true)"
    triaged_count="${triaged_count:-0}"
    if [[ "$triaged_count" -gt 0 ]]; then
      if ! file_ok "$FIXLOG"; then
        maybe_fail G7 "$triaged_count finding(s) marked FIXED/SKIPPED/DEFERRED but 06c-fix-log.md missing — run /ak:fix"
      else
        missing_in_fixlog=0
        while IFS= read -r fid; do
          [[ -z "$fid" ]] && continue
          grep -qE "\|[[:space:]]*${fid}[[:space:]]*\|" "$FIXLOG" 2>/dev/null || missing_in_fixlog=$((missing_in_fixlog + 1))
        done <<< "$triaged_ids"
        if [[ "$missing_in_fixlog" -gt 0 ]]; then
          maybe_fail G7 "$missing_in_fixlog triaged finding(s) have no matching row in 06c-fix-log.md"
        fi
      fi
    fi
  fi
fi

# --- G8 ---
if need_gate G8; then
  file_ok "$TESTEV" || maybe_fail G8 "missing 06b-test-evidence.md"
  if file_ok "$TESTEV"; then
    if grep -qE 'paste test runner output here|# paste test runner output' "$TESTEV"; then
      maybe_fail G8 "test run output still placeholder"
    fi
    if ! grep -qE '```' "$TESTEV"; then
      maybe_fail G8 "test run output missing code fence"
    fi
    if grep -qiE 'Overall:.*☑ FAIL|Overall:.*\[x\] FAIL' "$TESTEV"; then
      maybe_fail G8 "Overall marked FAIL in 06b-test-evidence"
    fi
    if ! grep -qiE 'Overall:.*☑ PASS|Overall:.*\[x\] PASS|G8 verdict:.*☑ PASS|G8 verdict:.*\[x\] PASS' "$TESTEV"; then
      maybe_fail G8 "Overall/G8 PASS not checked"
    fi
    if ! grep -qiE '\*\*Dev:\*\*[[:space:]]*[A-Za-z0-9]|Dev:[[:space:]]*[A-Za-z0-9]' "$TESTEV"; then
      maybe_fail G8 "sign-off Dev name missing"
    fi

    sha="$(table_val "$TESTEV" "Commit SHA")"
    ci="$(table_val "$TESTEV" "CI run URL")"
    tested_source="$(table_val "$TESTEV" "Tested source")"
    evidence_checkout="$(table_val "$TESTEV" "Evidence checkout")"
    junit="$(table_val "$TESTEV" "JUnit")"
    if [[ -z "$junit" ]]; then junit="$(table_val "$TESTEV" "log path")"; fi

    if [[ "$REQUIRE_MACHINE" -eq 1 ]]; then
      if placeholderish "$sha" || [[ ! "$sha" =~ [0-9a-fA-F]{7,} ]]; then
        maybe_fail G8 "machine evidence: Commit SHA missing/invalid"
      fi
      if placeholderish "$ci" && placeholderish "$junit"; then
        maybe_fail G8 "machine evidence: need CI run URL or junit/xml/log path"
      fi
      if ! placeholderish "$ci" && [[ ! "$ci" =~ [Hh]ttps?:// ]] && [[ "$ci" != "N/A-local" ]]; then
        if placeholderish "$junit"; then
          maybe_fail G8 "machine evidence: CI URL must be http(s) or N/A-local with junit path"
        fi
      fi
      grep -qiE '^##[[:space:]]+Executed-command ledger' "$TESTEV" || \
        maybe_fail G8 "06b-test-evidence missing executed-command ledger"
      grep -qE '^\|[^|]+\|[^|]+\|[^|]+\|[[:space:]]*0[[:space:]]*\|[^|]+\|[^|]+\|' "$TESTEV" || \
        maybe_fail G8 "executed-command ledger has no successful concrete command row"
      grep -qiE '^##[[:space:]]+Assertion evidence' "$TESTEV" || \
        maybe_fail G8 "06b-test-evidence missing assertion evidence"
      grep -qE '^\|[[:space:]]*(AC|NEG|PERM|EDGE)-[0-9]+[[:space:]]*\|[[:space:]]*[^|[:space:]]+' "$TESTEV" || \
        maybe_fail G8 "assertion evidence has no concrete requirement mapping"
    fi

    if [[ "$independent_review" == 1 ]]; then
      reviewed="$(table_val "$REVIEW" "Reviewed source")"
      if placeholderish "$tested_source"; then
        if [[ "$reviewed" != commit:"$sha"* ]] || placeholderish "$sha"; then
          fail "G8 FAIL: reviewed revision differs from the tested commit"
        fi
      elif [[ "$tested_source" != "$reviewed" ]]; then
        fail "G8 FAIL: independent review and tests refer to different source states"
      fi
    fi

    if ! placeholderish "$tested_source" || ! placeholderish "$evidence_checkout"; then
      verify_recorded_source "$tested_source" "$evidence_checkout" "$sha"
    elif [[ "$VERIFY_NATIVE" -eq 1 ]] && ! placeholderish "$sha" && [[ "$sha" =~ [0-9a-fA-F]{7,} ]]; then
      verify_sha_git "$sha"
    fi

    if ! placeholderish "$junit"; then
      verify_junit_file "$junit"
    elif [[ "$ci" == "N/A-local" ]]; then
      fail "G8 FAIL: N/A-local requires an existing junit/log path"
    fi
    if [[ "$VERIFY_NATIVE" -eq 1 ]]; then
      if ! placeholderish "$ci" && [[ "$ci" =~ ^https?:// ]]; then
        verify_ci_url "$ci"
      fi
    fi

    if ui_ticket; then
      if placeholderish "$tested_source" || placeholderish "$evidence_checkout"; then
        fail "G8 FAIL: UI evidence requires Tested source and Evidence checkout"
      fi
      verify_ui_evidence G8 after "$tested_source"
    fi
    if [[ "$STRICT" -eq 1 || "$RISK" == "P0" ]]; then
      out_lines="$(awk '/## Test run output/,/## Screenshots/{if($0 ~ /```/){c++} else if(c==1 && NF) print}' "$TESTEV" 2>/dev/null | wc -l | tr -d ' ' || true)"
      out_lines="${out_lines:-0}"
      if [[ "${out_lines}" -lt 2 ]]; then
        maybe_fail G8 "strict/P0: test output too thin"
      fi
    fi
  fi
fi
