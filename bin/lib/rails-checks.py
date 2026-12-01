"""List candidate commands for one Rails app without executing project code."""
import re
import sys
from pathlib import Path


def candidates(root):
    if not all((root / path).is_file() for path in ("Gemfile", "config/application.rb")):
        return
    lock = root / "Gemfile.lock"
    gems = set(re.findall(r"^    ([\w-]+) \(", lock.read_text(), re.MULTILINE)) if lock.is_file() else set()
    manifest = (root / "Gemfile").read_text()
    declared = set(re.findall(r"""^\s*gem\s*\(?\s*["']([\w-]+)["']""", manifest, re.MULTILINE))
    gems.update(declared)
    if "rspec-rails" in gems or "rspec" in gems:
        gems.add("rspec-core")
    for command, gem in (("rspec", "rspec-core"), ("rubocop", "rubocop"), ("brakeman", "brakeman")):
        if (root / "bin" / command).is_file():
            yield "bin/" + command
        elif gem in gems:
            yield "bundle exec " + command
    if (root / "test").is_dir() and (root / "bin/rails").is_file():
        yield "bin/rails test"


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit("Usage: rails-checks.py <Rails app root>")
    for check in candidates(Path(sys.argv[1])):
        print(check)
