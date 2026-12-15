# GFX-01 · Thềm cống Cốc Lam Vụ

**15/12/2026 · Chỉ mở theo yêu cầu trên từng trang.** [Kéo để so sánh](../hinh-anh/gfx-01/index.html) · [Phim gameplay](../hinh-anh/gfx-01/gameplay.webm) · [Đặc tả](../game-design/GFX-01.md) · [Danh mục PixelFX](../hinh-anh/GFX-01-PIXELFX.md)

![B + C · Tụ Khí Chưởng tại thềm cống](../hinh-anh/gfx-01/c-pulse.png)

## Vào thử

1. Chạy `npm.cmd start` ở gốc dự án. Mở [Gốc có công tắc](http://127.0.0.1:4173/?gfx=compare), [B](http://127.0.0.1:4173/?gfx=b), [B + C](http://127.0.0.1:4173/?gfx=c) hoặc [Nhẹ](http://127.0.0.1:4173/?gfx=low). Nếu đang dùng một máy chủ khởi động trước khi có các tệp tĩnh mới, khởi động lại khi an toàn. Giữ đúng hostname và cổng cũ để thấy danh sách nhân vật cục bộ.
2. Chọn nhân vật Luyện Khí còn bộ nhập môn, đi từ Lam Vụ Thôn tới Cốc Lam Vụ, lên thềm cống bên Van phụ trên. Chọn đồ họa pixel Cân bằng hoặc Sắc nét. Tới gần Lang Sương để thử Lạc Diệp, chọn nó để tung Tụ Khí Chưởng và chờ mất máu để dùng Dưỡng Tức. Khi đầy HP, không có hiệu ứng hồi thành công.
3. **F8** đổi Gốc → B → B + C → Gốc. Chạm vào bảng Hành trình, chẳng hạn tab Đường tu, để đổi ở dòng Cốc Lam Vụ bên dưới [trên màn hình dọc](../hinh-anh/gfx-01/mobile.png). Tải lại sẽ lấy chế độ từ URL. Bỏ `?gfx` để trở về game mặc định. Giảm chuyển động của hệ điều hành và mức Tiết kiệm có ưu tiên cao hơn B/C. Nhẹ giới hạn DPR ở 1 và dùng PixelFX trên Canvas nếu hai tùy chọn đó đang tắt.
4. Để thử cùng P0b, chạy riêng `npm.cmd run playtest:p0b`, mở [4175 với B + C](http://127.0.0.1:4175/?gfx=c). Đây là máy chủ playtest có kho lưu và nhật ký riêng theo [P0b](P0B-PLAYTEST.md). Chọn đồ họa trên 4173 không bật thu thập sự kiện.

## Đối chiếu hình

| Gốc | B · Môi trường và chiêu gọn | B + C · Tụ Khí Chưởng |
|---|---|---|
| [![Gốc](../hinh-anh/gfx-01/base-pulse.png)](../hinh-anh/gfx-01/base-pulse.png) | [![B](../hinh-anh/gfx-01/b-pulse.png)](../hinh-anh/gfx-01/b-pulse.png) | [![B + C](../hinh-anh/gfx-01/c-pulse.png)](../hinh-anh/gfx-01/c-pulse.png) |

Ấn vào ảnh để xem bản gốc. Ba ảnh chụp Canvas chính trong trình duyệt, dùng cùng snapshot từ `createWorld`, không vẽ lại HUD. Nhân vật ở (948, 423), Lang Sương ở (824, 395). Góc trái camera x ≈ 445,78 và y ≈ 125,50, độ sâu 565, zoom ≈ 1,2743, 1280 × 720, DPR 1. Hẹn chụp sau 193 ms, sai khác nhỏ do nhịp khung và rung tự nhiên. [Sân gốc](../hinh-anh/gfx-01/base-gate.png) · [Sân B](../hinh-anh/gfx-01/b-gate.png) · [Lạc Diệp](../hinh-anh/gfx-01/c-strike.png) · [Dưỡng Tức](../hinh-anh/gfx-01/c-heal.png) · [Cảm ứng mô phỏng](../hinh-anh/gfx-01/mobile-cast.png).

Phim WebM 1366 × 768 dài 18,28 giây có HUD thật. Xem Lạc Diệp khoảng giây 4, Tụ Khí Chưởng khoảng giây 6 và 12, Dưỡng Tức khoảng giây 8, đổi chế độ khoảng giây 15–17. Đây là phiên tự động trên máy chủ cô lập có P0b, điều khiển qua thao tác HUD và lệnh di chuyển hợp lệ. Các hồ sơ thử được chuẩn bị ở thềm cống. Chưa có người chơi thật đánh giá cảm giác né chiêu.

## Quyết định mỹ thuật

| Phần | Giữ trong thử nghiệm | Giới hạn |
|---|---|---|
| Cụm B | Nền sân lát đá, bóng tiếp xúc, cửa cống, cầu gỗ, guồng nước 16 khung, bọt, lá đỏ, tre, sương và nắng xiên | Khoảng x 365–1525, y 0–810. Mép mờ theo địa hình cũ. Nước, cầu và cây chỉ để nhìn, chưa có va chạm mới. |
| Lạc Diệp | Một cung ngọc có đuôi thu dần theo hướng vung, lá rời khỏi cung | Dời cung về gần tay vì thân sói che nét giữa. Không thêm chỉ báo diện rộng. |
| Tụ Khí Chưởng B | Hạt nén, một linh cầu từ atlas, một gợn theo bán kính thật | Nếu thiếu bán kính chỉ chớp tại tâm. Giữ làm bản gọn. |
| Tụ Khí Chưởng C | Pháp trận, cung vàng lệch độ cao, tia dựng và hạt xoáy | Chỉ trình diễn. Mỗi lần tung tạo một trận kể cả khi trúng bốn địch. Giảm ánh sáng và hạt của người khác khi đông. |
| Dưỡng Tức | Hai vệt lá đi từ chân lên vai, mở rộng để tránh khuất sau áo, ánh dịu theo một nhịp | Theo vị trí nhân vật đang vẽ. Chỉ nhận sự kiện có lượng hồi dương, còn sống và đúng nguồn. Canvas giữ số hồi thật. |

Nguồn mỹ thuật là [quyết định của đội và ảnh đối chiếu B/C](../game-design/GFX-01.md), bản đồ và sprite riêng của Linh Khê. Giữ tọa độ, tên, hướng, van, đường đi, điểm nhấn nhiệm vụ từ game. Nắng, thảm thực vật, công trình và nét phép là chuyển thể trong mã. Không nạp ảnh concept vào game, không thêm tình tiết nguyên tác.

## Kiến trúc và tệp

So sánh `f4c58ce..ae49bd9` có thay đổi Playtest và công pháp P0b/GD-02C. Giữ các nhánh đó. Không có thay đổi công thức, HP, sát thương, thời điểm xử lý, hồi chiêu, XP, điều kiện đột phá, tỉ lệ rơi, ID, phiên, gói mạng hoặc dữ liệu lưu.

- [game.js](../../public/game.js) tạo công tắc theo URL, thông báo khi không thể dùng WebGL và ngưng lớp thử khi SSE bị ngắt. [server.mjs](../../server.mjs) chỉ thêm năm đường dẫn tĩnh tường minh. Không phục vụ cả thư mục, không thêm API hoặc phụ thuộc máy chủ.
- [render.mjs](../../public/render.mjs) giữ `createRenderer`, `frame`, `drawTerrainViewport`, `drawEffects`, `drawSpellSprites`, `drawNameplates`, minimap và vòng `requestAnimationFrame` cũ. [gfx-sluice.mjs](../../public/gfx-sluice.mjs) dựng nền bằng Canvas theo tọa độ thế giới, lưu bề mặt trong lượt thăm vùng. [gfx-01.mjs](../../public/gfx-01.mjs) ghép phần có hiệu ứng từ WebGL2 trong suốt, không gắn vào DOM. Cảnh báo, sprite, số sát thương, tên, thanh HP và HUD nằm phía trên.
- [gfx-spells.mjs](../../public/gfx-spells.mjs) kiểm tra cả người tung và đường tu trong gói. `world.mjs` phát sự kiện, client khôi phục ID và tuổi. Giữ một mục theo ID, dùng tuổi để dựng đúng pha, không chờ `castKey`. Chỉ loại ID chiêu đã nhận khỏi nhánh Canvas. Những slot cùng tên sau khi chọn phái, đòn hụt, quái, boss, chết, hồi sinh và nhặt đồ tiếp tục theo mã cũ. Không phát chiêu từ từng gói sát thương.
- [Three.js 0.169.0](../../public/vendor/three-0.169.0.mjs) lấy từ `three@0.169.0/build/three.module.min.js`, tệp MIT đi cùng. Khóa SHA-256 trong [test](../../tests/gfx-01.mjs). Nạp động ở Cốc Lam Vụ, không cần CDN. Mỗi lần thay chế độ hoặc vùng đều hủy tài nguyên, bỏ kết quả nạp cũ và có thể quay lại Canvas nếu lỗi nạp, lỗi shader hoặc mất context.
- GLSL chiếu chiều cao bằng y − z. Camera dùng cùng `cameraFor` và độ rung ngang với Canvas. DPR chỉ nhân một lần khi xác định vùng đích. Lưới dùng chung tối đa 32.768 đỉnh, một vật liệu và một bộ đệm cập nhật phần đã dùng. Shader xử lý nét, quầng sáng và texture trong cùng lần vẽ. Hạt theo ID và tuổi, không có đồng hồ mô phỏng thứ hai. Ưu tiên người chơi cục bộ, từ bốn hiệu ứng trở lên giảm mức của đồng đội, sau sáu hiệu ứng đồng đội chỉ giữ đốm chạm.
- Chỉ cắt dải `orb` 330 × 92 từ atlas người chơi, 10 khung 64 × 44, đệm 2 px, UV lùi nửa texel, lấy mẫu gần nhất, không mipmap. Tắt nội suy ở bước ghép, giới hạn bề mặt 960 × 640. Khi các điểm tác động trải rộng hơn có thể thấy bậc pixel trên nét chéo. Không hạ độ phân giải nhân vật. [Nguồn, thông báo bản quyền và đề xuất từng kỹ năng](../hinh-anh/GFX-01-PIXELFX.md).
- [package.json](../../package.json) đăng ký bài hồi quy dùng [kịch bản máy chủ](../../tests/gfx-scene.mjs). Các công cụ trình duyệt được tách khỏi phụ thuộc game. [Cách chạy](../../KIEM-THU.md) · [Kiến trúc](../../KIEN-TRUC.md) · [Mở game](../../README.md) · [Sổ bàn giao](LO-TRINH-PHAT-TRIEN.md).

## Nghiệm thu kỹ thuật

- [`npm.cmd test`](../hinh-anh/gfx-01/regression.txt) hoàn thành **72/72 tệp**, mã thoát 0, giữ nguyên kỳ vọng cũ. [Kịch bản seed 381](../../tests/gfx-01.mjs) chạy ba thế giới độc lập theo cùng chuỗi lệnh. So 120 nhịp × 65 ms về người chơi, vị trí, HP và ý định quái, hiệu ứng, hồi chiêu, XP, túi và vật phẩm dưới đất. Các trường so khớp, gồm một Chưởng trúng bốn mục tiêu, hồi bị từ chối lúc đầy máu và hồi hợp lệ. Test Node gọi bộ dựng hình học trên dữ liệu đã đóng băng. Không dùng nó để kết luận FPS.
- [Hai phiên Playwright](../../tools/gfx-live.mjs) có hai kết nối SSE với cùng phòng. [Lần quay cuối](../hinh-anh/gfx-01/live.txt) cả hai nhận cùng ID Lạc Diệp và cùng 58 sát thương. Chưởng lần đầu trúng ba địch, lần sau trúng hai. Dưỡng Tức hồi 92. Bên 390 × 844 CSS, DPR thiết bị giả lập 2 chọn B + C, chạm tung Chưởng trúng hai địch, tải lại trang và vào lại đúng hồ sơ với Nhập Môn P0b, đồ họa theo URL B. Không có lỗi JavaScript chưa xử lý. Đã rút gọn nhãn bị cắt trên màn hình dọc.
- [Đo camera](../hinh-anh/gfx-01/camera.csv) bằng cách đọc trọng tâm alpha của chớp thật sau ghép và đối chiếu ngược với `screenToWorld`. Tổng 216 mẫu tại độ sâu 1100, 900, 720, 565, ba khổ 1280 × 720, 390 × 844 và 897 × 412 với DPR kết xuất 1, 1,25 và 2. Bốn góc và hai vị trí dịch chuyển, mỗi điểm thử rung ngang −3,93, 0, +3,78. Sai số lớn nhất **0,6598 px CSS** so với ngưỡng 2. Đây là kiểm tra tâm hiệu ứng trong khung, chưa bao quát giao điểm ở mép cắt.
- [Kiểm tra tương thích](../../tools/gfx-check.mjs) phát trùng từng snapshot. Mười lần ra vào vùng bằng gói mô phỏng, mỗi lần còn một hiệu ứng, một hình học và một texture khi tung Chưởng, rời vùng không còn lớp thử. Chuỗi gói từ máy chủ khi đánh hụt → tung → chết → hồi sinh → qua cổng cho số hiệu ứng 0 → 1 → 1 → 0 → 0. Sóng đã xác nhận được tan hết, không tạo lượt tung mới lúc chết. Đã kiểm ngắt rồi nối lại, mất WebGL qua phần mở rộng trình duyệt, chặn tệp Three.js, không có WebGL2, đổi mức tiết kiệm và tắt thử. Trở về Canvas khi lớp thử không dùng được.
- [Kiểm quyền vẽ và thời gian ghép](../hinh-anh/gfx-01/compatibility.json) bằng cách lặp 30 cặp gói Chưởng với cùng ID, quan sát 60 khung mỗi chế độ. Gốc và Nhẹ có 60 lượt vẽ atlas Canvas, 0 lần ghép GL. B và B + C có 0 lượt vẽ atlas trên Canvas chính, 60 lần ghép GL và đỉnh 1 linh cầu mỗi khung. Thời gian gọi `drawImage` trung bình 0,08 ms ở B, 0,10 ms ở B + C, p95 cả hai 0,2 ms. Đây là thời gian gọi phía CPU ở độ phân giải đồng hồ khoảng 0,1 ms, không bao gồm toàn bộ thời gian GPU hoàn tất công việc.

## Hiệu năng

Máy Windows 10.0.26300, i5-10400, RAM 15,83 GiB, Intel UHD Graphics 630, ANGLE Direct3D 11, Chrome 158.0.8127.108 headless. [Công cụ đo](../../tools/gfx-bench.mjs) phát lại các snapshot máy chủ trên bộ kết xuất thật, không có DOM của HUD, truyền mạng, đầu vào người hay quay video trong phép đo. Khung 1280 × 720, DPR 1, độ sâu 565. Mỗi lượt làm nóng 15 giây rồi đo 60 giây. Máy đồng thời chạy kiểm thử Node ở đầu đợt và có tác vụ soạn tài liệu. Đây là phép đo trên máy phát triển, không khóa xung hay tần số quét. Đổi thứ tự Gốc–B–C, C–Gốc–B, B–C–Gốc. Đo theo nhịp `requestAnimationFrame`. FPS trung vị mỗi lượt bằng 1000 chia trung vị khoảng khung. Cột p95 là thời gian khung ở phân vị 95, đơn vị ms.

### Một nhân vật · ba lượt mỗi chế độ

| Chế độ | FPS trung vị từng lượt | FPS trung bình từng lượt | p95 từng lượt (ms) | GL tối đa | Canvas tối đa | Hạt tối đa | Tam giác tối đa | Heap đỉnh MiB |
|---|---|---|---|---:|---:|---:|---:|---:|
| Gốc | 55,56 / 55,56 / 55,56 | 55,75 / 55,76 / 55,79 | 18,10 / 18,10 / 18,10 | 0 | 289 | 0 | 0 | 10,74 |
| B | 55,56 / 55,56 / 55,56 | 55,82 / 55,79 / 55,81 | 18,10 / 18,10 / 18,10 | 1 | 449 | 22 | 486 | 17,92 |
| B + C | 55,56 / 55,56 / 55,56 | 55,83 / 55,80 / 55,75 | 18,10 / 18,10 / 18,10 | 1 | 451 | 72 | 2824 | 21,46 |

[Toàn bộ khung hình solo](../hinh-anh/gfx-01/solo.json). Mỗi dòng `timeline` chứa thời gian khung ms, số lệnh vẽ Three.js, hạt kỹ năng, số ID chiêu đã nhận và số thao tác vẽ trên Canvas chính. Cột Canvas đếm `fill`, `fillRect`, `drawImage`, `fillText`, `stroke`, `strokeRect`, `strokeText`. Đây là số lệnh API, không suy ra số lần GPU xử lý Canvas. Cột GL lấy từ `renderer.info.render.calls`. Những khung không có chiêu GL có 0 lần ghép. Hạt chỉ gồm hạt động kỹ năng WebGL, không tính các pixel trong atlas, lá và bọt trên nền. Heap là đỉnh JS ghi nhận qua Chrome, không phải VRAM.

P95 không tăng trong đợt cuối, dưới ngưỡng phải tối ưu lại 20%. Trên tổng 30.130 khoảng khung, Gốc có 12 khoảng dài hơn 33,33 ms, B có 3, B + C có 4. Lượt đầu của đợt đo kèm bộ đếm GPU trước đó ghi 59,88 / 57,14 / 55,56 FPS và p95 16,8 / 18,1 / 18,1 ms (tăng 7,7%). Các lượt còn lại của đợt đó đều có p95 18,1 ms. Chưa xác nhận 60 FPS ổn định. Nhịp trình duyệt có thể giới hạn cả ba chế độ.

### Mười hai nhân vật cùng tung chiêu

Một lượt riêng mỗi chế độ, 15 + 60 giây. [Dữ liệu 12 nhân vật](../hinh-anh/gfx-01/crowd.json) từ cùng một máy chủ mô phỏng, một trình duyệt phát lại. 12 Chưởng đồng thời trong snapshot, 7 linh cầu có texture ở đỉnh do giảm chi tiết của người khác. Đây là tải hình ảnh, chưa đo khả năng phục vụ 12 kết nối mạng.

| Chế độ | FPS trung vị | FPS trung bình | p95 ms | GL tối đa | Canvas tối đa | Hạt tối đa | Tam giác tối đa | Heap đỉnh MiB |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Gốc | 55,56 | 55,74 | 18,1 | 0 | 301 | 0 | 0 | 11,51 |
| B | 55,56 | 55,71 | 18,1 | 1 | 445 | 106 | 3.316 | 14,07 |
| B + C | 55,56 | 55,86 | 18,1 | 1 | 441 | 156 | 5.654 | 14,10 |

Lượt nhanh đầu bị gián đoạn lúc khởi động trình duyệt, không dùng làm kết quả. Công cụ hiện bắt đầu tính đủ thời gian từ khung lấy mẫu đầu tiên. Bảng 12 nhân vật đo trước lần dịch cung kiếm và mở rộng hai nét lá cuối. Các thay đổi này giữ nguyên số hạt, số đỉnh và vật liệu. Đợt solo ở trên đo lại sau chỉnh. [Rà lại cảnh đông sau chỉnh](../hinh-anh/gfx-01/quick-crowd.json) với 1,3 giây làm nóng và 8,2 giây mỗi chế độ, đủ 12 nhân vật. Lần rà lại cũng ghi 55,56 FPS, p95 18,1 ms và cùng các đỉnh hạt, tam giác và lệnh GL.

### Bộ nhớ đồ họa

- Đỉnh của lớp thử là một lưới và một texture. Ước tính riêng bộ đệm màu RGBA 960 × 640, đệm đỉnh 32.768 × 9 × 4 và dải atlas 330 × 92 RGBA là 3.758.688 byte, khoảng **3,58 MiB**. Bản gốc có 0 byte của lớp này. Chưa tính driver, chương trình shader, sao chép nội bộ, bề mặt ghép hoặc những atlas gốc. Nền Canvas B lưu mặt sân, 16 khung guồng nước và một ảnh sương, khoảng 5,25 MiB nếu lưu RGBA8.
- [Mẫu GPU Process Memory của Windows](../hinh-anh/gfx-01/gpu-log.txt) ghép theo `completed` với chỉ số lượt bắt đầu từ 0 trong [lần đo solo kèm GPU](../hinh-anh/gfx-01/solo-gpu.json) trước lần chỉnh cung và lá. Lấy mẫu xấp xỉ 5 giây một lần theo PID GPU riêng của Chrome, bắt đầu trong lượt thứ ba, gồm cả lúc làm nóng. Bỏ mẫu `completed=9` lúc kết thúc. Bộ nhớ chia sẻ của cả tiến trình nằm trong 85,47–121,67 MiB ở Gốc (30 mẫu), 96,75–133,27 MiB ở B (30) và 96,75–137,91 MiB ở B + C (42). Bộ nhớ chuyên dụng báo 0 trên GPU tích hợp. Không thể quy toàn bộ chênh lệch của tiến trình cho hiệu ứng. Mười lượt chuyển vùng không chứng minh bộ nhớ ổn định qua nhiều giờ.

## Việc còn lại trước khi mở rộng

Giữ Gốc và Nhẹ cho máy yếu, giữ B và C ở chế độ thử. Cần đo điện thoại thật, máy yếu với mục tiêu 30 FPS, phiên dài có HUD, và hỏi người chơi về nhịp né, độ rõ của chân quái, vị trí van khi các nhãn chồng lên nhau. Kiểm tiếp thời gian nạp lần đầu và cạnh nét khi hiệu ứng phân tán trên màn hình DPR cao. Chưa triển khai thêm bản đồ, nâng PixelFX, cài Genex hoặc dùng dịch vụ trả phí.
