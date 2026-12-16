# Linh Khê Online · Review tranh mục tiêu ngày 16/12/2026

[17958ca](https://github.com/lengocquy12/da_linhkhe/commit/17958ca26f82cea9da73f8369635436d9c8c0430) chứa toàn bộ 6a31d0c và thêm 2 commit. Main vẫn ở ae49bd9, chậm 10 commit. Đề xuất dùng nhánh codex/quest-target-race làm ứng viên tích hợp duy nhất sau khi sửa hai điểm dưới đây. Chưa merge hoặc push.

## Kết quả kiểm tra

- Chạy npm test với Node 24.24.0 trên bản sao cập nhật từ 6a31d0c. Lượt đầu dừng ở tests/loot-world.mjs dòng 43, kỳ vọng 1 nhưng nhận 2. Lượt sau qua 73/73. Chạy riêng node tests/quest-guide.mjs đạt.
- node tests/quest-race-simulation.mjs qua 4.800 lượt bầy dựng sẵn và 1.200 lượt tại vị trí gốc. 60 dòng dữ liệu khớp bảng trong repo. Kịch bản B chuyển sang con thứ hai có sẵn và A không đuổi theo cho 24 tu vi, tiếp tục nhắm con đã chết cho 0. Đây là hành vi mô phỏng. Không kết luận thời gian tranh bãi thật.
- [Log trong repo](https://github.com/lengocquy12/da_linhkhe/blob/17958ca/docs/hinh-anh/quest-race/logs/browser.csv) có 6 ca desktop và 6 ca cảm ứng giả lập. Tám ca có đích thay thế đổi nút trong cùng lần nhận trạng thái. Chỉ có một mẫu cho mỗi cấu hình. Chưa chạy lại Chrome tại môi trường review do thiếu trình duyệt thực thi.
- Đã sửa thẻ tuần canh thiếu stepNumber, hủy đường tới quái chết và chặn nhả nhầm từ Chọn quái sang Tự đi. Không thay luật XP và sát thương.

## Hai điểm cần sửa trước khi merge nhánh mới

**1. Nhấn Dừng có thể thành đi tiếp.** public/game.js khoảng dòng 2011 chỉ giữ kế hoạch lúc pointerdown nếu kind là select. Dùng questPlan thật và chạy phần đăng ký sự kiện trong Node với click.detail=1, thay kế hoạch giữa nhấn và nhả. Khi chuyển stop → walk hoặc walk ID cũ → walk ID mới, handler chuyển walk cho actOnQuest. Nếu các điều kiện khác cho phép, nhân vật có thể chạy tiếp. Ca select → walk hiện đã chặn. Đây là kiểm tra handler, chưa tái hiện đầy đủ trên màn hình.

Bản vá lưu thêm walk và stop, bỏ click khi hành động đã đổi, giữ thao tác dừng cùng nhiệm vụ và bản đồ khi chỉ đổi quái gần nhất. Thử riêng handler đã chặn cả ba chuyển đổi, giữ nguyên ba hành động khi trạng thái ổn định. Chưa kiểm chứng bàn phím, cảm ứng thật hay chạy toàn bộ suite sau vá.

**2. Kiểm thử rơi đồ phụ thuộc bạo kích.** tests/loot-world.mjs cố định random nhưng combatRandom còn ngẫu nhiên. Dùng bản tạm ép combatRandom trả 0 để tái hiện hai túi Lang Nha có ID riêng từ hai quái m1 và m2, mỗi người tham gia có hai lượt hạ. Không có bằng chứng nhân đôi đồ từ một quái. Với combatRandom trả 0,5, bài thử gốc qua và giữ nguyên mọi assertion. Đây là lỗi có thể tái hiện ở bài kiểm thử ngoài diff nhánh này.

## Prompt cho Agent

Làm tiếp trên codex/quest-target-race, kiểm tra HEAD so với 17958ca. Đọc review và xem Linh_Khe_17958ca.patch. Nếu mã còn tương ứng, chạy git apply --check rồi áp dụng patch tại gốc repo. Nếu HEAD đã đổi, đối chiếu và chuyển các sửa đổi phù hợp. Giữ nguyên luật chiến đấu và phần thưởng.

Bổ sung ca hồi quy trong tools/quest-race-browser.mjs cho chuột và touch. B giữ Dừng trên 350 ms sau lúc bắt đầu đi, A hạ mục tiêu, đợi HUD đổi sang Tự đi rồi B nhả. Xác minh không có lệnh đi mới tới đích thay thế, không chọn và không đánh. Thử thêm giữ Tự đi khi ID đích thay đổi, giữ Chọn quái, bấm lại sau khi đổi đích, Dừng khi đích còn sống, Enter/Space và pointercancel. Ghi lại gói lệnh và ID trước/sau. Phân biệt lệnh hủy gửi tọa độ hiện tại với lệnh bắt đầu đi mới.

Giữ ca kiểm quyền sở hữu một túi với combatRandom cố định. Thêm ca bạo kích kiểm hai quái, hai túi độc lập mỗi người đóng góp, người đứng ngoài không thấy túi và không nhặt được. Không nới assertion thành số túi >= 1.

Chạy npm test, node tests/quest-race-simulation.mjs, node tools/quest-race-browser.mjs và thêm --touch, chạy lại UI-03 với --combined --checks 1366. Bàn giao SHA, log trước/sau và cập nhật docs/ba/TRANH-MUC-TIEU.md. Không tự merge main. Nếu đạt, kiểm lại main là tổ tiên của HEAD và đề xuất một lần gộp từ nhánh đã sửa.
