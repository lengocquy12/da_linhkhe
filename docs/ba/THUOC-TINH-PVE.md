# Thuộc tính PvE và kết quả thử sáu phái

**Bản ngày 14/12/2026.** Sau UI-01, chủ dự án yêu cầu đưa bạo kích, chính xác, né tránh và Ngũ hành vào chiến đấu. Các mức dưới đây là lựa chọn cân bằng ban đầu của Linh Khê dựa trên [mẫu giao diện và mô hình đề xuất](../Tu_Tien_2D_Agent.md) cùng [đề xuất về chí mạng](CHI-MANG-VA-TOC-DO.md). Việc gán hệ cho phái và từng loài là phần chuyển thể của game. Giữ bộ chiêu, hình dáng, tên, cốt truyện và vai trò của sáu phái.

## Quy tắc máy chủ

- [Thuộc tính](../../pve-attributes.mjs) được tính từ phái và cấp nâng món đang mặc. [Máy chủ](../../world.mjs) kiểm tầm, quyết định kết quả và ghi công theo HP thực trừ. Không nhận tỷ lệ hoặc lượng sát thương từ trình duyệt. Hồ sơ cũ tự nhận chỉ số khi vào lại, không cần chuyển đổi dữ liệu.
- Đánh thường ngoài trận riêng theo kịch bản có 95% chính xác. Hụt vẫn tốn chu kỳ đánh, không kích nội tại hay nhận thưởng. Khi quái thường đánh tiếp xúc ngoài trận riêng, người chơi có 3% tự né. Vùng báo, tinh anh, boss, đòn theo thời gian và Thử Mạch vẫn yêu cầu xử lý đúng cơ chế.
- Đánh thường, va chạm của chiêu đánh một đích và chiêu vùng gốc có 5% bạo kích trên từng mục tiêu. Đòn bạo kích gây tổng cộng 150%. Sau khi tách phần độc hoặc thiêu đốt, máy chủ nhân phần trực tiếp với hệ số bạo kích, thuận khắc và giáp hoặc sơ hở. Làm tròn và chặn theo HP còn được phép trừ. Độc và thiêu đốt giữ giá trị gốc. Thú tự đánh, đánh bồi, phản đòn, chiêu mở rộng và Thần thông không gieo thêm.
- Linh căn mặc định là Thủy ở Nhập Môn. Kiếm Tu thuộc Kim, Ngự Thú thuộc Mộc, Thể Tu và Trận Tu thuộc Thổ, Pháp Tu thuộc Thủy, Phù Tu thuộc Hỏa. 71 loại quái có hệ trong bảng dữ liệu. Thuận khắc tăng 15% sát thương trực tiếp đủ điều kiện theo vòng **Kim → Mộc → Thổ → Thủy → Hỏa → Kim**. Các cặp khác giữ sát thương gốc. Người chơi kháng 5% sát thương trực tiếp từ quái cùng hệ sau phòng ngự. Đây là một hệ số của đòn, không tạo thêm lần gây sát thương.
- Mỗi cấp nâng từ +1 đến +3 tăng tỷ lệ theo điểm phần trăm. Binh khí tăng 1 bạo kích, Ngọc bội tăng 2 sát thương bạo kích và 1 chính xác, Linh hài tăng 1 né, Pháp y tăng 1 kháng mỗi hệ, Pháp bảo tăng 1 sát thương thuận khắc. Tháo món gỡ phần cộng. Túi đồ xem trước chênh lệch.
- Trình duyệt nhận `campaign.attributes.pve`, `pveBonuses` trên món nâng và `element` trên quái. Hai máy khách thấy cùng mã sự kiện. Chữ **Bạo**, **Hụt**, **Né** và mũi tên trên số sát thương phân biệt bạo kích, đánh trượt, né, thuận khắc và kháng. Tốc đánh trên bảng bằng 1.000 chia chu kỳ gốc tính theo ms. Nhịp thực còn phụ thuộc bước mô phỏng, tầm và hiệu ứng.

## Đo trước và sau

Dùng [bài đo riêng](../../tests/pve-balance.mjs) trên máy chủ mô phỏng, mỗi lượt tạo nhân vật Trúc Cơ đầu tầng, không trang bị, cùng cự ly 48 đơn vị. Mỗi bước 65 ms thử chiêu vùng, chiêu đơn và đánh thường khi hết hồi. Không dùng thuốc, hồi, né chủ động, chiêu bổ sung hoặc linh thú. Cùng dãy số giả ngẫu nhiên cho từng phái. So với bản trước thay đổi bằng cùng kịch bản.

- `node tests/pve-balance.mjs` chạy 20 lượt mỗi mục tiêu cho mỗi phái. Gồm Tinh Sa Linh Miêu, Điền Mao Thú, Định Nham Thú, Thủy Lục Khôi và Đăng Tâm Mộc Ảnh. Mỗi hệ có một đại diện.
- `node tests/pve-balance.mjs --boss` chạy 20 lượt mỗi phái với Vọng Tinh Kính Khôi hệ Thổ. Ngự Thú có lợi thế thuận khắc trong bài này.
- `npm.cmd test` chạy [ca kiểm tra cơ chế](../../tests/pve-attributes.mjs) cùng kiểm thử hồi quy. Đã đối chiếu hai tab Chromium ở Cốc Lam Vụ bằng một lượt buộc bạo kích trong môi trường thử. Hai phiên nhận cùng sự kiện 7, mục tiêu và lượng sát thương thực 106.

| Phái | Quái thường và tinh anh, trung bình trước → sau (ms) | Boss, trung vị trước → sau (ms) | Boss p90 sau (ms) | HP mất trung bình khi đánh boss sau |
| --- | ---: | ---: | ---: | ---: |
| Kiếm Tu | 806 → 755 | 5.330 → 5.330 | 5.525 | 41 |
| Pháp Tu | 1.183 → 963 | 6.500 → 5.980 | 6.435 | 53 |
| Thể Tu | 1.014 → 942 | 5.200 → 5.200 | 5.525 | 0 |
| Phù Tu | 1.313 → 1.097 | 6.435 → 5.915 | 6.435 | 53 |
| Trận Tu | 1.391 → 1.187 | 7.280 → 5.980 | 6.695 | 49 |
| Ngự Thú | 962 → 950 | 5.915 → 5.200 | 5.915 | 27 |

Cả hai bản đều thắng 720/720 lượt. Khi chỉ thêm cơ chế mới, ba phái Pháp Tu, Phù Tu, Trận Tu có trung vị hạ boss lần lượt 6.500, 6.435, 6.890 ms. Đã chỉnh sát thương gốc và chu kỳ đánh thường của Pháp Đạn từ 15/760 lên 20/690, Phù Kích từ 16/720 lên 23/680 và Kỳ Kích từ 18/745 lên 27/690. Giữ tầm và thời gian lấy đà. Độ chênh trung vị giữa hai đầu giảm từ 2.080 xuống 780 ms so với bản cũ.

**Giới hạn.** Bài ngắn vẫn chênh 432 ms giữa Kiếm Tu và Trận Tu theo trung bình. Thể Tu không mất HP trong bài boss này do có khiên. Cần đo thêm các mốc cảnh giới cao, bộ trang bị khác nhau, nhiều mục tiêu và chiến đấu khi di chuyển. Chưa dùng bài này để kết luận cân bằng toàn Phàm giới, PvP hay sức tải. Khi đo P0a, tách đòn hụt, bạo kích, thuận khắc và thời gian boss sơ hở để nhận ra đúng phần sức mạnh của món đồ.
