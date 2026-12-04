## What changed and why

<!-- One or two sentences. The "why" matters more than the "what" — the diff already shows what. -->

## Checklist

This is a summary, not the full list — complete
[CONTRIBUTING.md's Pull request checklist](../CONTRIBUTING.md#pull-request-checklist) (all four
test suites, the four `bin/check-gates.sh`/`pilot-score.sh` fixture checks, and the no-hardcoded-path
check) before requesting review. Confirm here:

- [ ] `tests/regression.sh`, `tests/install.sh`, `tests/update.sh`, `tests/uninstall.sh` all exit 0
- [ ] New template, reference, kit or tool: name the `skills/*/SKILL.md` or reference line that tells the agent to use it (README alone is not wiring); `python3 tests/wiring.py` exits 0
- [ ] Regenerated kits/previews are in a separate commit from skill and reference changes
- [ ] Docs updated if this changes user-facing behavior (README, `docs/USER-GUIDE.md`, `STRUCTURE.md`)
- [ ] `CHANGELOG.md` updated under `[Unreleased]`
