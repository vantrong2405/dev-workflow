<img alt="ak" src="./assets/logo/logo-light.svg" width="200">

# ak

**English** · [Tiếng Việt](README.vi.md) · [日本語](README.ja.md)

Use `/ak` to give a coding agent a task and get the changes with verification evidence. Use `/ak:vibe` for UI design or implementation.

## 1. Install AK

With Git, Bash and Python 3 available, run these commands for Codex:

```bash
git clone --branch develop https://github.com/vantrong2405/dev-workflow.git ak
cd ak
bash install.sh --codex
```

For Claude Code, Cursor or Antigravity, replace `--codex` with `--claude`, `--cursor` or `--agy`. Keep the clone in place because global installs link to it. [Installation and updates](docs/INSTALL.md)

## 2. Open your project and give AK a task

Open the **product repository** in your agent and start a fresh session. Enter the request in chat. If your host uses a skill picker, select AK’s `start` skill and enter the description.

```text
/ak Fix CSV export so it retains the selected filters. Verify with a filtered example.
```

AK chooses the review level. Use `--quick` for a small edit, `--standard` for a ticket with a worklog, or `--strict` for hard gates and independent review. P0 and release preparation require Strict.

## 3. For UI work, pick a reference in Visualize

From the AK clone, open `docs/visualize.html` in a browser. Pick a kit, then open a screen. For example, choose **Hỗ Trợ Nhanh → Hộp thư** (helpdesk inbox). If your product already has a theme, ask Vibe to reuse it and skip the gallery. [Visualize gallery](docs/visualize.html)

In your project chat, name the reference, the change and the deliverable:

```text
/ak:vibe Use the Hộp thư screen from Hỗ Trợ Nhanh. Design the empty state when filters match no tickets, with a Clear filters button. Mockup only.
```

## 4. Review the result

For design work, review the image, request any changes and approve the chosen revision. To implement it, request a build and approve the plan. At handoff, inspect the diff and the checks run on the actual app. [Vibe walkthrough](docs/vibe.html) · [Daily guide](docs/USER-GUIDE.md)

## 5. New project? Write the BA documents first (optional)

Before any code, copy `templates/docs/` into the product repository as `.docs/`. It is an HTML set of twelve business-analysis documents, from the project charter and requirements to wireframes, plus a requirements register and a decision log. Each section has a writing guide and a worked sample. Serve the folder, open `index.html`, and follow its **When copying** checklist.

```bash
cp -R ak/templates/docs your-product/.docs
cd your-product/.docs && python3 -m http.server 8000   # open http://localhost:8000
```

[Command catalog](docs/catalog.html) · [Ten-task benchmark](docs/pilot/README.md) · [Repository layout](STRUCTURE.md) · [MIT license](LICENSE)
