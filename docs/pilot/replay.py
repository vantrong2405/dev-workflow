"""Replay paired Codex tasks (baseline vs AK). Each fresh run consumes account usage.

Quick:    python3 docs/pilot/replay.py OUT
Standard: python3 docs/pilot/replay.py OUT --tasks standard-tasks.json --invoke "Use /ak --standard following {skill}."
Vibe:     python3 docs/pilot/replay.py OUT --tasks vibe-tasks.json --skill skills/vibe/SKILL.md --invoke "Use /ak:vibe following {skill}."
"""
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
    if revision is None:  # a task without parent_of starts from an empty project
        for args in (["init", "-q"], ["-c", "user.name=Pilot", "-c", "user.email=pilot@localhost", "commit", "-q", "--allow-empty", "-m", "empty"]):
            subprocess.run(["git", *args], cwd=checkout, check=True)
        return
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
    parser.add_argument("--tasks", default="quick-tasks.json", help="task file next to this script")
    parser.add_argument("--skill", default="skills/start/SKILL.md", help="skill the AK run follows, relative to the repo")
    parser.add_argument("--invoke", default="Use /ak --quick following {skill}.", help="prefix of the AK prompt")
    parser.add_argument("--only", nargs="*", help="run only these task names")
    args = parser.parse_args()
    lab = args.output.resolve()
    lab.mkdir(parents=True, exist_ok=True)
    tasks = json.loads(Path(__file__).with_name(args.tasks).read_text())
    source = ROOT / args.skill
    skill = lab / (source.parent.name + ".md")
    if not skill.exists():
        for folder in ("references", "templates"):
            shutil.copytree(ROOT / folder, lab / folder, dirs_exist_ok=True)
        if (source.parent / "preview").is_dir():  # Vibe renderer, installed deps included as a reused tool directory
            shutil.copytree(source.parent / "preview", lab / "preview", symlinks=True, dirs_exist_ok=True)
        skill.write_bytes(source.read_bytes())
    for i, task in enumerate(tasks):
        if args.only and task["task"] not in args.only:
            continue
        revision = subprocess.check_output(
            ["git", "rev-parse", task["parent_of"] + "^"], cwd=ROOT, text=True,
        ).strip() if task.get("parent_of") else None
        modes = ("baseline", "ak") if i % 2 == 0 else ("ak", "baseline")
        for mode in modes:
            folder = lab / (task["task"] + "-" + mode)
            if (folder / "result.json").exists():
                continue
            folder.mkdir(exist_ok=True)
            prompt = task["request"] + " Work only in this checkout. Verify the change and report the result."
            if mode == "ak":
                prompt = args.invoke.format(skill=skill) + " " + prompt
            measure(folder, revision, prompt)
            print(f"{task['task']} {mode} completed", flush=True)


if __name__ == "__main__":
    main()
