# Mockup kits: real HTML screens by domain

> Paths: `skills/vibe/preview/…` means the installed Vibe skill's own `preview/` folder, wherever the host put that skill.
> `../docs/…` pages exist only in the ak repo checkout; after a `--path` install, open them from the repo or skip them.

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

## Pick, remix, export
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
`icon`, `hue` and `tone` keys. What does not refill: charts (SVG frozen at the sample data), pictures without an `image` key (tinted tiles), text built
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


Adding a kit, block, domain, theme, look or 3D scene: read [Mockup kits: authoring](vibe-kits-authoring.md).
