# Linh Khê Online · Nghiệm thu Playtest và P0b / GD-02C

15/12/2026 · [Commit ae49bd9](https://github.com/lengocquy12/da_linhkhe/commit/ae49bd959bc7a901eb8507f97fe03007c24de284) · [So sánh với f4c58ce](https://github.com/lengocquy12/da_linhkhe/compare/f4c58ce...ae49bd9)

**Cho chơi thử nội bộ. Giữ nguyên chế độ mặc định.** Một commit thay đổi 31 tệp. Ưu tiên tiếp theo là kiểm chứng công pháp trong bản đồ có người chơi chung và quan sát người mới. GFX-01 thuộc đợt riêng, chưa có trong thay đổi này.

## 1. Đối chiếu yêu cầu

| Hạng mục | Kết luận | Việc còn thiếu |
|---|---|---|
| Playtest tách biệt | Có nhóm đối chứng, nhóm P0b và hai nhóm bật gợi ý, hồ sơ riêng | Chưa đo được tỷ lệ quay lại qua nhiều lần khởi động máy chủ |
| Món đầu P0a | Có kiểm thử kiếm, đan, áo, gửi lại giao dịch và khôi phục hồ sơ | Người mới có tự mặc, tự dùng và nhận ra khác biệt hay không |
| GD-02A | Đã tái hiện và đối chiếu 27 ca tử vong | Quan sát người chơi tự nhận ra cách đổi chiến thuật |
| P0b / GD-02C | Mở sau clv_main_03 ở Luyện Khí, đổi ngoài giao tranh, dừng khi lên Trúc Cơ | Tụ Phong ít tạo khác biệt với cách mở trận phổ biến trong bài thử. Tán Vân có thể lấy hết lượt đánh của bạn chơi |
| Giao diện | Repo có ảnh và kết quả hai tab trên Chrome, gồm màn hình 360 và 390 px | Cần thử chạm thật, đặc biệt khi vừa di chuyển vừa chọn mục tiêu |

[Biên bản trong repo](https://github.com/lengocquy12/da_linhkhe/blob/ae49bd9/docs/ba/P0B-PLAYTEST.md) đã nêu hai rủi ro công pháp. Đợt đánh giá này đo thêm độ phổ biến trong ma trận và ảnh hưởng của thứ tự ra đòn.

## 2. Kiểm thử độc lập

Chạy npm test trên Node 24.24.0 với bản sao mã nguồn cập nhật theo diff, đạt 71/71. Bản sao thiếu thư mục .git nên khi chạy đo cân bằng đã thay bước đọc metadata Git bằng SHA đang xét trong bản tạm. Giữ nguyên luật chiến đấu. Thí nghiệm hai người dùng kịch bản bổ sung ở bản tạm. Chưa thay đổi repo.

### 2.1. Công pháp

Chạy tests/p0b-balance.mjs với --confirm cho từng --quest=3 đến 6 và thêm --quest=3 --conserve. Tổng 300 nhóm × 100 hạt giống ngẫu nhiên, cả 30.000 lượt đều thắng. Ma trận này hữu ích để so thời gian dọn mục tiêu. Chưa thể suy ra độ khó toàn game hoặc tỷ lệ giữ chân.

Bảng dưới chỉ tính cách dùng đủ chiêu, ưu tiên Tụ Khí Chưởng → Lạc Diệp → đánh thường. Mỗi hướng có 10 tình huống × 2 trạng thái trang bị × 4 mốc nhiệm vụ. So trung vị thời gian kết thúc với Nhập Môn. Mỗi ô có trọng số bằng nhau, chưa có tần suất thực tế từ người chơi.

| Công pháp | Nhanh hơn ≥8% | Nhanh hơn dưới 8% | Bằng nhau | Chậm hơn |
|---|---:|---:|---:|---:|
| Tụ Phong | 4 | 2 | 70 | 4 |
| Tán Vân | 19 | 0 | 54 | 7 |

**Tụ Phong.** Ở 470 tu vi, tay trống đánh Lam Giác Trạch Thú, cả hai hướng Nhập Môn và Tụ Phong đều mất 2.795 ms khi dùng đủ chiêu. Khi bỏ Chưởng, Tụ Phong rút từ 3.445 xuống 2.925 ms. Lợi thế 15,1% trong cách đánh tiết kiệm linh lực vẫn chưa thắng được mốc 2.795 ms. Nếu định vị tiết kiệm linh lực, cần đo lượng linh lực còn lại và thời gian đánh liên tiếp nhiều mục tiêu. Nếu định vị chuyên đơn mục tiêu, cần chứng minh lợi thế trong cách đánh đủ chiêu.

**Tán Vân.** Tay trống đánh năm Lang Sương đứng giãn, trung vị giảm từ 2.925 xuống 1.495 ms. Đây là lợi thế diện rộng đáng giữ. Khi có kiếm +0 và bầy đứng sát, trung vị giảm từ 1.495 xuống 65 ms. Sát thương Chưởng tăng từ 96 lên 108, vượt 106 HP của Lang Sương. 65 ms là một bước mô phỏng.

### 2.2. Hai người đánh chung

Cốc Lam Vụ, 470 tu vi, khoảng cách 48, bước 65 ms. A dùng một trong ba công pháp, B luôn Nhập Môn. Cả hai cùng tay trống hoặc cùng mang Phân Lưu Đoản Kiếm +0. Đặt quái ở x=824, y=395 cộng các độ lệch [0,35,-35,70,-70] cho Lang Sương và [0,45,-45,90,-90] cho Mộc Ảnh. Dùng cùng hạt giống khi so các hướng. Ba thứ tự × hai loại bầy × hai bộ trang bị × ba hướng × 100 lượt = 3.600 trận.

| A và B cùng cầm kiếm +0, năm Lang Sương | Số trận B có 0 lượt hạ quái | Trung bình số quái ghi nhận cho B |
|---|---:|---:|
| A Nhập Môn đi trước | 0/100 | 3,75 |
| A Tán Vân đi trước | 100/100 | 0 |
| B đi trước A Tán Vân | 0/100 | 5 |
| B vào chậm 260 ms sau A Nhập Môn | 0/100 | 2,86 |
| B vào chậm 260 ms sau A Tán Vân | 100/100 | 0 |

Đo bằng progress.kills của từng người. Một quái có thể được ghi nhận cho cả hai. Chưa đo trực tiếp XP hay vật phẩm, chưa có căn cứ kết luận lỗi đồng bộ. Với bầy Mộc Ảnh và kiếm +0, cả hai đều có lượt hạ trong ba thứ tự của cặp Tán Vân và Nhập Môn. Cần kiểm tra mật độ, vị trí xuất hiện và tần suất gặp nhau trên bản đồ thật trước khi quyết định giảm sức mạnh.

### 2.3. Các ca tử vong cũ

Chạy lại 27 hạt giống từng thua của Phù Tu (14) và Trận Tu (13) qua tests/gd02-balance.mjs. Đánh áp sát thua 27/27. Giữ khoảng cách, né và duy trì sinh tồn mỗi cách thắng 27/27. Mẫu đã được chọn từ ca thua. Chưa có căn cứ tăng chỉ số cả hai phái. Nên đo xem người chơi có đọc được tín hiệu nguy hiểm và thay đổi cách đánh sau lần thua đầu hay không.

## 3. Chơi thử trên Windows

Từ thư mục gốc chạy một lệnh rồi mở địa chỉ máy chủ in ra. Dùng nhân vật thử mới. Dừng bằng Ctrl+C.

| Lệnh | Địa chỉ | Mục đích |
|---|---|---|
| npm.cmd run playtest | http://127.0.0.1:4174 | Đối chứng |
| npm.cmd run playtest:p0b | http://127.0.0.1:4175 | Sau nhiệm vụ 03 “Dược mầm mùa ngược”, thử công pháp ở Luyện Khí |
| npm.cmd run playtest -- --hint | http://127.0.0.1:4176 | Đối chứng có gợi ý |
| npm.cmd run playtest:p0b -- --hint | http://127.0.0.1:4177 | P0b có gợi ý |

npm.cmd start giữ luật gốc. Muốn hai người đánh chung trên một máy, mở hai hồ sơ trình duyệt riêng vào cùng cổng 4175, đăng nhập hai nhân vật khác nhau. Máy chủ chỉ nghe loopback. Kiểm tra điện thoại thật cần môi trường thử phù hợp hoặc chạy cục bộ qua chuyển tiếp cổng USB.

Đề xuất quan sát 5–8 người mới, chia lượt đầu giữa đối chứng và P0b, tắt gợi ý. Ghi thời điểm tự mặc kiếm hoặc dùng đan, lần đánh đầu sau đó, lựa chọn công pháp và lý do. Hỏi “Bạn sẽ đổi công pháp khi nào?” trước khi giải thích. Thử thêm một lượt hai người cùng tranh bầy. Tách riêng người đã được hướng dẫn. Mẫu này giúp phát hiện vướng mắc, chưa đủ kết luận thống kê.

Chỉ chia sẻ nhật ký sự kiện đã kiểm tra trong .linh-khe-playtest/<group>/events/<runId>.jsonl. Giữ thư mục saves ở máy thử. Mã người chơi đổi khi khởi động lại nên không ghép phiên qua các lần chạy để tính D1/D7.

## 4. Prompt giao agent

```text
Triển khai P0b.1 trên nhánh riêng từ main. Đọc docs/ba/P0B-PLAYTEST.md, GD-02 và kiểm tra diff kể từ ae49bd9. Giữ npm start, hồ sơ chính, luật thưởng mặc định và nhóm đối chứng. Không gộp GFX-01 hoặc GD-05B.

1. Trước khi chỉnh, bổ sung kiểm thử tái lập mục 2.2 của báo cáo. Ghi riêng sát thương thực, progress.kills, XP thực nhận và số lần có thể ra đòn của từng người. Dùng cùng seed giữa biến thể. Kiểm thêm 1 người đứng yên không tham chiến, bầy giãn và các mốc nhiệm vụ 04–06.
2. Tán Vân. So bản gốc với biến thể giữ bán kính và chuyển phần sát thương cộng thêm sang nhịp sau có tín hiệu rõ. Kiểm tra mục tiêu chết, rời vùng và tránh ghi thưởng trùng. Đo cả lợi thế solo và số trận bạn chơi không có đóng góp. Nếu chưa hiệu quả, báo rõ nguyên nhân. Không trao thưởng tự động cho người đứng gần.
3. Tụ Phong. Thử biến thể tăng lợi thế Lạc Diệp khi bám một mục tiêu. Đo boss và tinh anh ở cả hai cách đánh, có và không kiếm, so với Nhập Môn. Báo thời gian, số lần dùng chiêu và linh lực tiêu hao. Tránh tăng sát thương mọi tình huống.
4. Mục tiêu thử nghiệm đề xuất cho mốc 03. Tụ Phong nhanh hơn ít nhất 8% ở một kèo đơn mục tiêu dùng đủ chiêu và còn bất lợi khi đánh bầy. Tán Vân vẫn nhanh hơn ít nhất 8% ở bầy giãn. Với hai người cùng chủ động đánh bầy Lang Sương sát nhau và kiếm +0, so tỷ lệ B trắng lượt với đối chứng ở từng thứ tự, kể cả chậm 260 ms. Mục tiêu chênh không quá 5 điểm phần trăm. Người đứng yên không được thêm thưởng do thay đổi này.
5. Chạy npm test, ma trận 100 seed từng cấu hình và kiểm hai trình duyệt. Bàn giao bảng trước/sau, lệnh tái lập, SHA, trạng thái cây mã, danh sách tệp và những điểm chưa đạt. Giữ biến thể sau cờ playtest. Không tự bật mặc định. Nếu các mục tiêu xung đột, giữ nguyên bản gốc và trình bày đánh đổi.
```
