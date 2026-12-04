# Install and update ak

This guide describes what gets installed, how to verify it, and how to update safely. For daily
ticket usage, continue with [USER-GUIDE.md](./USER-GUIDE.md).

## Requirements

- Git
- Bash 3.2 or newer
- Python 3.8 or newer for UI evidence and JUnit report checks
- One or more supported hosts: Claude Code, Cursor, Codex, or Antigravity
- `agy` on `PATH` only when installing Antigravity or using `--all`

Check Bash before installing:

```bash
bash --version
```

## One command, into one project

From the product repository root, with no clone to keep:

```bash
curl -fsSL https://raw.githubusercontent.com/vantrong2405/dev-workflow/develop/get.sh | bash
```

It installs self-contained into `./.claude` and removes its temporary clone. Pass extra
installer flags after `bash -s --`, for example `| bash -s -- --only start,vibe`. Rerun it
to update. To uninstall, run `rm -rf .claude/skills/ak-* .claude/commands/ak*.md .claude/shared .claude/bin`,
plus `.claude/skills/grilling .claude/skills/tdd` unless those were yours before ak.
Commit `.claude/` so teammates get the same version. Global installs still use the clone below.

## Clone and install

```bash
git clone https://github.com/vantrong2405/dev-workflow.git ak
cd ak
bash install.sh
```

With no option, only Claude Code is installed. Select exactly one coding agent or all:

| Target | Command | Extra requirement |
|---|---|---|
| Claude Code (default) | `bash install.sh` or `bash install.sh --claude` | None |
| Cursor only | `bash install.sh --cursor` | None |
| Codex only | `bash install.sh --codex` | None |
| Antigravity only | `bash install.sh --agy` | `agy` on `PATH` |
| Every supported agent | `bash install.sh --all` | `agy` on `PATH` |

Long forms `--host <name>` and `--agent <name>` remain supported; `--antigravity` is an alias for
`--agy`, and `--list-hosts` prints supported values. Conflicting target flags or an unknown host
exit with status 2 and do not silently fall back to Claude.

`--all` preflights `agy` before installing any host. If `agy` is missing, it exits without a
partial Claude/Cursor/Codex installation.

Use `--only spec,build,review` for direct access to selected stages. Every listed stage
brings the stages it hands off to, transitively, and the installer prints the final list.
For example `start` includes its delivery stages and `coaching`; `plan` includes `redteam` and
`confirm`; `review` includes `fix`, `test` and `check`; `ship` includes `check`, `audit`,
`review` and `clean`; `spec` includes `clarify` and `coaching`. Standalone `build` bundles
planning, UI reproduction and review. Any `vibe-*` stage brings `vibe`, whose renderer it needs. Selecting `vibe` includes its preview files, the design and render stages (`vibe-design`, `vibe-render`),
the fullstack stages (`vibe-db`, `vibe-core`, `vibe-poc`, `vibe-live`) with the `frontend/` and `backend/` starter
projects, and the delivery stages.
With `--path <dir>`, the installer makes a self-contained
project installation under `<dir>/.claude`.

The global installer uses the clone as the plugin source. Keep or deliberately relocate that directory;
installed symlinks point back to it.

## What the installer changes

It does not modify product source. Depending on the host, it creates or refreshes:

| Host | Paths |
|---|---|
| Claude Code | `~/.claude/commands/ak*.md`, `~/.claude/plugins/ak`, `~/.claude/skills/ak-plugin` |
| Cursor | `~/.cursor/commands/ak*.md`, all `~/.cursor/skills/ak-*` stage links |
| Codex | all `~/.codex/skills/ak-*` stage links, `~/.codex/plugins/ak` |
| Codex marketplace | Creates `~/.agents/plugins/marketplace.json` only when that file does not already exist |
| Antigravity | Rebuilds and validates `hosts/antigravity/`, then runs `agy plugin install` |

All stage skills are installed by default for Cursor/Codex. Shared `references/` and
`templates/` remain in the clone and are linked into every stage.
Existing unrelated commands, skills, plugins, and an existing Codex marketplace file are preserved.
The bundled `grilling` and `tdd` skills are added only when the host has no skill by that name
(a project install keeps a differing copy); the Antigravity bundle always includes them.

## Host-specific alternatives

### Claude Code marketplace

Inside Claude Code:

```text
/plugin marketplace add https://github.com/vantrong2405/dev-workflow
/plugin install ak@ak-marketplace
/reload-plugins
```

The local installer also supports loading the clone directly:

```bash
claude --plugin-dir /absolute/path/to/ak
```

### Cursor

```bash
bash install.sh --cursor
```

Restart/reload Cursor, then verify `/ak` appears.

### Codex

```bash
bash install.sh --codex
```

Start a new Codex task so it discovers the refreshed skills. Codex and Cursor both receive one live
link per workflow stage. Keep the source at the same location; inspect and remove obsolete links when relocating it.

### Antigravity

```bash
bash install.sh --agy
```

This requires `agy` on `PATH`. The installer stops if it is absent and validates the bundle before
registration.

## Verify without changing your real host configuration

The install script respects `HOME`, so it can be smoke-tested in an isolated temporary home:

```bash
install_test_home="$(mktemp -d)"
HOME="$install_test_home" bash install.sh --cursor
find "$install_test_home" -maxdepth 4 -name 'ak*' -print
```

The temporary directory can be removed after inspection. Cursor/Codex/Claude isolated tests do not
touch another host. Use `tests/install.sh` to exercise Antigravity with a fake `agy` registry.

Run repository validation:

```bash
./tests/regression.sh
./tests/install.sh

export AK_WORKSPACES_ROOT="$(pwd)/fixtures"
./bin/check-gates.sh FIX-FAIL --project demo --min G1          # expect FAIL
./bin/check-gates.sh PASS-G8 --project demo --min G8           # expect PASS
./bin/check-gates.sh PASS-G9 --project demo --min G9  # expect PASS
./bin/pilot-score.sh fixtures/workspaces/demo/pilot/PILOT-v0.4.md
```

Finally, restart/reload the chosen host (start a fresh task in Codex) and select the
ak start skill or invoke `/ak` with a task.

## Update

From the existing clone, run the same target used during installation:

| Target | Command | Extra requirement |
|---|---|---|
| Claude Code (default) | `bash update.sh` or `bash update.sh --claude` | None |
| Cursor only | `bash update.sh --cursor` | None |
| Codex only | `bash update.sh --codex` | None |
| Antigravity only | `bash update.sh --agy` | `agy` on `PATH` |
| Every supported agent | `bash update.sh --all` | `agy` on `PATH` |

`update.sh` requires a clean Git worktree, runs `git pull --ff-only`, then invokes the installer for
the selected target. It never auto-stashes, resets, merges, or overwrites local changes. Invalid or
conflicting targets and a missing `agy` dependency are rejected before the pull. If the pull fails,
host integration is not changed. If source update succeeds but host refresh fails, rerun
`bash install.sh` with the same target after resolving the reported problem.

The default remains Claude-only. Long forms `--host <name>` and `--agent <name>` are supported.

Verify update behavior without pulling or changing real host configuration:

```bash
./tests/update.sh  # expect 6 PASS
```

## Uninstall

Uninstall uses the same target flags and defaults to Claude only:

| Target | Command | Extra requirement |
|---|---|---|
| Claude Code (default) | `bash uninstall.sh` or `bash uninstall.sh --claude` | None |
| Cursor only | `bash uninstall.sh --cursor` | None |
| Codex only | `bash uninstall.sh --codex` | None |
| Antigravity only | `bash uninstall.sh --agy` | `agy` on `PATH` |
| Every supported agent | `bash uninstall.sh --all` | `agy` on `PATH` |

Long forms `--host <name>` and `--agent <name>` are also supported. Conflicting targets are
rejected. Like installation, `--all` checks for `agy` before changing any host, preventing a
partial uninstall.

The script removes only paths owned by ak:

- Claude/Cursor colon commands and ak skill/plugin entries
- Cursor/Codex per-stage skill entries, including recognized legacy names
- Codex's local plugin and marketplace link
- The Codex marketplace file only when it still exactly matches the seed generated by installer
- The registered Antigravity plugin through `agy plugin uninstall ak`

It deliberately preserves the cloned repository, `~/.workspaces` worklogs, unrelated host files,
parent directories, and modified/existing Codex marketplace configuration. After uninstalling,
restart/reload the affected host; for Codex, start a new task.

Verify uninstall behavior without changing real host configuration:

```bash
./tests/uninstall.sh  # expect 11 PASS
```

## Product workspace setup

Installation and project setup are separate. In a product repository, optionally add:

```json
{ "projectSlug": "my-app" }
```

Save it as `.ak.json`. For organization enforcement, copy
`templates/ci/github-actions-ak.yml` to the product repository's `.github/workflows/`
directory and require the `ak-gates` status check.

Start with `/ak <task>`. On first use it creates `PROJECT-FORM.md` and asks about
working conventions. The project form and worklogs default to
`~/.workspaces/<project-slug>/`, outside product source.

## Troubleshooting

| Problem | Check |
|---|---|
| Command does not appear | Restart/reload host; start a new Codex task if applicable; rerun the matching install flag |
| Installed skill cannot read references | Keep the clone at its installed path; rerun installer after moving it |
| Update rejects a dirty repository | Commit or stash intentional changes yourself, then rerun; the updater never modifies them |
| `git pull --ff-only` fails | Resolve branch/upstream divergence manually; update deliberately avoids creating a merge commit |
| Codex plugin missing from picker | Existing `~/.agents/plugins/marketplace.json` was preserved; add the local plugin entry manually |
| `cannot resolve worklog` | Set `AK_WORKSPACES_ROOT`, add `.ak.json`, or pass `--project` |
| Permission error | Confirm the current user owns the target host directories under its home directory |
| `agy CLI not found` | Install/configure `agy`, or choose a non-Antigravity target instead of `--agy`/`--all` |
| Antigravity content stale | Rerun `bash install.sh --agy`; it rebuilds and validates before installing |
| Codex marketplace remains after uninstall | It was not the exact installer-generated seed; inspect and edit it manually rather than allowing automated deletion |

Never delete an entire host commands, skills, plugins, marketplace, or workspaces directory when
removing ak.

## Core download for backend work

Download the **ak-core** artifact from a successful tests workflow run, unpack its zip,
then extract `ak-core.tar.gz`. Inside `ak/`, run `bash install.sh --codex --only start`.
Keep that directory in place for global links. For a portable project copy use
`bash install.sh --path /path/to/project --only start`. For Vibe rendering, extract
`ak-ui-kits.tar.gz` from the same run alongside the core archive (both use the
`ak/` prefix) and reinstall the desired stages. Archive installs update by unpacking
a matching new set and rerunning the installer. Git checkouts use `update.sh`.
To build the two packages locally from HEAD, run `bash bin/package.sh /tmp/ak-packages`.

Global installation stops at a conflicting skill, command or plugin path. Inspect the
reported path and move it aside if you want AK to own that name. Uninstall only removes
matching links and recognized copies of commands. If a clone has moved, inspect stale
links before replacing them.
