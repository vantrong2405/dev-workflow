// Looks: CSS-only variations over the same dense dashboard markup (workspace.style = dense).
// Switching a look never changes the HTML, so a kit can offer a live look selector.
// `theme` and `mode` are the pairing the look was designed with; any theme works with any look.
export const looks = {
  classic: { title: 'Classic', summary: 'Gốc: thẻ viền mảnh, bóng nhẹ, chip icon, mục menu tô kín', theme: 'fin-rose', mode: 'light', font: 'Inter' },
  soft: { title: 'Soft', summary: 'Bo lớn, không viền, bóng mềm, nền phủ nhẹ, nút viên thuốc', theme: 'fin-violet', mode: 'light', font: 'Plus Jakarta Sans' },
  glass: { title: 'Glass', summary: 'Kính mờ trên nền gradient, viền sáng, sidebar trong suốt', theme: 'fin-indigo', mode: 'light', font: 'Inter' },
  flat: { title: 'Flat', summary: 'Viền rõ, không bóng, góc vuông vừa, số dạng bảng, hàng kẻ sọc', theme: 'fin-slate', mode: 'light', font: 'Roboto' },
  neon: { title: 'Neon', summary: 'Tối, viền phát sáng màu chính, nút gradient, lưới nền mờ', theme: 'fin-emerald', mode: 'dark', font: 'Inter' },
  editorial: { title: 'Editorial', summary: 'Tiêu đề chữ có chân, nền giấy ấm, đường kẻ mảnh, ít khối màu', theme: 'fin-orange', mode: 'light', font: 'Inter' },
};
export const lookNames = Object.keys(looks);
// Fonts a look needs besides the kit font. The exporter copies them next to the pages.
export const lookFonts = { editorial: 'Merriweather' };
