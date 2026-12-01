---
name: vibe-poc
description: >-
  Test a named UX or integration hypothesis before committing to the real implementation.
disable-model-invocation: false
---

# Try a scoped proof of concept

Before writing or resuming code, run the installed `bin/check-gates.sh <ticket> --project <slug> --min G5 --require-plan-review` and resolve stale inputs, required approvals or missing UI reproduction.

Use this stage only when the reviewed plan identifies a question, a representative flow,
who will try it and which outcome changes the decision. A design-only handoff can end at
the mockup. An existing feature with known behavior can go directly to `vibe-live`.

1. Implement the smallest slice that can answer the question. A clickable UI suffices for
   navigation; test a real API or database only when the hypothesis depends on it.
2. Use an isolated demo environment and synthetic data; preserve required access controls.
   Record each temporary assumption or fixed value as `POC-HARDCODE` and map it to the
   scenario that must replace it. Keep external side effects isolated.
3. Run the trial, capture the observed result and record the user's decision in
   `templates/vibe/poc-approval.md`. A changed contract, scope or visual decision returns
   to the relevant plan, approval and Redteam steps. Continue from this POC only after
   the user approves its outcome.
