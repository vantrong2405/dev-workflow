"""Summarize paired Codex runs from templates/paired-pilot.csv."""
import csv
import sys
from pathlib import Path

METRICS = ("seconds", "tokens", "interventions", "review_defects", "reworked")
FIELDS = ["ticket", "base_sha", "mode", *METRICS, "evidence"]


def report(path):
    pairs = {}
    with path.open(newline="") as stream:
        reader = csv.DictReader(stream)
        if reader.fieldnames != FIELDS:
            raise ValueError("use the header from templates/paired-pilot.csv")
        for n, row in enumerate(reader, 2):
            if None in row or not all(v and v.strip() for v in row.values()):
                raise ValueError(f"row {n}: missing or extra field")
            key = row["ticket"].strip()
            mode = row["mode"]
            runs = pairs.setdefault(key, {})
            if mode not in ("baseline", "ak") or mode in runs:
                raise ValueError(f"row {n}: unknown or duplicate mode for {key}")
            if any(r[0] != row["base_sha"] for r in runs.values()):
                raise ValueError(f"row {n}: base revision differs for {key}")
            values = [int(row[m]) for m in METRICS]
            if min(values) < 0 or min(values[:2]) == 0 or values[-1] > 1:
                raise ValueError(f"row {n}: invalid measurement")
            runs[mode] = row["base_sha"], values
    if not pairs or any(len(runs) != 2 for runs in pairs.values()):
        raise ValueError("each ticket needs both baseline and ak runs")
    print(f"Paired tickets: {len(pairs)}" + (" (partial pilot)" if len(pairs) < 10 else ""))
    print("metric,baseline,ak,ak_minus_baseline")
    for i, metric in enumerate(METRICS):
        a, b = (sum(runs[mode][1][i] for runs in pairs.values()) for mode in ("baseline", "ak"))
        print(f"{metric},{a},{b},{b-a}")
    for mode in ("baseline", "ak"):
        rate = sum(runs[mode][1][-1] for runs in pairs.values()) / len(pairs)
        print(f"{mode} rework rate: {rate:.1%}")


if __name__ == "__main__":
    try:
        report(Path(sys.argv[1]))
    except (IndexError, OSError, ValueError, csv.Error) as error:
        sys.exit(f"pilot comparison: {error}")
