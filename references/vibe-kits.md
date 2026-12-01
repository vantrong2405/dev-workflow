# Mockup kits: real HTML screens by domain

A kit is a complete, themed mockup of one kind of app, delivered as **real HTML pages** that open offline
in any browser, plus images of the same pages. It has 6 or more screens built from the same UI blocks,
realistic fixtures, empty and error states, and acceptance IDs. It is a **design source, not app code**:
nothing is written into the product's `src`, so the same kit can be rebuilt in React, Vue or Nuxt.

| Where | What |
|---|---|
| `docs/kits/<kit>/index.html` | Start here: lists the screens. Each screen is `<screen-id>.html` |
| `docs/kits/<kit>/assets/kit.css` | Tokens for every theme (light and dark) then the component styles. Edit tokens to restyle |
| `docs/kits/<kit>/assets/kit.js` | About 60 lines: theme switch, dark mode, sidebar collapse, mobile menu, tabs |
| `docs/kits/<kit>/assets/fx.js` | Local Three.js runtime and scenes for screens with a 3D hero or accent |
| `docs/kits/<kit>/screens.json` | Screen IDs, labels, acceptance IDs, active menu item |
| `docs/kits/<kit>/data/<screen>.json` | The sample data of each screen, the shape to fill |
| `skills/vibe/preview/kits/<kit>.json` | The source: theme, shell, and the blocks with data for each screen |
| `docs/vibe-previews/kits/<kit>/<screen>.webp` | One still preview per screen |
| `skills/vibe/preview/blocks.mjs`, `src/blocks.jsx` | Block schema and how each block is drawn |

## Kits today

| Kit | Brand | Domain | Screens | Style · theme | Showpiece blocks |
|---|---|---|---|---|---|
| `shop` | Chợ Xinh | Online marketplace (own identity, familiar shopping flow) | 12 | market · `market-indigo` | timed sale, product page, cart grouped by shop, order tracking, voucher wallet |
| `flight` | Cánh Én | Flight booking: search, fare calendar, fares, passengers, seat map, payment, e-ticket, my trips | 9 | market · `fin-blue` | `fl-seatmap`, `fl-boarding` (QR + barcode), `fl-results`, `fl-calendar` |
| `hotel` | Mây Stay | Stay booking: results, property page, rooms, checkout, bookings | 8 | market · `fin-teal` | `ho-gallery`, `ho-rooms`, `ho-stays` |
| `food` | Ăn Là Mê | Food delivery: restaurants, menu, dish options, checkout, tracking | 9 | market · `flexoki-orange` | `fd-menu`, `fd-tracker` (map), `fd-cart` |
| `learn` | Học Hay | Online courses: catalog, course page, lesson player, my learning, certificate | 9 | market · `violet-bloom` | `ln-syllabus`, `ln-player`, `ln-certificate` |
| `expense` | Túi Tiền | Personal finance (icon rail menu, jars, goals, heatmap) | 9 | dense · `fin-teal` · soft | `jars`, `goals`, `heatmap`, `hero-balance` |
| `crm` | Khách Quý | Sales CRM: pipeline board, contacts, deals, reports | 9 | dense · `fin-violet` · flat | `cr-kanban`, `cr-funnel`, `cr-timeline` |
| `helpdesk` | Hỗ Trợ Nhanh | Support desk: inbox with SLA, ticket thread, knowledge base, rules | 8 | dense · `fin-emerald` · glass | `hd-thread`, `hd-tickets`, `hd-sla` |
| `project` | Nhịp | Project management: board, backlog, task, roadmap, sprint report | 9 | dense · `violet-bloom` · glass | `pj-board`, `pj-gantt`, `pj-burndown` |
| `hr` | Nhân Hòa | People ops: directory, leave, timesheet, payroll, recruiting, org chart | 10 | dense · `sage-garden` · editorial | `hr-orgchart`, `hr-timesheet`, `hr-pipeline` |
| `english` | Nói Mỗi Ngày | English lessons, speaking practice, vocabulary and review | 6 | market · `violet-bloom` | lesson dialogue with Be |
| `streaming` | Bản Chiếu | Film catalog, film detail, original sample trailer and watchlist | 8 | market · `fin-teal` · dark | animated 3D viewfinder |
| `cinema` | Rạp Hừng | Showtimes, seat selection and sample ticket | 6 | market · `fin-orange` | illuminated 3D ticket |
| `music` | Sóng Âm | Playlists, album, queue and offline sample audio | 6 | market · `fin-teal` · dark | spinning vinyl deck |
| `real-estate` | Hiên Nhà | Listings, photo gallery and sample viewing appointment | 8 | market · `hh-kraft` | architectural model |
| `cars` | Vạch Đỏ | Car inventory, details, comparison and sample test drive | 9 | market · `fin-rose` · dark | 3D showroom |
| `gym` | Lực Studio | Class schedule, booking preview and membership passes | 13 | market · `fin-emerald` · dark | rotating weight plates |
| `clinic` | An Mạch | Specialties, clinicians, available slots and sample confirmation | 10 | market · `fin-teal` | clinician profile and available appointment times |
| `news` | Mạch Phố | Front page, news desks, articles and saved-article state | 9 | market · `fin-rose` | lead story and issue navigation |
| `bank` | Hải Đăng | Accounts, sample transfer review, receipt and transaction history | 7 | market · `fin-blue` | floating debit card |

Every kit has its own brand, vocabulary and layout; they keep familiar flows, never a real brand's identity. Screens link to each other
(`href` is a screen id, sidebar items too), so an exported kit is a clickable prototype. Gallery: [Visualize](../docs/visualize.html).

### Real pictures and logos (no emoji, no icon-as-logo)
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

### Pick, remix, export
```bash
cd skills/vibe/preview
node remix-kit.mjs --list                                      # every kit: brand, screens, style, theme
node remix-kit.mjs flight ./site                                # export a kit as HTML
node remix-kit.mjs flight ./site --app "Bay Vui" --theme fin-violet --font "Lexend"   # rename, recolor
node remix-kit.mjs crm ./site --look glass --mode dark --shell collapsible              # other look, dark, other menu layout
node remix-kit.mjs hotel ./hotel.json --json --theme fin-orange                          # only write the changed JSON
```
Options: `--app --theme --look --mode --font --shell --sidebar`. Every theme has a dark mode (themes without a designed night set get one derived
from the accent hue, contrast fitted to 4.5:1). Then edit the `data` blocks of the JSON with real content and export again; the exported
`data/<screen>.json` files are the shape to fill at runtime with `Kit.render(data)`.

### Adding a domain
A block pack has three files, registered in `blocks.mjs`, `src/blocks.jsx` and `src/main.jsx`. Define schemas in `<pack>.mjs`,
renderers in `src/<pack>.jsx` and styles in `src/<pack>.css`. The newer packs are `lingo`, `music`, `media`, `listing`, `care` and `press`.
Add `kits/<name>.json` and run `node build-docs.mjs <name>` to refresh the kit files, screen previews and Visualize catalog.

### Website sections and art direction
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

### 3D scenes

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
| Tokens | shadcn HSL tokens, rose primary `346.8 77.2% 49.8%`, radius `0.6rem`, four themes with dark mode, table header tone `bg-table` | `palettes-gpq.mjs`, `kit.css` |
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
  hue to `family` in `palettes-gpq.mjs`; contrast is fitted and logged like every other theme.
- Compare in one image with `directions`, each with its own `theme`, `mode` and `look`
  (`node styles-gallery.mjs <dir>` renders every look and every `fin-*` theme on the same screen).
- The exported HTML kit has theme, look and dark-mode selectors in its toolbar, so the user can try combinations live.

## Marketplace kit and links between pages
`shop` uses `workspace.style: "market"`: a sticky white header (promo strip, logo, Categories button, pill search, wishlist, account and
cart), a category menu line, soft rounded cards, a wishlist heart on every product, a cart with a summary column and a dark footer.
It borrows the shopping flow every marketplace shares, not any site's look: price stays in ink, only the discount pill is colored. Product pictures are emoji on a tinted
gradient (`emoji` + `tone`), so no image files are needed; use real photos in the product. Blocks: `carousel`, `category-grid`,
`flash-sale` (a timed sale with a countdown and "sold" bars), `market-products` (cards with favorite/mall tags, discount, tags, sold, location,
optional `sort`), `vouchers`, `shop-card`, `reviews`, `product-page`, `cart-groups` (grouped by shop, with a summary column),
`order-cards` (with `tabs` and `search`), `tracking`, `address`, `payment`, `account-menu`, `sortbar`, `crumbs`.
`href` on cards, buttons, menu items and categories names another screen id of the kit; exported pages become a clickable
prototype (`shop-home.html` -> `shop-product.html` -> `shop-cart.html`).

## Fill data: the pages are templates
Each exported page shows sample data, but its content is a **function of its data**. Every piece of text that came from the
data is marked, every repeated row or card is a template, and the sample data sits beside it:

| Where | What |
|---|---|
| `<screen>.html` | The UI. Slots are plain attributes, so any framework or template engine can use them |
| `data/<screen>.json` | The data the page shows. This is the shape to fill |
| `<script id="kit-data">` in the page | The same data, inline, so the page also works from `file://` |
| `assets/kit.js`, `Kit.render(data)` | Refills the page from any JSON of the same shape |

Slot grammar (paths are the JSON paths in `data/<screen>.json`):
- `data-bind="$.blocks.1.title"`: text taken from that path. `$.` means the root of the data.
- `data-each="$.blocks.3.rows"` on a container with `data-item` children: one child per array entry. The first child is the
  template. Inside an item, `data-bind="label"` is relative to that item and `data-bind="."` is the item itself.
- `data-progress="value|max"`: a bar filled from two numbers, orange at 85% and red at 100%.
- `data-tone-from="$.blocks.3.statusTones"`: a status badge takes its color from the map for its text.
- `data-chart-data="$.blocks.1.data"`: marks a chart. The chart is a drawn SVG; rebuild it with the framework's chart
  component from this data.

Try it in the browser console of any page: `const d = Kit.data; d.blocks[0].items[0].value = '1.000.000₫'; Kit.render(d)`.
Rows, cards, options and menu items repeat to match the array, status colors and bars follow their values.

Using it in a product:
1. Take the screen's HTML. Keep the structure and classes (shadcn/ui plus Tailwind) and the tokens in `kit.css`.
2. Replace each `data-bind` with the framework's binding for the same path, each `data-each` with its loop
   (`v-for`, `.map`), and use `data/<screen>.json` as the shape of the API response and as the mock.
3. Keep everything unmarked as it is: icons, button labels that are not data, layout.

Icons (`data-icon-from`, any name in `shells.mjs`), hues (`data-hue-from`) and picture tones (`data-image-from`) follow the item's
`icon`, `hue` and `tone` keys. What does not refill: charts (SVG frozen at the sample data), pictures (tinted icon tiles), text built
from several pieces (for example the step numbers and a button label that is not data), and anything that is behavior (dialogs,
forms, sorting, routing). The exporter lists text it
could not bind: `KIT_REPORT=1 node export-kit.mjs kits/<kit>.json <dir>`.

## Use a kit
1. Pick the kit closest to the request, then the design direction (`theme`, `font`, `workspace.shell`,
   `workspace.style`) with `vibe-render`. Change only those, the text and data, and which screens exist.
2. Preview images: `node render.mjs kits/<kit>.json <new-dir>`.
3. Real HTML: `node export-kit.mjs kits/<kit>.json <new-dir>`. Open `index.html`. The toolbar at the bottom
   right switches theme and dark mode; the sidebar collapses; on a phone the menu opens as a drawer.

## Rebuild a kit in the product (any framework)
Read the screen's HTML (the real markup and Tailwind classes), `kit.css`, and the image, then:
- **Structure**: the HTML is the layout. Keep the nesting, the order and the classes; they are shadcn/ui
  components (`data-slot="card"`, `data-slot="sidebar"`, ...) styled with Tailwind utilities and a few helper
  classes (`.stat-tile`, `.panel-head`, `.hue-chip`) defined in `kit.css`.
- **Colors come from tokens only**: use `bg-background`, `bg-card`, `text-muted-foreground`, `bg-primary`,
  `border-border`. The theme is the `--accent`, `--canvas`, `--panel`, ... block in `kit.css`
  (`:root[data-theme="..."]` and `.dark`). Port it to the project's token file. Never copy hex into components.
- **Components**: the shadcn/ui family of the project's framework (shadcn/ui for React and Next.js,
  [shadcn-vue](https://www.shadcn-vue.com) for Vue and Nuxt). Names match.
- **Data**: fixtures are examples. Replace them with API calls; keep the same fields and formats
  (`1.388.000₫`, `27/11/2026`) and the same empty, loading and error states.
- **Icons** are inline lucide SVGs; every framework has a lucide package.
- **Charts** are Recharts SVGs frozen at one size; rebuild them with the framework's chart component using the
  same series, colors (`--green`, `--red`, `--chart-N`) and the area, bar or donut shape.
- **Behavior** the static page lacks (real sorting, dialogs, forms, routing) comes from the product.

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

Product and avatar pictures are tinted icon tiles on purpose (no remote images in mockups). Use real
images in the product.

## Add a kit
Copy the nearest `kits/*.json`, rename ids, replace the data with fixtures from the domain (real names,
amounts, dates, statuses in the project's language), keep one `AC-` ID per screen, include an empty or
error screen, run `npm test` (it validates every kit and renders one) and render the sheet. If a screen
needs a pattern no block covers, add a block to `blocks.mjs` and `src/blocks.jsx` rather than a one-off
layout, so every kit and theme gets it.
