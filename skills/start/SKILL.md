---
name: start
description: >-
  Start or resume a task from one entry point. Learn reusable project setup on first use,
  then understand, implement, verify, and hand off. Continue into release preparation on request.
argument-hint: "<task description | ticket ID + link> [--quick | --standard | --strict] [--ship]"
arguments: [ticket_id, url_or_path, extra]
disable-model-invocation: false
---

# /ak

## Choose the delivery mode

Answer read-only questions directly. Before choosing a mode for edits, inspect the affected
surface, repo instructions and any applicable confirmed project rules. Apply the first matching
rule. Resume formal tickets at their recorded mode or higher.

1. **Strict.** Use for P0, release preparation (`--ship`) or `--strict`. P0 includes money,
   authorization, PII, legacy data changes and irreversible migrations. Changes to CI token
   permissions, credential persistence, or who can access data affect authorization even
   when they reduce privileges. Record Strict and obtain the required G3 approval before edits.
2. **Standard.** Use for `--standard`, an existing formal ticket, unclear intent, cross-module
   effects, public contracts, requested independent review or required UI verification. Also
   use Standard for routine work that does not qualify for Quick.
3. **Quick.** Select automatically for a clear isolated P2 edit or on `--quick` for a bounded
   low-risk change. Establish the expected result; if the product has `.docs/`, check the
   requirements register for the affected rule and cite its ID. For behavior changes run a focused test
   before editing and confirm the expected failure. Build, run the relevant check on the
   changed source, and report the command and result in chat. Quick needs no onboarding,
   stage templates or worklog and produces no G8 verdict.

If investigation reveals higher risk, switch modes before further edits. Explain the reason
and disclose work already done. For Standard or Strict only, load `references/formal-delivery.md`
and record the mode in INDEX. Recover older tickets from their request, risk, release intent
and approvals. Resolve material ambiguity before editing.
