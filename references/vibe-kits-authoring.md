# Mockup kits: authoring and extending

> Paths: `skills/vibe/preview/…` means the installed Vibe skill's own `preview/` folder, wherever the host put that skill.
> `../docs/…` pages exist only in the ak repo checkout; after a `--path` install, open them from the repo or skip them.

Read only when adding or changing a kit, block, theme, look or 3D scene. To use an existing kit, [Mockup kits](vibe-kits.md) is enough.

## Real pictures and logos (no emoji, no icon-as-logo)
A kit must look like a finished professional site, so it never uses emoji or a stock icon as a picture or logo.
- **Photos:** `skills/vibe/preview/public/photos/<set>/<name>.webp` (about 600 stock photos from Pexels, free to use, no attribution needed;
  sources in each set's `_sources.json`, notes in `README.md`). A block item carries `"image": "<set>/<name>.webp"` (for example
  `"image": "sneakers/sneakers-02.webp"`); the block draws it cover-fitted. Pages bind `<img>` to that string, so refilling the JSON swaps the photo.
  The exported kit copies only the photos it uses into `assets/photos/`.
  `python3 tools/photo.py list` shows the sets, `sheet <set>` makes a contact sheet to look at, `fetch <pexels-id> <set>/<name>` adds a photo
  (find ids by searching Pexels). Sets today: shop products, banners, food, restaurants, couriers, courses, classrooms, portraits and instructors,
  Vietnamese and world destinations, airports and cabins, hotel rooms, pools, resorts, offices.
- **Maps:** `python3 tools/map.py <lat> <lon> <zoom> map/<name>` writes a real OpenStreetMap image (keep the "© OpenStreetMap contributors" credit that the blocks print).
- **Logos:** `workspace.logo: { "mark": "wing" }` picks an original geometric mark from `logo-marks.mjs` (`wing cloud bowl book gem chat bars team venn awning pouch`)
  drawn with the theme accent, shown with the app name as a wordmark in the header, sidebar and footer. Add marks in `logo-marks.mjs`.
- **Company logos, restaurants, airlines:** monogram tiles (initials on a tinted rounded square) drawn in CSS, never emoji.
- **People:** stock portraits (`face/`, `portrait-*`, `instructor`) or initials. Do not present them as real customers or employees of a real company.
- A block without `image` still falls back to a tinted tile (`emoji` is optional and kept only for old data); do not ship that.

## Adding a domain
A block pack has three files, registered in `blocks.mjs`, `src/blocks.jsx` and `src/main.jsx`. Define schemas in `<pack>.mjs`,
renderers in `src/<pack>.jsx` and styles in `src/<pack>.css`. The newer packs are `lingo`, `music`, `media`, `listing`, `care` and `press`.
Add `kits/<name>.json` and run `node build-docs.mjs <name>` to refresh the kit files, screen previews and Visualize catalog.

## Website sections and art direction
Marketing screens are built from website sections in `site.mjs` (`src/site.jsx`, `src/site.css`):
`photo-hero` (full-bleed photo, optional search bar `fields` and a framed `inset` photo), `photo-cards` (`card`, `overlay`, `tall`),
`split` (photo + text + bullets + stat badge), `testimonials` (portraits, stars), `logo-strip` (typographic partner names),
`stats-band`, `faq`, `cta-band`.

Rules that keep a kit from looking machine-made:
- Each kit has its own hero style and rhythm; do not reuse one template (dark card + object + three icon cards) across kits.
- Use photos wherever a picture is expected. Never use an icon in a tinted square as the picture of a card;
  line icons are only small UI affordances (buttons, fields, meta rows).
- Place product models where someone inspects the product and charts where someone reads the data.
  Use the screen's primary action and reading order to choose the position. See [3D placement](vibe-design.md#place-3d-in-the-user-flow).
- A home screen has the sections real sites in that industry have; app and admin screens stay dense and functional.
- Write concrete copy with real numbers, names and times. Do not invent legal, security or certification claims.

## 3D scenes

Use `fx-stage` for a landing-page hero or the optional `effect` property on a block that supports a smaller backdrop.
The `kind` names a module in `src/fx/kinds/`. Implement `setup(ctx)` with local geometry and canvas textures so the exported HTML opens from disk.
The renderer takes a still frame for screenshots and users who prefer reduced motion. On other visits it pauses offscreen.
An `image` on `fx-stage` can provide a static fallback when WebGL is unavailable.

For a vehicle or property, set `effect` on `lst-detail` to show the model in the main photo slot.
The reader can switch back to the product photo. With WebGL unavailable, the photo stays visible.
For a selected flight, `fl-itinerary.effect` can show the route beside the airports and times.

Outside the hero, use an `fx-panel` when the model or chart is itself the content of the section.
Give it a meaningful title, keep product facts or chart values in HTML, and put the relevant action alongside it.
In a seat picker, keep the interactive seat map as the single source of seat availability.
A receipt, report heading, KPI tile or appointment notice already communicates its state through text.
Existing templates also support optional `effect` backdrops.

| `kind` | Use | `config` |
|---|---|---|
| `ui-bars` | 3D bar chart on dashboards and reports | `values`, `labels`, `unit`, `highlight` |
| `ui-donut` | 3D donut for shares; pair with `legend` in the same order | `values`, `center`, `caption` |
| `ui-empty-box` | Empty states: an open empty parcel | none |
| `ui-success` | Confirmation: check badge with confetti | none |
| `ui-waves` | Rolling dot field | `rows`, `cols`, `amplitude` |
| `ui-orbit` | Glossy sphere with a ring | none |
| `ui-lock` | Security and payment safety: a padlock with a halo | none |

Use the same numbers as the rest of the screen in chart configs. Keep one 3D element per region of a screen, so it looks intentional.

## Visual language taken as inspiration
Studied in the code of [GPQLTCTM4983](https://github.com/Khoa-CNTT/GPQLTCTM4983) (`globals.css`, `tailwind.config.ts`,
`ui/button.tsx`, `core/charts/*`, `core/header.tsx`, `config/charts.json`, `styles/tailwind.css`):

| Area | What the reference does | Where it lives in the kit |
|---|---|---|
| Tokens | shadcn HSL tokens, rose primary `346.8 77.2% 49.8%`, radius `0.6rem`, four themes with dark mode, table header tone `bg-table` | `palettes-fin.mjs`, `kit.css` |
| KPI cards | `h-[100px]`, `p-3`, icon chip (`bg-{hue}-100 p-1.5 rounded-md`), `text-lg font-bold`, tiny `text-[10px]` tinted badge, big faded watermark icon (`opacity-10`, `20` on hover), hover border `{hue}-400/50` | `stats` block, variant `tile`, `.stat-tile` |
| Card headers | colored chip, `text-xs/sm font-bold`, legend dots, small range select | `PanelHeader`, `.panel-head` |
| Charts | area gradient `stopOpacity .8 -> .1`, income `hsl(142.1 76.2% 36.3%)`, expense = primary; donut with `padAngle`, rounded segments, total in the hole; categorical colors from the ECharts macarons palette (`#2ec7c9 #b6a2de #5ab1ef #ffb980 #d87a80 ...`) | `chart` block, `--viz-N`, `--series-green`, `--series-red` |
| Shell | sidebar `w-52` / `w-16` with `500ms` width transition, active and hover item filled with primary and white text, header `h-[3.2rem]` with round ghost icon buttons, breadcrumb as the `text-2xl` page title | `workspace.style = dense` |
| Header controls | ghost round buttons, `scale 1.05` on hover and `.95` on press, bell turns red with a `bg-red-500` count badge, Premium pill with a sparkle | `workspace.actions` (`text`, `alert`) |
| Motion | page content fades up (`opacity 0 y 20 -> 1`, `.5s ease-in-out`), buttons `scale 1.01` while pressed, body `0.5s` color transition between themes, smooth scroll, 4px scrollbars, top progress bar gradient `#ad1239 -> #d11644` | `kit-runtime.css` (only without reduced motion) |
| Landing page | spotlight beam, glare card, marquee, bento grid, skeleton hero mock with traffic-light dots | not in a kit yet; a `landing` kit would add them |

## Styles and colors: two independent axes
The compact finance dashboard is the starting point. From it the kit derives more looks and more colors, and any pair works.
Gallery: [Kho phong cách](../docs/styles.html), [Kho bộ màu](../docs/palettes.html).

| Axis | Field | Values | What changes |
|---|---|---|---|
| Color | `theme`, `mode` | `fin-rose`, `fin-blue`, `fin-modern`, `fin-amber` (from the app), `fin-violet`, `fin-indigo`, `fin-emerald`, `fin-teal`, `fin-orange`, `fin-fuchsia`, `fin-slate` (generated), each `light` or `dark` | tokens only |
| Look | `workspace.look` (with `style: "dense"`) | `classic`, `soft`, `glass`, `flat`, `neon`, `editorial` | CSS only, same HTML |

- A look is CSS over tokens (`looks.mjs`, `styles.css`): `soft` big radius and soft shadows, `glass` blurred translucent
  cards on a gradient, `flat` strong outlines and zebra tables, `neon` glowing outlines on a grid (made for `dark`),
  `editorial` serif headings and ruled cards. Each look lists the theme and font it was designed with.
- New themes come from one main color with the same structure as the app's themes (slate text, tinted near-white
  surfaces, tinted borders, primary plus analogous and complementary chart hues, a dark set). Add one by adding a
  hue to `family` in `palettes-fin.mjs`; contrast is fitted and logged like every other theme.
- Compare in one image with `directions`, each with its own `theme`, `mode` and `look`
  (`node styles-gallery.mjs <dir>` renders every look and every `fin-*` theme on the same screen).
- The exported HTML kit has theme, look and dark-mode selectors in its toolbar, so the user can try combinations live.

## Marketplace kit and links between pages
`shop` uses `workspace.style: "market"`: a sticky white header (promo strip, logo, Categories button, pill search, wishlist, account and
cart), a category menu line, soft rounded cards, a wishlist heart on every product, a cart with a summary column and a dark footer.
It borrows the shopping flow every marketplace shares, not any site's look: price stays in ink, only the discount pill is colored. Product pictures are bundled stock photos (`image`, see Real pictures above). Blocks: `carousel`, `category-grid`,
`flash-sale` (a timed sale with a countdown and "sold" bars), `market-products` (cards with favorite/mall tags, discount, tags, sold, location,
optional `sort`), `vouchers`, `shop-card`, `reviews`, `product-page`, `cart-groups` (grouped by shop, with a summary column),
`order-cards` (with `tabs` and `search`), `tracking`, `address`, `payment`, `account-menu`, `sortbar`, `crumbs`.
`href` on cards, buttons, menu items and categories names another screen id of the kit; exported pages become a clickable
prototype (`shop-home.html` -> `shop-product.html` -> `shop-cart.html`).

## Blocks
| Block | Fields | Build it with |
|---|---|---|
| `heading` | title, description, actions | page title row, buttons |
| `hero` | eyebrow, title, description, primary, secondary, icon, tone | banner section, badge, buttons |
| `chips` / `tabs` | items, active | pill filters / tab strip |
| `stats` | items: label, value, trend, hint, icon, tone | cards with trend badge |
| `chart` | kind `area`/`bar`/`donut`, series, data | chart (Recharts or chart.js) in a card |
| `table` | search, filters, primary, columns, rows, statusColumn, amountColumn, rowAction | table, toolbar, badges, right-aligned amounts |
| `products` | columns, items: name, price, oldPrice, rating, badge, icon, tone | product card grid |
| `facets` | groups with options, price range | checkbox filter sidebar, slider |
| `product-detail` | gallery, options, perks, specs, primary, secondary | product page |
| `cart` / `summary` | lines / rows, coupon, cta | cart list with quantity, order summary card |
| `steps` | items, current | stepper |
| `fields` | fields: kind, value, placeholder, error, span; actions | form card, two-column grid |
| `progress-list` | items: value, max, display | progress bars; warning above 85%, error at 100% |
| `activity` | items: title, meta, amount, icon | list with icon tile and amount |
| `kv` | items: label, value | description list |
| `empty` / `banner` | icon, title, description, action | empty state / inline alert |
| `row` | widths, children | grid of blocks (`1:1`, `2:1`, `1:2`, `3:1`, `1:3`, `1:1:1`, `2:1:1`) |

The `stats` block has a `tile` variant (compact card with icon chip, watermark and badge, colors from `hue`:
`violet`, `green`, `red`, `blue`, `amber`) and a `plain` variant. Cards can take an `icon`, `hue`, `range` (a
selector such as "30 ngày") and `legend` dots in their header. `workspace.style: "dense"` switches the shell to
the compact finance look.

Product and avatar pictures use bundled local photos (`image`); mockups never load remote images.

## Add a kit
Copy the nearest `kits/*.json`, rename ids, replace the data with fixtures from the domain (real names,
amounts, dates, statuses in the project's language), keep one `AC-` ID per screen, include an empty or
error screen, run `npm test` (it validates every kit and renders one) and render the sheet. If a screen
needs a pattern no block covers, add a block to `blocks.mjs` and `src/blocks.jsx` rather than a one-off
layout, so every kit and theme gets it.
