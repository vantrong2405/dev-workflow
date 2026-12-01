import { cp, mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolvePalette } from './palettes.mjs';
import { logoMarks } from './logo-marks.mjs';
import { basename, join } from 'node:path';

const domains = {
  english: ['Học viên', 'Khóa học', 'Bài học', 'Đánh giá'],
  learn: ['Học viên', 'Khóa học', 'Giảng viên', 'Đơn ghi danh'],
  streaming: ['Phim', 'Danh mục', 'Người xem', 'Gói thuê bao'],
  cinema: ['Phim', 'Suất chiếu', 'Phòng chiếu', 'Đơn đặt vé'],
  music: ['Bài hát', 'Nghệ sĩ', 'Album', 'Danh sách phát'],
  'real-estate': ['Bất động sản', 'Yêu cầu xem nhà', 'Khách hàng', 'Môi giới'],
  cars: ['Dòng xe', 'Xe trong kho', 'Lịch lái thử', 'Khách hàng'],
  gym: ['Hội viên', 'Lớp tập', 'Huấn luyện viên', 'Gói tập'],
  clinic: ['Lịch khám', 'Bệnh nhân', 'Bác sĩ', 'Chuyên khoa'],
  news: ['Bài viết', 'Chuyên mục', 'Tác giả', 'Bình luận'],
  bank: ['Khách hàng', 'Tài khoản', 'Giao dịch', 'Yêu cầu hỗ trợ'],
  expense: ['Người dùng', 'Danh mục chi tiêu', 'Giao dịch', 'Yêu cầu hỗ trợ'],
  shop: ['Sản phẩm', 'Đơn hàng', 'Khách hàng', 'Khuyến mãi'],
  flight: ['Chuyến bay', 'Đơn đặt vé', 'Hành khách', 'Hãng bay'],
  hotel: ['Chỗ nghỉ', 'Đơn đặt phòng', 'Khách hàng', 'Đối tác'],
  food: ['Nhà hàng', 'Món ăn', 'Đơn hàng', 'Tài xế'],
  crm: ['Khách hàng', 'Giao dịch', 'Nhân viên', 'Báo cáo'],
  helpdesk: ['Yêu cầu', 'Khách hàng', 'Nhân viên hỗ trợ', 'Kho kiến thức'],
  project: ['Dự án', 'Công việc', 'Thành viên', 'Báo cáo'],
  hr: ['Nhân viên', 'Phòng ban', 'Đơn nghỉ phép', 'Tuyển dụng'],
};
export const hasAdminPages = inputPath => Boolean(domains[basename(inputPath, '.json')]);

const identity = {
 english: ['english-people/online-lesson.webp', 'Mở lời dễ hơn mỗi ngày.', 'Nói Mỗi Ngày'],
 learn: ['classroom/classroom-01.webp', 'Học điều bạn cần, theo cách của bạn.', 'Quản lý khóa học và đồng hành cùng học viên.'],
 streaming: ['film-stills/tan-so-cuoi-cung.webp', 'Những câu chuyện đáng để dừng lại.', 'Quản lý thư viện phim và trải nghiệm của khán giả.'],
 cinema: ['film-stills/rap-hung.webp', 'Hẹn nhau ở buổi chiếu tiếp theo.', 'Một nơi cho lịch chiếu, vé và những bộ phim hay.'],
 music: ['music-art/headphones-night.webp', 'Âm nhạc cho từng khoảnh khắc.', 'Chăm chút thư viện âm nhạc và kết nối người nghe.'],
 'real-estate': ['hien-life/kitchen-balcony.webp', 'Mỗi căn nhà đều có một câu chuyện.', 'Theo dõi danh sách nhà và kết nối khách hàng.'],
 cars: ['va-life/interior-sport.webp', 'Bắt đầu từ cảm giác sau tay lái.', 'Quản lý dòng xe và những cuộc hẹn lái thử.'],
 gym: ['gym-class/strength-01.webp', 'Mỗi buổi tập đưa bạn tiến thêm.', 'Quản lý lớp tập, huấn luyện viên và hội viên.'],
 clinic: ['clinic-care/consult-1.webp', 'Chăm sóc bắt đầu từ sự lắng nghe.', 'Sắp xếp lịch khám và đồng hành cùng bệnh nhân.'],
 news: ['news-photos/saigon-riverside.webp', 'Những câu chuyện của thành phố.', 'Không gian dành cho biên tập và xuất bản.'],
 bank: ['bank-life/owner-02.webp', 'Đồng hành cùng những dự định.', 'Quản lý dịch vụ và hỗ trợ khách hàng mỗi ngày.'],
 expense: ['bank-life/couple-01.webp', 'Hiểu dòng tiền, vững vàng kế hoạch.', 'Theo dõi hoạt động và chăm sóc người dùng.'],
 shop: ['boutique/boutique-01.webp', 'Mỗi món hàng, một niềm vui nhỏ.', 'Quản lý gian hàng và những đơn hàng mỗi ngày.'],
 flight: ['travel-hero/hero-02.webp', 'Hành trình mới bắt đầu từ đây.', 'Quản lý chuyến bay và hỗ trợ hành khách.'],
 hotel: ['resort/resort-01.webp', 'Một nơi thật đẹp để nghỉ lại.', 'Chăm sóc chỗ nghỉ và những lượt đặt phòng.'],
 food: ['food-table/spread-03.webp', 'Món ngon gần hơn mỗi ngày.', 'Quản lý thực đơn, đơn hàng và đối tác.'],
 crm: ['learn-people/team-workshop.webp', 'Mỗi mối quan hệ đều đáng trân trọng.', 'Cùng đội ngũ chăm sóc khách hàng tốt hơn.'],
 helpdesk: ['learn-people/woman-notes.webp', 'Một câu trả lời đúng lúc tạo nên khác biệt.', 'Cùng giải quyết yêu cầu và hỗ trợ khách hàng.'],
 project: ['learn-people/team-workshop.webp', 'Công việc rõ ràng, đội ngũ cùng tiến.', 'Quản lý dự án và những việc quan trọng.'],
 hr: ['learn-people/presentation.webp', 'Con người là điều làm nên đội ngũ.', 'Một nơi để chăm sóc hành trình nhân viên.'],
};
const authStyles = {
  english: 'learning',
  streaming: 'cinematic', cinema: 'cinematic', music: 'cinematic',
  news: 'editorial', 'real-estate': 'editorial', hotel: 'editorial', clinic: 'editorial', cars: 'editorial',
  expense: 'dashboard', crm: 'dashboard', helpdesk: 'dashboard', project: 'dashboard', hr: 'dashboard',
};
const authCss = `
body.auth-page{background:#fff;color:#202b3a}.auth{min-height:100vh;display:grid;grid-template-columns:minmax(0,1fr) minmax(360px,46%);padding:18px;gap:clamp(32px,6vw,96px)}.auth-main{width:min(100%,420px);margin:auto;display:flex;flex-direction:column;min-height:calc(100vh - 36px);padding:22px 0}.auth-brand{display:inline-flex;align-items:center;gap:10px;font-size:18px;font-weight:750;letter-spacing:-.02em;color:var(--auth-accent)}.auth-brand svg{width:28px;height:28px;fill:currentColor;flex:none}.auth-brand svg .l2{opacity:.45}.auth-brand svg .knock{fill:#fff}.auth[data-layout="cinematic"] .auth-brand svg .knock{fill:#10191c}.auth-back{font-size:13px;color:#6b7582;margin-top:20px}.auth-form{margin:auto 0;padding:42px 0}.auth-form h1{font-size:clamp(28px,3vw,36px);letter-spacing:-.045em;line-height:1.15}.auth-form .intro{color:#687482;margin:10px 0 28px}.auth-form form{display:grid;gap:18px}.auth-form label{font-size:13px;color:#354254;gap:7px}.auth-form input{height:48px;border:1px solid #dce2e8;border-radius:8px;padding:0 14px;outline:none}.auth-form input:focus{border-color:var(--auth-accent);box-shadow:0 0 0 3px color-mix(in srgb,var(--auth-accent) 15%,transparent)}.auth-submit{height:48px;background:var(--auth-accent);color:var(--auth-on);font-weight:700}.auth-links{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;font-size:13px;margin-top:18px}.auth-links a{color:var(--auth-accent);font-weight:650}.auth-note{color:#7a8591;font-size:12px;line-height:1.6;margin-top:24px}.auth-foot{font-size:12px;color:#87919b}.auth-art{position:relative;overflow:hidden;border-radius:14px;min-height:620px;color:white;display:flex;align-items:end;background:#182a33}.auth-art img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.auth-art:after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgba(8,18,28,.84),rgba(8,18,28,.02) 75%)}.auth-story{position:relative;z-index:1;padding:clamp(28px,4vw,60px);max-width:520px}.auth-story span{font-size:12px;text-transform:uppercase;letter-spacing:.12em}.auth-story h2{font-size:clamp(26px,3vw,42px);line-height:1.14;letter-spacing:-.035em;margin:14px 0}.auth-story p{color:rgba(255,255,255,.82);max-width:390px}.auth-success{padding:16px;background:#edf7f1;color:#235c3c;border-radius:8px;margin-top:20px;font-size:14px}.auth[data-layout="editorial"] .auth-art{order:-1}.auth[data-layout="editorial"] .auth-story h2{font-family:Georgia,serif;font-weight:500;letter-spacing:-.02em}.auth[data-layout="cinematic"]{background:#10191c;color:#edf4f1}.auth[data-layout="cinematic"] .auth-main{color:#edf4f1}.auth[data-layout="cinematic"] .auth-form label{color:#d8e4df}.auth[data-layout="cinematic"] .intro,.auth[data-layout="cinematic"] .auth-back,.auth[data-layout="cinematic"] .auth-note,.auth[data-layout="cinematic"] .auth-foot{color:#a8b9b2}.auth[data-layout="cinematic"] input{background:#1b2a2c;border-color:#41504e;color:#fff}.auth[data-layout="cinematic"] .auth-brand,.auth[data-layout="cinematic"] .auth-links a{color:#a5e9d1}.auth[data-layout="dashboard"] .auth-art{min-height:0;border-radius:22px}.auth[data-layout="dashboard"]{background:#f5f8fb}.auth[data-layout="dashboard"] .auth-main{padding-inline:12px}@media(max-width:760px){.auth{display:flex;flex-direction:column-reverse;gap:0;padding:0}.auth-art,.auth[data-layout="dashboard"] .auth-art{min-height:220px;border-radius:0}.auth[data-layout="editorial"] .auth-art{order:0}.auth-art:after{background:linear-gradient(0deg,rgba(8,18,28,.78),transparent)}.auth-story{padding:24px}.auth-story h2{font-size:25px;margin:8px 0}.auth-story p{font-size:13px}.auth-main{min-height:auto;width:100%;padding:24px}.auth-form{padding:36px 0}.auth-form h1{font-size:28px}.auth-foot{padding-bottom:12px}}
/* The photograph sets the scene while a solid form surface keeps labels legible. */
.auth { position:relative; isolation:isolate; display:flex; justify-content:flex-start; align-items:center; gap:0; padding:clamp(20px,4vw,64px); overflow:hidden; background:#152328; }
.auth-art,.auth[data-layout="dashboard"] .auth-art { position:absolute; inset:0; z-index:-2; min-height:0; border-radius:0; display:block; background:#152328; }
.auth-art img { }
.auth-art:after { background:linear-gradient(90deg,rgba(7,19,28,.68),rgba(7,19,28,.20) 54%,rgba(7,19,28,.46)); }
.auth-main,.auth[data-layout="dashboard"] .auth-main,.auth[data-layout="cinematic"] .auth-main { margin:0; min-height:0; width:min(100%,448px); padding:clamp(26px,3vw,42px); background:rgba(255,255,255,.96); color:#172536; border:1px solid rgba(255,255,255,.6); border-radius:14px; box-shadow:0 24px 80px rgba(5,17,27,.24); backdrop-filter:blur(18px); }
.auth-form { margin:0; padding:34px 0 28px; }
.auth-form h1 { font-size:clamp(29px,2.7vw,38px); }
.auth-brand { color:var(--auth-accent)!important; }
.auth[data-layout="cinematic"] .auth-form label { color:#354254; }
.auth[data-layout="cinematic"] input { background:white; border-color:#dce2e8; color:#202b3a; }
.auth[data-layout="cinematic"] .intro,.auth[data-layout="cinematic"] .auth-back,.auth[data-layout="cinematic"] .auth-note,.auth[data-layout="cinematic"] .auth-foot { color:#687482; }
.auth[data-layout="cinematic"] .auth-links a { color:var(--auth-accent); }
.auth[data-layout="cinematic"] .auth-brand svg .knock { fill:#fff; }
.auth-story { position:absolute; right:clamp(36px,7vw,110px); bottom:clamp(48px,8vw,110px); padding:0; max-width:480px; text-shadow:0 2px 22px rgba(0,0,0,.35); }
.auth-story h2 { font-size:clamp(32px,4vw,56px); }
.auth[data-layout="editorial"] { justify-content:flex-end; }
.auth[data-layout="editorial"] .auth-art { order:0; }
.auth[data-layout="editorial"] .auth-story { right:auto; left:clamp(36px,7vw,110px); }
.auth[data-layout="editorial"] .auth-art:after { background:linear-gradient(270deg,rgba(7,19,28,.66),rgba(7,19,28,.18) 54%,rgba(7,19,28,.45)); }
.auth[data-layout="cinematic"] .auth-art:after { background:linear-gradient(90deg,rgba(4,13,19,.82),rgba(4,13,19,.3) 62%,rgba(4,13,19,.56)); }
.auth-submit { transition:transform .2s ease,filter .2s ease,box-shadow .2s ease; }
.auth-submit:hover { filter:brightness(1.08); transform:translateY(-2px); box-shadow:0 8px 20px color-mix(in srgb,var(--auth-accent) 28%,transparent); }
@media (prefers-reduced-motion:reduce) { .auth-submit { transition:none; } }
.auth[data-layout="learning"] .auth-main { background:#f9f4eb; color:#27203e; border:1px solid #e9dfce; border-radius:.8rem; box-shadow:0 20px 60px #1b122766; }
.auth[data-layout="learning"] .auth-art img { object-position:70% 45%; }
.auth[data-layout="learning"] .auth-art:after { background:linear-gradient(90deg,#231733ad,transparent 65%),linear-gradient(0deg,#231733ca,transparent 70%); }
.auth[data-layout="learning"] .auth-story span { display:none; }
.auth[data-layout="learning"] .auth-story p { margin-top:1rem; }
.auth[data-layout="learning"] .auth-story h2 { max-width:11ch; }
@media(max-width:760px) {
  .auth,.auth[data-layout="editorial"] { display:flex; flex-direction:column; justify-content:flex-start; align-items:stretch; min-height:100vh; padding:0 16px 24px; overflow:visible; }
  .auth-art,.auth[data-layout="dashboard"] .auth-art,.auth[data-layout="editorial"] .auth-art { position:relative; inset:auto; order:-1; margin:0 -16px; min-height:250px; border-radius:0; z-index:0; }
  .auth-art:after,.auth[data-layout="editorial"] .auth-art:after,.auth[data-layout="cinematic"] .auth-art:after { background:linear-gradient(0deg,rgba(7,19,28,.85),rgba(7,19,28,.08)); }
  .auth-story,.auth[data-layout="editorial"] .auth-story { left:24px; right:24px; bottom:38px; padding:0; }
  .auth-story h2 { font-size:27px; margin:8px 0; }
  .auth-main,.auth[data-layout="dashboard"] .auth-main,.auth[data-layout="cinematic"] .auth-main { z-index:1; width:100%; margin:-16px 0 0; padding:26px 24px; border-radius:14px; }
  .auth-form { padding:30px 0 22px; }
}

`;

const escape = value => String(value).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const css = `
*{box-sizing:border-box}body{margin:0;background:#f3f6fa;color:#17243a;font:15px/1.5 system-ui,sans-serif}a{color:inherit;text-decoration:none}button,input{font:inherit}button,.button{border:0;border-radius:9px;background:#2255ce;color:white;padding:11px 16px;cursor:pointer}input{width:100%;padding:11px 12px;border:1px solid #cbd5e1;border-radius:8px;background:white}label{display:grid;gap:6px;font-weight:600}small,.muted{color:#64748b}h1,h2,p{margin:0}h1{font-size:27px;letter-spacing:-.03em}h2{font-size:17px} .login{min-height:100vh;display:grid;place-items:center;padding:24px;background:radial-gradient(circle at 20% 10%,#d9e9ff,transparent 45%),#f4f7fb}.login-card{width:min(100%,440px);background:white;padding:36px;border:1px solid #e2e8f0;border-radius:18px;box-shadow:0 18px 50px #152f5812}.brand{display:flex;align-items:center;gap:10px;font-weight:750;font-size:18px}.mark{display:grid;place-items:center;width:36px;height:36px;border-radius:10px;background:#2255ce;color:white}.login form{display:grid;gap:17px;margin:26px 0}.login .intro{margin-top:30px}.login .intro p{margin-top:8px}.shell{display:grid;grid-template-columns:240px minmax(0,1fr);min-height:100vh}.side{min-width:0;background:#14233d;color:#d5e1f4;padding:24px 16px}.side .brand{padding:0 10px;color:white}.side nav{display:grid;gap:4px;margin-top:32px}.side nav a{padding:10px 12px;border-radius:8px}.side nav a[aria-current],.side nav a:hover{background:#304767;color:white}.side .back{display:block;margin:36px 12px;color:#b9c9de}.main{min-width:0}.top{height:70px;background:white;border-bottom:1px solid #e3eaf2;display:flex;align-items:center;justify-content:space-between;padding:0 32px;gap:12px}.content{padding:32px;max-width:1500px;margin:auto}.heading{display:flex;justify-content:space-between;align-items:end;gap:16px;margin-bottom:24px}.heading p{margin-top:6px}.metrics{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}.card{min-width:0;background:white;border:1px solid #e2e8f0;border-radius:12px;padding:20px}.metric b{display:block;font-size:26px;margin:10px 0 2px}.grid{display:grid;grid-template-columns:minmax(0,2fr) minmax(250px,1fr);gap:16px;margin-top:18px}.panel-head{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:16px}.table-wrap{overflow:auto}table{border-collapse:collapse;width:100%;min-width:580px;text-align:left}th,td{padding:13px 10px;border-bottom:1px solid #edf1f6}th{font-size:12px;color:#64748b;text-transform:uppercase}td small{display:block}.tag{padding:4px 9px;border-radius:999px;background:#e7f7ed;color:#16713d;font-size:12px}.activity{display:grid;gap:17px}.activity div{border-bottom:1px solid #edf1f6;padding-bottom:13px}.activity small{display:block}.actions{display:flex;gap:10px;flex-wrap:wrap}.notice{margin-top:14px;color:#64748b;font-size:13px}@media(max-width:800px){.shell{grid-template-columns:1fr}.side{padding:14px}.side nav{display:flex;overflow:auto;margin-top:14px}.side nav a{white-space:nowrap}.side .back{margin:14px 10px 0}.top{padding:0 16px}.content{padding:20px 16px}.metrics{grid-template-columns:repeat(2,minmax(0,1fr))}.grid{grid-template-columns:1fr}.heading{align-items:start;flex-direction:column}}`;
const learningAdminCss = `
.shell[data-kit="english"] { background:#f9f4eb; color:#27203e; }
[data-kit="english"] .side { background:#302347; color:#efe6ff; }
[data-kit="english"] .side nav a[aria-current], [data-kit="english"] .side nav a:hover { background:#52406d; }
[data-kit="english"] .brand small { color:#e1d5f0; }
.learning-mark { width:1.7rem; flex:none; fill:#e4d0ff; }
.learning-mark .l2 { opacity:.55; }
[data-kit="english"] .button { background:#663abd; }
[data-kit="english"] .metric { border-radius:.5rem; border-top:3px solid #ddc8f5; }
`;
const wrap = (title, body) => `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(title)}</title><style>${css}${body.includes('data-kit="english"') ? learningAdminCss : ''}</style></head><body>${body}</body></html>`;

export async function writeAdminPages(inputPath, out, config) {
  const key = basename(inputPath, '.json');
  const items = domains[key];
  if (!items) return;
  const app = config.screens[0].data.app;
  const mark = key === 'english'
    ? `<svg class="learning-mark" viewBox="0 0 32 32" aria-hidden="true">${logoMarks.speech}</svg>`
    : `<span class="mark">${escape(app.slice(0,1))}</span>`;
  const brand = `<a class="brand" href="admin.html">${mark}${escape(app)} <small>Quản trị</small></a>`;
  const nav = ['Tổng quan', ...items];
  const navLink = (label, index, current) => `<a href="${index ? `admin-${index}.html` : 'admin.html'}"${current === index ? ' aria-current="page"' : ''}>${escape(label)}</a>`;
  const [photo, headline, caption] = identity[key];
  const source = fileURLToPath(new URL('./public/photos/' + photo, import.meta.url));
  await mkdir(join(out, 'assets', 'auth'), { recursive: true });
  await cp(source, join(out, 'assets', 'auth', 'cover.webp'));
  const palette = resolvePalette(config.theme, config.palette, config.mode ?? 'light');
  const accent = palette.accent;
  const onAccent = palette['on-accent'];
  const authPage = (mode) => {
    const register = mode === 'register';
    const reset = mode === 'forgot-password';
    const title = register ? 'Tạo tài khoản' : reset ? 'Khôi phục mật khẩu' : 'Đăng nhập';
    const intro = register ? 'Tạo tài khoản để bắt đầu sử dụng không gian quản trị.' : reset ? 'Nhập email của bạn để nhận hướng dẫn khôi phục.' : 'Chào mừng bạn trở lại. Đăng nhập để tiếp tục.';
    const fields = `${register ? '<label>Họ và tên<input name="name" autocomplete="name" placeholder="Tên của bạn" required></label>' : ''}<label>Email<input type="email" name="email" placeholder="ban@congty.vn" autocomplete="email" required></label>${reset ? '' : `<label>Mật khẩu<input type="password" name="password" placeholder="Nhập mật khẩu" autocomplete="${register ? 'new-password' : 'current-password'}" minlength="8" required></label>`}`;
    const links = reset ? '<a href="login.html">← Trở lại đăng nhập</a>' : register ? '<span>Đã có tài khoản? <a href="login.html">Đăng nhập</a></span>' : '<a href="forgot-password.html">Quên mật khẩu?</a><span>Chưa có tài khoản? <a href="register.html">Đăng ký</a></span>';
    const submit = reset ? "event.preventDefault();document.getElementById('sent').hidden=false" : "event.preventDefault();location.href='admin.html'";
    const body = `<main class="auth" data-layout="${authStyles[key] ?? 'classic'}" style="--auth-accent:${escape(accent)};--auth-on:${escape(onAccent)}"><section class="auth-main"><a class="auth-brand" href="${escape(config.screens[0].id)}.html"><svg viewBox="0 0 32 32" aria-hidden="true">${logoMarks[config.workspace?.logo?.mark] ?? logoMarks.cloud}</svg><span>${escape(app)}</span></a><a class="auth-back" href="${escape(config.screens[0].id)}.html">← Về trang chủ</a><div class="auth-form"><h1>${title}</h1><p class="intro">${intro}</p><form onsubmit="${submit}">${fields}<button class="auth-submit" type="submit">${reset ? 'Gửi hướng dẫn' : title}</button></form><div id="sent" class="auth-success" hidden>Đây là giao diện mẫu. Chưa có email nào được gửi.</div><div class="auth-links">${links}</div><p class="auth-note">Giao diện mẫu dành cho khu quản trị. Dữ liệu nhập không được lưu hoặc xác thực.</p></div><footer class="auth-foot">© ${escape(app)} · Không gian quản trị</footer></section><aside class="auth-art"><img src="assets/auth/cover.webp" alt=""><div class="auth-story"><span>${escape(app)}</span><h2>${escape(headline)}</h2><p>${escape(caption)}</p></div></aside></main>`;
    return wrap(title+' · '+app, body).replace('<body>', '<body class="auth-page">').replace('</style>', authCss + '</style>');
  };
  for (const mode of ['login', 'register', 'forgot-password']) {
    await writeFile(join(out, mode + '.html'), authPage(mode));
  }
  for (let index = 0; index < nav.length; index++) {
    const title = nav[index];
    const subject = items[index ? index - 1 : 0];
    const metrics = [[items[0], '1.248', 'Đang theo dõi'], [items[1], '86', 'Đang hoạt động'], [items[2], '32', 'Cập nhật gần đây'], [items[3], '18', 'Cần xử lý']];
    const rows = Array.from({length:5}, (_, i) => `<tr><td><b>${escape(subject)} #${String(241-i).padStart(4,'0')}</b><small>Cập nhật bởi nhóm vận hành</small></td><td>${['Nguyễn Minh An','Trần Thu Hà','Lê Hoàng Nam','Phạm Gia Linh','Vũ Mai Anh'][i]}</td><td>${['29/11/2026','28/11/2026','27/11/2026','26/11/2026','25/11/2026'][i]}</td><td><span class="tag">${i === 2 ? 'Đang xử lý' : 'Đang hoạt động'}</span></td></tr>`).join('');
    const body = `<div class="shell"${key === 'english' ? ' data-kit="english"' : ''}><aside class="side">${brand}<nav aria-label="Quản trị">${nav.map((n,i)=>navLink(n,i,index)).join('')}</nav><a class="back" href="${escape(config.screens[0].id)}.html">← Trang khách hàng</a></aside><main class="main"><header class="top"><b>Không gian quản trị</b><div class="actions"><span>Quản trị viên</span><a href="login.html">Đăng xuất</a></div></header><div class="content"><div class="heading"><div><h1>${escape(title)}</h1><p class="muted">${index ? `Theo dõi và quản lý ${escape(subject.toLowerCase())}.` : `Tình hình hoạt động của ${escape(app)} trong tháng này.`}</p></div><a class="button" href="${index ? 'admin.html' : 'admin-1.html'}">${index ? 'Xem tổng quan' : 'Xem '+escape(items[0].toLowerCase())}</a></div>${index ? '' : `<div class="metrics">${metrics.map(([name,n,desc])=>`<article class="card metric"><small>${escape(name)}</small><b>${n}</b><small>${desc}</small></article>`).join('')}</div>`}<div class="grid"><section class="card"><div class="panel-head"><h2>${escape(subject)} gần đây</h2><small>5 mục gần nhất</small></div><div class="table-wrap"><table><thead><tr><th>Mục</th><th>Phụ trách</th><th>Ngày cập nhật</th><th>Trạng thái</th></tr></thead><tbody>${rows}</tbody></table></div></section><section class="card"><div class="panel-head"><h2>Hoạt động gần đây</h2></div><div class="activity"><div><b>Đã cập nhật ${escape(items[0].toLowerCase())}</b><small>Hôm nay · 09:30</small></div><div><b>Đã rà soát ${escape(items[1].toLowerCase())}</b><small>Hôm qua · 16:20</small></div><div><b>Đã tạo báo cáo tháng</b><small>27/11/2026 · 10:15</small></div></div><p class="notice">Dữ liệu minh họa cho giao diện.</p></section></div></div></main></div>`;
    await writeFile(join(out, index ? `admin-${index}.html` : 'admin.html'), wrap(title+' · '+app, body));
  }
}
