## Vibe implementation mapping

| Flow ID | Acceptance ID | Business outcome | Target component or service | Approved screen ID and revision | Runnable check and assertion |
|---|---|---|---|---|---|
| FLOW-01 | AC-01 | | | | |

## Vibe implementation order

1. `<flow ID>` - `<smallest working flow, dependency and completion check>`

## Vibe inputs

- Link the canonical scenario/AC; include a diagram only for applicable branches.
- Record the chosen stack, success/error contracts and any schema decision here.
- Link the approval record. For visual work use the worklog-relative manifest path,
  its exact SHA-256 and the selected direction ID (single-look manifest: `none`).
  For a change without a visual input use literal `none` for all three fields
  and explain the affected surface in the rationale. For unchanged storage set both schema fields to `none`. Replace all bracketed fields.

- **Vibe mockup manifest:** [relative path or none]
- **Vibe mockup SHA-256:** [digest or none]
- **Vibe mockup direction:** [selected ID or none]
- **Vibe mockup rationale:** [decision this preview resolves or why none applies]
- **Vibe schema draft:** [worklog-relative proposed schema or none]
- **Vibe schema SHA-256:** [digest or none]
- Remaining blockers and who can resolve them
