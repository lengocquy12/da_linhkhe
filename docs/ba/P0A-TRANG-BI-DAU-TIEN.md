# P0a · Món đồ đầu tiên ở Cốc Lam Vụ

**14/12/2026 · Đạt kiểm thử kỹ thuật. Chưa đo với người chơi mới.** Nhánh `codex/p0a-first-gear` dựa trên `0ca0694`. [Báo cáo thiết kế, mục 5](../game-design/Linh_Khe_Audit_2026-12-14.md) và [GD-05, mục 3](../game-design/GD-05.md) là căn cứ kiểm tra. Hướng dẫn cho người thử ở cuối trang.

## Đối chiếu mã và thay đổi

- Khi bắt đầu, `main` và `codex/ui-01-review` đã cùng trỏ tới `0ca0694`. Mô tả `main` ở `5607051` trong audit là thời điểm trước khi hợp nhất. Kiểm lại [danh mục](../../campaign-data.mjs) cho kết quả khớp audit với 11 vùng săn, 2 khu dân cư, 9 cảnh giới, 24 nhiệm vụ chính, 26 phụ, 6 phái, 76 trang bị, 14 vật liệu, 10 tiêu hao và 52 công thức. Năm nhóm quái lần lượt có 23 thường, 24 tinh anh, 12 boss, 11 boss vùng và 1 boss thế giới. Chín tổng tu vi chính tuyến đều bằng ngưỡng tương ứng.
- [Linh Lô](../../public/linh-lo-panel.mjs) vốn đã có nút mặc nhanh. Biên nhận nay hiện mức chênh khi mặc, **Mặc ngay** và **Xem trong Túi**. Nếu đang mặc món khác, nút so sánh mở đúng món trong túi để người chơi quyết định. Phần nguyên liệu thiếu sau khi chế ghi rõ đó là cho lần tiếp theo.
- [Điều khiển](../../public/game.js) và [Túi đồ](../../public/profile-panels.mjs) dùng chung trạng thái chờ. Chỉ báo thành công khi thấy ô thay đổi trong dữ liệu máy chủ. Tách chỉ số vừa thay đổi khỏi dự báo khi tháo. Hiện sát thương kỹ năng dự kiến từ hai bản cập nhật cùng tầng, cảnh giới và phái. [Nút dưới nhiệm vụ](../../public/index.html) mở đúng ô nếu chưa mặc kiếm ở nhiệm vụ 04 hoặc áo ở nhiệm vụ 05.
- Linh Lô hướng dẫn dùng bình thuốc khi bị thương và cách nhận Lam Vụ Y. [Máy chủ](../../campaign.mjs) báo phần sinh lực **thực hồi** cho người dùng đan. Bảng ghi **Sinh lực tối đa** cho áo. Giữ nguyên tu vi, công thức sát thương, xác suất rơi, phí chế, điều kiện vào ải và định dạng lưu.
- Giao diện sử dụng [kiểu Linh Lô](../../public/linh-lo.css), [bảng nhân vật](../../public/character-panel.css) và [HUD](../../public/field-hud.css) hiện có. Không tự mặc đồ, không thêm ô trang bị hay hệ thống mới.

## Đối chứng sát thương và hồi phục

Nhân vật sau nhiệm vụ 02 có 250 tu vi, tầng 3, công thêm 12. Hoàn thành nhiệm vụ 03 cho 220 tu vi, lên tầng 5 với 470 tu vi và công thêm 24 khi tay trống. **12 điểm do lên tầng** tách khỏi **9 điểm do kiếm**.

Mỗi ô sát thương dưới đây ghi **dự kiến / HP quái thực mất**. Dùng cùng hồ sơ, cùng tầng và bộ Nhập Môn. Khởi tạo lại giao tranh cho mỗi đòn để luôn có Lang Sương đủ 106 HP. Đặt người thử cạnh quái trong phép đo. Không sửa HP quái. Kiểm hiệu số HP trên hai snapshot, lượng sát thương trong sự kiện và `hitDamage` của máy chủ.

| Trạng thái | Công thêm | Đánh thường | Lạc Diệp |
| --- | ---: | ---: | ---: |
| Chế xong, chưa mặc | 24 | 37 / 37 | 58 / 58 |
| Mặc kiếm +0 | 33 | 44 / 44 | 67 / 67 |
| Tháo | 24 | 37 / 37 | 58 / 58 |
| Mặc lại | 33 | 44 / 44 | 67 / 67 |
| Đối chứng riêng với kiếm +1 | 36 | 46 / 46 | 70 / 70 |
| Đối chứng riêng với kiếm +3 | 42 | 51 / 51 | 76 / 76 |

Hai dòng cuối dùng hồ sơ dựng sẵn ở 470 tu vi trong [kiểm thử thuộc tính](../../tests/character-stats.mjs). Lượt đi từ thôn chỉ rèn kiếm +0. Tháo và mặc lại thêm 20 lần trên mỗi hồ sơ kiếm +0 vẫn có một kiếm, tiền giữ nguyên và công luân phiên 24/33. Đối chứng dùng số ngẫu nhiên cố định cho giao tranh. Mục tiêu hệ Thủy, không thuận khắc, không hụt, bạo kích, giáp, sơ hở hoặc sát thương bị giới hạn bởi lượng máu còn lại.

**Đan và áo.** Khi đầy sinh lực, dùng đan không tiêu vật phẩm. Khi thiếu ít nhất 56, hồi đúng 56 và hết một viên. Trong hai lượt trình duyệt cuối, nhân vật chỉ thiếu 25 và hồi 25. Sau khi hạ Bàn Căn Mộc Ảnh và gạt van phụ trên ở nhiệm vụ 04, người chơi nhận một Lam Vụ Y. Mặc áo ở cùng tầng 6 làm sinh lực tối đa tăng 198 → 210, phòng ngự 0 → 2. Một cú cắn của Lang Sương làm mất 10 → 8 HP. Công và sát thương gây ra giữ nguyên khi thay áo.

**Hai tab cùng bãi.** Khi người cầm kiếm dùng Lạc Diệp, cả hai tab nhận cùng đòn 67, HP Lang Sương 106 → 39. Một lượt kiểm tra trước đó có bạo kích 101, HP 106 → 5. Lượt này được tách khỏi đối chứng thường. Ở trận tinh anh riêng của nhánh đan, Lạc Diệp 58, Tụ Khí Chưởng 87 và đánh thường 37 đưa Bàn Căn Mộc Ảnh từ 216 xuống 34 HP. Đòn kết thúc chỉ trừ 34 HP còn lại. Nhật ký hai lượt cuối không ghi nhận bạo kích, giáp, thuận khắc hay sơ hở ở các đòn này.

## Gửi lại, ngắt kết nối và lưu

[Ca P0a](../../tests/first-equipment.mjs) tạo bốn hồ sơ qua HTTP trên bốn máy chủ loopback, mỗi hồ sơ có thư mục lưu tạm riêng. [Trình khách thử](../../tests/http-player.mjs) dùng chung với [ca hộ tống](../../tests/escort-reconnect.mjs). [Đường đi](../../tests/first-item-route.mjs) dùng lệnh di chuyển, tương tác và chọn bờ lau. Không cấp sẵn nhiệm vụ hay nguyên liệu.

| Kiểm tra | Kết quả |
| --- | --- |
| `craftQuest` với từng món | Tiến độ đã sang nhiệm vụ 04 khóa lượt cũ. Gửi lại với số thứ tự mới không nhận thêm phần thưởng hay tạo biên nhận Linh Lô. |
| `loCraft` với từng món | Gửi lại cùng `operationId` trả đúng biên nhận đã lưu. Số lượt tiếp theo giữ nguyên. |
| Kiếm | 53 − 12 + 15 = 56 linh thạch. Thanh Thiết 3 → 1, Lang Nha 1 → 0, Lam Diệp Thảo vẫn 3. Có đúng một kiếm. |
| Đan | 53 − 8 + 15 = 60 linh thạch. Lam Diệp Thảo 3 → 1, Thanh Thiết vẫn 3, Lang Nha vẫn 1. Có đúng một viên trước khi dùng. |
| Mất phản hồi và khởi động lại | Đóng kết nối HTTP tại lúc máy chủ sắp trả 204 sau khi ghi đĩa. Đóng luồng sự kiện, dừng máy chủ, mở lại bằng cùng khóa, đi lại tới lò rồi gửi lại. So toàn bộ tiền, túi, đồ đang mặc, tu vi, nhiệm vụ, chỉ số và biên nhận. Đạt 4/4. |
| Khôi phục sau giao tranh | Cùng hồ sơ được mở trong mô phỏng có kiểm soát, ghi qua bộ lưu của game rồi mở lại qua máy chủ HTTP mới. Hai hồ sơ kiếm ở nhiệm vụ 04, hai hồ sơ áo ở nhiệm vụ 05. Trong Chrome cũng đã tải lại và chọn Tiếp tục ở cả hai hướng. |

[Nhật ký HTTP và giao tranh](../hinh-anh/p0a/http.txt) ghi mili giây từ đầu từng ca HTTP. Đồng hồ mô phỏng bắt đầu lại khi vào phép đo giao tranh. Hai loại thời gian này được ghi tách riêng.

## Thời gian và giao diện

**Tự động trên Chrome 158, ngày 14/12/2026.** Hai tab với hai nhân vật mới mỗi lượt. Thời gian dưới đây tính bằng giây kể từ khi tab nhận trạng thái chơi, làm tròn đến 0,01 giây. Lệnh đi theo tọa độ và tương tác nhiệm vụ được gửi qua API thật. Tạo nhân vật, chế, mặc, xem túi, ra đòn đầu tiên, dùng bình thuốc và vào lại dùng nút trên giao diện. Không dùng hồ sơ người chơi. Có chờ qua cổng, nhận dữ liệu và chụp ảnh, không có thời gian tự đọc hay tìm đường của người mới.

| Mốc đã thấy | A · Kiếm 1366 × 768 | A · Đan 390 × 844 | B · Kiếm 360 × 740 | B · Đan 1024 × 768 |
| --- | ---: | ---: | ---: | ---: |
| Gặp Mộc Tầm | 0,92 | 0,47 | 0,82 | 0,75 |
| Đo bia | 2,49 | 2,11 | 2,31 | 2,42 |
| Báo Mộc Tầm | 3,72 | 3,69 | 3,60 | 3,99 |
| Chọn bờ lau với Thợ Nêm | 5,79 | 6,04 | 5,90 | 6,44 |
| Qua Cọc trắng | 6,28 | 6,56 | 6,35 | 6,86 |
| Báo về thôn, nhận nguyên liệu | 8,32 | 8,95 | 8,31 | 9,21 |
| Hỏi Bà Liên | 9,64 | 10,41 | 9,64 | 10,66 |
| Hái thảo | 13,59 | 14,07 | 13,54 | 14,21 |
| Lấy quặng | 14,45 | 14,90 | 14,42 | 15,07 |
| Về thôn | 17,61 | 18,06 | 17,56 | 18,22 |
| Tới lò | 18,50 | 19,30 | 18,43 | 19,27 |
| Chế xong | 18,79 | 19,67 | 18,92 | 19,56 |
| Mặc kiếm | 18,98 | — | 19,12 | — |
| Đòn đầu trúng Lang Sương | 22,58 | 22,62 | 22,21 | 22,48 |
| Dùng đan | — | 25,04 | — | 24,83 |
| Nhận Lam Vụ Y | — | 26,48 | — | 26,03 |
| Mặc áo | — | 27,01 | — | 26,71 |

[Nhật ký A](../hinh-anh/p0a/chrome-a.txt) và [nhật ký B](../hinh-anh/p0a/chrome-b.txt) có cả thời điểm qua từng cổng. Lần đầu chạy thử, vừa lấy quặng xong thì bị quái đánh khiến cổng từ chối chuyển vùng. Trình thử đợi hết giao tranh rồi tương tác lại nếu còn ở cốc. Giữ luật chuyển vùng. Không cần săn lặp để đủ vật tư.

| Bằng chứng | Các trạng thái đã kiểm |
| --- | --- |
| 1366 × 768 | [Rèn xong](../hinh-anh/p0a/ren.png) · [Mặc kiếm](../hinh-anh/p0a/mac-kiem.png) |
| 360 × 740 | [Hai nút sau khi rèn](../hinh-anh/p0a/doi-ren.png) · [Chỉ số](../hinh-anh/p0a/doi-mac-kiem.png) · [Đúng món trong túi](../hinh-anh/p0a/doi-tui-kiem.png) |
| 390 × 844 | [Đầy sinh lực](../hinh-anh/p0a/dan.png) · [Nhận áo](../hinh-anh/p0a/nhan-ao.png) · [Trước khi mặc](../hinh-anh/p0a/so-sanh.png) · [Sau khi mặc](../hinh-anh/p0a/mac-ao.png) |
| 1024 × 768 | [Mặc áo](../hinh-anh/p0a/doi-mac-ao.png) |

Đã kiểm hai chiều bố cục kiếm và đan, các nút, cuộn, vùng bấm, mở xem trước khi tháo, tháo rồi mặc lại. Đã tách thông báo nhiệm vụ khỏi nút so sánh trên màn hẹp. Các khối được kiểm không tràn ngang. Cảm ứng dùng mô phỏng trình duyệt.

## Chạy lại và phần cần quan sát

- Tại thư mục gốc chạy `npm.cmd test` theo [hướng dẫn](../../KIEM-THU.md). Cả 67 tệp đạt trên Node 16.20.2, gồm ca P0a mới. Chạy riêng `node tests/first-equipment.mjs` cũng đạt trên Node 24.22.1. Ảnh và nhật ký Chrome được ghi ở lượt kiểm riêng, không sinh bởi lệnh npm.
- Chạy lại ma trận ở mục 6 của audit. Cả sáu phái qua 9 ải trên hai tuyến, 98 bước với bờ lau + kiếm và 100 bước với bờ đá + đan. Tổng 12/12 lượt. Hai lệnh `node tests/pve-balance.mjs` và `node tests/pve-balance.mjs --boss` ghi 600/600 và 120/120 lượt thắng, số liệu khớp bảng audit trong cấu hình thử đó.
- **Chưa có người chơi thật hoặc thiết bị cảm ứng thật.** Chưa kết luận đạt mục tiêu mặc đồ trong 5–8 phút. Mời 5–8 người chưa biết đường, để tự chọn nhánh, không nhắc mở túi. Ghi mã ẩn danh, thiết bị, thời gian từng bước, phút chờ, số lần săn lại, chỗ bấm nhầm, lúc tự mặc hoặc dùng, đòn đầu, nguyên nhân dừng. Hỏi món đang mặc, nguồn công và điều kiện đột phá. Theo dõi riêng tỷ lệ tự dùng đúng món trong số người nhận được món, lấy 4/5 làm tín hiệu thử ban đầu theo audit.
- Giữ P0b, P0c và mọi hệ thống mở rộng ngoài phạm vi đợt này.
