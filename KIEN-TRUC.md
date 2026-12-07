# Kiến trúc Linh Khê Online

## Luồng chơi

1. Người chơi nhập đạo danh. `server.mjs` tạo phiên và đưa nhân vật vào bản đồ chung.
2. `public/game.js` mở luồng SSE để nhận snapshot và gửi thao tác điều khiển về máy chủ. Mỗi thao tác mang số thứ tự tăng dần theo phiên.
3. `world.mjs` mô phỏng cả phòng. Hàm vòng lặp ở `server.mjs` gọi bước mô phỏng khoảng mỗi 65 ms rồi phát trạng thái mới cho các kết nối đang mở.
4. `public/render.mjs` nội suy vị trí, bám camera, chọn khung sprite và phát hiệu ứng. `public/motion.mjs` chuyển đổi tọa độ màn hình và chọn khung chuyển động.

## Vòng đời combat

Máy chủ kiểm tra tầm đánh, vùng nghỉ, linh lực và hồi chiêu. Khi trúng đòn, máy chủ ghi HP và ghép hiệu ứng với ID người tung chiêu hoặc mục tiêu. Snapshot mang tick, người chơi, quái, hồi chiêu và sự kiện thị giác còn hiệu lực. Client bỏ qua snapshot có tick nhỏ hơn hoặc bằng snapshot đã áp dụng.

Quái chết được gỡ khỏi danh sách hiện tại. Máy chủ giữ điểm xuất hiện và thời gian hồi sinh. Lần xuất hiện sau nhận một ID mới. Người chơi đã đóng góp sát thương nhận kinh nghiệm khi mục tiêu bị hạ. Nhân vật gục hồi sinh tại vòng nghỉ.

## Nơi thay đổi tính năng

| Thay đổi | Điểm bắt đầu |
| --- | --- |
| Số lượng, loại và chỗ xuất hiện quái | `SITES` và `SPECIES` trong `world.mjs` |
| Tầm đánh, hồi chiêu, công dụng chiêu | `SKILLS` và `cast` trong `world.mjs` |
| Camera, sprite, vệt kiếm và hiệu ứng | `public/render.mjs` và `public/motion.mjs` |
| Bảng trong game, điều khiển | `public/index.html`, `public/style.css`, `public/game.js` |
| Địa chỉ lắng nghe, phiên chơi, tệp tĩnh | `server.mjs` |

## Phạm vi hiện tại

Bản hiện tại có một phòng trong một tiến trình Node.js. Phiên chơi và tiến độ tồn tại trong bộ nhớ cho tới khi máy chủ dừng. Hướng dẫn chạy cục bộ hoặc qua LAN nằm trong [README](README.md). Các mốc tân thủ, lưu tiến độ và nhiều phòng nằm trong [kế hoạch](KE-HOACH.md).
