"""Verify the visual files referenced by a Vibe implementation plan."""
import hashlib
import json
import re
import sys
from pathlib import Path


def field(plan, name):
    matches = re.findall(r"^- \*\*Vibe " + name + r":\*\*[ \t]*(.*)$", plan, re.M)
    if len(matches) != 1 or not matches[0].strip():
        raise ValueError(f"expected one Vibe {name} field")
    value = matches[0].strip()
    if value.startswith("[") or value.lower() in {"...", "…", "tbd", "todo", "n/a"}:
        raise ValueError(f"replace the Vibe {name} placeholder")
    return value


def local_file(folder, name):
    if not isinstance(name, str) or Path(name).is_absolute():
        raise ValueError(f"expected a relative file path: {name}")
    path = (folder / name).resolve()
    if folder not in path.parents or not path.is_file():
        raise ValueError(f"missing or outside evidence directory: {name}")
    return path


def verify_digest(path, expected):
    data = path.read_bytes()
    if hashlib.sha256(data).hexdigest() != expected:
        raise ValueError(f"SHA-256 differs from reviewed version: {path.name}")
    return data


def verify(root):
    plan = (root / "04-plan.md").read_text()
    draft = field(plan, "schema draft")
    schema_sha = field(plan, "schema SHA-256")
    if draft == "none" and schema_sha != "none":
        raise ValueError("schema digest requires a draft")
    if draft != "none":
        verify_digest(local_file(root, draft), schema_sha)
    visual = field(plan, "mockup manifest")
    digest = field(plan, "mockup SHA-256")
    direction = field(plan, "mockup direction")
    if visual == "none":
        if digest != "none" or direction != "none" or field(plan, "mockup rationale").lower() == "none":
            raise ValueError("document why the plan has no visual input")
        return

    path = local_file(root, visual)
    manifest = json.loads(verify_digest(path, digest))
    if manifest.get("version") != 1:
        raise ValueError("unsupported Vibe manifest version")
    if "directions" in manifest:
        selected = [d for d in manifest["directions"] if d["id"] == direction]
        if len(selected) != 1:
            raise ValueError("expected one selected direction in the approved manifest")
        group = selected[0]
    else:
        if direction != "none":
            raise ValueError("single-look manifest requires direction none")
        group = manifest
    if not isinstance(group["screens"], list) or not group["screens"]:
        raise ValueError("the approved manifest needs at least one screen")
    for image in [group["sheet"], *group["screens"]]:
        verify_digest(local_file(path.parent, image["file"]), image["sha256"])


if __name__ == "__main__":
    try:
        verify(Path.cwd())
    except (ValueError, OSError, KeyError, TypeError, AttributeError, RuntimeError) as error:
        sys.exit(f"Vibe review: {error}")
