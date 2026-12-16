# Linh Khê Online · Nghiệm thu tích hợp ngày 16/12/2026

**Đủ điều kiện thử với 5 người mới.** Dùng [codex/playtest-ui03-p0b1 tại 6a31d0c](https://github.com/lengocquy12/da_linhkhe/tree/6a31d0c32146398ead620f0c9bbecda49161aa30). Nhánh này chứa UI-03, GFX-01 và P0b.1. So với main ae49bd9 có thêm 8 commit, 171 tệp thay đổi tính cả ảnh, log và tài liệu. Chưa đưa lên main.

## Chạy bản đúng

Trong worktree của nhánh tích hợp, kiểm tra git rev-parse --short HEAD rồi chạy npm.cmd run playtest:p0b1. Mở http://127.0.0.1:4178/?gfx=c. Cổng 4178 cũng được dùng ở nhánh cân bằng cũ. Nếu dùng nhầm worktree, cùng URL có thể thiếu giao diện nhiệm vụ mới. Tạo hồ sơ thử mới. B hiện ở Thềm cống trong Cốc Lam Vụ. Dùng F8 để đối chiếu. Công pháp mở sau nhiệm vụ 03 khi còn Luyện Khí và ngoài giao tranh.

## Kết quả đối chiếu

| Yêu cầu | Bằng chứng |
|---|---|
| Bảo toàn hai nhánh | GitHub xác nhận cả f2c62ea và ce00882 đều là tổ tiên của 6a31d0c. Có cả lệnh P0b và P0b.1 |
| Hồi quy | Chạy lại npm test trên Node 24.24.0, đạt 73/73 tệp. Bản sao từ ae49bd9 cập nhật tệp mã theo diff, đối chiếu Git blob SHA của tệp tải về |
| Nạp bản thử | Khởi động máy chủ P0b.1 tại cổng 4178 trong môi trường kiểm tra. Trang thử và 5 tệp game, quest-guide, GFX, Three.js, renderer trả HTTP 200 |
| Hồi II | Chạy lại seed 8 với --control, tái hiện quá hạn ở 15.030 ms dù nhiệm vụ đã xong. Vị trí cách 111 nằm giữa hai tia. Bài thử mới dùng 32 để thực sự đứng trong vùng báo trước khi chủ động né. Chạy tools/act-two-seeds.mjs qua 100/100 seed |
| Hiệu ứng | public/render.mjs vẽ cảnh báo trước khi bỏ qua hiệu ứng do Three.js đảm nhiệm. Log riêng của hai trình duyệt có Tán Vân nhịp hai 390 ms ở cả B+C và PixelFX |
| Nhiệm vụ | Đọc 3 journey.json, mỗi lượt 0 lần mở nhật ký, 0 lần chết trước van, 1 lần hồi máu. Có lệnh ghép đồ họa C ở cả ba kích thước. Bot chủ động hồi máu nên chưa biết người mới có tự làm được hay không |

[Bằng chứng của nhánh](https://github.com/lengocquy12/da_linhkhe/blob/6a31d0c/docs/ba/PLAYTEST-UI03-P0B1.md) gồm kết quả 144.000 lượt cân bằng, hành trình Chrome và kiểm tra hai trình duyệt. Đợt này đối chiếu ảnh và log có sẵn, chưa chạy lại Chrome do thiếu trình duyệt thực thi. Chưa kiểm thử cảm ứng trên máy thật.

## Hai phép thử mới về tranh quái

Dùng trực tiếp createWorld trên bản tích hợp, biến thể cục bộ của tests/p0b1-balance.mjs. B là người mới ở mốc 03, Nhập Môn, 470 tu vi, tay trống. A cầm kiếm +0, Nhập Môn hoặc Tán Vân. Cả hai bắt đầu tại (776,395). Mỗi cấu hình dùng 100 seed theo công thức Math.imul(17+j,2654435761), bước 65 ms. Mỗi lượt ưu tiên Chưởng, Lạc Diệp rồi đánh thường khi có thể. Đo XP thật qua xp_granted và đối chiếu tiến độ nhân vật.

**Bầy dựng sẵn, 4.800 lượt.** A ở mốc 03–06, hai công pháp, hai mật độ và ba thứ tự (A trước, B trước, B chậm 260 ms). Khi B chậm 260 ms đánh bầy sát, B nhận 0 XP trong 0/100 lượt ở mốc A 03 hoặc 04, nhưng 100/100 ở 05 hoặc 06 với cả hai công pháp. Bầy giãn ở 05–06, A Nhập Môn còn để B nhận trung bình 25,2 XP, A Tán Vân khiến B nhận 0 XP trong 100/100 lượt.

**Điểm sinh quái thật, 1.200 lượt.** Bỏ ghi đè sites, dùng 6 vị trí Lang Sương của Cốc Lam Vụ. A ở mốc 03, 05 hoặc 06, chỉ đánh con đầu. B bắt đầu chậm 260 ms. Trong 2,6 giây, nếu B chỉ cố đánh con đầu đã chết thì 600/600 lượt nhận 0 XP. Nếu B chuyển sang con gần thứ hai khi con đầu chết thì 600/600 lượt nhận 24 XP. Đây là hai hành vi được lập trình, chưa đo người chơi hay hành vi tự chuyển mục tiêu của giao diện. A không đuổi theo con thứ hai. Kết quả cho thấy có mục tiêu thay thế ở vị trí thử. Chưa chứng minh cả bãi bị chiếm hay nhiệm vụ bị chặn.

**Quyết định thiết kế.** Giữ nguyên sức mạnh và luật thưởng trong vòng quan sát đầu. Khi người khác hạ mục tiêu, kiểm tra thẻ có cập nhật đúng con hợp lệ tiếp theo và người mới có nhận ra không. Không ép đổi sang quái không tính nhiệm vụ, không tự đánh, không trao XP cho người đứng gần.

## Kịch bản quan sát 5 người mới

Mỗi người tạo nhân vật riêng. Người quan sát chỉ nói “Hãy chơi đến khi gạt được Van phụ trên”. Không chỉ nút trước. Ghi thời điểm từ lúc thẻ xuất hiện tới lần tự bấm Tự đi đầu tiên. Đếm riêng mở nhật ký vì muốn đọc truyện với mở vì bị lạc. Đánh dấu khi cần trợ giúp. Sau lượt chơi, hỏi “Khi tới Thềm cống bạn nghĩ mình cần làm gì?” và “Bạn dựa vào dấu hiệu nào để né hoặc hồi máu?”.

| Lượt | Thiết bị | Giây tới Tự đi | Thao tác đầu ở Thềm cống | Mở vì lạc | Chạm nhầm ở đâu | Chết trước van | Tự né / hồi | Cần giúp |
|---|---|---|---|---|---|---|---|---|
| 1 | | | | | | | | |
| 2 | | | | | | | | |
| 3 | | | | | | | | |
| 4 | | | | | | | | |
| 5 | | | | | | | | |

Mục tiêu đã thống nhất là ít nhất 4/5 người vừa tự tìm Tự đi trong 10 giây vừa hiểu cần Kiểm tra tại Thềm cống. Chỉ dùng mẫu nhỏ này để phát hiện vướng mắc. Nhật ký máy chủ playtest.mjs hiện chưa ghi lần bấm Tự đi và lý do mở nhật ký. Dùng phiếu trên, không cần chuyển thư mục saves. Không so tốc độ người mới với video tự động.

## Prompt cho Agent nếu cần rà kỹ trước khi mở rộng

Trên nền 6a31d0c, tạo worktree thử riêng. Giữ bản 4178 ổn định cho người chơi. Bổ sung kiểm thử trình duyệt hai người tại điểm sinh tự nhiên trong Cốc Lam Vụ. Khi A hạ đúng con B đang ghim, đo thời gian tới khi HUD của B chuyển sang mục tiêu hợp lệ, mất mục tiêu giữa lúc Tự đi và trong lúc Chọn quái. Kiểm tra cả trường hợp bãi trống và nhiệm vụ chỉ định tinh anh. Đối chiếu server về XP thật và tiến độ. Không giả định mọi Lang Sương đều tính nhiệm vụ. Kiểm chứng lại hai kịch bản mô phỏng trong báo cáo. Chỉ sửa khi tái hiện được lỗi, giữ nguyên sát thương, thưởng và quyền tự ra đòn. Bàn giao log, ảnh trước/sau, SHA, npm test và ghi rõ phần chưa kiểm. Không tự merge main.
