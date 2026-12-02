// Usage: node visualize-page.mjs > ../../../docs/visualize.html
// The visualize hub: for every kit under docs/kits, one large card per screen (real screenshot, click opens the live HTML page).
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const docs = new URL('../../../docs/', import.meta.url).pathname;
const esc = value => String(value).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// One entry per kit: group, tab name, what it is. A kit that is not listed still appears (named after its folder).
const info = {
  expense: { group: 'Tài chính', tab: 'Quản lý chi tiêu', title: 'Túi Tiền', blurb: 'App quản lý chi tiêu: số dư, hũ ngân sách, mục tiêu tiết kiệm, nợ và vay, ví và thẻ, báo cáo. Menu icon mở khi rê chuột.' },
  shop: { group: 'Bán hàng', tab: 'Chợ trực tuyến', title: 'Chợ Xinh', blurb: 'Sàn thương mại điện tử: trang chủ, giờ vàng giá sốc, danh mục, chi tiết sản phẩm, giỏ hàng, thanh toán, đơn mua, voucher.' },
  flight: { group: 'Du lịch', tab: 'Vé máy bay', title: 'Cánh Én', blurb: 'Đặt vé máy bay trọn luồng: tìm chuyến, lịch giá rẻ, chọn hạng vé, hành khách, sơ đồ ghế, thanh toán, vé điện tử và quản lý chuyến đi.' },
  hotel: { group: 'Du lịch', tab: 'Đặt phòng khách sạn', title: 'Mây Stay', blurb: 'Tìm chỗ nghỉ: kết quả có bộ lọc, trang chỗ ở với thư viện ảnh, hạng phòng, đánh giá, thanh toán, xác nhận và đặt phòng của tôi.' },
  food: { group: 'Ăn uống', tab: 'Giao đồ ăn', title: 'Ăn Là Mê', blurb: 'Giao đồ ăn: quán gần bạn, thực đơn có nút thêm, tùy chọn món, thanh toán, theo dõi shipper trên bản đồ, đơn đã đặt, khuyến mãi.' },
  learn: { group: 'Học tập', tab: 'Khóa học online', title: 'Học Hay', blurb: 'Nền tảng khóa học: danh mục, trang khóa học có giáo trình, trình phát bài giảng, học của tôi, thanh toán, chứng chỉ, giảng viên.' },
  crm: { group: 'Quản trị', tab: 'CRM bán hàng', title: 'Khách Quý', blurb: 'CRM: bảng kanban các giao dịch, danh bạ, hồ sơ khách hàng có dòng thời gian, khách tiềm năng, lịch việc, báo cáo.' },
  helpdesk: { group: 'Quản trị', tab: 'Chăm sóc khách hàng', title: 'Hỗ Trợ Nhanh', blurb: 'Bàn hỗ trợ: hộp thư ticket có SLA, cuộc hội thoại kèm ghi chú nội bộ, báo cáo, kho kiến thức, quy tắc tự động.' },
  project: { group: 'Quản trị', tab: 'Quản lý dự án', title: 'Nhịp', blurb: 'Quản lý dự án: tổng quan, bảng kanban, backlog và sprint, chi tiết công việc, lộ trình dạng gantt, báo cáo sprint, tải công việc.' },
  hr: { group: 'Quản trị', tab: 'Nhân sự', title: 'Nhân Hòa', blurb: 'Cổng nhân sự: danh bạ nhân viên, hồ sơ, đơn nghỉ phép, chấm công, bảng lương, tuyển dụng, sơ đồ tổ chức.' },
  english: { group: 'Học tập', tab: 'Học tiếng Anh', title: 'Nói Mỗi Ngày', blurb: 'Luyện tiếng Anh qua hội thoại, mục tiêu học theo ngày và thẻ từ. Thử hội thoại gọi món cùng Be trước khi vào bài.' },
  streaming: { group: 'Giải trí', tab: 'Xem phim', title: 'Bản Chiếu', blurb: 'Duyệt phim, phát trailer mẫu và lưu phim để xem sau. Trang chủ mở đầu bằng khung ngắm điện ảnh 3D.' },
  cinema: { group: 'Giải trí', tab: 'Rạp chiếu phim', title: 'Rạp Hừng', blurb: 'Chọn suất chiếu, ghế và xem vé mẫu. Trang chủ có vé rạp 3D trong khung đèn.' },
  music: { group: 'Giải trí', tab: 'Nghe nhạc', title: 'Sóng Âm', blurb: 'Khám phá playlist, xem album và nghe bản demo. Đĩa vinyl quay trên mâm xoay 3D ở trang chủ.' },
  'real-estate': { group: 'Bất động sản', tab: 'Tìm nhà', title: 'Hiên Nhà', blurb: 'Duyệt bất động sản, xem thư viện ảnh và chọn lịch xem nhà. Mô hình kiến trúc 3D mở đầu trang.' },
  cars: { group: 'Ô tô', tab: 'Chọn ô tô', title: 'Vạch Đỏ', blurb: 'Khám phá xe, đọc thông số và đặt lịch lái thử mẫu. Trang chủ có mô hình xe trong showroom 3D.' },
  clinic: { group: 'Sức khỏe', tab: 'Phòng khám', title: 'An Mạch', blurb: 'Xem chuyên khoa, đội ngũ và chọn giờ khám mẫu. Trang đặt lịch hiển thị bác sĩ, ngày và khung giờ khám.' },
  gym: { group: 'Sức khỏe', tab: 'Gym & fitness', title: 'Lực Studio', blurb: 'Xem lịch lớp tập, gói hội viên và luồng giữ chỗ. Đĩa tạ 3D mở đầu trang chủ.' },
  news: { group: 'Tin tức', tab: 'Báo & tạp chí', title: 'Mạch Phố', blurb: 'Bố cục báo điện tử với ấn bản, chuyên mục và bài dài. Chọn bài từ ảnh bìa và các tiêu đề của ấn bản.' },
  bank: { group: 'Tài chính', tab: 'Ngân hàng số', title: 'Hải Đăng', blurb: 'Xem tài khoản, thẻ và luồng chuyển tiền mẫu đến biên nhận. Thẻ ngân hàng 3D xuất hiện trên trang tổng quan.' },
};
const order = ['Học tập', 'Giải trí', 'Bất động sản', 'Ô tô', 'Sức khỏe', 'Tin tức', 'Tài chính', 'Bán hàng', 'Du lịch', 'Ăn uống', 'Quản trị', 'Khác'];
const kits = readdirSync(join(docs, 'kits'), { withFileTypes: true }).filter(entry => entry.isDirectory()).map(entry => entry.name);
const label = name => ({ group: 'Khác', tab: name, title: name, blurb: '', ...info[name] });
kits.sort((a, b) => order.indexOf(label(a).group) - order.indexOf(label(b).group) || a.localeCompare(b));
const meta = name => JSON.parse(readFileSync(join(docs, 'kits', name, 'screens.json'), 'utf8'));
const preview = (name, screen) => {
  const path = `vibe-previews/kits/${name}/${screen}`;
  return `${path}.${existsSync(join(docs, `${path}.webp`)) ? 'webp' : 'png'}`;
};

const picker = name => {
  const { group, tab, title } = label(name);
  const data = meta(name);
  return `
        <a class="vz-pick" href="#${esc(name)}" data-kit="${esc(name)}">
          <img src="${esc(preview(name, data.screens[0].id))}" alt="" loading="lazy">
          <span><em>${esc(group)}</em><strong>${esc(title)}</strong><small>${esc(tab)} · ${data.screens.length} màn · <code>${esc(data.theme)}</code></small></span>
        </a>`;
};

const section = name => {
  const data = meta(name);
  const { title, blurb, tab } = label(name);
  return `
    <section class="vz-kit" id="${esc(name)}" aria-labelledby="${esc(name)}-title">
      <div class="vz-kit-head">
        <div>
          <h2 id="${esc(name)}-title">${esc(title)} <small>${esc(tab)}</small></h2>
          <p>${esc(blurb)}</p>
          <p class="vz-cmd">Dùng lại: <code>node remix-kit.mjs ${esc(name)} ./site --theme fin-violet --look soft</code></p>
        </div>
        <a class="vz-button" href="kits/${esc(name)}/login.html" target="_blank" rel="noopener">Đăng nhập quản trị ↗</a>
        <a class="vz-button" href="kits/${esc(name)}/index.html" target="_blank" rel="noopener">Xem cả ${data.screens.length} màn, đổi màu live ↗</a>
      </div>
      <div class="vz-grid">${data.screens.map((screen, index) => `
        <a class="vz-card" href="kits/${esc(name)}/${esc(screen.file)}" target="_blank" rel="noopener">
          <img src="${esc(preview(name, screen.id))}" alt="Màn ${esc(screen.label)}" loading="lazy">
          <span class="vz-meta"><strong>${index + 1}. ${esc(screen.label)}</strong><small>${esc(screen.id)} · ${screen.acceptance.map(esc).join(', ')}</small><b aria-hidden="true">Mở live ↗</b></span>
        </a>`).join('')}
      </div>
    </section>`;
};

process.stdout.write(`<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Visualize — ak</title>
  <meta name="description" content="20 bộ mockup giao diện theo ngành, mỗi bộ là trang HTML thật mở offline, đổi theme và chế độ sáng/tối ngay trên trang.">
  <link rel="icon" href="../assets/logo/favicon.svg?v=orange" type="image/svg+xml">
  <link rel="stylesheet" href="catalog.css?v=visualize-1">
  <style>
    .vz-steps { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: .85rem; margin: 1.5rem 0 0; padding: 0; list-style: none; counter-reset: step; }
    .vz-steps li { counter-increment: step; padding: .9rem 1rem; border: 1px solid #e7e5e4; border-radius: 10px; background: #fff; }
    .vz-steps li::before { content: counter(step); display: inline-grid; place-items: center; width: 1.6rem; height: 1.6rem; margin-right: .5rem; border-radius: 50%; background: #1c1917; color: #fff; font-weight: 700; font-size: .85rem; }
    .vz-steps span { display: block; margin-top: .25rem; color: #78716c; font-size: .9rem; }
    .vz-pick-title { margin: 2rem 0 .8rem; font-size: 1.3rem; } .vz-pick-title small { color: #78716c; font-weight: 500; }
    .vz-picker { display: grid; grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr)); gap: .9rem; }
    .vz-pick { display: block; overflow: hidden; border: 1px solid #e7e5e4; border-radius: 12px; background: #fff; color: inherit; text-decoration: none; transition: border-color .15s, box-shadow .15s, transform .15s; }
    .vz-pick:hover, .vz-pick:focus-visible, .vz-pick[aria-current] { border-color: #1c1917; box-shadow: 0 6px 22px rgb(0 0 0 / .1); transform: translateY(-2px); outline: none; }
    .vz-pick img { display: block; width: 100%; aspect-ratio: 16 / 10; object-fit: cover; object-position: top; background: #f5f5f4; border-bottom: 1px solid #e7e5e4; }
    .vz-pick span { display: grid; gap: .1rem; padding: .6rem .8rem .75rem; } .vz-pick em { color: #78716c; font-size: .75rem; font-style: normal; text-transform: uppercase; letter-spacing: .06em; }
    .vz-pick small { color: #78716c; }
    .vz-cmd { margin-top: .5rem !important; font-size: .85rem; color: #78716c !important; }
    .vz-kit-head h2 small { color: #78716c; font-size: .9rem; font-weight: 500; }
    .vz-kit { margin-top: 2.5rem; scroll-margin-top: 1rem; }
    .js .vz-kit { display: none; } .js .vz-kit:target, .js .vz-kit.on { display: block; }
    .vz-kit-head { display: flex; justify-content: space-between; align-items: end; gap: 1.5rem; flex-wrap: wrap; }
    .vz-kit-head h2 { margin: 0; font-size: 1.7rem; } .vz-kit-head p { max-width: 44rem; margin: .35rem 0 0; color: #57534e; }
    .vz-button { padding: .65rem 1.1rem; border-radius: 999px; background: #1c1917; color: #fff; font-weight: 650; text-decoration: none; white-space: nowrap; }
    .vz-button:hover { background: #44403c; }
    .vz-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1.1rem; margin-top: 1.1rem; }
    .vz-card { display: block; overflow: hidden; border: 1px solid #e7e5e4; border-radius: 12px; background: #fff; color: inherit; text-decoration: none; transition: border-color .15s, box-shadow .15s, transform .15s; }
    .vz-card:hover, .vz-card:focus-visible { border-color: #1c1917; box-shadow: 0 8px 28px rgb(0 0 0 / .12); transform: translateY(-2px); outline: none; }
    .vz-card img { display: block; width: 100%; aspect-ratio: 16 / 10; object-fit: cover; object-position: top; background: #f5f5f4; border-bottom: 1px solid #e7e5e4; }
    .vz-meta { display: grid; grid-template-columns: 1fr auto; gap: .1rem .75rem; padding: .75rem 1rem; }
    .vz-meta small { grid-column: 1; color: #78716c; } .vz-meta b { grid-row: 1 / span 2; grid-column: 2; align-self: center; color: #1c1917; font-size: .85rem; opacity: 0; transition: opacity .15s; }
    .vz-card:hover .vz-meta b, .vz-card:focus-visible .vz-meta b { opacity: 1; }
    .vz-more { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1.1rem; margin-top: 3rem; }
    .vz-more a { padding: 1.1rem 1.25rem; border: 1px solid #e7e5e4; border-radius: 12px; background: #fff; color: inherit; text-decoration: none; }
    .vz-more a:hover { border-color: #1c1917; } .vz-more strong { display: block; font-size: 1.1rem; } .vz-more span { color: #57534e; }
    @media (max-width: 52rem) { .vz-steps, .vz-grid, .vz-more { grid-template-columns: 1fr; } .vz-button { white-space: normal; } }
  </style>
</head>
<body>
  <div class="site-header">
    <header class="shell header">
      <a class="brand" href="catalog.html" aria-label="ak, về catalog"><img src="../assets/logo/favicon.svg?v=orange" width="34" height="34" alt=""><span>ak<span class="brand-dot">.</span></span></a>
      <nav aria-label="Điều hướng Vibe">
        <a href="catalog.html">Catalog</a>
        <a href="vibe.html">Luồng Vibe</a>
        <a href="visualize.html" aria-current="page">Visualize</a>
        <a href="palettes.html">Kho bộ màu</a>
        <a href="styles.html">Phong cách</a>
        <a href="vibe-specs.html">Kho spec</a>
      </nav>
      <a class="source-link" href="https://github.com/vantrong2405/dev-workflow">GitHub</a>
    </header>
  </div>
  <main class="shell section vibe-page" id="main">
    <header class="vibe-page-heading">
      <p class="eyebrow">Xem trước giao diện</p>
      <h1>Visualize</h1>
      <p>Dùng một màn hình mẫu để chỉ cho agent bố cục bạn muốn. Nếu đã có giao diện, bạn có thể yêu cầu giữ theme hiện tại.</p>
    </header>
    <ol class="vz-steps">
      <li><strong>Chọn màn hình</strong><span>Chọn một bộ bên dưới, rồi bấm ảnh để mở màn HTML. Thử ngay <a href="kits/helpdesk/hd-inbox.html">Hỗ Trợ Nhanh → Hộp thư</a>.</span></li>
      <li><strong>Giao việc trong chat</strong><span>Mở repo sản phẩm trong agent. Nhập <code>/ak:vibe</code>, tên màn mẫu, thay đổi cần làm và đầu ra bạn muốn.</span></li>
      <li><strong>Duyệt kết quả</strong><span>Chỉ cần thiết kế? Duyệt bản mockup. Muốn làm tính năng? Yêu cầu build, duyệt kế hoạch rồi xem kết quả kiểm tra trên app.</span></li>
    </ol>
    <p class="vibe-prompt"><code>/ak:vibe</code> Dùng màn Hộp thư của bộ Hỗ Trợ Nhanh. Thiết kế trạng thái khi bộ lọc không có ticket, có nút Xóa bộ lọc. Chỉ cần mockup.</p>
    <p><a href="catalog.html">Cài AK và chọn agent</a> · <a href="vibe.html">Xem quy trình Vibe</a></p>
    <h2 class="vz-pick-title">Chọn một mẫu <small>${kits.length} mẫu</small></h2>
    <div class="vz-picker" role="list">${kits.map(picker).join('')}
    </div>${kits.map(section).join('')}
    <div class="vz-more">
      <a href="palettes.html"><strong>Kho bộ màu →</strong><span>Chọn bộ màu của designer, xem trên một màn mẫu.</span></a>
      <a href="styles.html"><strong>Phong cách →</strong><span>6 cách vẽ và 11 theme màu, mở live trên màn thật.</span></a>
    </div>
  </main>
  <script>
    // Show the chosen kit only; with no choice, the first one. Without JS every kit stays visible.
    document.documentElement.classList.add('js');
    const picks = [...document.querySelectorAll('.vz-pick')], kits = [...document.querySelectorAll('.vz-kit')];
    const show = () => {
      const id = location.hash.slice(1) || kits[0]?.id;
      kits.forEach(kit => kit.classList.toggle('on', kit.id === id));
      picks.forEach(pick => pick.toggleAttribute('aria-current', pick.dataset.kit === id));
    };
    addEventListener('hashchange', show); show();
  </script>
</body>
</html>
`);
