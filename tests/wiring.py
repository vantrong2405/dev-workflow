"""Check that what the repo ships is wired into the agent's instructions, and that instructions only
point at things that exist. Run: python3 tests/wiring.py (exit 1 lists every problem).

1. Every references/*.md and every file under templates/ is mentioned by some instruction file.
2. Every repo path, preview tool and `$AK_PLUGIN/bin/...` script an instruction names exists.
3. Every skill named as "`name` skill" is bundled or listed as optional external.
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PREVIEW = ROOT / "skills/vibe/preview"

# Maintainer-only references, not agent instructions.
INTERNAL_REFERENCES = {"maturity.md", "vocabulary.md"}
# Manual-copy assets documented for people (USER-GUIDE / INSTALL), not loaded by a skill.
MANUAL_TEMPLATES = {"ci/github-actions-ak.yml", "paired-pilot.csv", "pilot-metrics.md"}
# Skills the instructions name as optional, used only when the host has them.
EXTERNAL_SKILLS = {"diagram-design", "openspec"}

instruction_files = [
    *ROOT.glob("skills/*/SKILL.md"), *ROOT.glob("skills/_vendor/*/SKILL.md"),
    *ROOT.glob("commands/*.md"), *ROOT.glob("references/*.md"), *ROOT.glob("templates/vibe/*.md"),
]
texts = {path: path.read_text(encoding="utf-8") for path in instruction_files}
problems = []
# Scripts that read a template directly also count as wiring it in.
script_text = "\n".join(p.read_text(encoding="utf-8") for p in ROOT.glob("bin/**/*") if p.suffix in {".sh", ".py"})


def mentioned(needle, exclude=None):
    return any(needle in text for path, text in texts.items() if path != exclude)


# 1. Reachability.
for ref in sorted(ROOT.glob("references/*.md")):
    if ref.name not in INTERNAL_REFERENCES and not mentioned(ref.name, exclude=ref):
        problems.append(f"references/{ref.name}: no skill, command or reference mentions it")

def mentioned_dir(rel_dir, exclude=None):
    # The directory itself, not a longer path that starts with it. Scripts in bin/ count too.
    pattern = re.compile(rf"templates/{re.escape(rel_dir)}/?(?![A-Za-z0-9_./-])")
    return bool(pattern.search(script_text)) or any(pattern.search(text) for p, text in texts.items() if p != exclude)


for path in sorted(p for p in (ROOT / "templates").rglob("*") if p.is_file()):
    rel = path.relative_to(ROOT / "templates").as_posix()
    if rel in MANUAL_TEMPLATES or path.name.startswith("."):
        continue
    parts = rel.split("/")
    ancestors = ["/".join(parts[:i]) for i in range(1, len(parts))]
    if mentioned(f"templates/{rel}", exclude=path) or any(mentioned_dir(a, exclude=path) for a in ancestors):
        continue
    if len(parts) == 1 and re.match(r"\d{2}[a-z]?-", path.name) and mentioned(path.name, exclude=path):
        continue  # worklog stage file, filled from the same-named template
    problems.append(f"templates/{rel}: no instruction tells the agent to use it")

# 2. Dangling paths.
# A repo path inside backticks, ending at a space or the closing backtick.
REPO_PATH = re.compile(r"`[^`\n]*?\b((?:references|templates|bin|skills|commands)/[A-Za-z0-9_./-]+)(?=[\s`])")
# A preview or bin tool named anywhere inside backticks (`node x.mjs`, `preview/x.mjs`, `KIT_REPORT=1 node x.mjs`).
TOOL = re.compile(r"`[^`\n]*?(?<![\w.-])((?:tools/)?[a-z0-9-]+\.(?:mjs|py))\b")
AK_BIN = re.compile(r"\$AK_PLUGIN/bin/([a-z0-9-]+\.sh)")
for path, text in texts.items():
    if path.name in INTERNAL_REFERENCES:
        continue
    where = path.relative_to(ROOT).as_posix()
    for match in REPO_PATH.finditer(text):
        target = match.group(1).rstrip("/.")
        if not (ROOT / target).exists():
            problems.append(f"{where}: `{target}` does not exist")
    for match in TOOL.finditer(text):
        name = match.group(1)
        if not ((PREVIEW / name).exists() or (ROOT / name).exists() or any(PREVIEW.glob(f"**/{name}")) or any(ROOT.glob(f"bin/**/{name}"))):
            problems.append(f"{where}: tool `{name}` does not exist")
    for match in AK_BIN.finditer(text):
        if not (ROOT / "bin" / match.group(1)).exists():
            problems.append(f"{where}: `$AK_PLUGIN/bin/{match.group(1)}` does not exist")

# 3. Named skills.
bundled = {p.parent.name for p in ROOT.glob("skills/*/SKILL.md")} | {p.parent.name for p in ROOT.glob("skills/_vendor/*/SKILL.md")}
for path, text in texts.items():
    for name in re.findall(r"`([a-z0-9-]+)` skill", text):
        if name not in bundled and name not in EXTERNAL_SKILLS:
            problems.append(f"{path.relative_to(ROOT).as_posix()}: names skill `{name}`, which is not bundled")

for problem in sorted(set(problems)):
    print(problem)
sys.exit(1 if problems else 0)
