# Linh Khê Online · Nghiệm thu UI-03 và P0b.1

15/12/2026 · Đủ điều kiện tạo nhánh chơi thử chung. Chưa bật mặc định.

## Nhánh và cách chơi

| Nhánh đã kiểm | Nội dung | Cách chạy Windows |
|---|---|---|
| [UI-03 f2c62ea](https://github.com/lengocquy12/da_linhkhe/tree/f2c62ea16540718dba8964e29cd33365542f2640) | HUD mới, GFX-01 và P0b gốc | npm.cmd run playtest:p0b rồi mở http://127.0.0.1:4175/?gfx=c |
| [P0b.1 ce00882](https://github.com/lengocquy12/da_linhkhe/tree/ce00882d41bf567f18f7079858e5de6942758d32) | Cân bằng công pháp riêng | npm.cmd run playtest:p0b1 rồi mở http://127.0.0.1:4178/ |
| main ae49bd9 | P0b gốc khi bật playtest | Không dùng để kiểm UI-03 |

## Bằng chứng và giới hạn

Trên bản sao mã nguồn cập nhật theo diff GitHub, Node 24.24.0, UI-03 qua 72/72 kịch bản. Đã xem ảnh và đọc ba tệp journey.json trong docs/hinh-anh/ui-03. Các lần tự động trên 1366×768, 360×740 và 390×844 đều có journalOpens bằng 0 qua nhiệm vụ 04. Thẻ có Tự đi, Dừng, Kiểm tra, Chọn quái, Gạt van. Bộ thử Chrome của repo chạy practice:true. Việc ghép P0b.1 cần được xác nhận riêng. Môi trường review thiếu Chrome nên chưa chạy lại trình duyệt, chưa đo điện thoại thật.

Ảnh 390-village có thẻ Công pháp, gợi ý so sánh kiếm, thông báo thưởng, nút mở lò và hội thoại cùng hiện. Quan sát xem người mới chọn đúng Tự đi hay bị hút sang tác vụ khác. Nếu họ bấm nhầm, thu gọn gợi ý trang bị vào một hàng có thể mở lại khi đóng thoại. Không bỏ quyền so sánh kiếm. Ảnh 360-arrived cho thấy nhân vật có thể bị tấn công khi vừa đến. Đo số lần bị hạ trước khi gạt van, mức hiểu gợi ý né và việc dùng Dưỡng Tức trước khi cân nhắc chỉnh quái.

P0b.1 qua 72/72 khi chạy lại. Lần đầu tests/act-two.mjs dòng 237 không thấy Kính Khôi còn 1 HP trong 15.000 ms mô phỏng. 5 lần chạy riêng tiếp theo đều qua. createWorld trong test truyền random nhưng combatRandom mặc định Math.random. Đây là giả thuyết cần kiểm tra, chưa xác định nguyên nhân.

## 144.000 lượt mô phỏng

Chạy tests/p0b1-balance.mjs --confirm cho từng cấu hình gốc và --p0b1, sau đó tests/p0b1-acceptance.mjs. Chỉ thay đọc metadata Git bằng SHA và ghi rõ bản sao tạm vì thiếu .git. 24.000 cặp đối chứng Nhập Môn trùng nhau, 19.200 trường hợp người đứng yên không phát sinh đóng góp.

| Mốc 03, dùng đủ chiêu | Nhập Môn | Biến thể | Kết quả |
|---|---:|---:|---|
| Lam Giác, tay trống | 2.795 ms | Tụ Phong 2.210 ms | Giảm 20,93% |
| Lam Giác, kiếm +0 | 2.210 ms | Tụ Phong 2.145 ms | Giảm 2,94% |
| Lang Sương đứng giãn, tay trống | 2.925 ms | Tán Vân 1.495 ms | Giảm 48,89% |

Mốc 03, hai người cùng kiếm +0, bầy 5 Lang Sương sát nhau. Nếu A Tán Vân đi trước hoặc B Nhập Môn chậm 260 ms, số trận B không có lượt hạ giảm từ 100/100 về 0/100. Khi B đi trước vẫn 0/100. Mốc 05 và 06 cùng kịch bản B chậm 260 ms, cả A Nhập Môn lẫn Tán Vân đều khiến B trắng lượt 100/100. Nên kiểm tra khả năng hoàn thành nhiệm vụ của người mới khi gặp người cấp cao trên bãi thật trước khi chỉnh sát thương.

## Prompt giao Agent

Đọc AGENTS.md và hai biên bản docs/ba/UI-03-NGHIEM-THU.md, docs/ba/P0B1-NGHIEM-THU.md. Tạo worktree riêng cho nhánh codex/playtest-ui03-p0b1 từ codex/ui-03-quest-guide, tích hợp codex/p0b-1-balance. Kiểm tra HEAD so với hai SHA đã review, giữ thay đổi mới hợp lệ. UI-03 đã chứa GFX-01. Không merge vào main hoặc bật mặc định.

1. Khi ghép thử cục bộ có xung đột package.json. Giữ cả playtest:p0b, playtest:p0b1, tests/gfx-01.mjs và tests/p0b1.mjs. Kiểm tra thay đổi chồng nhau ở tài liệu lộ trình, README, KIEM-THU, public/game.js và public/render.mjs. Giữ lịch sử cả hai mốc.
2. Bản ghép mã tạm của review đã qua 73/73 và trả HTTP 200 cho trang, game.js, quest-guide, GFX và Three.js. Chạy lại trên worktree thật. Xác minh npm.cmd run playtest:p0b1 tại http://127.0.0.1:4178/?gfx=c, đăng nhập hai nhân vật riêng. Không dùng hồ sơ chính.
3. Mở rộng tools/ui03-browser.mjs để kiểm tra được cả P0b.1 và gfx=c, lưu bằng chứng riêng. Xác nhận B+C thực sự hoạt động trong Cốc Lam Vụ. Chạy 3 kích thước từ đầu đến nhiệm vụ 05, không mở nhật ký để tìm đường. Kiểm hủy giữa vùng, chạm đúp, E, đổi ghim, đi tay, chọn tuyến, thủ công chế tác, đánh tinh anh, gạt van. Kiểm tra hiệu ứng nhịp hai Tán Vân với B+C và khi quay về PixelFX, không vẽ trùng, không mất cảnh báo.
4. Kiểm tra lỗi không ổn định act-two bằng seed tái lập. Ghi lại seed, HP, số đòn và trạng thái khi hết thời gian. Không tăng timeout để che lỗi. Giữ bài kiểm thử đối chứng và không tự đổi luật chiến đấu trong đợt tích hợp.
5. Bàn giao SHA, lệnh chạy, ảnh, log và các giới hạn. Chờ quan sát 5 người mới, mục tiêu 4/5 tự tìm thấy Tự đi trong 10 giây và biết bấm Kiểm tra khi đến Thềm cống. Ghi riêng các lần mở nhật ký, chạm nhầm và tử vong. Không coi log tự động là quan sát người thật.
