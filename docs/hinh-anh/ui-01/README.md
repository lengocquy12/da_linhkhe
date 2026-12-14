# UI-01 · Bảng Nhân vật

Đối chiếu ngày 14/12/2026 theo [thiết kế mục 2–5](../../Tu_Tien_2D_Agent.md) và [phiếu kiểm thử](../../../KIEM-THU.md#ui-01). Khởi động game bằng `npm.cmd start`, vào nhân vật và bấm **C**. Chạy `npm.cmd test` từ thư mục gốc để kiểm tra logic và các luồng máy chủ. Phần kiểm tra trình duyệt được chạy riêng với Chromium và hồ sơ thử cách ly.

## Cùng nhân vật trước và sau

Ca ở Lam Vụ Thôn, Luyện Khí tầng 9, 1.240 tu vi, đã xong sáu nhiệm vụ chính tuyến đầu. Nhân vật mặc Phân Lưu Đoản Kiếm, Lam Vụ Y, Lam Vụ Ngoa và Dẫn Lộ Bội. Ảnh chụp khi mở bảng, giữ nguyên độ phân giải.

| Khung nhìn | Trước | Sau | Bố cục mới |
| --- | --- | --- | --- |
| 1366 × 768 | [Ảnh](1366-truoc.webp) | [Ảnh](1366-sau.webp) | Hai cột |
| 1024 × 768 | [Ảnh](1024-truoc.webp) | [Ảnh](1024-sau.webp) | Hai cột |
| 770 × 803 | [Ảnh](770-truoc.webp) | [Ảnh](770-sau.webp) | Xếp dọc, cuộn trong bảng |
| 390 × 844 | [Ảnh](390-truoc.webp) | [Ảnh](390-sau.webp) | Cảnh gọn, cuộn trong bảng |

![Bảng Nhân vật trên máy tính](1366-sau.webp)

Ảnh sau đã bao gồm [mở rộng PvE theo yêu cầu mới](../../ba/THUOC-TINH-PVE.md). Xem thêm [Tu luyện](tu-luyen.webp), [Ngũ hành](ngu-hanh.webp) và [Thuộc tính trên điện thoại](390-thuoc-tinh.webp).

## Kết quả

| Ca | Cách kiểm tra và kết quả |
| --- | --- |
| 01 | Cả bốn khung đều có chiều rộng nội dung bằng chiều rộng vùng cuộn. Đã sửa lỗi mở lại ở cuối bảng và tên dài chạm chân dung. Thử thêm tên có dấu, số sáu đến chín chữ số ở 320, 390, 770, 870, 1024 và 1366 px. |
| 02 | Rê chuột, chạm mô phỏng, mở và đóng chi tiết, dùng phím mũi tên qua bốn tab, Escape và mở lại. Focus về nút chân dung. Trong bảng, phím di chuyển, tương tác và phím chiêu không gửi lệnh chơi. Đã thử với tùy chọn giảm chuyển động. |
| 03 | Sáu số khớp dữ liệu máy chủ. Ca có 269/269 sinh lực, 100/100 linh lực, 57 công kích thêm gồm 48 căn cơ và 9 từ đồ, 3 phòng ngự, hồi 11 linh lực/giây, di chuyển 234 đơn vị/giây. Hồ sơ mới có 0 phòng ngự. Thử riêng bộ hiển thị với dữ liệu mô phỏng khi HP từ 100 lên 119, linh lực từ 0 lên 21, chỉ có tối đa, thiếu số tối đa, đang tải và thiếu hồ sơ. Hai thanh đổi mà vẫn giữ focus và chi tiết đang mở. |
| 04 | Đã dựng Vãn Triều và sáu phái, kiểm khóa pháp bảo trước Kim Đan, túi trống và chọn món đang mặc. Tháo rồi mặc lại và đổi qua lại với Chu Sa Phù Bút đều cho 57 → 48 → 57 công kích thêm. Tại bàn rèn, bấm nâng hai lần liên tiếp chỉ tăng một cấp, 50 → 35 linh thạch và 57 → 60 công kích thêm. Đăng nhập lại vẫn là 60. |
| 05 | Đã mở Đường tu, xem điều kiện khi đầy tu vi mà còn nhiệm vụ, chỉ đường đến Bia Thử Mạch từ xa và đọc hướng dẫn khi đứng gần. Bấm Đột phá liên tiếp chỉ mở Nhiệm vụ. Sau khi chủ động tương tác tại bia, bảng báo đang độ kiếp. Qua ba đợt mở chọn đường tu. Trạng thái hoàn tất Phàm giới được mô phỏng riêng trên bảng, bộ kiểm thử chiến dịch chạy hết chín ải. |
| 06 | Cắt phản hồi sau khi máy chủ đã nhận lệnh tháo. Bảng báo chưa nhận phản hồi, lấy trạng thái từ máy chủ và không tự gửi lại. Cắt luồng sự kiện giữa ải rồi nối lại, nhân vật được thử lại. Ngắt lần nữa sau khi qua ải, vẫn ở Trúc Cơ, giữ nguyên tiền, tu vi, trang bị và vật phẩm. Hai tab ở Cốc Lam Vụ cùng mở và đóng bảng, sau đó thấy cùng sự kiện hồi máu và tấn công. |

## Phạm vi bàn giao

- [Dựng bảng và dữ liệu](../../../public/profile-panels.mjs), [điều khiển](../../../public/game.js), [khung](../../../public/index.html), [bố cục](../../../public/character-panel.css), [biểu tượng](../../../public/hud-art.mjs) và [nguồn hình](../SPRITE-PHAM-GIOI.md). Máy chủ phục vụ thêm một ảnh WebP. Phần mở rộng PvE thay đổi công thức và bổ sung dữ liệu mạng, giữ nguyên hồ sơ lưu.
- [Kiểm thử chỉ số](../../../tests/character-stats.mjs) bao gồm số hiện tại bằng 0, dữ liệu thiếu, trạng thái tu vi, khóa chọn đường tu và đang trong ải. Các lượt trình duyệt ở trên dùng hồ sơ thử, tách khỏi dữ liệu người chơi.
- Chưa thử trên điện thoại vật lý. Luật hiện tại chưa thu vật liệu để vào Thử Mạch nên ca thiếu vật liệu chưa áp dụng. Bảng dùng năm ô đồ. Ngộ tính, hiệu quả tọa thiền, kháng bạo và hút máu chung chưa có công thức.
- Tiếp theo là [P0a](../../ba/LO-TRINH-PHAT-TRIEN.md). Cần đo trọn lượt tạo nhân vật, kiếm nguyên liệu, rèn, mặc và so sát thương của cùng chiêu lên cùng loại mục tiêu.
