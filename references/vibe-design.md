# Vibe design sources and decisions

> Paths: `skills/vibe/preview/…` means the installed Vibe skill's own `preview/` folder, wherever the host put that skill.
> `../docs/…` pages exist only in the ak repo checkout; after a `--path` install, open them from the repo or skip them.

Use the product's own brand and existing design system first. Read the actual token values
and screen patterns. For a new direction, use these sources by purpose:

| Source | Use |
|---|---|
| [UI/UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | Compare product type, screen density, palette and typography. If installed, run its design-system or color search with the actual product and task. Check whether the result addresses an internal app, a consumer app or a landing page. |
| [Radix Colors](https://www.radix-ui.com/colors/docs/palette-composition/understanding-the-scale) | Choose related surfaces, text, accents and states. Read the actual light and dark scales from the source before recording color values. |
| [shadcn/ui theming](https://ui.shadcn.com/docs/theming) and [tweakcn](https://github.com/jnsahaj/tweakcn) | Compare palette roles and their appearance on real components. Use the layout, density or token relationship that fits this product. |
| Designer palettes: [Happy Hues](https://www.happyhues.co), [Flexoki](https://github.com/kepano/flexoki), [Catppuccin](https://github.com/catppuccin/palette), [Nord](https://github.com/nordtheme/nord), [Rosé Pine](https://rosepinetheme.com/palette/ingredients/) | Published palettes with roles (background, headline, paragraph, button, highlight). Mapped by hand in `preview/palettes-curated.mjs`; prefer these for an easy-to-read business screen. |
| [tweakcn registry](https://tweakcn.com/r/themes/registry.json) | Machine-readable shadcn themes. `preview/import-tweakcn.mjs` converts a selected set of calm presets into Vibe roles and records every contrast adjustment. Compare them in [Kho bộ màu](../docs/palettes.html). |
| [21st Themes](https://21st.dev/blog/introducing-community-themes), [shadcn Studio](https://shadcnstudio.com/theme-generator), [ui.jln.dev](https://ui.jln.dev), [Realtime Colors](https://www.realtimecolors.com) | More community palettes and generators. Copy a chosen theme's values into `palette` overrides and keep the source link in the design record. |
| [Frontend Design](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md) | Ground the visual identity in the audience and product goal. Make hierarchy, typography and spacing decisions together. |

For Kho Mộc, the UI/UX Pro Max stock-management result suggested a dense, scannable list
and a separate stock-state color. The product direction retained orange as the primary
action color, put neutral warm surfaces underneath, and used green and amber for statuses.
The recipe uses Radix Brown, Sand, Orange, Green and Amber.

The bundled renderer recipes are in `skills/vibe/preview/palettes.mjs`. Color values are
selected from the [Radix light](https://github.com/radix-ui/colors/blob/dbdb85470547c7d34b9001f48fddb08ded335979/src/light.ts) and
[Radix dark](https://github.com/radix-ui/colors/blob/dbdb85470547c7d34b9001f48fddb08ded335979/src/dark.ts)
scales or adapted from published tweakcn presets. Compare [Tangerine](https://tweakcn.com/r/themes/tangerine.json)
and [Ocean Breeze](https://tweakcn.com/r/themes/ocean-breeze.json) on the same dashboard before
choosing a direction. The Vibe versions keep the source accent, surfaces and chart hues, convert
them to sRGB, and choose text colors that pass the contrast checks. For a project-specific palette,
overrides supply six-digit hex values by role. The renderer checks the effective foreground
and background pairs before opening Chromium. Standard text pairs use the
[WCAG 2.2 minimum 4.5:1 ratio](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html).
Palette validation covers only the listed pairs. Check focus, hierarchy, keyboard behavior,
and viewport layout separately in the application under test.

Keep references and the reasons for choosing them in the design record. The mockup delivery
message contains the generated images. The design record and approved image manifest travel
with the implementation plan and Redteam review.

## Place 3D in the user flow

Name the decision the image supports and place it where the user makes it. On a vehicle detail page,
put the rotatable model next to the specifications and test-drive action. In a lesson preview,
let the character introduce a line the learner will actually say. Give the subject room in the
composition on desktop and a place in reading order on mobile. Keep the next action reachable.
Check the page with motion reduced and WebGL unavailable. The product facts, state and action
must still be legible. Omit art that repeats a status, graph or control elsewhere on the screen.

## Describe a palette the way designers do

Record each candidate with the fields used in `palettes-curated.mjs` and shown in Kho bộ màu:
**mood** (one line), **usage** as a 60-30-10 split (main surfaces / structure and text / accent,
with hex values), **best for** (product and screen types) and **avoid** (the misuse that breaks the
look). Add the source link and any lightness change the contrast check made. A user picks a
direction faster from these notes plus the contact sheet than from a list of hex values.
