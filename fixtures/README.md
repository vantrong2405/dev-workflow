# Fixtures — v0.4.0

```bash
export AK_WORKSPACES_ROOT="$(pwd)/fixtures"
./bin/check-gates.sh PASS-G8 --project demo --min G8          # exit 0
./bin/check-gates.sh PASS-G9 --project demo --min G9 # exit 0
./bin/pilot-score.sh fixtures/workspaces/demo/pilot/PILOT-v0.4.md  # exit 0
```

The static PASS-G9 fixture exercises release fields. Run `bash tests/regression.sh`
to exercise strict G9 with a temporary Git checkout and review evidence bound to its revision.
