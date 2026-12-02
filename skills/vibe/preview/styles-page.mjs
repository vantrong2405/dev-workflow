// Usage: node styles-page.mjs > ../../../docs/styles.html
import { looks } from './looks.mjs';
import { darkPalettes, themeMeta } from './palettes.mjs';

const esc = value => String(value).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const live = (query) => `kits/expense/fin-home.html?${query}`;
const card = ({ href, image, alt, title, text, tag }) => `
        <a class="st-card" href="${href}" target="_blank" rel="noopener">
          <img src="${image}" alt="${esc(alt)}" loading="lazy">
          <span class="st-meta"><strong>${esc(title)}</strong><em>${esc(text)}</em><small>${tag}</small><b aria-hidden="true">Mở live ↗</b></span>
        </a>`;
const lookCards = Object.entries(looks).map(([name, look]) => card({
  href: live(`theme=${look.theme}&look=${name}${look.mode === 'dark' ? '&mode=dark' : ''}`),
  image: `vibe-previews/styles/looks/${name}.webp`, alt: `Phong cách ${look.title}`, title: look.title, text: look.summary,
  tag: `<code>look: "${name}"</code> · màu <code>${look.theme}</code>${look.mode === 'dark' ? ' · tối' : ''}`,
})).join('');
const themeCards = Object.keys(darkPalettes).filter(name => name.startsWith('fin-')).map(name => card({
  href: live(`theme=${name}&look=classic`),
  image: `vibe-previews/styles/themes/${name}.webp`, alt: `Màu ${themeMeta[name].title}`, title: themeMeta[name].title.replace(/^Tài chính · /, ''), text: 'Có chế độ sáng và tối.',
  tag: `<code>theme: "${name}"</code>`,
})).join('');

process.stdout.write(`<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Phong cách — ak</title>
  <meta name="description" content="Các phong cách giao diện của Vibe (classic, soft, glass, flat, neon, editorial) trên cùng một màn mẫu để so sánh.">
  <link rel="icon" href="../assets/logo/favicon.svg?v=orange" type="image/svg+xml">
  <link rel="stylesheet" href="catalog.css?v=styles-2">
  <style>
    .st-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1.1rem; margin-top: 1.1rem; }
    .st-card { display: block; overflow: hidden; border: 1px solid #e7e5e4; border-radius: 12px; background: #fff; color: inherit; text-decoration: none; transition: border-color .15s, box-shadow .15s, transform .15s; }
    .st-card:hover, .st-card:focus-visible { border-color: #1c1917; box-shadow: 0 8px 28px rgb(0 0 0 / .12); transform: translateY(-2px); outline: none; }
    .st-card img { display: block; width: 100%; aspect-ratio: 4 / 3; object-fit: cover; object-position: top; background: #f5f5f4; border-bottom: 1px solid #e7e5e4; }
    .st-meta { display: grid; gap: .2rem; padding: .8rem 1rem 1rem; position: relative; }
    .st-meta strong { font-size: 1.05rem; } .st-meta em { font-style: normal; color: #57534e; } .st-meta small { color: #78716c; }
    .st-meta b { position: absolute; top: .8rem; right: 1rem; font-size: .85rem; opacity: 0; transition: opacity .15s; }
    .st-card:hover .st-meta b, .st-card:focus-visible .st-meta b { opacity: 1; }
    @media (max-width: 64rem) { .st-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    @media (max-width: 40rem) { .st-grid { grid-template-columns: 1fr; } }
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
        <a href="palettes.html">Kho bộ màu</a>
        <a href="styles.html" aria-current="page">Phong cách</a>
        <a href="vibe-specs.html">Kho spec</a>
      </nav>
    </header>
  </div>
  <main class="shell section vibe-page" id="main">
    <header class="vibe-page-heading">
      <p class="eyebrow"><code>workspace.look</code> · <code>theme</code></p>
      <h1>Phong cách</h1>
      <p>Cùng một màn hình, hai thứ đổi độc lập: cách vẽ và bảng màu, ghép cặp nào cũng được. Dựng theo ngôn ngữ thiết kế của <a href="https://github.com/Khoa-CNTT/GPQLTCTM4983" target="_blank" rel="noopener">GPQLTCTM4983</a>.</p>
    </header>
    <section class="mockup-group" id="looks" aria-labelledby="looks-title">
      <h2 id="looks-title">6 phong cách vẽ</h2>
      <p>Cùng một màn, đổi cách vẽ (viền, bóng, kính mờ, nền tối). Bấm thẻ để mở bản live rồi đổi tiếp ở thanh dưới.</p>
      <div class="st-grid">${lookCards}
      </div>
    </section>
    <section class="mockup-group" id="themes" aria-labelledby="themes-title">
      <h2 id="themes-title">11 bảng màu</h2>
      <p>Mỗi bảng màu có sẵn sáng và tối. Hình dưới dùng phong cách classic; bấm để xem live.</p>
      <div class="st-grid">${themeCards}
      </div>
    </section>
    <section class="mockup-group" id="usage" aria-labelledby="usage-title">
      <h2 id="usage-title">Cách dùng</h2>
      <p>Trong cấu hình mockup: <code>"theme": "fin-violet"</code>, <code>"mode": "dark"</code>, <code>"workspace": { "style": "dense", "look": "glass" }</code>. Để so sánh nhiều hướng một lần, đặt <code>directions</code> với mỗi hướng một <code>theme</code>, <code>mode</code>, <code>look</code>. Xuất kit HTML: <code>node export-kit.mjs kits/expense.json &lt;thư mục&gt;</code>, mở <code>index.html</code>, đổi theme, phong cách và chế độ tối ở thanh công cụ.</p>
    </section>
  </main>
</body>
</html>
`);
