<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/logo/logo-dark.svg">
    <img alt="ak" src="./assets/logo/logo-light.svg" width="180">
  </picture>
</p>

<h3 align="center">Tell your coding agent what you want.<br>Get working code, verified on the real app.</h3>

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

<p align="center">
  <img src="assets/readme/kits.gif" alt="20 ready-made UI kits: bank, helpdesk, shop, clinic, CRM, hotel, music, flight and more" width="720">
</p>

## Get started

From your project root:

```bash
curl -fsSL https://raw.githubusercontent.com/vantrong2405/dev-workflow/develop/get.sh | bash
```

This installs ak into `./.claude` for **Claude Code**. For Codex, Cursor or Antigravity, clone the repo and run
`bash install.sh --codex`, `--cursor` or `--agy` ([install guide](docs/INSTALL.md)).

Open the project in your agent and ask:

```text
/ak Fix CSV export so it keeps the selected filters. Verify with a filtered example.
```

## What's inside

<table>
  <tr>
    <td width="33%" align="center"><img src="docs/ak-workflow.gif" alt="ak workflow" height="260"></td>
    <td width="33%" align="center"><a href="docs/visualize.html"><img src="assets/readme/visualize.jpg" alt="Visualize gallery" height="260"></a></td>
    <td width="33%" align="center"><img src="assets/readme/ba-docs-index.jpg" alt="BA document set" height="260"></td>
  </tr>
  <tr>
    <td valign="top"><b><code>/ak</code></b><br>Understand → challenge the plan → code → verify → hand off with evidence.</td>
    <td valign="top"><b><code>/ak:vibe</code></b><br>Pick a screen from 20 UI kits, review the mockup, then build it.</td>
    <td valign="top"><b>BA docs</b><br>12 business documents to write before code: charter to wireframes. Copy to <code>.docs/</code>; <code>/ak</code> and <code>/ak:vibe</code> read it and cite its IDs.</td>
  </tr>
</table>

---

<p align="center">
  <a href="docs/INSTALL.md">Install, update &amp; uninstall</a> ·
  <a href="docs/USER-GUIDE.md">Daily guide</a> ·
  <a href="docs/vibe.html">Vibe walkthrough</a> ·
  <a href="docs/catalog.html">Command catalog</a> ·
  <a href="LICENSE">MIT</a>
</p>
