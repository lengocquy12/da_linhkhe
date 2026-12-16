# Chơi thử UI-03, GFX-01 và P0b.1

Chạy thử ngày 15/12/2026 · Bàn giao ngày 16/12/2026 · **Đạt kiểm tra kỹ thuật trên máy phát triển, chờ đánh giá của 5 người mới.** Chưa gộp vào `main`.

[Ảnh và video](../hinh-anh/playtest-ui03-p0b1/index.html) · [Video trực tiếp](../hinh-anh/playtest-ui03-p0b1/ui03-p0b1.webm) · [Yêu cầu gốc](../game-design/Linh_Khe_Review_UI03_P0b1.md) · [Lệnh kiểm tra](../../KIEM-THU.md#bản-chơi-thử-chung-ở-4178)

## Vào bản thử

Tại thư mục gốc của worktree `codex/playtest-ui03-p0b1`, chạy `npm.cmd run playtest:p0b1`, rồi mở [127.0.0.1:4178/?gfx=c](http://127.0.0.1:4178/?gfx=c). Tạo nhân vật thử riêng. Ở Lam Vụ Thôn chưa có lớp B. Vào Cốc Lam Vụ và tới Thềm cống để xem bánh xe nước. Dùng Tụ Khí Chưởng khi còn bộ chiêu nhập môn để xem C. Nhấn F8 về Gốc hoặc đổi ở cuối bảng Đường tu trên cảm ứng. Sau nhiệm vụ 03, đổi công pháp ngoài giao tranh khi còn ở Luyện Khí. Tán Vân cần ít nhất ba mục tiêu hợp lệ để xuất hiện nhịp hai.

Cấu hình P0b.1 dùng `.linh-khe-playtest/p0b1/saves` và `events` trong worktree này. Bản P0b.1 cũ cũng dùng 4178 ở thư mục khác. Đã dừng tiến trình cũ lúc máy chủ báo 0 người và giữ hồ sơ tại chỗ. Không chuyển dữ liệu nhân vật giữa các worktree. P0b vẫn chạy bằng `npm.cmd run playtest:p0b` trên 4175. Giữ nguyên cấu hình chính, XP, sát thương, quái, phần thưởng và định dạng lưu.

## Nguồn và lịch sử

| Thành phần | Commit |
| --- | --- |
| main, giữ nguyên | `ae49bd959bc7a901eb8507f97fe03007c24de284` |
| GFX-01, đã nằm trong lịch sử UI-03 | `be0397acf3c1d6242d88443a85478705d9424dd6` |
| UI-03, nhánh xuất phát | `f2c62ea16540718dba8964e29cd33365542f2640` |
| P0b.1, nhánh ghép vào bản thử | `ce00882d41bf567f18f7079858e5de6942758d32` |
| Tích hợp hai nhánh, chạy ma trận cân bằng | `43ab70077d84b9ae8b461d00aa79660311a33ff1` |
| Bản sửa hiển thị và công cụ kiểm thử | `4dbe036b1efd605ad74f28e719bc78e1cfd8c180` |

Đối chiếu các nhánh nguồn với GitHub và hai [biên bản UI-03](UI-03-NGHIEM-THU.md), [P0b.1](P0B1-NGHIEM-THU.md). Đã giải quyết xung đột ở `package.json`, `KIEM-THU.md` và lộ trình, giữ lịch sử cùng hai lệnh chơi thử. Rà lại README, bảng công pháp trong `public/game.js` và luồng vẽ trong `public/render.mjs`. Sau khi ghép, thay đổi duy nhất ở mã chạy game là tách cảnh báo công pháp trong renderer. Các tệp khác thuộc kiểm thử và tài liệu.

## Kết quả tự động

- [Hồi quy](../hinh-anh/playtest-ui03-p0b1/logs/regression.txt) qua 73/73 tệp, gồm `tests/gfx-01.mjs`, `tests/p0b1.mjs` và `tests/act-two.mjs`. Dùng Node 16.20.2 với npm 8.19.4. Dùng Node 24.22.1 cho ma trận và Playwright, Chrome 158.0.8127.108 và Edge 159.0.4402.55.
- [HTTP 200](../hinh-anh/playtest-ui03-p0b1/logs/http.txt) cho trang, URL thử, game, quest-guide, GFX-01, Three.js và renderer. [Hai nhân vật mới trên 4178](../hinh-anh/playtest-ui03-p0b1/logs/ui-live.txt) có ID khác nhau, cùng nhìn thấy hai lần Tụ Khí Chưởng có ID 5 và 7. Máy chủ ghi nhận hai lượt kết nối, hai lần đánh đầu và hai lượt rời phòng thuộc P0b.1. Chỉ lưu log kiểm thử đã lọc trong Git.
- [Hành trình chính](../hinh-anh/playtest-ui03-p0b1/logs/ui-journeys.txt) chạy trên các máy chủ cổng tạm với `practice:true, p0b1:true` và `?gfx=c`. Mỗi lượt tạo nhân vật mới, không nạp tiến độ dựng sẵn. Thẻ đưa nhân vật tới đích. Kịch bản tự bấm Men bờ lau, dẫn Thợ Nêm, chọn rèn Phản Lưu Đoản Kiếm, kiểm tra Thềm cống, chọn tinh anh, dùng kỹ năng và gạt van. Mỗi lượt chỉ có một lệnh kiểm tra và một lệnh gạt van. HUD chuyển sang nhiệm vụ 05 “Gài nêm giữ van phụ dưới”.
- [Kiểm tra thao tác riêng](../hinh-anh/playtest-ui03-p0b1/logs/ui-checks.txt) trên cả ba kích thước gồm đổi ghim khi lệnh đang chờ, đi tay, dừng khi chuyển vùng, E trên desktop, chạm đúp trên màn hình nhỏ và hai nhân vật cùng tung chiêu với một máy dùng đồ họa nhẹ. Lượt đi chính còn kiểm dừng sau khi sang vùng. [Ghim việc phụ và trở lại chính tuyến](../hinh-anh/playtest-ui03-p0b1/logs/ui-side.txt) trên 390 px không phát lệnh giải phù. Các bài mở nhật ký chủ động tách khỏi phép đo đi chính tuyến.

| Chrome | Bấm Kiểm tra | Bấm Gạt van | Thấy nhiệm vụ 05 và chụp xong | Mở nhật ký | Bị hạ trước van | Dưỡng Tức |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [1366 × 768](../hinh-anh/playtest-ui03-p0b1/logs/1366-journey.json) | 32,895 s | 37,658 s | 39,004 s | 0 | 0 | 1 |
| [360 × 740](../hinh-anh/playtest-ui03-p0b1/logs/360-journey.json) | 31,583 s | 35,832 s | 36,713 s | 0 | 0 | 1 |
| [390 × 844](../hinh-anh/playtest-ui03-p0b1/logs/390-journey.json) | 38,421 s | 42,926 s | 43,783 s | 0 | 0 | 1 |

Đồng hồ bắt đầu sau khi HUD sẵn sàng, gồm thời gian đợi, chụp màn hình và thử hủy. Mỗi JSON ghi thời điểm từng bước và lệnh. Kịch bản bấm Dưỡng Tức theo lịch và ghi nhận hiệu ứng máy chủ. Cả ba lượt hiện dòng “Né vệt báo, đánh khi rễ hạ”. Chưa suy ra mức hiểu hoặc tốc độ chơi của người mới. [Video 1366 × 768](../hinh-anh/playtest-ui03-p0b1/logs/video.json) dài 42,72 giây tính cả màn hình vào phòng, đã mở lại và kiểm tra khung cuối.

## Hai nhịp Tán Vân

Bản ghép đầu tiên [mất vòng và nhãn](../hinh-anh/playtest-ui03-p0b1/logs/echo-before.txt) vì mã vẽ bỏ qua toàn bộ hiệu ứng do Three.js nhận. Vẫn có sát thương nhịp hai. Đã chuyển vòng báo, nhãn Tán Vân và nhãn đánh lặp Tụ Phong sang bước chung trước khi bỏ qua phần vẽ chiêu. Giữ vòng tại tâm do máy chủ gửi. Thời gian 390 ms và luật xét mục tiêu không đổi.

`tools/playtest-graphics.mjs` chỉ theo dõi lệnh vẽ trong tab kiểm thử. `tools/ui03-browser.mjs` kiểm cảnh B, lần ghép WebGL và ID chưởng C. `tools/p0b1-browser.mjs` dùng riêng hai hồ sơ thử mốc 03, 470 tu vi. Chrome chọn Tán Vân, Edge mô phỏng cảm ứng 390 × 844 chọn Tụ Phong. Cả hai khôi phục lựa chọn sau đăng nhập. Đã sửa bài thử để đợi cụm quái dừng và lưu gói sự kiện ngay khi tới, tránh bấm khi mới có hai đích hoặc bỏ lỡ sự kiện trong lúc chụp ảnh.

| Hai trận độc lập | Lệnh vẽ chưởng | Kết quả chung của hai máy |
| --- | --- | --- |
| [B + C](../hinh-anh/playtest-ui03-p0b1/c-signal.png) · [log](../hinh-anh/playtest-ui03-p0b1/logs/echo-finalc.txt) | ID 13 do C vẽ, không có bản PixelFX | [3 đích, 2 đòn nhịp hai × 10, Lạc Diệp ID 37](../hinh-anh/playtest-ui03-p0b1/logs/c-shared.json) |
| [F8 về Gốc](../hinh-anh/playtest-ui03-p0b1/pixel-signal.png) · [log](../hinh-anh/playtest-ui03-p0b1/logs/echo-finalpixel.txt) | ID 13 do PixelFX vẽ, 0 lần ghép WebGL sau khi vào trận | [3 đích, 3 đòn nhịp hai × 10, Lạc Diệp ID 38](../hinh-anh/playtest-ui03-p0b1/logs/pixel-shared.json) |

Trong mỗi trận, hai trình duyệt khớp ID, HP và sát thương, đều vẽ vòng, nhãn và số Ⅱ. [Ảnh B + C](../hinh-anh/playtest-ui03-p0b1/c-signal.png) có một đòn bạo kích hạ mục tiêu ngay nhịp đầu. Số đòn của hai trận khác nhau không dùng để suy ra thay đổi cân bằng. [Kiểm camera](../hinh-anh/playtest-ui03-p0b1/logs/gfx-check.txt) qua 216 phép đo, sai lệch tối đa 0,6598 px CSS. Đã kiểm 10 lần quay lại, mất ngữ cảnh, thiếu WebGL, chặn tải Three.js, chế độ nhẹ và tiết kiệm. Chưa đo FPS trên điện thoại thật.

## Kính Khôi trong Hồi II

[Đối chứng và bản sửa](../hinh-anh/playtest-ui03-p0b1/logs/act-two.jsonl) chạy seed 0–99 bằng `tools/act-two-seeds.mjs`. Giữ `random: () => 1` và truyền riêng `combatRandom` có seed. Ở khoảng cách cũ 111, 10/100 seed hết hạn gồm 8, 25, 27, 38, 49, 60, 71, 77, 82, 95. Cả 10 lần Kính Khôi đã biến mất, kiếm phổ đã nhận. Hai tia lệch ±0,49 radian với nửa bề rộng 22,5. Ở khoảng cách 111, nhân vật đứng giữa hai tia nên được tính né ngay khi vào pha Phản Quang sớm.

Seed 8 có đòn đầu bạo kích 170. Ở 720 ms quái còn 478 HP, cả hai tia không chạm vị trí đứng. Bảy đòn ghi nhận 170, 162, 49, 49, 147, 147 và 86. Sau khi vượt hạn 15.000 ms ở bước mô phỏng 15.030 ms, nhân vật còn 293 HP, quái đã chết, nhiệm vụ xong bước 3. Bài thử chờ một trạng thái đã bỏ qua.

Trong `tests/act-two.mjs`, đứng cách 32 để thực sự ở trong vùng cảnh báo trong giai đoạn chưa né. Giữ nguyên yêu cầu thấy 1 HP và chưa sở hữu kiếm phổ, sau đó né, phản công rồi nhận thưởng. **100/100 seed qua** với cùng hạn và cùng luật. Seed 8 là mặc định. Giữ `--control` tại 111 để tái hiện.

## Cân bằng và phần còn mở

[Hai ma trận](../hinh-anh/playtest-ui03-p0b1/logs/balance.txt) theo [P0b](../hinh-anh/playtest-ui03-p0b1/logs/p0b-meta.json) và [P0b.1](../hinh-anh/playtest-ui03-p0b1/logs/p0b1-meta.json) đã chạy lại 144.000 lượt. Cả 24.000 cặp Nhập Môn giống hệt, 19.200 lượt người đứng yên không đóng góp. Hai bảng 720 dòng khớp [CSV P0b](p0b1/p0b.csv) và [CSV P0b.1](p0b1/p0b1.csv) sau chuẩn hóa xuống dòng.

- Mốc 03 đánh đủ chiêu, thời gian trung vị Lam Giác tay trống giảm từ 2.795 xuống 2.210 ms với Tụ Phong, kiếm +0 từ 2.210 xuống 2.145 ms. Năm Lang Sương đứng giãn, tay trống giảm từ 2.925 xuống 1.495 ms với Tán Vân.
- Khi cả hai cầm kiếm +0 đánh bầy sát nhau ở mốc 03, B không có lượt hạ giảm từ 100/100 xuống 0/100 khi A Tán Vân đi trước hoặc B chậm 260 ms. B đi trước vẫn 0/100. Ở mốc 05–06, B chậm 260 ms vẫn trắng lượt 100/100 cho cả Nhập Môn và Tán Vân. Cần quan sát bãi chung với người chơi lệch cấp trước khi đề xuất điều chỉnh.

### Phiếu quan sát người chơi thật

Chưa có mẫu. Cần 5 người chơi mới độc lập, không hướng dẫn trước. Đạt khi ít nhất 4/5 tự tìm **Tự đi** trong 10 giây và biết bấm **Kiểm tra** ở Thềm cống. Đo riêng trên điện thoại thật. Quan sát [lúc vừa rèn xong](../hinh-anh/playtest-ui03-p0b1/390-village.png) và [lúc đến gần quái](../hinh-anh/playtest-ui03-p0b1/360-arrived.png). Nếu có chạm nhầm do nhiều lời nhắc, thử thu gọn gợi ý kiếm thành một hàng có thể mở lại sau khi đóng thoại. Hiện giữ quyền so sánh kiếm và chỉ số quái.

| Lượt | Thiết bị | Giây đến Tự đi | Hành động đầu tại Thềm cống | Mở nhật ký tìm đường | Chạm nhầm và vị trí | Bị hạ trước van | Hiểu né và dùng Dưỡng Tức |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | | | | | | | |
| 2 | | | | | | | |
| 3 | | | | | | | |
| 4 | | | | | | | |
| 5 | | | | | | | |
