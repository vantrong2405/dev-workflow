---
name: vibe-render
description: >-
  Render Vibe mockups as contact sheets. Put several screens of one design direction in a single
  image, compare candidate directions when the brand is open (palette, font, page shell) side by side so the user can pick one,
  and write an image-model prompt for concept art when the templates do not cover the idea.
disable-model-invocation: false
---

# Render Vibe contact sheets

If the Vibe skill lacks `preview/`, extract `ak-ui-kits.tar.gz` from the same
CI run over the core distribution, then reinstall Vibe before rendering.

Use `references/vibe-render.md`, `references/vibe.md` and the renderer in the installed Vibe
skill's `preview/` folder. Work from the screens, flows and acceptance IDs Vibe already has.

0. **For a new shell or multi-screen design, start from a fitting kit.** For a local change in an established product, reuse its screen directly. `references/vibe-kits.md` lists the kits
   (`kits/*.json` in the Vibe skill's `preview/`): complete, detailed screens for a storefront, expense tracking and
   more. Copy the nearest kit, then change only theme, font, shell, text, data and the screen list. Never
   put kit code in the product's `src`. The kit is real HTML (`node export-kit.mjs kits/<kit>.json <dir>`,
   already exported under `docs/kits/<kit>/` in the ak repo; export it when that folder is absent) that the user opens in a browser and that is rebuilt in the
   project's framework. Pages are data templates: `data/<screen>.json` is the shape to fill and the API
   contract to mock (see `references/vibe-kits.md`, Fill data).
1. **Choose what to show.** With an established theme, omit `directions`. Include the affected
   screens and any background required by a panel or dialog. For an open brand decision,
   compare 2–5 distinct directions on one representative screen (put it first for the comparison sheet, followed by any required background).
   Keep data, controls and viewport fixed across candidates.
2. **Render the decision.** Run `node render.mjs <mockup.json> <new-dir>`. Show the affected
   screen for a focused change or `directions.png` for a comparison. Use a sheet when the
   decision depends on multiple states. Keep individual files and hashes in the manifest.
3. **Reuse the selection.** Record the chosen direction ID and original manifest. When the
   approved screens are already present, use those files directly. If the task needs more
   screens or a changed input, render the chosen look in a new revision; review affected
   states and bind the final manifest to the plan. Record the actual approval scope.
4. **Runtime handoff.** Map the visible states to ACs and separate visual approval from
   behavioral assertions on the implemented feature.
5. **Concept prompt (optional).** When the user wants a look the templates cannot render, or wants
   images from an external image model, fill the JSON prompt in `references/vibe-render.md` from the
   manifest's exact hex values, font and screen list. Label those images as concepts. Approval,
   plan and implementation use the locally rendered images.

Add palettes by re-running `node import-tweakcn.mjs > palettes-tweakcn.json` and
`node build-docs.mjs` (in the ak repo checkout; it rewrites `docs/palettes.html`). The importer records every lightness change it
made to reach 4.5:1 contrast.
