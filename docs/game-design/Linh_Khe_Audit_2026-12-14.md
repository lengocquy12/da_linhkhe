# Linh Khê Online • Đánh giá thiết kế và tiến độ 14/12/2026

**Kết luận** — Có thể tổ chức chơi thử nội bộ có quan sát. Mốc tiếp theo là P0a. Ưu tiên giúp người chơi chủ động dùng món vừa chế và thấy tác dụng trong trận. Chưa đủ bằng chứng mở Alpha công khai hoặc cam kết 260 giờ.

## 1. Phạm vi

- [main · 5607051](https://github.com/lengocquy12/da_linhkhe/tree/56070516345f7e549354cdb2d72551392f4251bf) còn mô tả demo một phòng, bốn bài trong lệnh test.
- [codex/ui-01-review · 0ca0694](https://github.com/lengocquy12/da_linhkhe/tree/0ca06946b504fef3f8cf145279ec2d6e86866b3f) là bản đánh giá. [Lộ trình](https://github.com/lengocquy12/da_linhkhe/blob/0ca06946b504fef3f8cf145279ec2d6e86866b3f/docs/ba/LO-TRINH-PHAT-TRIEN.md) có thứ tự ưu tiên và điều kiện nghiệm thu. KE-HOACH.md giữ lịch sử.
- Đọc mã, lấy các tệp cần thiết qua GitHub và chạy Node.js 24.24.0 trên bản sao riêng. Không thay đổi repo. Chưa trực tiếp chơi UI, kiểm cảm ứng, đo tải 1.000 người hay theo dõi người chơi thật. Không suy ra tỷ lệ hoàn thành toàn game từ số tệp hoặc số test.

## 2. Kiểm kê và độ tin cậy

Đếm trên các export trong [campaign-data.mjs](https://github.com/lengocquy12/da_linhkhe/blob/0ca06946b504fef3f8cf145279ec2d6e86866b3f/campaign-data.mjs). Mỗi mục là một định nghĩa, có thể dùng lại tài nguyên hoặc cơ chế.

| Hệ thống | Quy mô | Giới hạn diễn giải |
|---|---|---|
| Thế giới | 11 vùng săn, 2 khu dân cư | Không đồng nghĩa 13 vòng chơi riêng |
| Chính tuyến | 24 nhiệm vụ, 9 cảnh giới, 9 ải | Sáu nhiệm vụ ở Luyện Khí, ba ở mỗi cảnh giới Trúc Cơ và Kim Đan, hai ở mỗi cảnh giới sau |
| Nhiệm vụ phụ | 26, trong đó 13 không khóa theo phái | Sau lọc riêng theo phái tối đa 15 cho năm phái, 16 cho Ngự Thú. Còn điều kiện vùng và tiến trình |
| Quái | 23 thường, 24 tinh anh, 12 boss, 11 boss vùng, 1 boss thế giới | Đây là phân loại rank trong mã |
| Vật phẩm | 76 trang bị, 14 nguyên liệu, 10 tiêu hao, 52 công thức | Số công thức tính riêng. Chưa đo món nào người chơi thật muốn giữ |
| Phái | Kiếm, Pháp, Thể, Phù, Trận, Ngự Thú | Mở sau Thử Mạch. Giai đoạn Nhập Môn dùng chung bộ chiêu |

Tài liệu cần đồng bộ. DOI-CHIEU-GAME.md ghi 23 nhiệm vụ chính ở mốc cũ. PHAM-GIOI-MOT-NAM.md ghi 24 phụ và tối đa 14 trên một nhân vật. Đánh dấu ngày chụp số liệu hoặc sinh bảng từ dữ liệu game. Giữ đúng Mộc Tầm, Tụ Khí Chưởng và năm ô đồ theo bản chạy.

## 3. Bằng chứng thực thi

**npm test đạt 66/66 tệp** sau khi lấy đủ ảnh và tài liệu mà test yêu cầu. Bao gồm kiểm tra giao tranh, nhiệm vụ, hai phiên, boss, lưu sau khởi động lại và nhiều ca UI theo mã. Không phải 66 lượt chơi trên trình duyệt.

**Chính tuyến đạt 12/12 lượt bổ sung.** Chạy tests/campaign.mjs với LINH_KHE_TEST_ESCORT lần lượt reed và stone, mỗi tuyến dùng sáu giá trị LINH_KHE_TEST_PATH. Tuyến reed đi với kiếm, stone đi với đan. Không kết luận đã thử chéo mọi ghép cặp. Script điều khiển qua trạng thái thế giới, biết mục tiêu, né theo vùng báo đòn, không cần đọc thoại.

| Phái | Reed + kiếm | Stone + đan |
|---|---:|---:|
| Kiếm Tu | 98 bước, 9 ải | 100 bước, 9 ải |
| Pháp Tu | 98 bước, 9 ải | 100 bước, 9 ải |
| Thể Tu | 98 bước, 9 ải | 100 bước, 9 ải |
| Phù Tu | 98 bước, 9 ải | 100 bước, 9 ải |
| Trận Tu | 98 bước, 9 ải | 100 bước, 9 ải |
| Ngự Thú | 98 bước, 9 ải | 100 bước, 9 ải |

**Điểm nghẽn thiết kế.** Cộng thưởng XP chính tuyến theo từng cảnh giới được 1.240, 920, 1.160, 1.210, 1.280, 1.380, 1.480, 1.560 và 1.660. Cả chín tổng đều bằng đúng ngưỡng cảnh giới tương ứng. Điều này bảo đảm đường solo. Khi đầy tu vi, vẫn cần hoàn thành nhiệm vụ và đến đúng bia. Nếu chỉ tăng ngưỡng, người chơi có thể phải lặp quái mà chưa có quyết định thú vị nào.

Trong hai lượt đo bổ sung với Pháp Tu và reed, lấy chênh lệch biến now của tests/campaign.mjs từ đầu đến sau ải cuối, kết quả 280,600 và 282,821 giây mô phỏng. Từ lúc chọn phái đến kết thúc, tại mỗi chốt qua ải vũ khí vẫn là Dẫn Mạch Quản. Script chỉ kiểm tra kiếm đã vào túi ở bước chế tác. Không có lệnh mặc kiếm hoặc nâng cấp chủ động trong tuyến này. Thời gian đo bỏ qua việc đọc, suy nghĩ, tìm đường thủ công và thao tác UI. Đây là bằng chứng có đường đi rất ngắn với người biết sẵn đáp án, không phải dự báo thời lượng của người mới hoặc toàn bộ nội dung phụ.

**Kiểm tra riêng tại nhiệm vụ 03.** Trên bản sao tạm của tests/campaign.mjs, sau lệnh craftQuest đầu tiên, gửi lại craftQuest cùng món với seq mới rồi mặc, tháo và mặc lại. Quan sát campaign.attributes.power và skills.basic/strike.hitDamage ở 470 tu vi.

| Thao tác | Công thêm | Đánh thường | Lạc Diệp | Linh thạch | Số kiếm trong kho sở hữu |
|---|---:|---:|---:|---:|---:|
| Rèn | 24 | 37 | 58 | 56 | 1 |
| Gửi lại | 24 | 37 | 58 | 56 | 1 |
| Mặc | 33 | 44 | 67 | 56 | 1 |
| Tháo | 24 | 37 | 58 | 56 | 1 |
| Mặc lại | 33 | 44 | 67 | 56 | 1 |

Các số sát thương là giá trị kỹ năng trong snapshot. Chưa đo HP mất trên quái. [campaign.mjs](https://github.com/lengocquy12/da_linhkhe/blob/0ca06946b504fef3f8cf145279ec2d6e86866b3f/campaign.mjs#L1459-L1470) tách craftQuest khỏi loCraft. Loại đầu bảo vệ qua trạng thái nhiệm vụ, loại sau đi qua sổ operationId. Không dùng một ca để xác nhận cả hai đường. Lần gửi lại trên chưa mô phỏng mất phản hồi qua HTTP hoặc khởi động lại giữa hai lệnh.

**PvE** — Chạy tests/pve-balance.mjs mặc định và với --boss. 600 lượt mục tiêu thường/tinh anh và 120 lượt boss đều thắng. Mỗi phái thử 5 mục tiêu × 20 hạt ngẫu nhiên và một boss × 20. Nhân vật Trúc Cơ, đứng gần, dùng pulse, strike và basic khi sẵn sàng.

| Phái | Trung bình bãi săn (ms) | Trung vị boss (ms) | p90 boss (ms) | HP ròng mất TB khi đánh boss |
|---|---:|---:|---:|---:|
| Kiếm | 755 | 5.330 | 5.525 | 41 |
| Pháp | 963 | 5.980 | 6.435 | 53 |
| Thể | 942 | 5.200 | 5.525 | 0 |
| Phù | 1.097 | 5.915 | 6.435 | 53 |
| Trận | 1.187 | 5.980 | 6.695 | 49 |
| Ngự Thú | 950 | 5.200 | 5.915 | 27 |

Trận Tu mất nhiều hơn Kiếm Tu 57,2% thời gian trung bình trên bộ mục tiêu này. Thể Tu có HP ròng mất bằng 0 ở boss được thử. Trước khi chỉnh chỉ số, đo thêm bãi 3–5 mục tiêu, boss buộc di chuyển và 10 phút săn liên tục với cùng ngân sách. So vật liệu/phút, tu vi/phút khi chưa đầy, thời gian hồi phục, tử vong và hiệu quả tổ đội. Ghi cả lượt thất bại thay vì dừng phép đo ở lần thua đầu.

## 4. Lộ trình có đủ không?

| Mốc | Đánh giá tại commit này | Tiêu chí để đi tiếp |
|---|---|---|
| UI-01 và PvE | Đã có mã và test. Ảnh, thử Chromium do đội dự án ghi nhận | Kiểm trên máy thật và quan sát người mới tìm đồ, xem nguồn công, tìm điều kiện đột phá |
| P0a | Có đủ thành phần, đã xác nhận chỉ số thay đổi trong mô phỏng | Một hồ sơ mới đi hết từ nhận nhiệm vụ đến dùng món trong trận, phục hồi sau mất phản hồi và restart |
| P0b | Đã có tinh anh, boss và sáu phái về sau | Hai lựa chọn sớm có thể đổi, mỗi lựa chọn có lợi thế đo được, giữ bộ Nhập Môn đối chứng |
| P0c | Cả hai đường chế tác qua chín ải trong mô phỏng theo hai tuyến | Thử chéo đường hộ tống × món chế, ngắt trong ải và ngay sau thắng. Chưa cần thêm phí Trúc Cơ Đan |
| P1 | Có Linh Lô, Bách khoa, Dược Thuyền, nhiệm vụ phụ | Một lý do trở lại Cốc, một quyết định đổi cách chơi, thưởng không lặp và hiệu ứng tạm được dọn |
| P2–P3 | Có phiên chung, chat khu, lưu hồ sơ, test tải thành phần | Kiểm khôi phục tài khoản, quyền giao dịch, kiểm soát cộng đồng, thử tải dài và phục hồi trước khi mở rộng |

Thiếu một bước quyết định sản phẩm giữa P0 và P1. Đề nghị thử với 5–8 người chưa biết đường, không chỉ dẫn trong lượt đầu. Ghi thời gian đến món đầu, có tự mặc hoặc dùng đúng lúc không, có hiểu tác dụng không, lý do dừng, lần quay lại tự nguyện. Mốc thử ban đầu có thể là 4/5 người tìm và dùng được món mà không cần nhắc. Mẫu này dùng phát hiện vướng mắc, chưa đủ kết luận D1 hay D7.

**Thử nghiệm nội dung riêng của Linh Khê.** Sau khi cứu bãi thuốc, cho người chơi tự quay lại cống để chọn xả nhanh hoặc giữ nước. Xả nhanh gom Mộc Ảnh thành bầy, thuận hướng đánh lan. Giữ nước lộ một tinh anh có khoảng sơ hở rõ, thuận đánh đơn. Dùng cơ chế van và báo đòn cũ. Hai đường có cùng phần thưởng nền, chọn nguyên liệu phụ theo nhu cầu. Chỉ làm sau khi P0a ổn. Đo xem người chơi có tự thử đường còn lại khi không có nhiệm vụ ép quay lại hay không.

## 5. Prompt giao Agent • P0a

> Làm trên nhánh phát triển đã chứa 0ca0694, đọc AGENTS.md và docs/ba/LO-TRINH-PHAT-TRIEN.md. Kiểm tra thay đổi mới hơn trước khi sửa. Tập trung P0a. Tạo hồ sơ mới qua luồng thật từ Lam Vụ Thôn. Ghi thời điểm nhận nhiệm vụ, chế xong, mặc hoặc dùng món và đòn trúng đầu tiên. Với kiếm, hiển thị thay đổi chỉ số và nút mặc ngay khi phù hợp, không tự thay đồ người chơi. Với Hộ Mạch Đan, hướng dẫn thời điểm dùng và thao tác mặc Lam Vụ Y sau nhiệm vụ 04. Tận dụng UI đang có, chỉ sửa điểm vướng đã xác minh.
>
> Thêm ca kiểm thử trên cùng một hồ sơ từ đầu đến cuối. Đo đánh thường và Lạc Diệp trước/sau khi mặc, tháo và mặc lại trên cùng loại quái đủ HP, cùng tầng và trạng thái. Tách đòn hụt, bạo kích, hệ và cửa sổ sơ hở. So snapshot với HP thực mất. Kiểm craftQuest theo tiến độ và loCraft theo operationId riêng. Mô phỏng mất phản hồi, nối lại, khởi động lại máy chủ thử, kiểm số món, tiền, vật liệu, chỉ số và tiến độ. Không dùng hồ sơ thật. Chạy npm test, kiểm hai tab và màn hình hẹp. Báo rõ kết quả test máy và lượt người chơi thật còn thiếu. Cập nhật sổ bàn giao. Giữ luật XP và đột phá hiện hành trong đợt này.

## 6. Tái kiểm tra trên PowerShell tại thư mục repo

Chạy trên bản sao đúng commit, đã có tài nguyên ảnh và tài liệu.

~~~powershell
git rev-parse HEAD
npm.cmd test
node tests/pve-balance.mjs
node tests/pve-balance.mjs --boss
try {
  foreach ($route in @('reed','stone')) {
    foreach ($path in @('kiem_tu','phap_tu','the_tu','phu_tu','tran_tu','ngu_thu')) {
      $env:LINH_KHE_TEST_ESCORT = $route
      $env:LINH_KHE_TEST_PATH = $path
      node tests/campaign.mjs
      if ($LASTEXITCODE -ne 0) { throw "$route / $path" }
    }
  }
} finally {
  Remove-Item Env:LINH_KHE_TEST_ESCORT, Env:LINH_KHE_TEST_PATH -ErrorAction SilentlyContinue
}
~~~

Lệnh chuẩn tái chạy kiểm thử và ma trận. Phần đo đồng hồ và thao tác mặc đồ bổ sung dùng bản sao tạm có ghi số như mô tả ở mục 3, chưa đưa vào mã nguồn.
