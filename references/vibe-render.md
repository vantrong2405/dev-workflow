# Vibe contact sheets and image prompts

> Paths: `skills/vibe/preview/…` means the installed Vibe skill's own `preview/` folder, wherever the host put that skill.
> `../docs/…` pages exist only in the ak repo checkout; after a `--path` install, open them from the repo or skip them.

## Local contact sheets

The renderer is the source of truth for mockups. Add `directions` (2-6) to the mockup config to
render the same screens in several looks:

```json
"directions": [
  { "id": "muc-cam", "label": "Mực cam trên giấy", "theme": "flexoki-orange", "font": "Be Vietnam Pro", "shell": "icon-hover" },
  { "id": "giay-kraft", "label": "Giấy kraft, mộc", "theme": "hh-kraft", "font": "Be Vietnam Pro", "shell": "inset" },
  { "id": "troi-trong", "label": "Trời trong, yên tĩnh", "theme": "hh-sky", "font": "Inter", "shell": "grouped" }
]
```

Output: `directions.png` (first screen of each direction), `sheet-<id>.png` (every screen of one
direction, 2-3 per row, with palette swatches and acceptance IDs), `<id>/<screen>.png` and
`manifest.json`. Without `directions`, a single `sheet.png` is written next to the screens.
Examples: [Visualize](../docs/visualize.html) (kits), [Phong cách](../docs/styles.html), [Kho bộ màu](../docs/palettes.html).

Pick directions that differ along one or two axes the user cares about. Good sets: three palette
families on the same shell; or the chosen palette on three shells. Avoid five near-identical blues.

## Image-model prompt

Use this only for concept images from an external model (GPT Image, Gemini, Midjourney, Stitch).
Fill every value from the mockup config and manifest; do not invent colors or copy. The example uses
the `claude` theme values from `palettes-tweakcn.json`. Two layouts:

- **Screens sheet:** several screens of one direction in one image (fewer images, consistent look).
- **Directions sheet:** one screen, several directions, so the user can pick a look.

```json
{
  "image_generation_prompt": {
    "reference_images": ["optional: approved local sheet or the product's current screenshot"],
    "layout": "1 contact sheet, 3x2 grid, 5 panels, 24px gutters, light neutral #f5f5f4 sheet background",
    "design_consistency": {
      "product": "Kho Mộc, internal warehouse order management web app for operations staff",
      "palette": {
        "primary_action": "#bd5937",
        "primary_text_on_action": "#ffffff",
        "page_background": "#faf9f5",
        "card_surface": "#faf9f5",
        "sidebar": "#f5f4ee",
        "text": "#3d3929",
        "muted_text": "#74736e",
        "border": "#dad9d4",
        "chart_series": ["#bd5937", "#dbd3f0"],
        "status": { "success": "#193b2d on #e6f6eb", "warning": "#4f3422 on #fff7c2" }
      },
      "typography": "Be Vietnam Pro, 14px body, 28px bold page title, tabular numbers",
      "shape": "0.5rem corner radius, 1px borders, very soft shadows",
      "page_shell": "collapsed icon sidebar on the left, top bar with breadcrumb",
      "components": "shadcn/ui style: cards, data table, badges, area chart, side sheet, dialog",
      "density": "comfortable, readable data tables, one primary button per screen"
    },
    "render_style": {
      "viewport": "flat desktop browser viewport 1440x900 per panel, no device frame, no perspective",
      "look": "high-fidelity product UI screenshot, crisp sharp text, realistic data, not illustration, not wireframe"
    },
    "text_requirements": {
      "language": "vi-VN",
      "instruction": "Render all interface text in Vietnamese exactly as provided, with correct diacritics. Add a small clean caption under each panel with the Vietnamese caption."
    },
    "panels": [
      {
        "panel_number": 1,
        "screen_id": "operations",
        "screen_description": "dashboard: 3 KPI cards with trend badges (+12%, +8%, -5%), area chart of orders by weekday, queue card with 3 progress bars, recent orders table",
        "vietnamese_caption_on_image": "Tổng quan vận hành"
      },
      {
        "panel_number": 2,
        "screen_id": "orders-list",
        "screen_description": "orders table with search, status and date filters, 4 summary numbers, status badges, primary button 'Tạo đơn hàng'",
        "vietnamese_caption_on_image": "Danh sách đơn hàng"
      },
      {
        "panel_number": 3,
        "screen_id": "order-detail",
        "screen_description": "orders table dimmed behind a right side sheet showing order DH-1042 fields and status badge",
        "vietnamese_caption_on_image": "Chi tiết đơn DH-1042"
      },
      {
        "panel_number": 4,
        "screen_id": "order-form",
        "screen_description": "centered dialog editing an order, the recipient field empty with a red error 'Nhập tên người nhận.'",
        "vietnamese_caption_on_image": "Sửa đơn, thiếu người nhận"
      },
      {
        "panel_number": 5,
        "screen_id": "orders-empty",
        "screen_description": "orders table with filter 'Đã hoàn hàng' and an empty state message",
        "vietnamese_caption_on_image": "Danh sách trống"
      }
    ],
    "avoid": "lorem ipsum, English UI text, random logos, real brand names, extra screens, glassmorphism, neon glow, 3D devices, illegible text",
    "full_raw_prompt": "Create one 3x2 contact sheet with 5 panels of the same web app, Kho Mộc, an internal warehouse order management tool. Every panel is a flat 1440x900 desktop UI screenshot, high fidelity, crisp text, shadcn/ui style components, not illustration, not wireframe. Same design system in all panels: primary #bd5937 with white text, page #faf9f5, cards #faf9f5, sidebar #f5f4ee, text #3d3929, muted #74736e, borders #dad9d4, charts #bd5937 and #dbd3f0, Be Vietnam Pro, 0.5rem radius, collapsed icon sidebar with breadcrumb top bar. All UI text in Vietnamese with correct diacritics. Add a small caption under each panel. Panel 1 'Tổng quan vận hành': KPI cards with trends, area chart, queue progress, recent orders. Panel 2 'Danh sách đơn hàng': searchable orders table with status badges. Panel 3 'Chi tiết đơn DH-1042': right side sheet over the dimmed table. Panel 4 'Sửa đơn, thiếu người nhận': dialog with an empty recipient field and red error. Panel 5 'Danh sách trống': filtered table with an empty state."
  }
}
```

For a **directions sheet**, keep one screen and replace `design_consistency` with a list:
`"directions": [{ "panel_number": 1, "id": "am-ap", "palette": {...}, "typography": "...", "page_shell": "...", "vietnamese_caption_on_image": "Ấm áp, quen thuộc" }, ...]`,
and state in `full_raw_prompt` that data, copy and layout content are identical in every panel and
only palette, font and shell change.
