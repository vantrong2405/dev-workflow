<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/logo/logo-dark.svg">
    <img alt="ak" src="./assets/logo/logo-light.svg" width="180">
  </picture>
</p>

<h3 align="center">One command from request to verified handoff</h3>

<p align="center">
  <b>English</b> · <a href="README.vi.md">Tiếng Việt</a> · <a href="README.ja.md">日本語</a>
</p>

<p align="center">
  <img alt="Claude Code" src="https://img.shields.io/badge/Claude_Code-supported-c2410c">
  <img alt="Codex" src="https://img.shields.io/badge/Codex-supported-c2410c">
  <img alt="Cursor" src="https://img.shields.io/badge/Cursor-supported-c2410c">
  <img alt="Antigravity" src="https://img.shields.io/badge/Antigravity-supported-c2410c">
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-57534e"></a>
</p>

---

| Command | What you get |
|---|---|
| `/ak` | Give a coding agent a task; get the changes plus verification evidence. |
| `/ak:vibe` | Design or build UI from a reference screen, review mockups before code. |
| `templates/docs` | A BA document set to write before code: charter, requirements, wireframes, decisions. |

<p align="center">
  <img src="docs/ak-workflow.gif" alt="ak workflow: understand, redteam, change code, verify, hand off" width="380">
</p>

## 1. Install AK

With Git, Bash and Python 3 available, run these commands for Codex:

```bash
git clone --branch develop https://github.com/vantrong2405/dev-workflow.git ak
cd ak
bash install.sh --codex
```

For Claude Code, Cursor or Antigravity, replace `--codex` with `--claude`, `--cursor` or `--agy`. Keep the clone in place because global installs link to it. → [Installation and updates](docs/INSTALL.md)

## 2. Open your project and give AK a task

Open the **product repository** in your agent and start a fresh session. Enter the request in chat. If your host uses a skill picker, select AK’s `start` skill and enter the description.

```text
/ak Fix CSV export so it retains the selected filters. Verify with a filtered example.
```

AK chooses the review level. Use `--quick` for a small edit, `--standard` for a ticket with a worklog, or `--strict` for hard gates and independent review. P0 and release preparation require Strict.

## 3. For UI work, pick a reference in Visualize

From the AK clone, open `docs/visualize.html` in a browser. Pick a kit, then open a screen, for example **Hỗ Trợ Nhanh → Hộp thư** (helpdesk inbox). If your product already has a theme, ask Vibe to reuse it and skip the gallery.

<table>
  <tr>
    <td width="50%"><a href="docs/visualize.html"><img src="assets/readme/visualize.jpg" alt="Visualize gallery with 20 UI kits"></a></td>
    <td width="50%"><img src="docs/vibe-previews/kits/helpdesk/hd-inbox.webp" alt="Helpdesk inbox screen from the Hỗ Trợ Nhanh kit"></td>
  </tr>
  <tr>
    <td align="center"><sub>Visualize gallery · 20 kits</sub></td>
    <td align="center"><sub>Reference screen: Hỗ Trợ Nhanh → Hộp thư</sub></td>
  </tr>
</table>

In your project chat, name the reference, the change and the deliverable:

```text
/ak:vibe Use the Hộp thư screen from Hỗ Trợ Nhanh. Design the empty state when filters match no tickets, with a Clear filters button. Mockup only.
```

## 4. Review the result

For design work, review the image, request any changes and approve the chosen revision. To implement it, request a build and approve the plan. At handoff, inspect the diff and the checks run on the actual app. → [Vibe walkthrough](docs/vibe.html) · [Daily guide](docs/USER-GUIDE.md)

## 5. New project? Write the BA documents first <sub>(optional)</sub>

Before any code, copy `templates/docs/` into the product repository as `.docs/`. It is an HTML set of twelve business-analysis documents, from the project charter and requirements to wireframes, plus a requirements register and a decision log. Each section has a writing guide and a worked sample; every ID links to where it is defined.

<table>
  <tr>
    <td width="50%"><img src="assets/readme/ba-docs-index.jpg" alt="BA document set overview page"></td>
    <td width="50%"><img src="assets/readme/ba-docs-wireframes.jpg" alt="Wireframe page with numbered sketch and notes"></td>
  </tr>
  <tr>
    <td align="center"><sub>Overview: 12 documents in 5 phases</sub></td>
    <td align="center"><sub>Wireframes with numbered notes and screen states</sub></td>
  </tr>
</table>

```bash
cp -R ak/templates/docs your-product/.docs
cd your-product/.docs && python3 -m http.server 8000   # open http://localhost:8000
```

Then follow the **When copying** checklist on `index.html`.

---

<p align="center">
  <a href="docs/catalog.html">Command catalog</a> ·
  <a href="docs/pilot/README.md">Ten-task benchmark</a> ·
  <a href="STRUCTURE.md">Repository layout</a> ·
  <a href="LICENSE">MIT license</a>
</p>
