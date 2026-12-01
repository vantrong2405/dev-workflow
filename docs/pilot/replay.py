"""Replay ten paired Codex tasks. Each fresh run consumes account usage."""
import argparse
import json
import shutil
import subprocess
import tempfile
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def checkout_snapshot(revision, checkout):
    checkout.mkdir()
    with tempfile.TemporaryFile() as archive:
        subprocess.run(["git", "archive", revision], cwd=ROOT, stdout=archive, check=True)
        archive.seek(0)
        subprocess.run(["tar", "-x", "-f", "-"], cwd=checkout, stdin=archive, check=True)
    for args in (
        ["init", "-q"],
        ["add", "--force", "."],
        ["-c", "user.name=Pilot", "-c", "user.email=pilot@localhost", "commit", "-qm", "baseline"],
    ):
        subprocess.run(["git", *args], cwd=checkout, check=True)


def measure(folder, revision, prompt):
    # Keep failed attempts for diagnosis. A retry gets a fresh checkout.
    attempt = Path(tempfile.mkdtemp(prefix="run-", dir=folder))
    checkout = attempt / "repo"
    checkout_snapshot(revision, checkout)
    (attempt / "prompt.txt").write_text(prompt)
    events_path = attempt / "events.jsonl"
    before = time.monotonic()
    with events_path.open("w") as events, (attempt / "stderr").open("w") as err:
        subprocess.run(
            ["codex", "exec", "--ignore-user-config", "--ephemeral", "--json", "-s", "workspace-write", prompt],
            cwd=checkout, stdin=subprocess.DEVNULL, stdout=events, stderr=err, check=True,
        )
    seconds = time.monotonic() - before
    with events_path.open() as stream:
        usage = [event["usage"] for event in map(json.loads, stream) if event["type"] == "turn.completed"]
    if not usage:
        raise ValueError(f"No completed usage event in {events_path}")
    subprocess.run(["git", "add", "-N", "."], cwd=checkout, check=True)
    (attempt / "diff.patch").write_bytes(subprocess.check_output(["git", "diff", "HEAD"], cwd=checkout))
    result = dict(seconds=seconds, usage=usage, base_sha=revision, evidence=attempt.name)
    temporary = folder / "result.tmp"
    temporary.write_text(json.dumps(result) + "\n")
    temporary.replace(folder / "result.json")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path, help="dedicated directory for this pilot and its evidence")
    lab = parser.parse_args().output.resolve()
    lab.mkdir(parents=True, exist_ok=True)
    tasks = json.loads(Path(__file__).with_name("quick-tasks.json").read_text())
    skill = lab / "start.md"
    if not skill.exists():
        shutil.copytree(ROOT / "references", lab / "references", dirs_exist_ok=True)
        skill.write_bytes((ROOT / "skills/start/SKILL.md").read_bytes())
    for i, task in enumerate(tasks):
        revision = subprocess.check_output(
            ["git", "rev-parse", task["parent_of"] + "^"], cwd=ROOT, text=True,
        ).strip()
        modes = ("baseline", "ak") if i % 2 == 0 else ("ak", "baseline")
        for mode in modes:
            folder = lab / (task["task"] + "-" + mode)
            if (folder / "result.json").exists():
                continue
            folder.mkdir(exist_ok=True)
            prompt = task["request"] + " Work only in this checkout. Verify the change and report the result."
            if mode == "ak":
                prompt = f"Use /ak --quick following {skill}. " + prompt
            measure(folder, revision, prompt)
            print(f"{task['task']} {mode} completed", flush=True)


if __name__ == "__main__":
    main()
