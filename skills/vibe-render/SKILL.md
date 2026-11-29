---
name: vibe-render
description: >-
  Render Vibe mockups as contact sheets. Put several screens of one design direction in a single
  image, compare 3-5 directions (palette, font, page shell) side by side so the user can pick one,
  and write an image-model prompt for concept art when the templates do not cover the idea.
disable-model-invocation: false
---

# Render Vibe contact sheets

Use `references/vibe-render.md`, `references/vibe.md` and the renderer in the installed Vibe
skill's `preview/` folder. Work from the screens, flows and acceptance IDs Vibe already has.

0. **Start from a kit when the domain fits.** `references/vibe-kits.md` lists the kits
   (`skills/vibe/preview/kits/*.json`): complete, detailed screens for a storefront, expense tracking and
   more. Copy the nearest kit, then change only theme, font, shell, text, data and the screen list. Never
   put kit code in the product's `src`. The kit is real HTML (`node export-kit.mjs kits/<kit>.json <dir>`,
   already exported under `docs/kits/<kit>/`) that the user opens in a browser and that is rebuilt in the
   project's framework. Pages are data templates: `data/<screen>.json` is the shape to fill and the API
   contract to mock (see `references/vibe-kits.md`, Fill data).
1. **Choose directions.** Pick 3-5 directions that differ in a way the user can judge: palette
   family, font, page shell and, for dashboards, the `look` (`classic`, `soft`, `glass`, `flat`, `neon`,
   `editorial`; see `docs/styles.html`). Prefer the designer-curated themes in `docs/palettes.html` (`palettes-curated.mjs`),
   shells from `shells.mjs`, and fonts from `roles.mjs`. Give each a short id, a Vietnamese label
   in the user's language, and one line on why it suits the users and tasks (`vibe-design`).
   Keep data, screens and copy identical across directions so only the look changes.
2. **Render once.** Put the choices in `directions` of the versioned mockup config and run
   `node render.mjs <mockup.json> <new-dir>`. The renderer writes one `sheet-<id>.png` per
   direction (all screens in a grid with palette swatches), `directions.png` (first screen of every
   direction), the individual PNGs and `manifest.json` with every SHA-256.
3. **Show few images.** Send `directions.png` first and ask the user to pick an id. Then send that
   direction's sheet. Send single screens only on request or for a close look at one state.
4. **Lock the pick.** Move the chosen `theme`, `font` and `workspace.shell` to the top level, drop
   `directions`, render the next revision, and record the choice, sheet hashes and reasons in the
   design record and approvals. A later change to the look renders a new revision.
5. **Concept prompt (optional).** When the user wants a look the templates cannot render, or wants
   images from an external image model, fill the JSON prompt in `references/vibe-render.md` from the
   manifest's exact hex values, font and screen list. Label those images as concepts. Approval,
   plan and implementation use the locally rendered images.

Add palettes by re-running `node import-tweakcn.mjs > palettes-tweakcn.json` and
`node palette-gallery.mjs > docs/palettes.html`. The importer records every lightness change it
made to reach 4.5:1 contrast.
