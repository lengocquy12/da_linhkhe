# PixelFX và GFX-01 · Danh mục thử nghiệm

## Đối chiếu ngày 15/12/2026

`git ls-remote --symref` trên [PixelFX](https://github.com/patch-gg/pixelfx) trả về [main 5294518ce7c72e48b6100a744596e0acf57f2826](https://github.com/patch-gg/pixelfx/tree/5294518ce7c72e48b6100a744596e0acf57f2826), trùng [bản đang ghim](PIXELFX-CHIEN-DAU.md). [package.json](https://github.com/patch-gg/pixelfx/blob/5294518ce7c72e48b6100a744596e0acf57f2826/package.json) ghi 0.3.1. Khi kiểm tra chưa có tag hoặc [release](https://github.com/patch-gg/pixelfx/releases) mới hơn. Không nâng phiên bản.

Đếm tệp `src/fx/<nhóm>/<tên>.js` bỏ tên bắt đầu bằng dấu gạch dưới tại commit này, đối chiếu [danh mục](https://github.com/patch-gg/pixelfx/blob/5294518ce7c72e48b6100a744596e0acf57f2826/docs/CATALOG.md) và tập ID duy nhất trong [công cụ tạo atlas](../../tools/bake-pixelfx.mjs). Có 244 hiệu ứng, 58 đã lấy mẫu, 186 còn lại gồm cả UI, chuyển cảnh và các kiểu không hợp bối cảnh. Giữ cả 61 đoạn trong 4 atlas. Chỉ đoạn `orb` đã có được dùng thêm làm texture trong đường vẽ thử.

**Giấy phép.** Giữ [MIT của Patch và Hugo Duprez](../../public/art/pixelfx-LICENSE.txt) và [thông báo gốc](https://github.com/patch-gg/pixelfx/blob/5294518ce7c72e48b6100a744596e0acf57f2826/NOTICE.md) về Sprite Fusion, phần `act.js` kế thừa Hollow Crown © 2026 rehan-remade và ngoại lệ phông Patch Pixel. Game không lấy phông thư viện ảnh hoặc hoạt ảnh nhân vật từ `act.js`. [Three.js r169](https://github.com/mrdoob/three.js/tree/r169) giữ [MIT](../../public/vendor/three-LICENSE.txt).

**Genex Desktop.** [Tài liệu dự án](https://github.com/genex-games/genex-desktop#genex-tools) mô tả CLI và máy chủ MCP điều phối công cụ tạo tài nguyên. Nếu xem xét sau này, chỉ thử bên ngoài game với bản mô tả không chứa dữ liệu người chơi. Lưu nguồn, quyền sử dụng, chi phí và bản gốc riêng. Kiểm tra kích thước ô, alpha, bảng màu, điểm neo chân, chuyển động lặp và việc tràn màu trước khi đóng atlas cục bộ. Đợt này chỉ đọc tài liệu, chưa cài Genex, chưa nối MCP, chưa gọi dịch vụ hoặc cấp khóa.

## Cách đọc đề xuất

Các bảng sau là **đề xuất mỹ thuật chưa tích hợp**. Mỗi ID có trong tập 186. Chọn phần hình phù hợp để thay một nét đang vẽ khi làm A/B. Ví dụ chỉ lấy tia từ `pickups/key-glint` cho nhịp nội tại, không hiện chìa khóa. Giữ phạm vi, màu nhận diện và thời điểm do máy chủ gửi. Nội tại, bí tịch và trạng thái thiếu tín hiệu xác nhận thì bỏ qua. Không suy diễn thêm đòn, hồi máu, khống chế hay phần thưởng.

Nguồn nội dung Linh Khê gồm [sáu đường tu và 71 loại địch](../../campaign-data.mjs), [võ học và bí tịch](../../martial.mjs), [cấp sau](../../late-skills.mjs) và [thần thông](../../transmission.mjs). Giữ tên, pháp khí, chân thân và cơ chế riêng của game. Hình khối, hạt và màu là chuyển thể đồ họa. Không bổ sung tình tiết hay nhân vật nguyên tác.

| Nhập môn và sự kiện khác | Ứng viên | Giới hạn |
|---|---|---|
| Đánh thường | `impacts/hit-flash` | Tại nhịp trúng |
| Lạc Diệp | `weather/falling-leaves` | Lấy vài lá tách khỏi cung kiếm |
| Tụ Khí Chưởng | `water/ripples` | Một gợn tại tâm thật |
| Dưỡng Tức | `holy/heal` | Chỉ khi hồi dương |
| Ngự Thú · Độc Linh Ấn | `status/poisoned` | Theo tầng độc được xác nhận |
| Chết, tái xuất | `spawn/soul-rise`, `spawn/summon-rise` | Phân biệt ID cũ và mới |
| Nhặt vật phẩm | `pickups/key-glint` | Khi có quyền nhận, chớp tại tay |
| Cảnh cống | `weather/god-rays`, `water/bubbles` | Thử thay tia nắng và bọt đang dựng bằng mã |

### Kiếm Tu

Lưỡi mảnh màu ngọc, thu đuôi theo hướng kiếm, chớp ngắn khi đỡ.

| Nhóm | Kỹ năng | Ứng viên |
|---|---|---|
| Cơ bản | Ngự Kiếm Quyết | `projectiles/energy-disc` |
| Cơ bản | Vạn Kiếm Quy Tông | `moves/sword-combo` |
| Cơ bản | Kiếm Cương Hộ Thể | `impacts/parry` |
| Chủ động | Xuyên Khích Kiếm | `moves/dash-strike` |
| Bị động | Hồi Bộ Giấu Kiếm | `pickups/key-glint` |
| Chủ động | Song Phong Hợp Kiếm | `projectiles/energy-disc` |
| Bị động | Tàng Kiếm Hộ Mạch | `impacts/parry` |
| Chủ động | Tam Phong Đoạn Mạch | `melee/dagger-flurry` |
| Bị động | Nhất Tâm Kiếm Ý | `pickups/key-glint` |
| Chủ động | Dẫn Lôi Nhập Kiếm | `lightning/spark-arc` |
| Bị động | Tịch Lôi Tàng Phong | `lightning/charge-up` |
| Võ học | Liễm Phong Kiếm | `weather/falling-leaves` |
| Võ học | Quán Tâm Kiếm | `projectiles/magic-missile` |
| Võ học | Dưỡng Phong | `weather/falling-leaves` |
| Võ học | Hồi Ảnh Kiếm | `moves/dash-strike` |
| Võ học | Truy Phong Kiếm Ý | `nature/tornado` |
| Võ học | Chiếu Ảnh Kiếm | `projectiles/energy-disc` |
| Võ học | Thính Kiếm | `pickups/key-glint` |
| Bí tịch | Thu Phong Kiếm Phổ | `weather/falling-leaves` |
| Thần thông | Nhất Kiếm Đoạn Không | `melee/heavy-cleave` |
| Thần thông | Phản Ảnh Kiếm | `impacts/parry` |

### Pháp Tu

Giữ cạnh băng, tia lôi chỉ nối những mục tiêu đã xác nhận.

| Nhóm | Kỹ năng | Ứng viên |
|---|---|---|
| Cơ bản | Hàn Tinh Chỉ | `moves/ice-lance-throw` |
| Cơ bản | Toái Tinh Lôi | `lightning/spark-arc` |
| Cơ bản | Hồi Nguyên Ấn | `holy/blessing` |
| Chủ động | Liệt Không Lôi | `lightning/spark-arc` |
| Bị động | Chuyển Mạch | `lightning/charge-up` |
| Chủ động | Tinh Hỏa Giao Liên | `fire/fireball` |
| Bị động | Hợp Mạch Hồi Khí | `pickups/key-glint` |
| Chủ động | Thiên Hỏa Lưu Tinh | `fire/meteor` |
| Bị động | Tán Tinh | `weather/shooting-stars` |
| Chủ động | Cửu Tiêu Giáng Lôi | `moves/lightning-call` |
| Bị động | Dư Lôi | `lightning/electrified` |
| Võ học | Lạc Tinh Ấn | `weather/shooting-stars` |
| Võ học | Tụ Lôi Võng | `lightning/spark-arc` |
| Võ học | Dẫn Mạch | `lightning/charge-up` |
| Võ học | Hàn Tinh Vũ | `ice/icicle-fall` |
| Võ học | Tán Khí Hộ Mạch | `holy/halo` |
| Võ học | Chiếu Mạch Tinh Đồ | `weather/shooting-stars` |
| Võ học | Minh Mạch | `pickups/key-glint` |
| Bí tịch | Phân Lôi Chú Giải | `lightning/spark-arc` |
| Thần thông | Lôi Võng Trụy Tinh | `lightning/storm-cloud` |
| Thần thông | Lạc Lôi Phân Giới | `moves/lightning-call` |

### Thể Tu

Nhấn vào chân trụ và nắm tay, thu gọn bụi đất quanh điểm nện.

| Nhóm | Kỹ năng | Ứng viên |
|---|---|---|
| Cơ bản | Băng Sơn Quyền | `melee/uppercut` |
| Cơ bản | Kim Cang Trấn Địa | `moves/earth-stomp` |
| Cơ bản | Bất Động Kim Thân | `holy/halo` |
| Chủ động | Thốn Bộ Sấn Thân | `moves/dash-strike` |
| Bị động | Thoát Tấn | `pickups/key-glint` |
| Chủ động | Hộ Mạch Liên Thân | `holy/blessing` |
| Bị động | Chuyển Kình | `lightning/charge-up` |
| Chủ động | Khai Nham Trọng Quyền | `moves/ground-pound` |
| Bị động | Dư Kình Trụ Địa | `impacts/heavy-landing` |
| Chủ động | Thừa Lôi Trấn Bộ | `lightning/spark-arc` |
| Bị động | Kim Cốt Hồi Lực | `pickups/key-glint` |
| Võ học | Hoành Oản Thức | `impacts/parry` |
| Võ học | Tọa Mã Phản Quyền | `melee/uppercut` |
| Võ học | Trầm Kiên | `lightning/charge-up` |
| Võ học | Chấn Bộ Khai Lộ | `moves/earth-stomp` |
| Võ học | Hoán Tức | `holy/heal` |
| Võ học | Thừa Thế Song Chưởng | `moves/ground-pound` |
| Võ học | Quan Tức | `pickups/key-glint` |
| Bí tịch | Phản Chấn Quyền Kinh | `impacts/parry` |
| Thần thông | Kim Cang Phản Chấn | `impacts/heavy-landing` |
| Thần thông | Hậu Thổ Trấn Mạch | `nature/boulder` |

### Phù Tu

Ánh mỏng theo mép phù, chỉ thanh tẩy sau xác nhận.

| Nhóm | Kỹ năng | Ứng viên |
|---|---|---|
| Cơ bản | Ly Hỏa Phù | `fire/fireball` |
| Cơ bản | Tỏa Hồn Phù | `shadow/curse` |
| Cơ bản | Thanh Tâm Phù | `holy/blessing` |
| Chủ động | Tiểu Truyền Tống Phù | `arcane/portal` |
| Bị động | Giải Triện | `pickups/key-glint` |
| Chủ động | Song Phù Liên Ấn | `projectiles/magic-missile` |
| Bị động | Hồi Văn | `lightning/charge-up` |
| Chủ động | Liên Hoàn Phá Ấn | `impacts/hit-flash` |
| Bị động | Thế Ấn | `pickups/key-glint` |
| Chủ động | Giải Ách Phù | `holy/blessing` |
| Bị động | Quy Tịnh | `holy/halo` |
| Võ học | Ký Ấn Phù | `shadow/curse` |
| Võ học | Khuyết Giáp Phù | `impacts/hit-flash` |
| Võ học | Dẫn Ấn | `lightning/charge-up` |
| Võ học | Tịnh Mạch Phù | `holy/blessing` |
| Võ học | Hộ Tức Phù Ý | `holy/halo` |
| Võ học | Hiện Hình Phù | `critters/wisp` |
| Võ học | Triện Minh | `pickups/key-glint` |
| Bí tịch | Thanh Tâm Phù Lục | `holy/blessing` |
| Thần thông | Tịnh Hồn Giải Ấn | `holy/sunburst` |
| Thần thông | Hồi Quang Phù Ấn | `holy/halo` |

### Trận Tu

Neo từng nét vào cờ thật, giữ lối trống giữa các dải.

| Nhóm | Kỹ năng | Ứng viên |
|---|---|---|
| Cơ bản | Hạ Trận Kỳ | `critters/wisp` |
| Cơ bản | Tam Tài Trấn Mạch | `lightning/spark-arc` |
| Cơ bản | Hồi Linh Trận | `holy/halo` |
| Chủ động | Hoán Nhãn Trận | `arcane/portal` |
| Bị động | Kỳ Bộ | `pickups/key-glint` |
| Chủ động | Âm Dương Hộ Trận | `holy/halo` |
| Bị động | Trận Tức | `lightning/charge-up` |
| Chủ động | Bát Môn Trấn Vực | `impacts/heavy-landing` |
| Bị động | Trụ Nhãn | `pickups/key-glint` |
| Chủ động | Dẫn Kiếp Hoàn Trận | `lightning/spark-arc` |
| Bị động | Tàng Kỳ | `critters/wisp` |
| Võ học | Lưỡng Kỳ Khóa Lộ | `nature/thorns` |
| Võ học | Tứ Phương Trấn Mạch | `moves/earth-stomp` |
| Võ học | Thu Kỳ | `critters/wisp` |
| Võ học | Lưu Kỳ Trận | `water/ripples` |
| Võ học | Liên Mạch | `lightning/spark-arc` |
| Võ học | Định Ảnh Trận | `critters/wisp` |
| Võ học | Vọng Mạch | `pickups/key-glint` |
| Bí tịch | Di Kỳ Trận Đồ | `critters/wisp` |
| Thần thông | Tam Kỳ Định Nhạc | `nature/boulder` |
| Thần thông | Lưỡng Nghi Hoán Vị | `arcane/portal` |

### Ngự Thú

Vệt theo lộ trình linh điêu, không tạo thêm một linh thú.

| Nhóm | Kỹ năng | Ứng viên |
|---|---|---|
| Cơ bản | Điêu Ảnh Lệnh | `melee/whip-crack` |
| Cơ bản | Thú Ảnh Hợp Kích | `critters/bird` |
| Cơ bản | Linh Thú Hộ Chủ | `holy/blessing` |
| Chủ động | Dẫn Lộ Lệnh | `moves/dash-strike` |
| Bị động | Hồi Ảnh | `pickups/key-glint` |
| Chủ động | Song Tuyến Hợp Vây | `moves/arrow-shot` |
| Bị động | Đồng Tâm Hộ Chủ | `holy/halo` |
| Chủ động | Tam Điểm Truy Kích | `melee/dagger-flurry` |
| Bị động | Trọng Lệnh | `lightning/charge-up` |
| Chủ động | Đạp Lôi Hồi Nha | `lightning/spark-arc` |
| Bị động | Hộ Mệnh Đồng Hành | `holy/blessing` |
| Võ học | Bôn Tập Lệnh | `moves/dash-strike` |
| Võ học | Toản Hậu Lệnh | `melee/whip-crack` |
| Võ học | Thính Lệnh | `pickups/key-glint` |
| Võ học | Phân Lộ Lệnh | `critters/bird` |
| Võ học | Đồng Tức | `holy/blessing` |
| Võ học | Tầm Tung Lệnh | `critters/wisp` |
| Võ học | Biện Tung | `pickups/key-glint` |
| Bí tịch | Tầm Tức Thú Quyển | `critters/bird` |
| Thần thông | Điêu Linh Trục Ảnh | `nature/tornado` |
| Thần thông | Thiên Phong Hồi Điêu | `critters/bird` |

## Bãi săn và boss

Đòn trực tiếp dùng chi tiết nhỏ tại điểm chạm. Tinh anh và boss chỉ thêm nét ở nhịp ra đòn trong vùng đã khóa. Không biến vệt gió, băng hoặc độc trang trí thành dự báo trạng thái. Riêng Bạch Cốt Huyền Giao dùng `nature/boulder` ở pha đá, `water/geyser` ở pha nước và tia lôi ở pha lôi.

| Hạng | Đối thủ | Ứng viên |
|---|---|---|
| Boss | Áp Lưu Thú | `water/geyser` |
| Tinh anh | Cừ Môn Mộc Ảnh | `nature/thorns` |
| Boss vùng | Lam Giác Trạch Thú | `water/ripples` |
| Boss vùng | Vọng Tinh Kính Khôi | `ice/ice-crystal` |
| Boss vùng | Huyết Miêu Dược Mộc | `nature/poison-cloud` |
| Boss vùng | Cửu Triều Đoạn Giao | `water/geyser` |
| Boss vùng | Minh Đăng Hải Tước | `critters/wisp` |
| Boss vùng | Huyền San Thạch Giáp | `nature/boulder` |
| Boss vùng | Ẩn Vụ Song Diện | `shadow/eclipse` |
| Boss vùng | Vô Khích Hắc Hạt | `shadow/grasping-hands` |
| Boss vùng | Hợp Lưu Tam Kỳ Khôi | `lightning/spark-arc` |
| Boss vùng | Thiên Môn Vân Lang | `nature/tornado` |
| Boss vùng | Tịch Lôi Cốt Lộc | `moves/lightning-call` |
| Thường | Lang Sương | `ice/snowflake-burst` |
| Thường | Mộc Ảnh | `nature/thorns` |
| Tinh anh | Bàn Căn Mộc Ảnh | `nature/thorns` |
| Boss | Hàm Tỏa Sương Lang | `ice/freeze` |
| Thường | Định Nham Thú | `nature/boulder` |
| Tinh anh | Thủy Lục Khôi | `water/water-orb` |
| Boss | Thủ Lục Thạch Khôi | `moves/ground-pound` |
| Boss | Hình nhân Canh Nhịp | `impacts/heavy-landing` |
| Thường | Điền Mao Thú | `impacts/heavy-landing` |
| Tinh anh | Đăng Tâm Mộc Ảnh | `weather/fireflies` |
| Tinh anh | Đăng Tâm Mộc Ảnh · Thử Xả | `weather/fireflies` |
| Tinh anh | Ảnh linh Truyền Thừa | `critters/wisp` |
| Thường | Thạch Trụ Thú | `nature/boulder` |
| Tinh anh | Nghịch Lưu Khôi | `water/ripples` |
| Boss | Khôi Giáp Giám Triều | `water/geyser` |
| Thường | Loa Xác Thú | `water/bubbles` |
| Tinh anh | Phụ Miêu Hải Ảnh | `shadow/grasping-hands` |
| Boss | Đoạn Miêu Triều Kình | `water/geyser` |
| Thường | Ngư Ưng | `critters/bird` |
| Boss | Thạch Than Hải Vệ | `impacts/heavy-landing` |
| Thường | Ẩn Vụ Thú | `weather/fog` |
| Tinh anh | Phân Ảnh Linh | `critters/ghost` |
| Boss | Hư Triều Ảnh | `water/water-orb` |
| Thường | Khích Nham Thú | `nature/boulder` |
| Tinh anh | Song Ảnh Khôi | `critters/ghost` |
| Boss | Khích Môn Vệ | `melee/heavy-cleave` |
| Thường | Hợp Lưu Thú | `water/water-orb` |
| Tinh anh | Hộ Kỳ Thạch Linh | `nature/boulder` |
| Boss | Tích Áp Linh Khôi | `lightning/charge-up` |
| Thường | Thiên Môn Thú | `nature/tornado` |
| Tinh anh | Hộ Trận Linh | `critters/wisp` |
| Boss | Thiên Đài Thủ | `impacts/heavy-landing` |
| Thường | Lôi Tế Thú | `lightning/spark-arc` |
| Tinh anh | Lôi Ảnh Linh | `lightning/ball-lightning` |
| Boss | Phong Đỉnh Lôi Vệ | `moves/lightning-call` |
| Thường | Ngũ Sắc Vụ Điểu | `critters/bird` |
| Tinh anh | Thiết Lân Giáp Thú | `impacts/parry` |
| Boss thế giới | Bạch Cốt Huyền Giao | `lightning/spark-arc` |
| Thường | Tinh Sa Linh Miêu | `weather/shooting-stars` |
| Tinh anh | Thiên Tinh Thạch Vệ | `nature/boulder` |
| Thường | Kiến Tâm Dược Trùng | `nature/poison-cloud` |
| Tinh anh | Đăng Hoang Cổ Ảnh | `critters/wisp` |
| Thường | Bạch Giáp Triều Giải | `impacts/parry` |
| Tinh anh | Tứ Triều Kim Khôi | `water/ripples` |
| Thường | Phiến Vũ Hải Ưng | `critters/bird` |
| Tinh anh | Thiết Miêu Hải Vệ | `melee/whip-crack` |
| Thường | Hoàng San Hà | `water/bubbles` |
| Tinh anh | Huyền San Thạch Khôi | `nature/boulder` |
| Thường | Vụ Quang Mộc Linh | `weather/falling-leaves` |
| Tinh anh | Tam Ảnh Vụ Vệ | `critters/ghost` |
| Thường | Huyền Khích Trùng | `nature/poison-cloud` |
| Tinh anh | Khích Ảnh Thạch Vệ | `nature/boulder` |
| Thường | Hỏa Mạch Linh Tước | `fire/fireball` |
| Tinh anh | Tam Kỳ Linh Khôi | `lightning/charge-up` |
| Thường | Kim Đài Thạch Giáp | `impacts/parry` |
| Tinh anh | Vân Trụ Hộ Pháp | `nature/tornado` |
| Thường | Lôi Mạch Linh Lộc | `lightning/spark-arc` |
| Tinh anh | Tích Quang Lôi Vệ | `lightning/ball-lightning` |
