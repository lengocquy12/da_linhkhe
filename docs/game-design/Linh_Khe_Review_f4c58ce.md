# Linh Khê Online • Nghiệm thu kỹ thuật và việc tiếp theo

14/12/2026 · [Bản đánh giá trên main](https://github.com/lengocquy12/da_linhkhe/tree/f4c58ceb22d26a8e0214067862a329b61d23f586) · [So sánh với bản trước](https://github.com/lengocquy12/da_linhkhe/compare/0ca06946b504fef3f8cf145279ec2d6e86866b3f...f4c58ceb22d26a8e0214067862a329b61d23f586)

**Chấp nhận kỹ thuật P0a, GD-05A và GD-01A trong phạm vi đã thử. GD-02A hoàn thành đo đối chứng.** Giữ nguyên cấu hình mặc định. Có thể làm bản thử P0b / GD-02C riêng và chuẩn bị quan sát người mới. Còn thiếu bằng chứng người chơi tự nhận ra giá trị món đầu, thiết bị cảm ứng thật và lựa chọn chiến thuật.

## 1. Dữ liệu kiểm tra lại

Hai nhánh main và codex/p0a-first-gear cùng commit. Kiểm tra trên bản sao Node 24.24.0. Đã lấy các tệp thay đổi qua GitHub, kế thừa tệp không đổi từ bản kiểm trước. Không đẩy thay đổi. Xem ba ảnh trong repo, chưa tự chơi trên trình duyệt. Bản sao không có thư mục .git nên trong script đo GD-02 tạm thay riêng dòng đọc metadata Git bằng mã commit đã xác nhận. Không thay công thức chiến đấu trong lần tái lập.

| Bài | Kết quả | Giới hạn |
|---|---|---|
| npm test | 69/69 tệp, mã thoát 0 | Gồm kiểm tra HTTP, thế giới và logic UI |
| tests/first-equipment.mjs | craftQuest và loCraft × kiếm và đan, mất phản hồi, gửi lại và khởi động lại | Phần chiến đấu tiếp tục trên cùng dữ liệu đã lưu trong mô phỏng |
| tests/gd01-matrix.mjs | 24/24 tuyến, 216 lượt qua ải, hai đường hộ tống × hai món × sáu phái | combatRandom cố định 0,5 |
| tests/gd02-balance.mjs --confirm --raw | 9.000/9.000 đánh đơn, 1.800/1.800 boss, 1.773/1.800 đánh bầy | Ba cấu hình, 100 seed mỗi ô, không cộng lại phần chạy nhanh |
| --farm | 18 lượt, mỗi lượt 10 phút mô phỏng | Một seed cho mỗi cặp cấu hình và phái |

**GD-01A.** Luyện Khí thừa 114 XP đường lau hoặc 138 đường đá, Độ Kiếp thừa 78. Bảy bậc giữa không thừa trong kịch bản. Tại 1.228/1.240, Lang Sương chỉ cộng được 12/24. Đã kiểm điều hướng và hồ sơ v1. Luật mặc định còn nguyên, gồm cả mức giảm nền 74 HP và 31 công khi từ tầng 9 chuyển lên tầng 1 cảnh giới sau. Trạng thái thiếu XP sau khi hoàn tất chính tuyến chủ yếu là ca chuẩn bị cho GD-01B do hiện tổng thưởng đã bằng trần.

**GD-02A.** Tất cả 27 ca tử vong đều ở cấu hình gốc, bầy năm Định Nham Thú, Phù Tu 14/100 và Trận Tu 13/100. Thử đứng gần, không né, không hồi. Chưa đủ cơ sở kết luận hai phái yếu. B thay HP sáu mẫu thử, chưa được đánh giá hết mọi tầng và trang bị. Không áp dụng đại trà, vì ngay ngưỡng đóng góp boss Vọng Tinh Kính Khôi cũng đổi từ 33 lên 51 sát thương tối thiểu.

## 2. Tác dụng món đầu trong giao tranh

Tại 470 XP, dùng Phân Lưu Đoản Kiếm +0, không bạo kích hoặc hụt. Bài gốc với Bàn Căn Mộc Ảnh 216 HP ghi 58 + 58 + 58 + 42 khi chưa mặc, 67 + 67 + 67 + 15 khi đã mặc. Cả hai tốn bốn lần Lạc Diệp.

Thử bổ sung trên createWorld với dữ liệu đầu vào 470 XP, quest 3, combatRandom trả 0,5, nhân vật cạnh quái. Sau mỗi lệnh chạy 20 bước 40 ms. Số dưới đây là HP mục tiêu còn lại sau chuỗi.

| Mục tiêu | Chuỗi | Không kiếm | Có kiếm |
|---|---|---:|---:|
| Lang Sương 106 HP | Đánh thường → Lạc Diệp | 11 | 0 |
| Lang Sương | Hai lần Lạc Diệp | 0 | 0 |
| Lang Sương | Ba đánh thường | 0 | 0 |
| Mộc Ảnh 144 HP, ID spirit | Đánh thường → Lạc Diệp | 49 | 33 |
| Mộc Ảnh 144 HP, ID spirit | Hai lần Lạc Diệp | 28 | 10 |

Ưu tiên gợi ý tùy chọn “Thử kiếm trên Lang Sương” sau khi mặc. Đánh dấu mục tiêu gần nhất nếu muốn. Không tự mặc, không khóa nhiệm vụ và không hứa chắc hai đòn khi chiến đấu thật có thể hụt hoặc bạo kích. Có thể cho thấy mẹo sau khi đo lượt chơi không gợi ý để tránh làm sai kết quả.

## 3. Thử bổ sung • Săn 10 phút

Dùng bản sao tests/gd02-balance.mjs, chỉ duyệt variants.slice(0,1), đổi số lượt --farm từ 1 lên 5, giữ nguyên cách tạo seed và hàm hunt. Sáu phái × năm seed, mỗi lượt 600 giây. Gồm cả seed đầu trong 18 lượt gốc nên không cộng hai bộ như mẫu độc lập. Nhân vật Trúc Cơ tầng 1 không đồ, chạy đến quái thường gần nhất tại Trạm Tinh Môn, đánh, nhặt và hồi sinh. Không chủ động né hay dùng chiêu hồi.

| Phái | Hạ quái TB | Gục TB | Đi đến mục tiêu hoặc đồ (giây TB) | Đạt trần XP (giây TB) |
|---|---:|---:|---:|---:|
| Kiếm | 192,8 | 4,8 | 450,9 | 89,8 |
| Pháp | 194,2 | 4,6 | 443,6 | 85,4 |
| Thể | 207,4 | 0,2 | 461,3 | 86,1 |
| Phù | 191,2 | 4,2 | 463,8 | 94,4 |
| Trận | 196,4 | 4,2 | 439,9 | 88,4 |
| Ngự Thú | 194,4 | 4,6 | 468,5 | 89,9 |

Thời gian chạm trần trung bình 89 giây, chưa phải thời gian đột phá. Kịch bản hunt cộng moving khi cách mục tiêu trên 65 đơn vị, bao gồm cả đi nhặt. Trung bình 454,7/600 giây, tức khoảng 75,8%. Chưa thể kết luận người thật mất từng đó thời gian chạy. Chênh số mạng giữa hai đầu khoảng 8,5% dù chênh trận ngắn lớn hơn nhiều. Thể Tu sống tốt nhất trong kịch bản này. Thử thêm điều khiển biết tránh, hồi máu, dùng tầm đánh của từng phái thay vì mọi phái cùng áp sát ở ngưỡng 65. Không sửa cân bằng dựa trên năm seed.

## 4. Prompt cho Codex • Đợt kế tiếp

> Đọc AGENTS.md, docs/ba/LO-TRINH-PHAT-TRIEN.md, docs/ba/GD-V1.md, docs/game-design/GD-02.md và báo cáo này. Đối chiếu HEAD với f4c58ce. Kế thừa P0a, 05-A, 01-A và 02-A. Nếu có thay đổi mới hãy kiểm phần khác biệt trước.
>
> 1. Tạo lệnh chơi thử nội bộ riêng với thư mục lưu riêng. Truyền onEvent cho createServer. Ghi sự kiện ẩn danh theo lượt, tránh lưu đạo danh, khóa phục hồi, chat hay token. Tách thời gian chủ động và chờ, nhận món, mặc hoặc dùng, đòn đầu, lý do từ chối vào ải và kết quả. Kiểm trùng khi nối lại. Không mở ghi dữ liệu mặc định cho tất cả người chơi. Hiện tại server.mjs khởi chạy mặc định không truyền onEvent. Xác định phạm vi mã theo vòng đời world, không gọi đó là đo D1 xuyên lần khởi động.
>
> 2. Thêm test hồi quy cho chuỗi đánh thường rồi Lạc Diệp ở 470 XP trên Lang Sương. Giữ ca Bàn Căn Mộc Ảnh và hai nhánh kiếm/đan. Đề xuất gợi ý thử kiếm tùy chọn, có thể tắt để lấy đối chứng. Không tự thay đồ hoặc buộc giết thêm quái.
>
> 3. Mở rộng tests/gd02-balance.mjs với số seed tùy chọn, giữ chế độ cũ. So hành vi áp sát với đánh đúng tầm, né và hồi. Chạy lại 27 seed thua. Báo số mạng, tử vong, vật liệu, thời gian thực sự đánh, đi tới quái và nhặt tách riêng. Không thay luật mặc định.
>
> 4. Dựng P0b/GD-02C trong bản thử riêng, giữ Nhập Môn làm đối chứng. Cho thử Tụ Phong và Tán Vân sau nhiệm vụ 03 đúng GD-02 mục 6. Không khóa theo món. Đo một mục tiêu, bầy và hai người. Kiểm hồi chiêu, linh lực, đổi lựa chọn, reconnect và hết hiệu lực sau Trúc Cơ. Mỗi hướng cần có lợi thế tối thiểu 8% trung vị ở một tình huống và bất lợi ở tình huống khác. Báo cả kết quả không đạt. Chưa bật mặc định trước khi đánh giá trải nghiệm đồ đầu.
>
> 5. Chưa đổi XP, chưa nhân HP quái, chưa chuyển hồ sơ v2, chưa mở phẩm chất ngẫu nhiên. Chạy npm test, node tests/gd01-matrix.mjs, các phép đo bổ sung. Cập nhật sổ bàn giao, phân biệt test tự động, ảnh, mô phỏng và kết quả người thật.

## 5. Phiếu quan sát 5–8 người mới

Mỗi người bắt đầu hồ sơ trống. Để họ tự chọn kiếm hoặc đan. Không nhắc mở túi trong lượt đầu. Ghi mã ẩn danh, thiết bị, nhánh, phút nhận đồ, phút tự sử dụng, có nhận ra thay đổi không, lần bấm sai, nguyên nhân dừng và mục tiêu tự chọn kế tiếp. Hỏi sau khi chơi “Món vừa nhận giúp gì?”, “Muốn mạnh hơn bạn sẽ làm gì?” và “Đang thiếu gì để đột phá?”. Với đan, chỉ tính cơ hội dùng khi đã mất máu. Tách mẫu số từng nhánh. Nếu thiếu một nhánh, bổ sung người thử thay vì suy diễn. Chưa dùng mẫu này kết luận D1 hoặc D7.
