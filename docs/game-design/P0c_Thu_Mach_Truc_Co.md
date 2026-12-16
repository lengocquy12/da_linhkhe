# P0c · Lần đầu đột phá Trúc Cơ

Linh Khê Online · 16/12/2026 · Đặc tả giao Agent · Nền [v0.2.1-alpha](https://github.com/lengocquy12/da_linhkhe/tree/267eb1328500d9377872a55523a6734b104c19b4)

## 1. Quyết định thiết kế

Người mới vừa hoàn thành sáu nhiệm vụ phải tự biết đi đâu, né thế nào, vì sao thất bại và mình vừa mở được gì. Tiêu chí chính là tự vượt ải và chọn phái mà không phải nhờ người khác giải thích. Giữ cách bấm trực tiếp đã quen từ UI-03. Đưa việc quay lại Cốc Lam Vụ kiếm đồ vào P1 theo lộ trình.

**Không thêm Trúc Cơ Đan, phí vào ải, phí thử lại hay tiêu hao Ấn Thử Mạch trong P0c.** Không làm lại hệ luyện đan. Hộ Mạch Đan là lựa chọn hồi phục trên đường đi. Sáu nhiệm vụ đã cho đủ 1.240 tu vi, ải kiểm tra kỹ năng né, vào ải được hồi đầy máu và linh lực. Thu thêm vật phẩm ở đây sẽ phát sinh một điều kiện mới sau khi người chơi đã đạt đủ mục tiêu.

Giữ nguyên luật máy chủ, sức mạnh nhân vật, cách rơi đồ, tốc độ, phần thưởng, thứ tự nhiệm vụ và định dạng lưu. Chỉ thử giao diện P0c trong cấu hình riêng. Chưa bật mặc định. Không chờ dữ liệu người thật để làm bản thử, nhưng cần phân biệt kết quả kỹ thuật và nghiệm thu trải nghiệm.

## 2. Những gì đã kiểm chứng

- Tại main 267eb13, npm test đạt 73/73 tệp trên Node 24.24.0.
- Phép thử tạm dựa trên tests/campaign.mjs, bật practice và p0b1, random cho vật phẩm bằng 1, combatRandom bằng 0,5. Từ nhân vật mới đi hết Luyện Khí. Chọn công pháp bằng choosePractice sau craftQuest ở bước chế tác 03. Cố tình không né để thua, trở lại bia, dùng thuật toán né hiện có rồi chọn phái. Kiểm đúng hai kết quả failed và won.
- 2 lối hộ tống × 2 món đầu × 3 công pháp × 6 phái = **72/72 tổ hợp qua**. Tệp P0c_Ma_tran_72.csv ghi các tổ hợp. Đây là 72 luồng xác định, không phải tỷ lệ thắng của người mới. Việc tạo món được kiểm, chưa chứng minh họ tự biết mặc kiếm hay dùng đan. Chưa đo thử thách trên thiết bị thật.
- campaign-data.mjs quy định kiếm +9 công cần 2 Thanh Thiết, 1 Lang Nha và 12 linh thạch. Đan hồi 56 HP cần 2 Lam Diệp Thảo và 8 linh thạch. Khi hiển thị lấy từ công thức và số thực nhận. Không hứa hồi 56 khi chỉ thiếu 10 HP.
- campaign.mjs có breakthroughView, startTrial, armTrial, advanceTrial. Máy chủ kiểm đúng bia và vị trí. campaign.trial.status có thể ready khi đứng xa. Phải dựa vào campaign.breakthrough.status để phân biệt travel và ready.
- public/game.js hiện đặt hudPlan từ quest. Hết chính tuyến có thể hiện nhãn dẫn tới bia nhưng nút chính lại thành “Chi tiết”. Bảng nhân vật đã có đường dẫn riêng. Gộp cách xử lý cho nhất quán. Snapshot ải đã có round, rounds, remainingMs, hazards. Thiếu số lượt trúng và hướng dẫn riêng từng đợt ở Luyện Khí. Đợt 2–3 có hai vòng thật.

## 3. Trải nghiệm mục tiêu

### Từ chế tác tới cửa ải

Sau lần chế tạo đầu, giữ luồng so sánh, mặc hoặc dùng đồ, không tự mặc. Khi nhận đan mà máu đầy, ghi “Đã đầy sinh lực · Giữ đan để dùng sau”. Khi đang ở thôn và hội thoại, so sánh kiếm, nút Công pháp xuất hiện cùng lúc, ưu tiên thẻ mục tiêu. Thu gọn lời nhắc phụ có thể mở lại. Không chặn điều khiển bằng chuỗi hộp thoại.

Kết thúc Vòng khóa ở cửa xả, giữ câu chuyện về thẻ đồng. Sau khi đóng thoại, nếu không ghim việc phụ hoặc chủ động bỏ ghim, thẻ đổi sang “Đột phá · Luyện Khí → Trúc Cơ”. Cuộn thư mở chi tiết, thân thẻ thực hiện hành động. Khi đang ghim việc phụ, giữ ghim và hiển thị lối vào ở Đường tu. Tránh tạo hai nút trùng chức năng.

| Trạng thái máy chủ | Nội dung ưu tiên | Thao tác |
|---|---|---|
| quest | Tên mục tiêu đang thiếu, kèm số nhiệm vụ còn lại khi xem chi tiết | Theo chính tuyến, dùng lại UI-03 |
| xp | Thiếu N tu vi, gợi ý nguồn theo source nếu có | Tới bãi, không tự đánh |
| travel | “Đến Bia Thử Mạch” · Cốc Lam Vụ | Tự đi qua vùng hợp lệ, có Dừng |
| ready | “Né 3 đợt nước · Trúng 2 đợt sẽ thua” | Vào ải bằng nút rõ nghĩa hoặc E |
| active | Chỉ giữ thông tin ải và cảnh báo cần thiết | Tự né, có Rời ải |
| path | “Đã lên Trúc Cơ · Chọn môn phái” | Mở bảng chọn phái hiện có |
| finished | Giữ hành vi kết truyện | Không áp dụng giao diện Luyện Khí |

Đích là bia-da tại coc-lam-vu. Dùng dữ liệu thật, không gắn tọa độ cứng. Một lần Tự đi đưa tới gần bia. Đến nơi luôn chờ quyết định Vào ải. Cùng một bia ở nhiệm vụ 01 dùng để đo dòng nước, giữ nguyên hành vi khi còn nhiệm vụ. Phải kiểm trạng thái mới nhất trước thao tác. Nếu nhấn giữ trong lúc Tự đi đổi thành Vào ải, thao tác nhả cũ không được bắt đầu ải. Không tự mở nhật ký khi thiếu quest nhưng có hành động hợp lệ.

### Trong Thử Mạch

- Trước khi vào, hiển thị quy tắc ngắn ngay trên thẻ, nút vào ải tự nguyện. Không thêm màn bắt buộc đọc.
- Dùng trial-band sẵn có. Ví dụ “Thử Mạch · Đợt 2/3 · Trúng 1/2”. Khi đã trúng một lần, lời nhắc “Trúng thêm 1 đợt sẽ thua”. Không suy số lượt trúng từ HP. Bổ sung hits vào snapshot active, lấy từ trial.hits. Ưu tiên trường đã có nếu HEAD thay đổi.
- Đợt 1 hiện “Ra ngoài vòng nước”. Đợt 2 và 3 hiện “Ra ngoài cả hai vòng”. Nhịp đầu có 1.320 ms cảnh báo, khoảng nghỉ 600 ms, vòng chính bán kính 80, vòng phụ 69. Lấy vị trí, số vòng và thời gian từ máy chủ. Không cài lại bộ tính sát thương ở client.
- Trong khoảng nghỉ hazards rỗng, hiển thị “Chuẩn bị đợt tiếp” thay cho đếm ngược nguy hiểm. Không phát tín hiệu né thành công nếu chưa có kết quả server. Không dùng Math.ceil khiến 1,32 giây bắt đầu ở “2 giây” nếu có thể thay bằng thanh thời gian hoặc số thập phân. Không ảnh hưởng 8 ải sau.
- Mép nguy hiểm rõ ở chế độ Gốc, Nhẹ, B+C và giảm chuyển động. Vòng nước của ải cần dễ phân biệt với vòng xanh công pháp. Chọn viền đứt xen nêm hướng vào tâm, có tương phản sáng tối. Đừng thay đổi ý nghĩa vòng giả ở các ải khác. Không che chân, joystick hay hướng thoát. Không tự né.

### Thua, thử lại và thắng

Trúng 2 đợt thì dừng. Lời nhắc thay cho “Hãy hồi sức” là “Trúng 2 đợt nước. Hãy ra khỏi cả hai vòng.” Thẻ sau thất bại dùng “Về bia” nếu ở xa, “Thử lại” nếu ở đúng bia. Dùng phản hồi rõ từ server, không coi mọi chuyển trạng thái active sang travel là thua. Rời, mất kết nối và thua phải tách riêng. Nếu cần chỉ thêm kết quả tạm gắn đúng lượt, không lưu vĩnh viễn. Không sinh thêm phí, không mất ấn, không nhân thưởng.

Thắng mở một phản hồi ngắn “Trúc Cơ · Tầng 1” cùng “Đã mở 6 môn phái”. Dùng luồng chọn phái hiện có, không chồng hai hộp thoại. Người chơi thấy tiến bộ dù XP chuyển về 0. Nêu rõ công pháp Luyện Khí đã kết thúc. Chỉ chơi hiệu ứng khi nhận chuyển cảnh giới thực sự, không phát lại do snapshot trùng hoặc đăng nhập lại. Cho xem đặc trưng từng phái từ dữ liệu PATHS, giữ thao tác xác nhận đã có. Sau khi chọn, trở về mục tiêu gặp Lam Độ tại Thành Vọng Tinh. Kiểm vũ khí nhập phái cấp một lần, giữ món đang mặc.

## 4. Phạm vi kỹ thuật và kiểm thử

1. Đọc AGENTS.md, QUY-TAC-NGUYEN-TAC.md, docs/ba/LO-TRINH-PHAT-TRIEN.md mục P0c, GD-V1, GD-01, GD-05 và code hiện hành. Kiểm tra thay đổi từ 267eb13. Tạo nhánh codex/p0c-thu-mach từ main và worktree riêng. Không sửa lịch sử, không đổi tag.
2. Đề xuất npm.cmd run playtest:p0c ở loopback 4179 nếu cổng còn trống, kế thừa P0b.1 và tách saves/events nhóm p0c. Không dùng chung hồ sơ. Giữ các lệnh cũ, 4178 làm đối chứng. Dùng cơ chế cấu hình thử hiện có, không mở cờ cho client sửa luật máy chủ.
3. Xem public/game.js, public/quest-guide.mjs, public/profile-panels.mjs, public/field-hud.css, public/render.mjs, campaign.mjs và playtest.mjs. Dùng chung kế hoạch hành động cho HUD và Đường tu. Giữ kiểm tra thao tác khi đích đổi, hủy di chuyển bằng tay và sau đổi bản đồ. Quyền startTrial thuộc server.
4. Tái sử dụng tests/campaign.mjs qua tham số tùy chọn hoặc tách helper. Bổ sung lệnh ma trận 72 tổ hợp trên nhánh thật. Chạy thêm hai ca tương tác trang bị thực, mặc kiếm và dùng đan lúc thiếu máu. Kiểm từ chối tiêu hao khi đầy HP theo luật hiện tại. Xác minh đường solo thu đủ nguyên liệu trước cửa, không bơm đồ vào ca hành trình.
5. Kiểm thiếu quest khi đã đủ XP, thiếu XP ở fixture tách riêng, sai bản đồ, đúng vùng đứng xa, sai bia, đúng bia, bấm lặp, cảnh giới trước và sau. Kiểm 0 trúng thắng, 1 trúng vẫn thắng, 2 trúng thua kể cả khi hồi máu nếu có thể. Thử rời, thay phiên, mất kết nối giữa ải và ngay sau thắng, khởi động lại. Đối chiếu realm, xp, quest, path, trang bị, túi đồ và thưởng. Không đổi điều kiện để làm test xanh.
6. Ghi nhận trial_denied, trial_attempt và trial_result theo attemptId sẵn có. Nếu cần thêm số trúng và đợt cuối trong sự kiện kết quả thử, chỉ cho phép trường số cần thiết. Không gửi tên, khóa, chat hoặc tọa độ. Thời gian tìm nút và lý do mở nhật ký phải đo bằng quan sát hoặc phép đo client có chủ đích. Không suy ra từ log server.
7. Chạy npm test, kiểm cả main mặc định và bản thử. Chơi trình duyệt desktop 1366×768 và 360×740, 390×844 mô phỏng. Bàn giao ảnh trước/sau ở thẻ đến bia, đợt 2, thua, thắng, chọn phái. Video một lượt thua → quay lại → thắng. Ghi rõ thiết bị thật hay mô phỏng, SHA, lệnh, ma trận và lỗi còn lại, cập nhật lộ trình. Chưa merge main.

## 5. Điều kiện để xem xét bật rộng

Mục tiêu đề xuất cho 5 người chưa được hướng dẫn, mỗi người có hồ sơ riêng. Ít nhất 4/5 tự tìm được đường tới bia mà không mở nhật ký tìm đường, giải thích được quy tắc trúng hai đợt và biết chọn phái sau thắng. Ghi số lượt thử, hồi máu, thời điểm dừng và điều người chơi nghĩ mình đã mất sau khi thua. Không ép người chơi thua để đủ mẫu. Nếu không ai thua, dùng thử nghiệm riêng cho luồng trở lại. Dùng mẫu này để phát hiện vấn đề, không kết luận về giữ chân dài hạn.

Chưa cần thêm vật phẩm ngẫu nhiên hay bí cảnh vào P0c. Sau đợt này, đánh giá một động lực quay lại Cốc Lam Vụ qua Tế Dược Tuần Canh, phần thưởng Linh Lô và Hộ Tống Dược Thuyền hiện có trước khi thêm tính năng P1.

## Prompt giao Agent

Triển khai P0c theo toàn bộ tài liệu này, ưu tiên nối thẻ UI-03 từ cuối nhiệm vụ 06 đến Bia Thử Mạch, phản hồi đợt nước, thử lại và chọn phái. Đối chiếu P0c_Ma_tran_72.csv nếu có. Chạy lại ma trận bằng mã kiểm thử của dự án. Giữ nguyên luật solo, tách cấu hình thử và chỉ giao nhánh cùng bằng chứng kiểm thử. Không merge main, không tạo tag, không triển khai P1 trong đợt này. Ghi rõ phần còn chờ người chơi thực tế.
