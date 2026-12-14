# Linh Khê Online

Đây là thư mục gốc của game Web tu tiên 2D nhiều người chơi. Đọc [README](README.md) để chạy dự án, [kiến trúc](KIEN-TRUC.md) để tìm đúng lớp code và [kế hoạch](KE-HOACH.md) để biết phạm vi bản hiện tại.

## Lộ trình chung của đội

Từ 14/12/2026, cả đội dùng [thiết kế Tu Tiên 2D](docs/Tu_Tien_2D_Agent.md) làm định hướng sản phẩm. Trước khi phát triển, đọc tài liệu, xem [ảnh hiện trạng](docs/images/hien-trang.webp) và [ảnh mục tiêu](docs/images/thiet-ke.png), rồi tra [mốc đang làm, phần còn thiếu và phân công](docs/ba/LO-TRINH-PHAT-TRIEN.md). Dùng các tệp đã giải nén trong `docs/` làm nguồn chung.

- Khi chủ dự án chưa giao ưu tiên khác, đi theo mục 16 từ **UI-01 → P0a → P0b → P0c → P1 → P2 → P3**. Dùng các hồ sơ BA cũ để tra cứu chi tiết. Khi có khác biệt về thứ tự, theo lộ trình mới.
- Chọn đúng mốc cho việc được giao. UI-01 chỉ đổi bảng Nhân vật theo mục 2–5, giữ luật chơi, API và hồ sơ lưu. Các lệnh mẫu, số cân bằng và ảnh minh họa chỉ dùng để đối chiếu. Kiểm tra dữ liệu thật trước khi thêm chỉ số, ô đồ, tên gọi hay điều kiện mở khóa.
- Khi bàn giao, cập nhật mốc trong hồ sơ lộ trình, kèm bằng chứng đã kiểm, phần còn thiếu và việc tiếp theo. Phân biệt phần có trong mã, phần đã chơi thử và phần mới đề xuất.

## Quy tắc phát triển

Khi làm nội dung, kỹ năng, bản đồ hoặc hình ảnh, áp dụng [quy tắc bám nguyên tác](QUY-TAC-NGUYEN-TAC.md). Hồ sơ ghi nguồn, chi tiết giữ từ truyện và phần chuyển thể.

Khi mở rộng Phàm giới, dùng mốc tối thiểu 260 giờ chơi chủ động cho một nhân vật, một phái và đường solo. Định cỡ nội dung và đo thời lượng theo [kế hoạch Phàm giới một năm](docs/ba/PHAM-GIOI-MOT-NAM.md).

Linh Khê hướng tới 1.000 người chơi đồng thời. Thiết kế nhiệm vụ ngắn và chỉ rõ việc cần làm. Lấy săn quái, tinh anh, boss và chế tác làm vòng chơi lặp. Ưu tiên bãi quái chung với tiến độ và thưởng theo đóng góp từng nhân vật. Mỗi đường tiến triển thiết yếu có cách chơi solo. Kiểm tải riêng trước khi xác nhận sức chứa.

| Phần | Tệp | Trách nhiệm |
| --- | --- | --- |
| Game server | `server.mjs`, `world.mjs` | Phiên chơi, di chuyển, máu, sát thương, hồi chiêu, thưởng, hồi sinh |
| Client | `public/index.html`, `public/style.css`, `public/game.js` | Vào phòng, điều khiển, trạng thái giao diện |
| Kết xuất 2D | `public/render.mjs`, `public/motion.mjs` | Camera, tọa độ, sprite, hiệu ứng, bản đồ nhỏ |
| Kiểm thử | `tests/` | Tọa độ camera, vòng nghỉ, chiến đấu và hai phiên trên cùng phòng |

- Máy chủ quyết định HP, phần thưởng, hồi chiêu và ID quái. Client gửi thao tác và dựng hình từ snapshot.
- Khi thay logic combat, đối chiếu cả mắt nhìn của hai người chơi. Một lượt hồi sinh cấp ID mới để phân biệt thực thể mới với thực thể đã chết.
- Bản đồ và sprite đang dùng là tài nguyên riêng của Linh Khê. Nguồn ảnh được ghi trong README.
- Sau mỗi thay đổi, chạy `npm.cmd test` trong thư mục gốc. Với giao diện, kiểm tra thêm một lượt vào phòng và tung chiêu bằng hai tab theo [hướng dẫn kiểm thử](KIEM-THU.md).
