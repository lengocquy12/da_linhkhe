# GFX-01 • Linh Khê Online | Cốc Lam Vụ

**Quyết định mỹ thuật đã chốt ngày 15/12/2026.** Dùng B làm nền tảng môi trường Pixel 2.5D và C làm tiêu chuẩn hiệu ứng kỹ năng cao cấp. A dùng đối chiếu phong cách. Khi đo hiệu năng, dùng chính bản game đang chạy làm đối chứng.

![Ba concept A, B và C từ trên xuống](images/Coc-Lam-Vu-ABC.png)

Ảnh có trong gói ZIP. Đây là concept minh họa. Giữ địa hình, tọa độ tương tác và sprite thật theo dự án. Không dùng ảnh ghép làm nền game hay sao chép HUD minh họa.

## Lệnh giao Codex

> Đọc AGENTS.md, QUY-TAC-NGUYEN-TAC.md, lộ trình hiện tại và GFX-01.md. So sánh HEAD với [f4c58ce](https://github.com/lengocquy12/da_linhkhe/tree/f4c58ceb22d26a8e0214067862a329b61d23f586). Triển khai GFX-01 trong cấu hình thử riêng tại Cốc Lam Vụ. Tạo một góc môi trường B ở khu vực cống và ba hiệu ứng nhập môn. Dùng Tụ Khí Chưởng để trình diễn mức C riêng trong chế độ so sánh. Bảo toàn bản mặc định, PixelFX, luồng P0b, API, dữ liệu lưu và toàn bộ luật chiến đấu. Chạy kiểm thử, tự sửa lỗi trong phạm vi này và bàn giao ảnh, video chuyển động, bảng hiệu năng cùng hướng dẫn bật/tắt. Ghi rõ thiết bị và phần chưa kiểm chứng.

## 1. Tiêu chuẩn nhìn thấy được

**B — Môi trường chơi thường xuyên.** Từ cùng góc camera nhìn ra ba lớp rõ ràng. Mặt đường và chỗ đứng có tương phản vừa phải. Bờ đá, cửa cống, mép nước tạo chiều cao qua bóng tiếp xúc và ánh sáng xiên. Tầng cây phía xa có sương nhẹ. Dùng sắc ngọc lam ở nước và vàng ấm ở nơi có nắng. Ưu tiên bóng tĩnh, chuyển động nước và lá có tiết chế. Giữ nét pixel của nhân vật, viền chân và hướng nhìn rõ. Khu vực trước van phải dễ đọc và dễ bấm. Chỉ dựng thử một cụm tại cống, ghi lại vị trí camera để đối chiếu. Không thêm vật cản mới.

**C — Điểm nhấn kỹ năng cao cấp.** Hình khối riêng cho từng chiêu. Ánh sáng mạnh tập trung ở lõi va chạm. Pháp trận có vòng gần và xa, tia sáng đi lên, hạt tan nhanh. Không làm tối toàn bản đồ mỗi lần ra chiêu. Giữ vòng báo nguy, máu, tên, quái và điểm bấm dễ nhìn trong cả khung hình sáng nhất. Khi đông người, giảm hạt và ánh sáng của người khác trước.

## 2. Ba chiêu thử

| Chiêu | Hình dạng nhận diện | Chi tiết khi trúng hoặc hồi | Điều cần tránh |
|---|---|---|---|
| Lạc Diệp | Một cung kiếm ngọc mảnh theo hướng vung | Vệt cắt thu lại, vài lá tách ra theo tiếp tuyến | Không vẽ vòng tròn khiến chiêu đơn bị hiểu thành đánh vùng |
| Tụ Khí Chưởng | Nén hạt ở lòng bàn tay, sóng tròn ở tâm chiêu | Bản thường dùng một gợn ngọc. Bản C thử thêm hai cung vàng lệch cao độ và xoáy khí quanh tâm | Không sinh cả pháp trận cho từng quái bị trúng |
| Dưỡng Tức | Hạt ngọc lục đi từ chân lên vai, lá khép vào người | Một nhịp sáng dịu khi máy chủ xác nhận hồi | Không giả số hồi, không che mặt, không hiện thành công khi bị từ chối |

Mức C ở Tụ Khí Chưởng chỉ phục vụ kiểm tra công nghệ. Khi chơi thường, dùng bản gọn. Dành cường độ C cho tuyệt kỹ, cửa sổ đặc biệt của boss và đột phá trong các đợt sau.

Ngôn ngữ chuyển động gồm tích lực, báo hình, nhấn nhịp, va chạm và tan dư âm. Chỉ dùng nhịp chờ nếu dữ liệu chiêu cho phép. Với đòn tức thời đã xác nhận, bắt đầu từ va chạm. Không trì hoãn sát thương, ép chờ hoặc thay đổi hồi chiêu vì hiệu ứng. Hiệu ứng chỉ được mô tả vùng sát thương khi xác định được tâm và bán kính thật. Không có dữ liệu thì dùng điểm sáng nhỏ, không đoán vùng.

## 3. Tích hợp theo mã hiện tại

1. Kiểm tra public/render.mjs tại createRenderer, frame, drawTerrainViewport, drawEffects, drawSpellSprites và drawNameplates. Canvas scene đã lấy context 2D, minimap có context riêng. Giữ cả hai. Tạo bề mặt WebGL riêng, nền trong suốt và không nhận input. Tách lớp mặt đất và lớp trước nếu cần để không đè các báo hiệu quan trọng. Phương án ban đầu có thể kết xuất ra canvas phụ rồi ghép đúng thứ tự vào Canvas 2D. Đo chi phí ghép trước khi mở rộng. Không đặt một mặt phẳng WebGL phủ mọi thanh máu và cảnh báo.
2. Dùng chung vòng requestAnimationFrame của game. Đọc cameraFor từ public/motion.mjs. Theo đúng phép chiếu hiện tại, x màn hình = (x thế giới − camera.x) × zoom + shakeOffset, y màn hình = (y thế giới − camera.y) × zoom. Chỉ áp pixelRatio một lần khi chuyển sang bộ đệm. Kiểm bốn độ sâu 1100, 900, 720, 565, thay đổi kích thước và camera ở góc bản đồ. Không thay screenToWorld cho thao tác chọn mục tiêu.
3. Tách module hiệu ứng, nạp Three.js khi bật thử. Kiểm môi trường và khóa phiên bản phụ thuộc. Nếu dùng module tĩnh, thêm đường dẫn tường minh trong server.mjs cho tệp cần phục vụ, kèm giấy phép. Không dựa vào CDN để vào game. Tải lỗi, WebGL không khả dụng hoặc mất context phải quay lại PixelFX. Không tạo vòng lặp kết xuất thứ hai.
4. Theo dõi dữ liệu hiệu ứng từ world.mjs đến client. Dùng định danh sự kiện thật và tuổi hiệu ứng trong snapshot. Kiểm loại chiêu và người thi triển vì tên slot có thể dùng chung sau khi chọn phái. Một lần tung chiêu tạo một hiệu ứng chính, từng lần trúng có thể có điểm sáng riêng. Không giả định castKey nội bộ luôn được gửi ra client. Khi thiếu khóa ghép đáng tin cậy, lấy sự kiện thi triển làm gốc, giới hạn sự kiện sát thương ở phản hồi nhỏ. Không kích hoạt lại do nhận trùng snapshot.
5. Tái sử dụng hình học và vật liệu. Thu hồi tài nguyên khi rời vùng, đổi chế độ, mất kết nối. Không nhân đôi hiệu ứng cũ và mới cùng vai trò. Không tắt các dấu báo đòn, trạng thái hay số sát thương hiện có. Không ghi cấu hình đồ họa vào hồ sơ nhân vật.

## 4. Kiểm tra trước khi mở rộng

Đề xuất công tắc thử cục bộ gồm gốc, B, B + C. Công tắc chỉ thay hiển thị. Đánh cùng loại quái, cùng vị trí, zoom và độ phân giải. Giữ thời lượng và chuỗi lệnh tương đương.

| Ca | Điều kiện đạt |
|---|---|
| Căn tọa độ | Đặt dấu chuẩn tại tâm chiêu. Mục tiêu sai số ≤ 2 px CSS ở cả bốn mức zoom và khi rung camera |
| Chơi thật | Một và hai phiên. Đòn hụt, trúng nhiều quái, hồi bị từ chối, chết, dịch chuyển, reconnect không tạo hiệu ứng trùng |
| Đọc trận | Ở pha sáng nhất vẫn nhận ra hướng né, chân quái, lượng máu và vị trí van. Trên điện thoại không chặn chạm |
| Tương thích | Tắt thử, chặn tải module, giả lập mất WebGL, đổi vùng 10 lần. Bản gốc hoạt động, không tăng liên tục số đối tượng hiệu ứng tồn tại |
| Hiệu năng | Làm nóng 15 giây, đo 60 giây mỗi chế độ, lặp 3 lần. Ghi độ phân giải, DPR, thiết bị, FPS trung vị, p95 thời gian khung, draw calls và số hạt cực đại. Mục tiêu thử là 60 FPS desktop và 30 FPS máy yếu. Nếu p95 tăng trên 20% so với gốc, tối ưu và đo lại trước khi bật rộng |
| Hồi quy | Chạy npm test. So trạng thái server của cùng kịch bản với seed cố định qua các chế độ. Sát thương, vùng trúng, thời điểm xử lý, XP và vật phẩm giữ nguyên |

Các ngưỡng trên là đề xuất kiểm thử, chưa có số đo từ game. Gửi ba ảnh cùng cảnh, một đoạn quay có cả ba chiêu, số đo thô và kết luận giữ, giảm hay bỏ từng hiệu ứng. Cảm ứng mô phỏng ghi riêng với máy thật. Chỉ sau khi đạt mới xem xét dựng thêm bản đồ.
