# Playtest nội bộ và nghiệm thu P0b / GD-02C

**15/12/2026 · Linh Khê Online**. Đối chiếu [review tại f4c58ce, mục 4–5](../game-design/Linh_Khe_Review_f4c58ce.md), [GD-02, mục 6](../game-design/GD-02.md) và [bàn giao các mốc A](GD-V1.md). Khi bắt đầu, `main`, `origin/main` và `codex/p0a-first-gear` cùng ở `f4c58ceb22d26a8e0214067862a329b61d23f586`. Số đo dưới đây dùng mã đang phát triển trên nền đó. Các tệp đo ghi cả HEAD và trạng thái thư mục có thay đổi.

**Quyết định**. Kế thừa P0a, GD-05A, GD-01A và đối chứng GD-02A. Đã triển khai và kiểm tự động bản thử P0b / GD-02C. Mỗi hướng có ít nhất một tình huống nhanh hơn Nhập Môn trên 8% theo trung vị và một tình huống chậm hơn. **Chưa phát hành**. Ngay lúc mở công pháp, Tụ Phong có thể không rút ngắn trận nếu mở bằng Chưởng. Tán Vân kèm kiếm có thể hạ cả bầy trước khi người thứ hai ra đòn. Chưa quan sát người chơi thật.

## 1. Chạy thử và bảo vệ dữ liệu

Từ thư mục gốc, chọn một lệnh và mở địa chỉ máy chủ in ra. Dừng bằng Ctrl+C. Mỗi nhóm dùng cổng và hồ sơ riêng, chỉ lắng nghe trên 127.0.0.1.

| Lệnh | Cổng | Nhóm trong `.linh-khe-playtest/` | Mục đích |
|---|---:|---|---|
| `npm.cmd run playtest` | 4174 | `control` | Quan sát món đầu trước, luật gốc và không gợi ý thử kiếm |
| `npm.cmd run playtest -- --hint` | 4176 | `control-hint` | Đo riêng tác động của gợi ý |
| `npm.cmd run playtest:p0b` | 4175 | `p0b` | So công pháp sau nhiệm vụ 03 |
| `npm.cmd run playtest:p0b -- --hint` | 4177 | `p0b-hint` | Kiểm kết hợp giao diện, tách khỏi mẫu đầu |

`npm.cmd start` giữ nguyên. Không truyền thu thập mặc định, không có chọn công pháp sớm hay mẹo thử kiếm. Thư mục Playtest bị loại khỏi Git. Thư mục `saves/` của từng nhóm vẫn chứa hồ sơ nhân vật phục vụ đăng nhập. Giữ riêng trên máy thử. Chỉ dùng `events/<runId>.jsonl` để phân tích. Không sao chép nhân vật chính sang nhóm thử.

- [Trình khởi chạy](../../playtest.mjs) truyền `onEvent` vào [máy chủ](../../server.mjs). Mỗi world có muối HMAC mới cho `profileId`. Mỗi lần chạy có `runId` mới. Kết nối lại trong cùng world giữ bộ đếm, tăng số phiên sau ngắt và loại sự kiện trùng theo `eventId`. Máy chủ xử lý gửi lại giao dịch bằng cơ chế biên nhận sẵn có. Mặc lại hợp lệ vẫn là một thao tác, cờ `firstUse` chỉ xuất hiện lần đầu theo mẫu đồ. Khởi động lại giữ hồ sơ, thay mã ẩn danh. Không suy ra D1/D7 hoặc ghép người giữa các lần chạy.
- Nhật ký dùng danh sách trường cho phép. Không ghi đạo danh, khóa phục hồi, token, IP, nội dung chat, tọa độ hoặc toàn bộ gói lệnh. Ghi nhận kết nối, XP thực nhận và phần dư, tạo và nhặt đồ, mặc, dùng và lượng hồi thực, tinh luyện, chọn công pháp, lý do từ chối vào ải, vào ải và kết quả ghép bằng `attemptId`. Mốc `firstCraft` lưu nhánh chế tác. `pill_available` ghi lần đầu có đan và bị thương khi còn sống. `first_hit` ghi đòn trực tiếp gây mất HP đầu tiên và đòn đầu sau mỗi món mới sử dụng, kèm loại quái, chiêu, sát thương, HP còn lại và bạo kích. Một đòn có thể thỏa cả hai mốc.
- Mỗi dòng có thời gian tích lũy, đơn vị ms. `activeMs` tính tới 15 giây sau thao tác gameplay hoặc đòn trúng gần nhất, `waitMs` là phần còn lại khi kết nối, `offlineMs` là khoảng mất kết nối đến lúc trở lại. Hiệu hai dòng cùng mã cho thời lượng từng bước. Đây là ước lượng từ máy chủ. Đọc mô tả lâu hoặc thao tác thuần giao diện có thể bị tính chờ. Tín hiệu hoạt động không ghi thành từng dòng.

## 2. Món đầu và giao diện

[Ca hồi quy](../../tests/first-equipment.mjs) dùng cùng hồ sơ sau chế tác ở 470 tu vi. Tách bản sao khi so trang bị, cố định số ngẫu nhiên chiến đấu 0,5, tiến 20 bước × 40 ms sau mỗi lệnh. Cột kết quả là HP còn lại của cùng loại mục tiêu.

| Mục tiêu | Chuỗi | Tay trống | Phân Lưu Đoản Kiếm +0 |
|---|---|---:|---:|
| Lang Sương 106 HP | Đánh thường → Lạc Diệp | 11 | 0 |
| Lang Sương | Hai Lạc Diệp | 0 | 0 |
| Lang Sương | Ba đánh thường | 0 | 0 |
| Mộc Ảnh 144 HP | Đánh thường → Lạc Diệp | 49 | 33 |
| Mộc Ảnh | Hai Lạc Diệp | 28 | 10 |

Công kích thêm 24 → 33, đánh thường 37 → 44 và Lạc Diệp 58 → 67 trên mục tiêu đủ HP. Trên Lang Sương đòn cuối bị giới hạn bởi 62 HP còn lại khi có kiếm. Bàn Căn Mộc Ảnh 216 HP vẫn tốn bốn Lạc Diệp, lần lượt 58 + 58 + 58 + 42 và 67 + 67 + 67 + 15. Nhánh đan kiểm dùng khi bị thương và nhận Lam Vụ Y. Mặc áo giảm một cú cắn từ 10 xuống 8. Cả bốn tổ hợp `craftQuest` / `loCraft` × kiếm / đan đã qua mất phản hồi, gửi lại, đọc hồ sơ và khởi động lại.

[Gợi ý thử kiếm](../hinh-anh/p0b/goi-y.png) chỉ hiện khi bật riêng, đã mặc đúng kiếm, ở Cốc Lam Vụ và ngoài nguy hiểm. Bấm để chỉ đường tới Lang Sương thường gần nhất. Có thể bỏ qua. Không tự mặc, tự cấp đồ, ép giết thêm hoặc hứa hai đòn luôn hạ mục tiêu.

**Chrome tự động, hai tab trên máy chủ tạm**. Lệnh di chuyển và tương tác điều khiển hành trình, nút chế tác, mặc đồ, chọn công pháp và tung chiêu dùng click hoặc chạm mô phỏng. Hai tab đối chiếu cùng ID quái, cùng lượng trừ HP và cùng trạng thái sau đòn. Đã kiểm tràn ngang bảng, tải lại hồ sơ, đảo nhánh giữa hai kích thước và thử riêng nút gợi ý.

| Lượt | Ảnh bảng so sánh | Nhận kiếm → mặc → đánh | Nhận đan → dùng → mặc áo | Hai tab sau Lạc Diệp của người cầm kiếm |
|---|---|---|---|---|
| 1 | [1366×768](../hinh-anh/p0b/tu-phong-1366.png) và [390×844](../hinh-anh/p0b/tan-van-390.png) | 19,90 → 20,28 → 25,20 s | 20,52 → 28,16 → 31,82 s | 106 → 29 HP |
| 2 | [360×740](../hinh-anh/p0b/tu-phong-360.png) và [1024×768](../hinh-anh/p0b/tan-van-1024.png) | 21,72 → 22,11 → 27,50 s | 22,15 → 31,31 → 33,75 s | 106 → 29 HP |

Mốc tính từ đầu kịch bản từng tab, có chờ mạng và hộ tống. Hai lượt đều hồi 25 HP thực, đăng nhập lại đúng Tụ Phong và Tán Vân. Lượt riêng bật gợi ý chỉ thấy nút ở người cầm kiếm. Lượt máy chủ mặc định không có bảng sớm, đòn của người cầm kiếm trừ 67, hai tab cùng thấy 106 → 39 HP. Ảnh và số đo không thể hiện thời gian tự tìm hiểu của người mới hoặc độ chính xác chạm trên thiết bị thật.

## 3. Sáu phái và 27 ca tử vong

[Trình đo](../../tests/gd02-balance.mjs) giữ chế độ cũ khi bỏ qua tùy chọn. [Điều khiển](../../tests/gd02-controls.mjs) dùng kỹ năng, vùng báo đòn, vị trí và mốc thời gian của world. Trúc Cơ tầng 1 ban đầu, không đồ, bước 65 ms. Cùng dãy seed cho các kiểu điều khiển. Nhân vật tiếp tục nhận XP trong lượt săn.

| Kiểu | Điều khiển | Đơn | Boss | Bầy năm Định Nham Thú | Thắng trên đúng 27 seed cũ |
|---|---|---:|---:|---:|---:|
| `close` | Trận ngắn đứng cách 48, săn áp sát 65 | 3.000/3.000 | 600/600 | 573/600 | 0/27 |
| `range` | Dùng tầm từng chiêu, giữ khoảng cách theo tầm ngắn hơn giữa đánh thường và chiêu đơn trừ 6, lùi với phái đánh xa | 3.000/3.000 | 600/600 | 600/600 | 27/27 |
| `dodge` | Như trên, thêm di chuyển thoát vùng báo đòn | 3.000/3.000 | 600/600 | 600/600 | 27/27 |
| `sustain` | Thêm tự hồi khi dưới 70% HP, đủ linh lực, được phép và hết hồi chiêu | 3.000/3.000 | 600/600 | 600/600 | 27/27 |

[168 nhóm giao tranh](P0B-GIAO-TRAN.csv) gồm sáu phái × bảy tình huống × bốn cách điều khiển, 100 seed mỗi nhóm. Trung vị, p90 và trung bình tính trên lượt thắng. Hết giờ và lỗi đều bằng 0. [108 dòng phát lại](P0B-27-SEED.csv) dùng đúng [danh sách cũ](GD-02A-that-bai.csv), không cộng thêm vào tổng. Khi áp sát, Phù Tu gục 14/100, Trận Tu 13/100. Khi giữ tầm, cả 27 lượt không mất HP và chưa cần dùng hồi. Khoảng cách xuất phát cũng đổi, bầy cận chiến không tiếp cận được. Chưa đủ bằng chứng kết luận vẻ yếu của hai phái hoặc quy công cho né và hồi. Đã sửa riêng lỗi bộ điều khiển đứng trong vùng nghỉ khi đủ tầm nhưng chưa được đánh, rồi đo lại.

### Săn 10 phút tại Trạm Tinh Môn

[120 lượt gốc theo seed](P0B-SAN.csv), năm seed cho mỗi cặp phái và kiểu điều khiển. Mỗi ô bên dưới là **hạ quái / gục / vật liệu** trung bình trong 600 giây.

| Phái | Áp sát | Giữ tầm | Thêm né | Thêm hồi |
|---|---|---|---|---|
| Kiếm | 192,8 / 4,8 / 192,8 | 206 / 2,6 / 204 | 208,2 / 2 / 206,2 | 210,2 / 0 / 210,2 |
| Pháp | 194,2 / 4,6 / 191,2 | 206,4 / 2 / 204,6 | 203,6 / 2 / 201,6 | 205,6 / 0 / 204,8 |
| Thể | 207,4 / 0,2 / 206,4 | 209,4 / 0,4 / 208,4 | 202 / 0 / 201,4 | 202 / 0 / 201,4 |
| Phù | 191,2 / 4,2 / 191 | 207 / 2,2 / 204,6 | 206,2 / 2 / 204,2 | 209,4 / 0 / 209,4 |
| Trận | 196,4 / 4,2 / 193,6 | 205,6 / 2 / 203,8 | 203,8 / 1,8 / 203,4 | 206,6 / 0 / 206,6 |
| Ngự Thú | 194,4 / 4,6 / 194,4 | 209,6 / 2,4 / 207,8 | 209,8 / 2 / 207,6 | 212 / 0 / 212 |

| Giây trung bình mỗi lượt | Giao tranh | Tiếp cận | Đi nhặt và nhặt | Né | Chờ hồi sinh | Rảnh | Bước có ra đòn |
|---|---:|---:|---:|---:|---:|---:|---:|
| Áp sát | 93,10 | 446,04 | 12,68 | 0 | 15,91 | 32,27 | 23,56 |
| Giữ tầm | 98,89 | 390,26 | 70,65 | 0 | 8,12 | 32,08 | 34,00 |
| Thêm né | 86,07 | 341,44 | 66,19 | 74,84 | 6,90 | 24,57 | 31,47 |
| Thêm hồi | 87,22 | 344,15 | 70,97 | 74,16 | 0 | 23,50 | 31,83 |

Sáu cột đầu phân loại theo hành động chính, tổng từng lượt đúng 600.000 ms trước làm tròn. Giao tranh gồm cả chờ chiêu khi đã vào tầm. Cột cuối `attackTicksMs` đếm riêng các bước thực sự bắt đầu hồi chiêu tấn công. `walkingMs` đếm bước thay đổi tọa độ khi sống. Hai phép đếm này có thể trùng các cột trước. Không cộng lại. Khoảng cách đến đồ tăng khi hạ từ xa. Giữ `moving` ở chế độ áp sát để đối chiếu cách đo cũ. Đạt trần XP trung bình sau 89,00 giây ở chế độ này, chưa phải thời gian qua ải.

Thể Tu khi áp sát hấp thu trung bình 1.073,8 sát thương, thực nhận 255,2, gục 0,2 lần so với 4,2–4,8 lần của các phái khác. Khi thêm né và hồi, cả 30 lượt đều sống. Thể Tu chỉ cần trung bình 0,8 lần hồi, các phái khác 6–9,6 lần. Lợi thế phòng thủ còn thấy ở chi phí hồi phục. Năm seed mỗi ô chưa đủ để chỉnh chỉ số.

## 4. Công pháp trong máy chủ thử

**Nguồn**. Hai tên tạm Tụ Phong và Tán Vân do Linh Khê sáng tác trong GD-02 §6, chưa gán cho nhân vật hoặc sự kiện nguyên tác. **Chi tiết giữ**. Giữ bộ Nhập Môn, Luyện Khí → Trúc Cơ và sáu đường tu đã có. **Chuyển thể**. Chỉ đổi hệ số hai kỹ năng hiện có theo lựa chọn của người chơi. Không thêm ô chủ động, cốt truyện hay tài nguyên của bên khác.

Mở Đường tu sau nhiệm vụ 03, kể cả khi chọn đan. Bảng lấy dự kiến trực tiếp từ máy chủ, so từng dòng với Nhập Môn. Lựa chọn miễn phí ngoài giao tranh và ải. Hồ sơ v1 thiếu `earlyPractice` dùng Nhập Môn. Chọn lại, đăng nhập hoặc khởi động lại trong nhóm thử giữ lựa chọn. Qua Thử Mạch chỉ còn lịch sử. Không ghi đè phái, chiêu xem thử hay bộ chiêu Trúc Cơ.

| Công pháp | Lạc Diệp | Tụ Khí Chưởng mỗi đích | Bán kính | Sát thương dự kiến ở 470 tu vi, tay trống, lần lượt Lạc Diệp / Chưởng ít đích / Chưởng từ ba đích |
|---|---|---|---|---|
| Nhập Môn | ×1 | ×1 | 84 | 58 / 87 / 87 |
| Tụ Phong | ×1,15 | ×0,90 | 84 | 67 / 78 / 78 |
| Tán Vân | ×0,90 | ×1,12 từ ba mục tiêu hợp lệ, còn lại ×1 | 96,6 | 52 / 87 / 97 |

Nhân hệ số một lần trên sát thương trực tiếp trước làm tròn. Chụp tập ID trong vòng ở thời điểm tác động, loại trùng, ảo ảnh, đã chết, mục tiêu không nhận sát thương hoặc riêng của người khác. Thời gian hồi Lạc Diệp 680 ms, Chưởng 4.600 ms và giá Chưởng 20 linh lực giữ nguyên. Kiểm 1/2/3/5 đích, hai mép bán kính, quái chạy ra ngoài, đổi liên tục, đổi khi vẫn hồi chiêu, từ chối đổi trong trận và ải, thay phiên khi đang đánh, thử và chọn phái sau đột phá.

### Kết quả mô phỏng theo cặp

[300 nhóm, 30.000/30.000 lượt thắng](P0B-CONG-PHAP.csv). Mỗi nhóm 100 seed. Mười tình huống gồm Lang Sương, Mộc Ảnh, Bàn Căn Mộc Ảnh, Hàm Tỏa Sương Lang, Lam Giác Trạch Thú, hai đội hình năm sói và ba tình huống hai người. Tay trống hoặc cùng kiếm +0, đứng cách 48. Người thứ hai giữ Nhập Môn, cùng trang bị và hành động sau người thử. Hai phiên đối chiếu HP từng ID sau mỗi bước. Các trận đo hiệu lực dùng đội hình dựng riêng với chỉ số server, không phải lượt chơi nhiệm vụ.

- `full` ưu tiên Chưởng, Lạc Diệp, đánh thường theo hồi chiêu tại tổng thưởng chính tuyến 03–06, lần lượt 470, 680, 950, 1.240. `conserve` tại mốc 03 chỉ dùng Lạc Diệp và đánh thường để dành linh lực. Mỗi phép so giữ cùng kịch bản, đồ và seed, chỉ thay công pháp. Không dùng hồi hoặc né chủ động trong phép đo riêng này.
- Trung vị tính theo thứ hạng 50/100, p90 theo 90/100. `gain` = 100 × (1 − trung vị thử / trung vị Nhập Môn). `faster` và `slower` đếm cặp nhanh, chậm. `hpLost` tách phần tăng HP khi lên tầng sang `tierHp`. `damage` và `peer` đo lượng HP trừ thật, `kills` và `peerKills` là số hạ được ghi công. Bước 65 ms là đơn vị mô phỏng, kể cả khi hạ ngay đòn mở. Đã đồng bộ đồng hồ trước lệnh đầu, chạy lặp 6.000 trận tiết kiệm linh lực cho cùng mã băm đầu ra. Không cộng mẫu lặp.

| Phép thử | Nhập Môn → thử, trung vị ms | Nhanh hơn / chậm hơn trên 100 cặp | Nhận xét |
|---|---|---|---|
| Tụ Phong, 470, tay trống, Lam Giác, mở Chưởng | 2.795 → 2.795 | 32 / 0 | Không đạt 8% ở nhịp này. Tỷ trọng Lạc Diệp 47,7% → 53,5%, Chưởng 16,6% → 14,9%. |
| Tụ Phong, 470, tay trống, Lam Giác, để dành linh lực | 3.445 → 2.925 | 66 / 0 | Nhanh hơn 15,09% trong cùng nhịp tiết kiệm. Mở Chưởng vẫn nhanh hơn về thời gian tuyệt đối. |
| Tụ Phong, 950, tay trống, Hàm Tỏa, mở Chưởng | 1.495 → 845 | 77 / 0 | Nhanh hơn 43,48%. |
| Tụ Phong, 950, kiếm, năm sói đứng gần | 65 → 1.495 | 0 / 100 | Chưởng 108 → 97, mất khả năng hạ 106 HP ngay. |
| Tán Vân, 470, tay trống, năm sói trải rộng | 2.925 → 1.495 | 100 / 0 | Nhanh hơn 48,89%. Bán kính lớn phủ cả hai đích cách tâm 90. |
| Tán Vân, 470, kiếm, năm sói đứng gần | 1.495 → 65 | 100 / 0 | Chưởng 96 → 108, đủ hạ cả bầy trong một bước. |
| Tán Vân, 470, hai người có kiếm, Lam Giác | 780 → 845 | 0 / 62 | Chậm hơn 8,33%. Cả hai vẫn được ghi công hạ boss. |
| Tán Vân, 470, hai người có kiếm, năm Mộc Ảnh | 975 → 325 | 100 / 0 | Người sau giảm từ 317,5 xuống 133,56 sát thương, số hạ ghi công trung bình 3,87 → 3,71. |

Trên 8.000 cặp mỗi hướng ở `full`, Tụ Phong nhanh hơn 635, chậm hơn 433. Tán Vân nhanh hơn 1.900, chậm hơn 670. Trên 2.000 cặp mỗi hướng ở `conserve`, các số tương ứng là 363 / 8 và 4 / 654. Các cặp còn lại bằng thời gian. Tại 470 với nhịp mở Chưởng, không nhóm Tụ Phong nào đạt lợi thế 8% trung vị. Chưa sửa hệ số theo kết quả này.

## 5. Sổ kiểm và phạm vi tệp

| Hạng mục | Bằng chứng |
|---|---|
| Hồi quy | `npm.cmd test` đạt 71/71 tệp, gồm 69 tệp có sẵn và [P0b](../../tests/p0b.mjs), [Playtest](../../tests/playtest.mjs). Không hạ kỳ vọng cũ. |
| Hành trình | [GD-01](../../tests/gd01-matrix.mjs) đạt 24/24 tuyến, 216 lượt qua ải, hai đường hộ tống × hai món × sáu phái. Giữ tu vi dư 114/138 ở Luyện Khí và 78 ở Độ Kiếp. |
| Đối chứng | Hai bài `pve-balance` thường và boss hoàn thành. `gd02-balance --confirm --raw` ba cấu hình cũ tái lập 9.000/9.000 đơn, 1.800/1.800 boss và 1.773/1.800 bầy. Phần gốc trùng nhóm áp sát, không cộng hai lần. |
| Ranh giới | Không đổi đường cong XP, điều kiện ải, rơi đồ, HP quái, nền nhân vật, tỷ lệ bạo kích hoặc phái. Chưa làm 01-B, 02-B, UID, v2 hoặc phẩm chất ngẫu nhiên. Không di trú dữ liệu. |

Xem [lệnh chạy lại](../../KIEM-THU.md). Phần chạy thử gồm `package.json`, `.gitignore`, `playtest.mjs`, `server.mjs`, `world.mjs`, `campaign.mjs`, [early-practice.mjs](../../early-practice.mjs). Giao diện nằm trong `public/game.js`, `public/field-hud.css`, `public/profile-panels.mjs`. Ngoài các ca hồi quy và bộ đo sáu phái ở trên còn có [đo công pháp](../../tests/p0b-balance.mjs). Bàn giao gồm bốn CSV, năm ảnh, báo cáo này, [lộ trình](LO-TRINH-PHAT-TRIEN.md), [GD-V1](GD-V1.md), [kế hoạch](../../KE-HOACH.md) và hướng dẫn kiểm thử.

## 6. Việc kế tiếp

1. **P0, chờ người thật.** Thông báo phạm vi ghi nhận, dùng hồ sơ mới cho 5–8 người trên nhóm control. Để tự chọn kiếm hoặc đan, không nhắc mở túi. Ghi mã ẩn danh, thiết bị, nhánh, phút nhận, phút tự dùng, thao tác sai, lý do dừng, mục tiêu tiếp theo. Tính tỷ lệ tự mặc trong 10 phút sau nhận. Với đan chỉ xét người từng mất máu khi có đan. Tách mẫu số, tuyển bổ sung nếu thiếu nhánh. Hỏi sau lượt chơi món giúp gì, làm sao để mạnh hơn và còn thiếu gì để đột phá.
2. **P0, sau đối chứng.** Kiểm trên máy cảm ứng thật, tách mẫu bật gợi ý và mẫu công pháp. Quan sát người chơi nhận ra thay đổi do kiếm hay do công pháp, cách chọn nhịp đánh và khả năng đọc đòn boss. Thử đảo người đánh trước, cho người thứ hai vào muộn và kiểm thời gian có thể tham gia trước khi đổi hệ số hay luật chia công.
3. **Chờ quyết định thiết kế.** Giữ máy chủ chính ở luật hiện tại. Đánh giá riêng ý nghĩa của việc hạ bầy bằng một chiêu và thời gian người thật phải đi nhặt. Chỉ đề xuất điều chỉnh sau khi có dữ liệu này.
