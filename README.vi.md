<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/logo/logo-dark.svg">
    <img alt="ak" src="./assets/logo/logo-light.svg" width="180">
  </picture>
</p>

<h3 align="center">Một lệnh từ yêu cầu đến bàn giao đã kiểm chứng</h3>

<p align="center">
  <a href="README.md">English</a> · <b>Tiếng Việt</b> · <a href="README.ja.md">日本語</a>
</p>

<p align="center">
  <img alt="Claude Code" src="https://img.shields.io/badge/Claude_Code-supported-c2410c">
  <img alt="Codex" src="https://img.shields.io/badge/Codex-supported-c2410c">
  <img alt="Cursor" src="https://img.shields.io/badge/Cursor-supported-c2410c">
  <img alt="Antigravity" src="https://img.shields.io/badge/Antigravity-supported-c2410c">
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-57534e"></a>
</p>

---

| Lệnh | Bạn nhận được |
|---|---|
| `/ak` | Giao việc cho agent; nhận thay đổi kèm bằng chứng kiểm tra. |
| `/ak:vibe` | Thiết kế hoặc làm UI từ một màn mẫu, duyệt mockup trước khi code. |
| `templates/docs` | Bộ tài liệu BA viết trước khi code: điều lệ, yêu cầu, màn hình, quyết định. |

<p align="center">
  <img src="docs/ak-workflow.gif" alt="Luồng ak: hiểu việc, redteam, sửa code, kiểm chứng, bàn giao" width="380">
</p>

## 1. Cài AK

Cần có Git, Bash và Python 3. Với Codex, chạy:

```bash
git clone --branch develop https://github.com/vantrong2405/dev-workflow.git ak
cd ak
bash install.sh --codex
```

Với Claude Code, Cursor hoặc Antigravity, thay `--codex` bằng `--claude`, `--cursor` hoặc `--agy`. Giữ nguyên thư mục clone vì bản cài toàn cục liên kết tới đó. → [Cài đặt và cập nhật](docs/INSTALL.md)

Muốn cài riêng vào một dự án thì chạy lệnh này ở gốc dự án, không cần giữ thư mục clone:

```bash
curl -fsSL https://raw.githubusercontent.com/vantrong2405/dev-workflow/develop/get.sh | bash
```

## 2. Mở dự án và giao việc

Mở **repo sản phẩm** trong agent và bắt đầu phiên mới. Nhập yêu cầu trong chat. Nếu host dùng danh sách skill, chọn `start` của AK rồi nhập phần mô tả.

```text
/ak Sửa export CSV để giữ bộ lọc đang chọn. Kiểm tra bằng một ví dụ có bộ lọc.
```

AK tự chọn mức kiểm tra. Dùng `--quick` cho sửa nhỏ, `--standard` khi cần worklog hoặc `--strict` khi cần kiểm tra chặt và reviewer độc lập. Task P0 và chuẩn bị phát hành dùng Strict.

## 3. Nếu làm UI, chọn mẫu trong Visualize

Mở `docs/visualize.html` trong trình duyệt từ thư mục AK vừa clone. Chọn một bộ giao diện rồi bấm vào màn hình cần tham khảo, ví dụ **Hỗ Trợ Nhanh → Hộp thư**. Nếu dự án đã có giao diện, có thể yêu cầu giữ theme hiện tại và bỏ qua việc chọn mẫu.

<table>
  <tr>
    <td width="50%"><a href="docs/visualize.html"><img src="assets/readme/visualize.jpg" alt="Thư viện Visualize với 20 bộ giao diện"></a></td>
    <td width="50%"><img src="docs/vibe-previews/kits/helpdesk/hd-inbox.webp" alt="Màn Hộp thư của bộ Hỗ Trợ Nhanh"></td>
  </tr>
  <tr>
    <td align="center"><sub>Thư viện Visualize · 20 bộ giao diện</sub></td>
    <td align="center"><sub>Màn mẫu: Hỗ Trợ Nhanh → Hộp thư</sub></td>
  </tr>
</table>

Trở lại chat của dự án. Nêu màn tham khảo, thay đổi cần thấy và đầu ra mong muốn:

```text
/ak:vibe Dùng màn Hộp thư của bộ Hỗ Trợ Nhanh. Thiết kế trạng thái khi bộ lọc không có ticket, có nút Xóa bộ lọc. Chỉ cần mockup.
```

## 4. Duyệt và nhận kết quả

Với task thiết kế, xem mockup và phản hồi cụ thể, ví dụ “Giữ bố cục, đổi nút thành Xóa tất cả bộ lọc”. Khi đúng ý, xác nhận phiên bản ảnh. Nếu muốn triển khai, yêu cầu build và duyệt kế hoạch; khi bàn giao, xem diff và kết quả kiểm tra trên app. → [Luồng Vibe](docs/vibe.html) · [Hướng dẫn dùng AK](docs/USER-GUIDE.vi.md)

## 5. Dự án mới? Viết bộ tài liệu BA trước <sub>(tùy chọn)</sub>

Trước khi code, chép `templates/docs/` vào repo sản phẩm thành thư mục `.docs/`. Đây là bộ 12 tài liệu phân tích nghiệp vụ dạng HTML, từ điều lệ dự án, yêu cầu đến phác thảo màn hình, kèm sổ đăng ký yêu cầu và nhật ký quyết định. Mỗi mục có hướng dẫn viết và ví dụ mẫu; mọi mã đều bấm được để tới nơi định nghĩa.

<table>
  <tr>
    <td width="50%"><img src="assets/readme/ba-docs-index.jpg" alt="Trang tổng quan bộ tài liệu BA"></td>
    <td width="50%"><img src="assets/readme/ba-docs-wireframes.jpg" alt="Trang phác thảo màn hình có đánh số chú thích"></td>
  </tr>
  <tr>
    <td align="center"><sub>Tổng quan: 12 tài liệu theo 5 giai đoạn</sub></td>
    <td align="center"><sub>Phác thảo màn hình có chú thích và trạng thái màn</sub></td>
  </tr>
</table>

```bash
cp -R ak/templates/docs your-product/.docs
cd your-product/.docs && python3 -m http.server 8000   # mở http://localhost:8000
```

Sau đó làm theo checklist **Khi sao chép** ở `index.html`. Khi có `.docs/`, `/ak` và `/ak:vibe` đọc sổ đăng ký yêu cầu trước và trích mã `BR-`, `FR-`, `UC-`, `US-` vào spec và plan; với app mới chưa có `.docs/`, `/ak:vibe` sẽ hỏi có chép bộ này không.

---

<p align="center">
  <a href="docs/catalog.html">Catalog lệnh</a> ·
  <a href="docs/pilot/README.md">Benchmark 10 task</a> ·
  <a href="STRUCTURE.md">Cấu trúc repo</a> ·
  <a href="LICENSE">Giấy phép MIT</a>
</p>
