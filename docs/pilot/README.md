# Benchmark Quick trên 10 task bảo trì AK

Mỗi task được chạy hai lần từ cùng nội dung của commit gốc. Codex thông thường nhận yêu cầu trực tiếp. Codex với AK nhận cùng yêu cầu và đường dẫn đến skill để chạy `/ak --quick`. Mỗi lượt có checkout và hội thoại mới. Hai cách chạy luân phiên đi trước. Mẫu lấy từ lịch sử AK, gồm sửa tài liệu, cấu hình CI, installer, test và fixture.

| Tổng trên 10 task | Codex thường | AK Quick |
|---|---:|---:|
| Thời gian đến khi bàn giao, giây | 560 | 610 |
| Token đầu vào + đầu ra | 1.855.333 | 2.072.568 |
| Trong đó token đầu vào được cache | 1.669.760 | 1.821.568 |
| Can thiệp vào yêu cầu sau khi bắt đầu | 0 | 0 |
| Lỗi tìm thấy khi đối chiếu diff với yêu cầu | 1 | 0 |
| Task cần sửa lại theo review | 1/10 | 0/10 |

Quick tốn thêm 217.235 token (+11,7%) và 50 giây (+8,9%). Tổng token đã bao gồm phần đọc từ cache và không thể dùng trực tiếp làm chi phí tiền. Mỗi cách chỉ chạy một lần trên mỗi task. Mẫu nhỏ này chưa đo hiệu quả trên Rails, business logic phức tạp, Standard hoặc Strict.

**Đánh giá diff.** Ở task `badges`, baseline sửa hai liên kết hỏng thành anchor đi đến heading bản địa trong README. Yêu cầu là mở hướng dẫn cài đặt. Quick trỏ cả hai đến `docs/INSTALL.md`. Đây là một lỗi cùng nguyên nhân, trên một task. Với chín task còn lại, đối chiếu từng diff với yêu cầu và nội dung ở commit gốc không thấy điểm nào cần sửa lại. Đây là đánh giá của người thực hiện pilot sau khi chạy, có biết chế độ của từng lượt.

**Lỗi chọn mode.** Ở task `ci-permissions`, AK tạo diff đúng nhưng xử lý thay đổi quyền token CI bằng Quick. Chính sách P0 yêu cầu Strict và G3 trước khi sửa. Đây là một lỗi tuân thủ quy trình ngoài cột lỗi sản phẩm trong bảng. Sau pilot, entry point kiểm tra P0 trước Quick và nêu rõ quyền token CI, kể cả khi giảm quyền. Hướng dẫn Standard/Strict được chuyển sang tài liệu chỉ đọc khi cần. Phần agent phải mở để chọn Quick giảm từ 7.519 xuống 2.071 byte. Số token và thời gian trong bảng đo phiên bản trước hai thay đổi này.

**Chạy lại sau khi sửa.** Với cùng hai đề bài và commit gốc, Quick sửa đúng hai liên kết badge và chạy kiểm tra trước/sau. Với thay đổi quyền CI, agent tự chuyển sang Strict, phát hiện bốn checkout cần sửa và dừng ở G3 để lấy xác nhận của người dùng và PM. Diff của lượt đó rỗng. Hai lượt này kiểm tra cách chọn mode, được ghi riêng với benchmark 10 cặp. [Kết quả chạy lại](routing-followup.json)

**Cách đo.** Dùng Codex CLI 0.172.0 với `--ignore-user-config --ephemeral --json -s workspace-write`, cùng mặc định model/effort của CLI. Không ghim phiên bản model phía máy chủ. Thời gian lấy từ đồng hồ monotonic quanh lệnh Codex, làm tròn từng lượt đến giây, không gồm tạo checkout và review hậu kiểm. Token lấy từ sự kiện `turn.completed`. Một lần gọi bị từ chối vì hết credit trước khi agent bắt đầu làm task. Lần đó không trả usage và được ghi riêng, sau đó chạy lại cùng task và mode.

**Phạm vi bằng chứng.** Mỗi bản Quick đều đọc cùng một bản start skill, SHA-256 `cf5ee5a7ee18e2307771ea15f6d62d1d2d45accf5b79a2dc618d9af63fb8298f`. Hai file ở task `fixture-language` bị ignore khi tạo Git repo tạm trong lần đo này. Diff cho hai file được khôi phục bằng cách so sánh trực tiếp nội dung cuối với blob ở commit gốc. Runner đi kèm dùng force-add khi tạo snapshot để giữ đủ file của archive.

- [Đề bài và commit lịch sử](quick-tasks.json)
- [Thời gian, token, kết quả review theo từng lượt](quick-paired.csv)
- [Usage do CLI trả về, thời gian thô và diff cho 20 lượt](quick-evidence.json)

Tính lại bảng bằng `bash bin/pilot-score.sh --compare docs/pilot/quick-paired.csv`. Để chạy một pilot mới với tài khoản Codex đã đăng nhập, dùng `python3 docs/pilot/replay.py /path/to/pilot-output` trong checkout có đầy đủ lịch sử Git. Lệnh thực hiện 20 phiên Codex, lưu từng transcript, checkout và diff. Chạy lại với cùng thư mục sẽ bỏ qua những lượt đã có kết quả.

**Vibe và Standard.** Cùng runner, đổi bộ task và lệnh gọi skill. Chưa có số liệu: lần chạy thử đầu tiên dừng vì tài khoản Codex hết credit trước khi agent bắt đầu.

```bash
python3 docs/pilot/replay.py /path/to/vibe-out --tasks vibe-tasks.json --skill skills/vibe/SKILL.md --invoke "Use /ak:vibe following {skill}."
python3 docs/pilot/replay.py /path/to/std-out --tasks standard-tasks.json --invoke "Use /ak --standard following {skill}."
```

Task Vibe chạy trong project rỗng (không có `parent_of`) và đo thời gian, token đến khi có ảnh mockup. Thêm `--only <task>` để chạy một task.
