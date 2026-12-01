# Pilot ops (measurable proof ≥ 8)

Template: `templates/pilot-metrics.md`  
Scorer: `./bin/pilot-score.sh workspaces/<slug>/pilot/PILOT-v0.4.md`  
Sample: `fixtures/workspaces/demo/pilot/PILOT-v0.4.md`

## Run

1. Copy template → `workspaces/<slug>/pilot/PILOT-v0.4.md`
2. Fill baseline counts in **Scores (machine)** block.
3. For each pilot ticket: set INDEX `Pilot: ☑ yes`; after ship add log row + update scores.
4. After 10 tickets: `pilot-score.sh` must exit 0.

## Success bar (enforced by scorer)

- `tickets_completed ≥ 10`
- miss-spec / reopen / escape each ≤ ceil(baseline/2)
- `gate_blocks ≥ 1`

## CI

Optional job: run `pilot-score.sh` on the pilot file in a scheduled workflow after week 2.

## Paired cost and quality comparison

Copy `templates/paired-pilot.csv`. Choose ten actual task briefs before collecting results.
Run each twice in fresh checkouts of the same base commit and fresh conversations. Keep the
model, effort, project instructions, tools and acceptance checks identical. Use ordinary
Codex for `baseline` and invoke `/ak` for `ak`. Alternate which arm goes first.

Use wall seconds from intake through handoff, total input plus output tokens from the
session usage report (cached input is already included in total input), count developer
interventions after intake, and have a reviewer count distinct confirmed defects against
the same acceptance criteria. Set `reworked` to 1 if the handoff needed correction.
Link raw logs, diff and review in `evidence`. Record interrupted, blocked or unavailable
measurements separately and disclose them alongside the sample size. Never substitute
zero for missing telemetry. Run `bash bin/pilot-score.sh --compare paired.csv` for paired
totals, differences and rework rates. Keep these measurements alongside the quality pilot.

The [ten-task Quick pilot](../docs/pilot/README.md) includes the task briefs, per-run usage, diffs and replay command.
