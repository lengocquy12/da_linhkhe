# Kiến trúc Linh Khê Online

## GFX-01 · thử riêng ở Cốc Lam Vụ

[`game.js`](public/game.js) nhận lựa chọn cục bộ từ URL. [`render.mjs`](public/render.mjs) giữ vòng khung hình, camera, input, bản đồ nhỏ và Canvas chính. Chỉ B hoặc B + C ở đúng vùng mới nạp [`gfx-01.mjs`](public/gfx-01.mjs) và Three.js r169 cục bộ. Nền [thềm cống](public/gfx-sluice.mjs) vẽ trên nền đất trước. [Ba chiêu](public/gfx-spells.mjs) dùng một lưới WebGL2 có alpha, ghép vùng chứa hiệu ứng trước cảnh báo, sprite và nhãn. Các ID đã nhận được loại khỏi nhánh vẽ chiêu Canvas. Số hồi, số sát thương, trạng thái và PixelFX còn lại vẫn do Canvas vẽ.

Khi đổi chế độ, rời vùng, ngắt kết nối hoặc mất WebGL, bỏ tài nguyên của lớp thử và vô hiệu lượt nạp cũ. Máy chủ chỉ thêm các tệp tĩnh được phép phục vụ. Không có tham số đồ họa trong API hoặc hồ sơ. [Chi tiết và giới hạn đo](docs/ba/GFX-01.md).

## Luồng chơi

1. Người chơi nhập đạo danh hoặc tiếp tục hồ sơ đã lưu. `server.mjs` tạo phiên riêng và đưa nhân vật vào vùng đang lưu. Hồ sơ dùng mã ngẫu nhiên, độc lập với đạo danh và mã phiên.
2. `public/game.js` mở luồng SSE để nhận snapshot và gửi thao tác điều khiển về máy chủ. Mỗi thao tác mang số thứ tự tăng dần theo phiên.
3. `world.mjs` mô phỏng các vùng chung với nhịp mục tiêu 65 ms. Khi đông phiên, máy chủ chia lượt gửi SSE theo nhóm. Snapshot gọn cập nhật nhân vật của mình, người ở gần, quái và hiệu ứng. Máy chủ gửi lại dữ liệu nhiệm vụ, trang bị và túi đồ khi thay đổi hoặc tới kỳ làm mới. Client giữ bộ dữ liệu gần nhất của vùng hiện tại giữa hai lần gửi.
4. `campaign.mjs` xác nhận điều kiện nhiệm vụ và giao dịch, tính cảnh giới và điều khiển ải cá nhân. `saves.mjs` ghi mỗi hồ sơ tuần tự qua tệp tạm rồi thay thế bản đã lưu. Giới hạn sáu lượt ghi song song trên toàn máy chủ. Lệnh đổi tiến độ chờ hồ sơ liên quan ghi xong, còn các phiên khác tiếp tục nhận trạng thái.
5. `public/render.mjs` nội suy vị trí, chọn khung sprite và phát hiệu ứng. `public/motion.mjs` chuyển đổi tọa độ màn hình. `public/terrain.mjs` vẽ các vùng Phàm giới.

## Vòng đời combat

Máy chủ kiểm tra tầm đánh, vùng nghỉ, linh lực và hồi chiêu. Đánh thường có thời điểm lấy đà và thời điểm xác nhận trúng đòn. Lệnh giữ Space được gia hạn khi còn giữ phím và dừng khi nhả phím, đổi vùng hoặc ngắt phiên. Khi trúng đòn, máy chủ ghi HP và ghép hiệu ứng với ID người tung chiêu hoặc mục tiêu. Snapshot mang tick, người chơi, quái, hồi chiêu và sự kiện thị giác còn hiệu lực. Client bỏ qua snapshot có tick nhỏ hơn hoặc bằng snapshot đã áp dụng.

Boss gửi hình báo vào snapshot trước khi đòn diễn ra. Máy chủ kiểm tra tư thế người chơi tại thời điểm đòn chạm. Cùng một đòn chỉ gây sát thương một lần dù các vùng báo chồng lên nhau. Lượt phản công có thời hạn và cờ nhiệm vụ tính riêng theo nhân vật.

Client dùng pha, đòn sắp tung và sự kiện ra đòn từ máy chủ để chọn tư thế trong atlas boss vùng. Vùng báo nguy vẫn được dựng từ hình học máy chủ gửi, độc lập với sprite và hiệu ứng.

Máy chủ tạo túi đồ rơi riêng cho mỗi người đủ đóng góp. `ground-loot.mjs` giữ chủ sở hữu, vùng, tọa độ và hạn nhặt. Lệnh nhặt kiểm tra khoảng cách rồi gỡ túi trước khi cấp và lưu đồ. Người ngắt kết nối ngắn vẫn được xét nếu còn trong thời gian giữ phiên 30 giây và vị trí hợp lệ khi mất kết nối đủ gần. Đồ rơi dùng mã nhân vật và phải nhặt trong thời hạn hiển thị.

Boss công cộng ở nơi có đông người mở một khoảng ngắn để ghi nhận những người thực sự ra đòn và tăng máu theo họ. Ngưỡng thưởng vẫn tính từ 4% máu gốc của boss và dùng sát thương thực. Bãi Lang Sương và Mộc Ảnh ở Cốc Lam Vụ bổ sung quái và rút nhịp hồi sinh theo mật độ người quanh từng cụm.

`GET /api/bestiary` lấy vị trí quái từ dữ liệu bản đồ và tính tỉ lệ từ chính bảng dùng khi rớt đồ. Khi một món xuất hiện trong nhiều lượt rơi độc lập, tỉ lệ hiển thị là xác suất nhận ít nhất một món.

Quái chết được gỡ khỏi danh sách hiện tại. Máy chủ giữ điểm xuất hiện và thời gian hồi sinh. Lần xuất hiện sau nhận một ID mới. Người chơi đã đóng góp sát thương nhận kinh nghiệm khi mục tiêu bị hạ. Nhân vật gục hồi sinh tại vòng nghỉ.

## Nơi thay đổi tính năng

| Thay đổi | Điểm bắt đầu |
| --- | --- |
| Vùng, quái, NPC, nhiệm vụ, trang bị và công thức | `campaign-data.mjs` |
| Tiến độ, vật phẩm, cửa hàng, tinh luyện và ải | `campaign.mjs` |
| Tầm đánh, hồi chiêu, công dụng chiêu | `PATHS` trong `campaign-data.mjs` và `cast` trong `world.mjs` |
| Đồ rơi, quyền nhặt và thời hạn | `ground-loot.mjs`, `world.mjs` và `campaign.mjs` |
| Đòn boss, hình báo và điểm an toàn | `encounters.mjs` |
| Camera, sprite, vệt kiếm và hiệu ứng | `public/render.mjs`, `public/pixel-effects.mjs`, `public/actor-art.mjs` và `public/motion.mjs` |
| Sprite và hiệu ứng boss vùng | `public/art/region-bosses/`, `public/regional-boss-art.mjs` và `public/regional-boss-effects.mjs` |
| Bách khoa Quái | `bestiary.mjs`, `public/bestiary.mjs`, `public/bestiary.css` |
| Bảng nhân vật, túi đồ, kỹ năng và điều khiển | `public/profile-panels.mjs`, `public/character-panel.css`, `public/hud-art.mjs`, `public/index.html`, `public/style.css`, `public/game.js` |
| Góc nhìn, phím tắt và hiệu ứng trạng thái | `public/field-hud.mjs`, `public/field-hud.css`, `public/hud-art.mjs`. Máy chủ gửi `conditions` riêng cho chủ nhân kể cả khi lược `campaign`. Hiệu ứng mục tiêu đi theo dữ liệu quái trong `public/network-frame.mjs`. |
| Địa chỉ lắng nghe, phiên chơi, tệp tĩnh | `server.mjs` |

## Phạm vi hiện tại

Bản chơi thử chạy một thế giới trong một tiến trình Node.js. Các vùng có quái, người chơi và hiệu ứng riêng. Lượt đột phá chỉ chứa người tham gia. Ngắt kết nối giữa ải cho phép quay về vùng đã lưu và thử lại. Hướng dẫn chạy cục bộ hoặc qua LAN nằm trong [README](README.md).
