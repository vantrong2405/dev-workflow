# --- G9 ---
if need_gate G9; then
  file_ok "$SHIP" || maybe_fail G9 "missing 07-ship.md"
  if file_ok "$SHIP"; then
    grep -qiE '## Ship safety|### Migration|### Feature flag|### Rollback' "$SHIP" \
      || maybe_fail G9 "07-ship missing Ship safety sections"
    rollback_line="$(grep -i 'Rollback steps' "$SHIP" | head -1 || true)"
    rollback_val="$(echo "$rollback_line" | sed -E 's/.*:[[:space:]]*//;s/\*//g;s/^[[:space:]]+//;s/[[:space:]]+$//')"
    if ! field_nonempty "$SHIP" "Rollback steps" || low_signal_text "$rollback_val"; then
      if [[ "$RISK" != "P2" ]]; then
        maybe_fail G9 "Rollback steps empty/placeholder/low-signal"
      else
        warn "G9: P2 rollback looks empty — confirm N/A"
      fi
    fi
    if [[ "$RISK" == "P0" || "$RISK" == "P1" ]]; then
      grep -qiE 'Has migration|Backward compatible|Migration' "$SHIP" || maybe_fail G9 "Migration section incomplete"
      grep -qiE 'Flag name|Feature flag|dark launch|N/A' "$SHIP" || maybe_fail G9 "Feature flag section incomplete"
      grep -qiE '### Canary|Canary %' "$SHIP" || maybe_fail G9 "Canary/soak section missing"
      canary_line="$(grep -i 'Canary %' "$SHIP" | head -1 || true)"
      if [[ -z "$canary_line" ]] || [[ "$canary_line" =~ \.\.\.|… ]]; then
        maybe_fail G9 "Canary % empty/placeholder"
      elif low_signal_field "$canary_line"; then
        maybe_fail G9 "Canary % empty/placeholder/low-signal (N/A needs a reason ≥10 chars, e.g. N/A (internal tool only))"
      fi
      soak_line="$(grep -i 'Soak time' "$SHIP" | head -1 || true)"
      soak_val="$(echo "$soak_line" | sed -E 's/.*:[[:space:]]*//;s/\*//g;s/^[[:space:]]+//;s/[[:space:]]+$//')"
      if ! field_nonempty "$SHIP" "Soak time" || low_signal_field "$soak_val"; then
        maybe_fail G9 "Soak time empty/placeholder/low-signal"
      fi
      oncall_line="$(grep -i 'on-call' "$SHIP" | head -1 || true)"
      oncall_val="$(echo "$oncall_line" | sed -E 's/.*:[[:space:]]*//;s/\*//g;s/^[[:space:]]+//;s/[[:space:]]+$//')"
      if ! field_nonempty "$SHIP" "on-call" || low_signal_field "$oncall_val"; then
        maybe_fail G9 "Alert/owner on-call empty/placeholder/low-signal"
      fi
      grep -qiE 'SLO|error-budget|error budget' "$SHIP" || maybe_fail G9 "SLO/error-budget note missing"
      # dashboard / log query must be URL or long concrete query
      dash="$(grep -iE 'Dashboard or log query' "$SHIP" | head -1 || true)"
      dash_val="$(echo "$dash" | sed -E 's/.*:[[:space:]]*//;s/\*//g;s/^[[:space:]]+//;s/[[:space:]]+$//')"
      if placeholderish "$dash_val" || [[ "$dash_val" =~ ^\.\.\.|… ]]; then
        maybe_fail G9 "Dashboard/log query empty"
      elif [[ ! "$dash_val" =~ ^https?:// ]] && ! echo "$dash_val" | grep -qiE 'N/?A' && [[ ${#dash_val} -lt 15 ]]; then
        maybe_fail G9 "Dashboard/log query must be http(s) URL or concrete query ≥15 chars"
      elif [[ ! "$dash_val" =~ ^https?:// ]] && low_signal_field "$dash_val"; then
        maybe_fail G9 "Dashboard/log query looks like a placeholder, not a concrete query"
      fi
    fi
  fi

  # Pilot mode: INDEX Pilot: ☑ yes → require ticket mentioned in pilot log
  if file_ok "$INDEX" && grep -qE 'Pilot:.*☑ yes|Pilot:.*\[x\] yes|Pilot:.*\[X\] yes' "$INDEX" 2>/dev/null; then
    pilot_hit=0
    if [[ -d "$PILOT_DIR" ]]; then
      if grep -R -l --include='PILOT*.md' -E "$TICKET" "$PILOT_DIR" >/dev/null 2>&1; then
        pilot_hit=1
      fi
    fi
    if [[ "$pilot_hit" -ne 1 ]]; then
      maybe_fail G9 "Pilot:yes but ticket $TICKET not found in $PILOT_DIR/PILOT*.md"
    fi
  fi
fi

# --- AUDIT (semantic, opt-in via --min AUDIT) ---
# check-gates.sh verifies structure (files present, fields non-placeholder,
# SHA matches HEAD). It cannot verify meaning — whether a Rollback plan
# actually undoes the Migration described above it, whether a Decision
# actually answers its Proposal. That needs a reader (references/audit.md),
# not a regex. What this block *can* verify structurally is the same
# anti-forge shape G3 uses: a real 08-semantic-audit.md exists, every
# coherence pair has a verdict (not left as the template's blank checkbox
# row), no pair is left INCOHERENT unrouted, and — critically — the human
# sign-off phrase is present and not an AI/tool name. It cannot verify the
# verdicts themselves are honest; that trust boundary is inherent to any
# semantic check and is why the human sign-off step exists at all.
if need_gate AUDIT; then
  file_ok "$AUDIT" || maybe_fail AUDIT "missing 08-semantic-audit.md — run /ak:audit"
  if file_ok "$AUDIT"; then
    for pair in 1 2 3 4 5 6 7 8; do
      if ! grep -qE "^#{2,3}[[:space:]]+C${pair}([[:space:]]|[[:punct:]])" "$AUDIT"; then
        maybe_fail AUDIT "missing required coherence pair C$pair"
        continue
      fi
      pair_block="$(awk -v start="C$pair" -v next_pair="C$((pair + 1))" '
        $0 ~ ("^#{2,3}[[:space:]]+" start "([[:space:]]|[[:punct:]])") { in_pair=1 }
        $0 ~ ("^#{2,3}[[:space:]]+" next_pair "([[:space:]]|[[:punct:]])") { in_pair=0 }
        in_pair { print }
      ' "$AUDIT")"
      if ! printf '%s\n' "$pair_block" | grep -qE '☑ COHERENT|\[x\] COHERENT|\[X\] COHERENT|☑ N/A|\[x\] N/A|\[X\] N/A'; then
        maybe_fail AUDIT "C$pair has no resolved COHERENT/N/A verdict"
      fi
      quote_count="$(printf '%s\n' "$pair_block" | grep -oE '"[^"]{3,}"' | wc -l | tr -d ' ' || true)"
      if [[ "${quote_count:-0}" -lt 2 ]]; then
        maybe_fail AUDIT "C$pair requires two verbatim quoted evidence strings"
      fi
      if ! printf '%s\n' "$pair_block" | grep -qiE 'REASON:\*{0,2}[[:space:]]*.{8,}'; then
        maybe_fail AUDIT "C$pair requires a non-placeholder REASON"
      fi
    done
    unverdicted="$(grep -cE '☐ COHERENT ☐ INCOHERENT ☐ UNCLEAR ☐ N/A|☐ COHERENT ☐ INCOHERENT ☐ N/A' "$AUDIT" 2>/dev/null || true)"
    unverdicted="${unverdicted:-0}"
    if [[ "$unverdicted" -gt 0 ]]; then
      maybe_fail AUDIT "$unverdicted coherence pair(s) left with no verdict ticked"
    fi
    grep -qE '☑ INCOHERENT|\[[xX]\] INCOHERENT' "$AUDIT" 2>/dev/null && \
      maybe_fail AUDIT "INCOHERENT pair(s) remain; routing does not permit PASS"
    grep -qE '☑ UNCLEAR|\[[xX]\] UNCLEAR' "$AUDIT" 2>/dev/null && \
      maybe_fail AUDIT "UNCLEAR pair(s) remain; human decision must resolve them before PASS"
    recorded_confirmation "$AUDIT" "AUDIT CONFIRM" >/dev/null ||
      maybe_fail AUDIT "08-semantic-audit.md needs one valid human AUDIT CONFIRM signature"
    if ! grep -qE '☑ PASS|\[x\] PASS' "$AUDIT" 2>/dev/null; then
      maybe_fail AUDIT "Result not marked PASS in 08-semantic-audit.md"
    fi
  fi
fi
