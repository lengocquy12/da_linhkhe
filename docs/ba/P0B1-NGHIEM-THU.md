# P0b.1 · Nghiệm thu cân bằng công pháp Luyện Khí

15/12/2026 · [Yêu cầu mục 4](../game-design/Linh_Khe_Review_ae49bd9.md) · [P0b gốc](P0B-PLAYTEST.md) · [Lộ trình](LO-TRINH-PHAT-TRIEN.md)

**Đạt các ngưỡng mô phỏng mốc 03. Chờ người chơi và Lead Game Designer nghiệm thu.** Giữ nhánh `codex/p0b-1-balance` tách khỏi `main`. Tụ Phong rút ngắn trận Lam Giác tay trống 20,93% khi dùng đủ chiêu. Tán Vân giữ lợi thế 48,89% ở bầy giãn tay trống. Ở bầy sát và kiếm +0, khi B đến muộn 260 ms, số trận B không có đóng góp giảm từ 100 xuống 0 trên 100. Ở mốc 05–06 vẫn có thể dọn bầy ngay bằng sát thương gốc.

## Vào bản thử

Từ worktree P0b.1, chạy `npm run playtest:p0b1` rồi mở [127.0.0.1:4178](http://127.0.0.1:4178/). Trên Windows có thể dùng `npm.cmd`. Tạo nhân vật thử, hoàn thành nhiệm vụ chính thứ ba, ra khỏi giao tranh và mở bảng so sánh công pháp khi còn ở Luyện Khí. Dùng hai trình duyệt với hai nhân vật riêng nếu muốn đánh chung. Chọn Tán Vân cho A và Nhập Môn cho B, gom ít nhất ba Lang Sương rồi để B đánh trong lúc vòng nhịp hai còn hiện. Với Tụ Phong, dùng Lạc Diệp liên tiếp trên cùng một tinh anh rồi thử đổi mục tiêu.

| Chế độ | Lệnh | Cổng | Phạm vi |
|---|---|---:|---|
| Chính | `npm start` | 4173 | Giữ cấu hình hiện hành và hồ sơ chính |
| Đối chứng không công pháp | `npm run playtest` | 4174 | Nhóm control cũ |
| Công pháp P0b | `npm run playtest:p0b` | 4175 | Nhóm p0b cũ |
| Thử P0b.1 | `npm run playtest:p0b1` | 4178 | `.linh-khe-playtest/p0b1/saves` và `.linh-khe-playtest/p0b1/events` |

Cổng 4176–4177 giữ nguyên hai nhóm gợi ý cũ. Cờ `--p0b1` chỉ dùng cho máy chủ thử nội bộ, không ghép với `--hint` hoặc `--p0b`. Không sao chép hồ sơ thật. Máy chủ lưu `earlyPractice` như cũ và gắn nhãn `p0b1` cho sự kiện thử. Hiệu lực dừng ở Trúc Cơ, trong ải và khi thử đường tu. Trạng thái bám mục tiêu và nhịp chờ chỉ tồn tại trong bộ nhớ.

## Thay đổi máy chủ và dấu hiệu trên màn hình

| Tình huống | P0b | P0b.1 |
|---|---|---|
| Nhập Môn | Lạc Diệp ×1, Chưởng ×1, bán kính 84 | Giữ nguyên |
| Tụ Phong, Lạc Diệp | ×1,15 | Lần đầu ×1,15. Sau một đòn trúng, lần kế tiếp cùng ID trong dưới 2.000 ms dùng ×1,45 thay cho ×1,15. Đổi mục tiêu hoặc hết hạn thì bắt đầu lại |
| Tụ Phong, Chưởng | ×0,90 | ×0,90 khi trúng 1–2 mục tiêu, ×0,75 từ 3 mục tiêu |
| Tán Vân, Lạc Diệp và bán kính Chưởng | ×0,90 và 96,6 | Giữ nguyên |
| Tán Vân, Chưởng | ×1 khi dưới 3 mục tiêu, ×1,12 ngay khi từ 3 mục tiêu | ×1 ngay. Từ 3 mục tiêu, dời phần cộng thêm sang nhịp hai sau 390 ms |

Mốc 03, tay trống, với đòn trúng thường và đủ HP, Nhập Môn cho 58 / 87. Tụ Phong cho Lạc Diệp 67 rồi 84, Chưởng 78 hoặc 65. Tán Vân cho Lạc Diệp 52 và Chưởng 87 + 10. Khi có kiếm +0, Chưởng Tán Vân đổi từ 108 tức thời sang 96 + 12. Lang Sương có 106 HP nên phần sau chỉ trừ tối đa 10 nếu chưa có đòn khác. Hồi chiêu Chưởng 4.600 ms, chi phí 20 linh lực một lần.

Máy chủ chốt tâm, bán kính, các ID trúng hợp lệ và phần cộng thêm ngay khi tung Chưởng. Với D là sát thương cơ sở đã tính hệ số đòn đó, phần chờ tương ứng `round(D × 1,12) − round(D)`. Khi tới hạn, máy chủ tiêu thụ nhịp một lần, kiểm lại HP tối thiểu, ID còn sống, tầm nhìn và khoảng cách đến tâm ban đầu. Không tính lại bạo kích, không nhận mục tiêu mới đi vào, không ghi thưởng lần hai. Chết, ngắt kết nối, đổi bản đồ hoặc mất hiệu lực công pháp hủy nhịp chờ. Vòng chấm, chữ “Tán Vân · nhịp 2” và dấu Ⅱ phân biệt hai nhịp. Bảng công pháp, mô tả kỹ năng và dấu Tụ Phong dùng thông tin do máy chủ gửi.

Đã thử trước với Chưởng Tụ Phong ×0,90 ở mọi mật độ. Trong [lượt thăm dò 20 seed](p0b1/p0b1-quick.csv), cả bốn kèo bầy sói mốc 03 đều hòa Nhập Môn về trung vị. Lượt xác nhận chỉ thay hệ số từ 3 mục tiêu xuống ×0,75 so với lượt thăm dò. Cần xem lại mức phạt ở bầy sát. Giữ nguyên HP, kinh nghiệm, rơi đồ, luật đóng góp, đột phá và các đường tu mặc định. Không đưa GFX-01 hoặc GD-05B vào nhánh này.

## Chơi đơn ở mốc 03

**Mỗi ô công pháp ghi trung vị thời gian (ms) / số đòn đã dùng trung bình / linh lực tiêu hao trung bình**, bao gồm đánh thường. Mỗi hàng có 100 seed cho từng hướng. Cột cuối là phần trăm giảm thời gian so với Nhập Môn. “Đủ” ưu tiên Chưởng → Lạc Diệp → đánh thường, “Tiết kiệm” bỏ Chưởng.

| Mục tiêu | Cách đánh | Trang bị | Nhập Môn | Tụ Phong gốc | Tụ Phong mới | Giảm |
|---|---|---|---:|---:|---:|---:|
| Bàn Căn Mộc Ảnh | Đủ | Tay trống | 780 / 4,87 / 20 | 780 / 4,87 / 20 | 780 / 4,87 / 20 | 0% |
| Bàn Căn Mộc Ảnh | Đủ | Kiếm +0 | 780 / 4,71 / 20 | 780 / 4,71 / 20 | 780 / 4,71 / 20 | 0% |
| Bàn Căn Mộc Ảnh | Tiết kiệm | Tay trống | 1.495 / 5,8 / 0 | 1.495 / 5,7 / 0 | 845 / 4,14 / 0 | 43,48% |
| Bàn Căn Mộc Ảnh | Tiết kiệm | Kiếm +0 | 845 / 4,2 / 0 | 845 / 4,14 / 0 | 780 / 4 / 0 | 7,69% |
| Hàm Tỏa Sương Lang | Đủ | Tay trống | 1.495 / 7,02 / 20 | 1.495 / 6,97 / 20 | 1.495 / 6,8 / 20 | 0% |
| Hàm Tỏa Sương Lang | Đủ | Kiếm +0 | 1.495 / 6,62 / 20 | 1.495 / 6,62 / 20 | 845 / 5,12 / 20 | 43,48% |
| Hàm Tỏa Sương Lang | Tiết kiệm | Tay trống | 2.210 / 7,7 / 0 | 2.145 / 7,01 / 0 | 1.495 / 6,14 / 0 | 32,35% |
| Hàm Tỏa Sương Lang | Tiết kiệm | Kiếm +0 | 2.145 / 6,77 / 0 | 1.495 / 6,13 / 0 | 1.495 / 6 / 0 | 30,3% |
| Lam Giác Trạch Thú | Đủ | Tay trống | 2.795 / 10,07 / 20 | 2.795 / 9,74 / 20 | 2.210 / 9 / 20 | 20,93% |
| Lam Giác Trạch Thú | Đủ | Kiếm +0 | 2.210 / 9,02 / 20 | 2.210 / 8,87 / 20 | 2.145 / 8,05 / 20 | 2,94% |
| Lam Giác Trạch Thú | Tiết kiệm | Tay trống | 3.445 / 10,82 / 0 | 2.925 / 10,02 / 0 | 2.795 / 9,05 / 0 | 18,87% |
| Lam Giác Trạch Thú | Tiết kiệm | Kiếm +0 | 2.925 / 9,64 / 0 | 2.795 / 8,83 / 0 | 2.210 / 8,04 / 0 | 24,44% |

Với đủ chiêu, Tụ Phong có lợi rõ trên hai boss ở từng bộ trang bị cụ thể. Bàn Căn Mộc Ảnh vẫn mất 780 ms ở cả hai bộ. Hướng tiết kiệm giảm thời gian rõ nhất ở tinh anh tay trống. Không suy từ một trận sang hiệu suất săn kéo dài.

**Năm Lang Sương, đủ chiêu, trung vị ms**

| Bầy và trang bị | Nhập Môn | Tụ Phong gốc → mới | Tán Vân gốc → mới | Lợi thế Tán Vân mới so với Nhập Môn |
|---|---:|---:|---:|---:|
| Sát, tay trống | 1.495 | 1.495 → 2.925 | 1.495 → 1.495 | 0% |
| Giãn, tay trống | 2.925 | 2.925 → 3.640 | 1.495 → 1.495 | 48,89% |
| Sát, kiếm +0 | 1.495 | 1.495 → 1.495 | 65 → 390 | 73,91% |
| Giãn, kiếm +0 | 2.210 | 2.210 → 2.210 | 65 → 390 | 82,35% |

Tụ Phong dọn bầy sát tay trống **chậm hơn 95,65%**, bầy giãn chậm hơn 24,44%. Khi có kiếm +0, thời gian hòa Nhập Môn ở cả hai mật độ. Lợi thế đơn mục tiêu và bất lợi đánh bầy đều hiện hữu, nhưng mức phạt đầu tiên có thể quá mạnh.

## Hai người cùng đánh

**Mốc 03, 470 tu vi, 5 Lang Sương sát, cả hai có Phân Lưu Đoản Kiếm +0.** B luôn Nhập Môn. Bảng ghi số trận B không được ghi hạ quái trên 100 trận. Trong các hàng này, đếm riêng B không gây sát thương hoặc không tung được đòn cũng cho đúng các con số dưới đây.

| Thứ tự | A Nhập Môn | A Tán Vân P0b | A Tán Vân P0b.1 | Chênh mới với Nhập Môn |
|---|---:|---:|---:|---:|
| A trước B cùng bước | 0 | 100 | 0 | 0 điểm % |
| B trước A cùng bước | 0 | 0 | 0 | 0 điểm % |
| B vào sau 260 ms | 0 | 100 | 0 | 0 điểm % |

**Trung bình mỗi người với A Tán Vân P0b.1.** Mỗi ô ghi A / B. Một quái có thể tính tiến độ cho cả hai, tổng HP trừ thực tế của cả bầy luôn là 530. Số lượt tính theo bước có ít nhất một đòn thành công, số đòn tính từng lần máy chủ nhận và bắt đầu hồi chiêu.

| Thứ tự | Sát thương HP | Quái ghi nhận | XP nhận | Lượt | Đòn |
|---|---:|---:|---:|---:|---:|
| A trước | 492,5 / 37,5 | 5 / 3,75 | 120 / 90 | 1,96 / 1,90 | 2,90 / 1,90 |
| B trước | 37,5 / 492,5 | 3,75 / 5 | 90 / 120 | 1,90 / 1,96 | 1,90 / 2,90 |
| B chậm 260 ms | 501,4 / 28,6 | 5 / 2,86 | 120 / 68,64 | 2,06 / 1,07 | 3 / 1,07 |
| B đứng yên | 530 / 0 | 5 / 0 | 120 / 0 | 2,06 / 0 | 3 / 0 |

Tỷ lệ trắng lượt đạt mục tiêu chênh tối đa 5 điểm phần trăm. Thứ tự vẫn ảnh hưởng lớn đến lượng đóng góp. B đứng yên có 0 sát thương, 0 đòn, 0 hạ quái và 0 XP trong cả 19.200 lượt của hai ma trận. Ca kiểm thử riêng ba người xác nhận không có vật phẩm rơi cho người đứng yên, mỗi người có đóng góp chỉ được ghi một lần cho từng quái.

**Ranh giới ở các mốc sau** với A Tán Vân, B chủ động và năm Lang Sương

| Nhiệm vụ | Trang bị | A trước hoặc B chậm 260 ms | Giải thích |
|---|---|---|---|
| 04 · 680 tu vi | Cả hai bộ | B không trắng lượt | Còn thời gian ra đòn |
| 05 · 950 tu vi | Kiếm +0 | B trắng 100/100 ở cả hai mật độ | Sát thương nhịp đầu đã đủ hạ sói |
| 06 · 1.240 tu vi | Cả hai bộ | B trắng 100/100 ở cả hai mật độ | Cùng nguyên nhân |

Ở các hàng trắng lượt, bầy sát cũng trắng 100/100 với A Nhập Môn. Bầy giãn thì A Nhập Môn để B có lượt trong 100/100, do bán kính nhỏ hơn. Nếu B đi trước, B vẫn đánh được. Dời phần cộng thêm không giải quyết được trường hợp đòn cơ sở tự hạ cả bầy. Cần quan sát mật độ quái, độ trễ mạng và tần suất tranh bãi thực tế trước khi cân nhắc thay đổi tiếp. Không tự động chia thưởng cho người đứng gần.

## Quy trình đo và bằng chứng

- Nhánh tách từ `main` tại `ae49bd959bc7a901eb8507f97fe03007c24de284`. Trước khi đổi công pháp, [3.600 trận tái hiện mục 2.2](p0b1/p0b-review.csv) cho đúng tỷ lệ và các trung bình 3,75 / 5 / 2,86 của B theo thứ tự. [Trạng thái khi tái hiện](p0b1/p0b-review.json) và [khi đo P0b](p0b1/p0b.json) chỉ có bộ đo mới chưa theo dõi.
- [P0b trước](p0b1/p0b.csv) và [P0b.1 sau](p0b1/p0b1.csv) có 720 hàng mỗi bản, 100 seed mỗi hàng. [Lượt thăm dò](p0b1/p0b1-quick.json) và [lượt đo bản mới đầu tiên](p0b1/p0b1.json) ghi đúng cây mã đang sửa với HEAD còn ở ae49bd9. Không gộp lượt thăm dò hay lượt tái hiện vào tổng xác nhận.
- Chạy lại cả hai trên commit mã `9763ea224f2dd5a78d48018e49388e09e44a8b40`. Cây mã chỉ còn thay đổi tài liệu và bằng chứng khi chụp [trạng thái P0b](p0b1/p0b-confirm.json) và [trạng thái P0b.1](p0b1/p0b1-confirm.json). Hai CSV lần lượt trùng SHA-256 với từng bảng đã đo. [Kiểm tra từng seed](p0b1/acceptance.txt) xác nhận 24.000 cặp Nhập Môn trùng dữ liệu trận từng byte.
- 4 mốc nhiệm vụ × 30 kịch bản × 2 bộ trang bị × 3 công pháp × 100 seed = 72.000 trận mỗi bản. Mỗi bản có 28.800 trận đơn và 43.200 trận có hai nhân vật, bao gồm B đứng yên. Cả hai bản đều kết thúc thắng 72.000/72.000, không tử vong, quá 35 giây hay lỗi. Phép đo này so thời gian và khả năng đóng góp trong các tình huống cố định. Chưa thể suy ra tỷ lệ thắng hay độ khó khi người thật chơi.
- Mỗi mốc có 10 kèo đơn mục tiêu (Lang Sương, Mộc Ảnh, một tinh anh, hai boss với hai cách đánh), hai kèo solo bầy sói, hai kèo hai người đánh boss, 16 kèo hai người ở hai loài bầy × hai mật độ × bốn thứ tự. Bắt đầu ở (776,395) trong Cốc Lam Vụ. Quái ở x = 824, y = 395 cộng 0, ±35, ±70 hoặc 0, ±45, ±90. Bước 65 ms, B chậm bốn bước trong kèo vào muộn. Giữ seed chiến đấu `Math.imul(17 + j, 2654435761)` với j từ 0 đến 99, nguồn ngẫu nhiên ngoài chiến đấu cố định 0,99.
- Thời gian tính đến bước không còn quái. Kiểm ID và HP nhìn thấy ở cả hai phía mỗi bước, tổng sát thương thực bằng tổng HP. Kết quả CSV tách A/B, `damage` từ sự kiện impact, `kills` từ progress.kills, `xp` từ xp_granted đã đối chiếu chênh lệch thực, `turns` và `casts` theo định nghĩa ở trên, từng loại đòn và `spent` trước hồi linh lực. Các cột `zero_*` là số trận, `gain` tính bằng 100 × (1 − p50 / p50 Nhập Môn). Chỉ xác nhận lượt dùng thực tế, không ước tính số lần người thật có thể phản ứng.

### Kiểm thử tự động

| Hạng mục | Kết quả |
|---|---|
| Hồi quy toàn dự án | 71/71 tệp trước, [72/72 tệp sau](p0b1/final-suite.txt) với Node 16.20.2. Giữ kiểm thử P0b cũ |
| PvE sáu đường tu | [600/600 trận thường](p0b1/p0b1-normal.txt) và [120/120 trận boss](p0b1/p0b1-boss.txt) thắng |
| Chức năng | Chỉ mở đúng cờ, so 1/2/3/5 mục tiêu, 389/390 ms, gửi trùng, nhịp đúng một lần, không tung lại bạo kích, di chuyển ra/vào, chết trước nhịp, đổi bản đồ, mất kết nối, vào ải, Trúc Cơ, đổi mục tiêu, hết hạn bám, hồi chiêu và chi phí |
| Hồ sơ | Khởi động lại với cùng khóa khôi phục công pháp P0b.1. Thư mục P0b riêng, chỉ một sự kiện ngắt kết nối và đúng nhãn cấu hình |
| Hai trình duyệt | [Chrome 158.0.8127.108 và Edge 159.0.4402.55](p0b1/browsers.txt) đăng nhập lại, chọn công pháp, di chuyển, tung chiêu qua giao diện và so khung dữ liệu của hai phiên. [Cùng Chưởng số 8, nhịp sau trên m1–m3, mỗi mục tiêu 10 HP, cùng Lạc Diệp số 29](../hinh-anh/p0b1/shared.json) |

Trong hồi quy ban đầu, ca kiểm vị trí vết cắn có thể gặp né đòn ngẫu nhiên. Đã cố định đầu vào RNG ở 0,5 cho thế giới của ca này để chắc chắn có đòn trúng, giữ nguyên kỳ vọng kiểm thử. Khi dừng Playtest, kết nối SSE cuối có thể đóng sau luồng nhật ký và gây lỗi ghi sau khi đóng. Máy chủ thử nay đợi phản hồi SSE kết thúc rồi mới đóng tệp. Đã kiểm lại sự kiện ngắt và lưu sau khởi động.

### Kiểm tra giao diện

[Chọn Tán Vân trên Chrome 1366×768](../hinh-anh/p0b1/tan-van.png) · [Chọn Tụ Phong trên Edge 390×844](../hinh-anh/p0b1/tu-phong.png) · [Vòng báo nhịp hai](../hinh-anh/p0b1/signal.png) · [Góc nhìn Chrome](../hinh-anh/p0b1/echo-chrome.png) · [Góc nhìn Edge](../hinh-anh/p0b1/echo-edge.png)

Hai trình duyệt chạy tự động bằng Playwright với nhân vật thử riêng. Kịch bản gửi tọa độ di chuyển qua API, chọn công pháp và tung chiêu bằng nút giao diện. Chrome chọn Tán Vân, Edge chọn Tụ Phong. Khi B đi sớm có thể kéo lệch bầy, còn dưới ba mục tiêu thì không có nhịp hai. Kịch bản xác nhận cho B chờ ở cửa để A gom quái. Vì vậy ảnh Edge chỉ thấy một phần trận đánh, đối chiếu đủ ID và HP qua dữ liệu hai phiên. Khung 390×844 mô phỏng cảm ứng. **Chưa có người thật hoặc điện thoại thật tham gia.** Cần thử người mới có đọc được tín hiệu 390 ms, tham gia kịp khi độ trễ thay đổi và tự nhận ra điều kiện bám mục tiêu hay không.

## Tái lập

Chạy ở gốc worktree thử nghiệm. Hai lệnh ma trận ghi kết quả thô từng seed và bảng tổng hợp vào `.linh-khe/p0b` và `.linh-khe/p0b1` trong worktree. Chạy kiểm chứng sau khi cả hai đã xong. Lần đo xác nhận dùng Node 24.22.1. Kiểm trình duyệt cần Chrome, Edge và Playwright có sẵn trong đường dẫn module Node. Trình kiểm tự tạo máy chủ tạm, không dùng cổng của người đang chơi.

```powershell
git rev-parse HEAD
git status --short
npm.cmd test
node tests/p0b1-balance.mjs --review --confirm
node tests/p0b1-balance.mjs --confirm
node tests/p0b1-balance.mjs --p0b1 --confirm
node tests/p0b1-acceptance.mjs
node tests/pve-balance.mjs
node tests/pve-balance.mjs --boss
node tools/p0b1-browser.mjs
```

## Phạm vi tệp bàn giao

- Máy chủ và lệnh chạy gồm `early-practice.mjs`, `world.mjs`, `playtest.mjs` và `package.json`.
- Giao diện gồm `public/game.js`, `public/profile-panels.mjs`, `public/render.mjs`.
- Hồi quy, đo và xác nhận gồm `tests/combat.mjs`, `tests/p0b1.mjs`, `tests/p0b1-balance.mjs`, `tests/p0b1-acceptance.mjs` và `tools/p0b1-browser.mjs`.
- Hồ sơ gồm `README.md`, `KIEM-THU.md`, bản review `docs/game-design/Linh_Khe_Review_ae49bd9.md`, `docs/ba/LO-TRINH-PHAT-TRIEN.md`, biên bản này, các bảng và nhật ký trong `docs/ba/p0b1/`, ảnh và ID hiệu ứng trong `docs/hinh-anh/p0b1/`. Không kèm hồ sơ nhân vật hoặc nhật ký chứa khóa phiên.

**Bước tiếp theo** là cho hai người chơi thực hiện cùng tuyến 03–06 với cả hai công pháp. Ghi mật độ, trang bị, thời gian trễ đến đòn đầu của B và các lượt không có đóng góp. Thử riêng mức phạt Chưởng của Tụ Phong nếu cần, giữ P0b và P0b.1 làm mốc so. Chờ nghiệm thu trước khi gộp vào main.
