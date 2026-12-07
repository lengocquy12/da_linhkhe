# Linh Khê Online

Đây là thư mục gốc của game Web tu tiên 2D nhiều người chơi. Đọc [README](README.md) để chạy dự án, [kiến trúc](KIEN-TRUC.md) để tìm đúng lớp code và [kế hoạch](KE-HOACH.md) để biết phạm vi bản hiện tại.

Khi làm nội dung, kỹ năng, bản đồ hoặc hình ảnh, áp dụng [quy tắc bám nguyên tác](QUY-TAC-NGUYEN-TAC.md). Hồ sơ ghi nguồn, chi tiết giữ từ truyện và phần chuyển thể.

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
