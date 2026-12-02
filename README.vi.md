<img alt="ak" src="./assets/logo/logo-light.svg" width="200">

# ak

[English](README.md) · **Tiếng Việt** · [日本語](README.ja.md)

AK giúp bạn giao việc cho coding agent và nhận lại thay đổi kèm bằng chứng kiểm tra. Dùng `/ak` cho công việc hằng ngày hoặc `/ak:vibe` khi cần thiết kế giao diện.

## 1. Cài AK

Chuẩn bị Git, Bash và Python 3. Với Codex, chạy trong terminal:

```bash
git clone --branch develop https://github.com/vantrong2405/dev-workflow.git ak
cd ak
bash install.sh --codex
```

Nếu dùng Claude Code, Cursor hoặc Antigravity, thay `--codex` bằng `--claude`, `--cursor` hoặc `--agy`. Giữ thư mục `ak` ở vị trí đã cài vì bản cài toàn cục dùng liên kết tới đó. [Cách cài khác và cập nhật](docs/INSTALL.md)

## 2. Mở dự án và giao việc

Mở **repo sản phẩm** trong agent và bắt đầu phiên mới. Nhập yêu cầu trong chat. Nếu host dùng danh sách skill, chọn `start` của AK rồi nhập phần mô tả.

```text
/ak Sửa export CSV để giữ bộ lọc đang chọn. Kiểm tra bằng một ví dụ có bộ lọc.
```

AK tự chọn mức kiểm tra. Dùng `--quick` cho sửa nhỏ, `--standard` khi cần worklog hoặc `--strict` khi cần kiểm tra chặt và reviewer độc lập. Task P0 và chuẩn bị phát hành dùng Strict.

## 3. Nếu làm UI, chọn mẫu trong Visualize

Mở `docs/visualize.html` trong trình duyệt từ thư mục AK vừa clone. Chọn một bộ giao diện rồi bấm vào màn hình cần tham khảo. Ví dụ, chọn **Hỗ Trợ Nhanh → Hộp thư**. Nếu dự án đã có giao diện, có thể yêu cầu giữ theme hiện tại và bỏ qua việc chọn mẫu. [Visualize](docs/visualize.html)

Trở lại chat của dự án. Nêu màn tham khảo, thay đổi cần thấy và đầu ra mong muốn:

```text
/ak:vibe Dùng màn Hộp thư của bộ Hỗ Trợ Nhanh. Thiết kế trạng thái khi bộ lọc không có ticket, có nút Xóa bộ lọc. Chỉ cần mockup.
```

## 4. Duyệt và nhận kết quả

Với task thiết kế, xem mockup và phản hồi cụ thể, ví dụ “Giữ bố cục, đổi nút thành Xóa tất cả bộ lọc”. Khi đúng ý, xác nhận phiên bản ảnh. Nếu muốn triển khai, yêu cầu build và duyệt kế hoạch; khi bàn giao, xem diff và kết quả kiểm tra trên app. [Luồng Vibe](docs/vibe.html) · [Hướng dẫn dùng AK](docs/USER-GUIDE.vi.md)

## 5. Dự án mới? Viết bộ tài liệu BA trước (tùy chọn)

Trước khi code, chép `templates/docs/` vào repo sản phẩm thành thư mục `.docs/`. Đây là bộ 12 tài liệu phân tích nghiệp vụ dạng HTML, từ điều lệ dự án, yêu cầu đến phác thảo màn hình, kèm sổ đăng ký yêu cầu và nhật ký quyết định. Mỗi mục có hướng dẫn viết và ví dụ mẫu. Mở thư mục qua máy chủ web, vào `index.html` và làm theo checklist **Khi sao chép**.

```bash
cp -R ak/templates/docs your-product/.docs
cd your-product/.docs && python3 -m http.server 8000   # mở http://localhost:8000
```

[Catalog lệnh](docs/catalog.html) · [Benchmark 10 task](docs/pilot/README.md) · [Cấu trúc repo](STRUCTURE.md) · [Giấy phép MIT](LICENSE)
