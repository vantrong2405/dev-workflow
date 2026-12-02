// Usage: node palette-gallery.mjs > ../../../docs/palettes.html
// Shows every bundled theme on a miniature app screen with its key colors, font and source.
import { hexToOklch } from './color.mjs';
import { palettes, themeMeta } from './palettes.mjs';

const esc = value => String(value).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const keyColors = [['accent', 'Nhấn'], ['canvas', 'Nền'], ['panel', 'Thẻ'], ['ink', 'Chữ'], ['chart-secondary', 'Biểu đồ']];
const bars = [26, 31, 28, 36, 34, 18, 13];

// Warm / cool / neutral from the accent hue, so every theme can be filtered the same way.
function temperature(hex) {
  const [, chroma, hue] = hexToOklch(hex);
  if (chroma < 0.04) return 'trung-tinh';
  return hue < 110 || hue > 330 ? 'am' : 'lanh';
}

function card(name) {
  const colors = palettes[name];
  const meta = themeMeta[name];
  const vars = Object.entries(colors).map(([role, hex]) => `--${role}:${hex}`).join(';');
  const style = `${vars};--radius:${meta.radius};--font:'${meta.font}'`;
  return `
      <article class="theme" style="${esc(style)}" data-temp="${temperature(colors.accent)}">
        <div class="app" aria-hidden="true">
          <div class="rail"><b class="mark">K</b><span class="nav active"><i></i></span><span class="nav"><i></i></span><span class="nav"><i></i></span><span class="nav"><i></i></span></div>
          <div class="main">
            <div class="head"><strong>Đơn hàng</strong><span class="cta">Tạo đơn</span></div>
            <div class="kpis"><div class="kpi"><small>Đơn mới</small><b>186</b><em class="up">▲ 12%</em></div><div class="kpi"><small>Chờ xử lý</small><b>27</b><em class="down">▼ 5%</em></div></div>
            <div class="panel">
              <div class="bars">${bars.map(height => `<i style="height:${height * 1.6}px"></i><i class="b" style="height:${height * 1.2}px"></i>`).join('')}</div>
              <div class="row"><span>DH-1042 · Minh An</span><em class="tag warn">Đang xử lý</em></div>
              <div class="row"><span>DH-1041 · Hồng Vân</span><em class="tag ok">Đã giao</em></div>
            </div>
          </div>
        </div>
        <div class="body">
          <h3>${esc(meta.title ?? name)}</h3>
          <p class="by">${esc(meta.designer ?? (meta.tags?.includes('radix') ? 'Radix Colors' : 'tweakcn'))} · <code>${esc(name)}</code></p>
          ${meta.mood ? `<p class="mood">${esc(meta.mood)}</p>` : ''}
          ${meta.bestFor ? `<p class="fit"><b>Hợp cho</b> ${esc(meta.bestFor)}</p>` : ''}
          <div class="split" title="Tỉ lệ 60-30-10"><i style="flex:6;background:${colors.canvas}"></i><i style="flex:3;background:${colors.rail}"></i><i style="flex:1;background:${colors.accent}"></i></div>
          <ul class="swatches">${keyColors.map(([role, label]) => `
            <li><button type="button" data-copy="${colors[role]}" title="Copy ${colors[role]}"><i style="background:${colors[role]}"></i><span>${label}</span><code>${colors[role]}</code></button></li>`).join('')}
          </ul>
          <p class="meta">${esc(meta.font)} · bo góc ${esc(meta.radius)} · <a href="${esc(meta.source)}" target="_blank" rel="noopener">Nguồn</a></p>
        </div>
      </article>`;
}

const names = Object.keys(palettes);
const featured = names.filter(name => themeMeta[name].designer);
const others = names.filter(name => !themeMeta[name].designer);
const fontsQuery = ['Be+Vietnam+Pro', 'Inter', 'Plus+Jakarta+Sans', 'Montserrat', 'Lexend', 'Roboto', 'Nunito', 'Open+Sans', 'Merriweather']
  .map(family => `family=${family}:wght@400;600;700`).join('&');

process.stdout.write(`<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Kho bộ màu — ak</title>
  <meta name="description" content="Kho bộ màu đã kiểm tra tương phản cho mockup Vibe, mỗi bộ hiển thị trên một màn mẫu kèm ghi chú thiết kế.">
  <link rel="icon" href="../assets/logo/favicon.svg?v=orange" type="image/svg+xml">
  <link rel="stylesheet" href="catalog.css?v=palettes-2">
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?${fontsQuery}&display=swap">
  <style>
    .palettes h1 { margin-bottom: .5rem; }
    .lead { max-width: 44rem; margin: 0 0 1.25rem; color: #57534e; }
    .toolbar { position: sticky; top: 0; z-index: 5; display: flex; flex-wrap: wrap; align-items: center; gap: .5rem; margin: 0 -1rem 1rem; padding: .7rem 1rem; background: rgb(251 249 247 / .94); backdrop-filter: blur(6px); border-bottom: 1px solid #e7e5e4; }
    .chips { display: flex; gap: .4rem; overflow-x: auto; scrollbar-width: none; }
    .chips button { flex: none; min-height: 2.5rem; padding: 0 1rem; border: 1px solid #d6d3d1; border-radius: 999px; background: #fff; font: inherit; font-size: .9rem; cursor: pointer; }
    .chips button[aria-pressed="true"] { background: #1c1917; border-color: #1c1917; color: #fff; }
    .toolbar input { flex: 1 1 14rem; min-height: 2.5rem; padding: 0 .9rem; border: 1px solid #d6d3d1; border-radius: .6rem; font: inherit; }
    .group-title { margin: 1.75rem 0 .25rem; font-size: 1.2rem; }
    .group-note { margin: 0 0 1rem; color: #78716c; font-size: .9rem; }
    .themes { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(20rem, 100%), 1fr)); gap: 1rem; }
    .theme { display: flex; flex-direction: column; border: 1px solid #e7e5e4; border-radius: 14px; overflow: hidden; background: #fff; }
    .theme[hidden] { display: none; }
    .app { display: grid; grid-template-columns: 4.5rem minmax(0, 1fr); background: var(--canvas); color: var(--ink); font: 12px/1.35 var(--font), system-ui, sans-serif; }
    .rail { display: grid; align-content: start; gap: .25rem; padding: .7rem .45rem; background: var(--rail); color: var(--rail-text); border-right: 1px solid var(--rule); }
    .mark { display: grid; place-items: center; width: 1.5rem; height: 1.5rem; margin-bottom: .35rem; border-radius: calc(var(--radius) * .6); background: var(--accent); color: var(--on-accent); font-size: 11px; }
    .nav { display: flex; align-items: center; height: 1.5rem; padding: 0 .45rem; border-radius: calc(var(--radius) * .6); }
    .nav i { width: 100%; height: 5px; border-radius: 9px; background: var(--rail-text); opacity: .35; }
    .nav.active { background: var(--rail-active); }
    .nav.active i { opacity: .9; }
    .main { display: grid; gap: .5rem; align-content: start; min-width: 0; padding: .7rem; }
    .head { display: flex; align-items: center; justify-content: space-between; gap: .5rem; font-size: 14px; }
    .cta { padding: .3rem .65rem; border-radius: var(--radius); background: var(--accent); color: var(--on-accent); font-size: 11px; font-weight: 600; white-space: nowrap; }
    .kpis { display: grid; grid-template-columns: 1fr 1fr; gap: .4rem; }
    .kpi, .panel { min-width: 0; padding: .45rem .55rem; background: var(--panel); border: 1px solid var(--rule); border-radius: var(--radius); }
    .kpi { display: grid; }
    .kpi small { color: var(--muted); font-size: 10px; }
    .kpi b { font-size: 16px; }
    .kpi em, .tag { width: fit-content; padding: .05rem .4rem; border-radius: 999px; font-size: 10px; font-style: normal; font-weight: 600; white-space: nowrap; }
    .up, .ok { background: var(--success-soft); color: var(--success); }
    .down, .warn { background: var(--warning-soft); color: var(--warning); }
    .bars { display: flex; align-items: end; gap: 2px; height: 60px; padding-bottom: .35rem; border-bottom: 1px solid var(--rule); }
    .bars i { flex: 1; border-radius: 3px 3px 0 0; background: var(--accent); }
    .bars i.b { margin-right: 4px; background: var(--chart-secondary); }
    .row { display: flex; align-items: center; justify-content: space-between; gap: .4rem; padding-top: .35rem; }
    .row span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .body { display: grid; gap: .55rem; padding: .9rem 1rem 1rem; color: #44403c; font-size: .9rem; }
    .body h3 { margin: 0; color: #1c1917; font-size: 1.05rem; }
    .body p { margin: 0; }
    .by { margin-top: -.35rem !important; color: #78716c; font-size: .8rem; }
    .by code { font-size: .78rem; }
    .mood { color: #1c1917; font-weight: 600; }
    .fit b { color: #1c1917; }
    .split { display: flex; height: 8px; border-radius: 999px; overflow: hidden; border: 1px solid rgb(0 0 0 / .08); }
    .swatches { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: .35rem; margin: 0; padding: 0; list-style: none; }
    .swatches button { display: grid; justify-items: center; gap: .15rem; width: 100%; padding: .25rem 0; border: 0; background: none; font: inherit; cursor: copy; border-radius: .5rem; }
    .swatches button:hover, .swatches button:focus-visible { background: #f5f5f4; }
    .swatches i { width: 100%; height: 1.75rem; border-radius: .45rem; border: 1px solid rgb(0 0 0 / .1); }
    .swatches span { font-size: .75rem; color: #44403c; }
    .swatches code { font-size: .68rem; color: #78716c; }
    .meta { color: #78716c; font-size: .8rem; }
    .toast { position: fixed; left: 50%; bottom: 1.25rem; transform: translateX(-50%); padding: .5rem 1rem; border-radius: 999px; background: #1c1917; color: #fff; font-size: .85rem; opacity: 0; transition: opacity .2s; pointer-events: none; }
    .toast.show { opacity: 1; }
    @media (max-width: 40rem) {
      .toolbar input { flex-basis: 100%; }
      .app { grid-template-columns: 3.5rem minmax(0, 1fr); }
      .site-header nav { flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; }
      .site-header nav a { flex: none; }
      .palettes h1 { font-size: 2.4rem; }
    }
  </style>
</head>
<body>
  <div class="site-header">
    <header class="shell header">
      <a class="brand" href="catalog.html" aria-label="ak, về catalog"><img src="../assets/logo/favicon.svg?v=orange" width="34" height="34" alt=""><span>ak<span class="brand-dot">.</span></span></a>
      <nav aria-label="Điều hướng Vibe">
        <a href="catalog.html">Catalog</a>
        <a href="vibe.html">Luồng Vibe</a>
        <a href="visualize.html">Visualize</a>
        <a href="palettes.html" aria-current="page">Kho bộ màu</a>
        <a href="styles.html">Phong cách</a>
        <a href="vibe-specs.html">Kho spec</a>
      </nav>
    </header>
  </div>
  <main class="shell section palettes" id="main">
    <h1>Kho bộ màu</h1>
    <p class="lead">Bộ màu dịu mắt cho app nghiệp vụ, xem ngay trên một màn mẫu. Bấm ô màu để copy mã, dùng tên trong <code>theme</code> hoặc <code>directions</code> của mockup.</p>
    <div class="toolbar">
      <div class="chips" role="group" aria-label="Lọc theo tông màu">
        <button type="button" data-temp="" aria-pressed="true">Tất cả</button>
        <button type="button" data-temp="am" aria-pressed="false">Ấm</button>
        <button type="button" data-temp="lanh" aria-pressed="false">Lạnh</button>
        <button type="button" data-temp="trung-tinh" aria-pressed="false">Trung tính</button>
      </div>
      <input type="search" placeholder="Tìm tên, font…" aria-label="Tìm bộ màu">
    </div>
    <h2 class="group-title">Chọn lọc từ designer</h2>
    <p class="group-note">${featured.length} bộ từ Happy Hues, Flexoki, Catppuccin, Nord và Rosé Pine, kèm cảm giác và loại sản phẩm phù hợp.</p>
    <div class="themes">${featured.map(card).join('')}
    </div>
    <h2 class="group-title">Thêm lựa chọn</h2>
    <p class="group-note">${others.length} bộ trung tính và gọn từ Radix và tweakcn.</p>
    <div class="themes">${others.map(card).join('')}
    </div>
  </main>
  <p class="toast" role="status" aria-live="polite"></p>
  <script>
    const cards = [...document.querySelectorAll('.theme')];
    const search = document.querySelector('.toolbar input');
    const toast = document.querySelector('.toast');
    let temp = '';
    const apply = () => {
      const query = search.value.trim().toLowerCase();
      for (const card of cards) card.hidden = (temp && card.dataset.temp !== temp) || !card.textContent.toLowerCase().includes(query);
      for (const grid of document.querySelectorAll('.themes')) {
        const empty = ![...grid.children].some(card => !card.hidden);
        grid.hidden = empty;
        grid.previousElementSibling.hidden = empty;
        grid.previousElementSibling.previousElementSibling.hidden = empty;
      }
    };
    for (const button of document.querySelectorAll('[data-temp]')) {
      if (button.tagName !== 'BUTTON') continue;
      button.addEventListener('click', () => {
        temp = button.dataset.temp;
        for (const other of document.querySelectorAll('.chips button')) other.setAttribute('aria-pressed', other === button);
        apply();
      });
    }
    search.addEventListener('input', apply);
    document.addEventListener('click', event => {
      const swatch = event.target.closest('[data-copy]');
      if (!swatch) return;
      navigator.clipboard?.writeText(swatch.dataset.copy);
      toast.textContent = 'Đã copy ' + swatch.dataset.copy;
      toast.classList.add('show');
      clearTimeout(toast.timer);
      toast.timer = setTimeout(() => toast.classList.remove('show'), 1400);
    });
  </script>
</body>
</html>
`);
