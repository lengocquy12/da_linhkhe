# UI-03 · Một chạm đến mục tiêu nhiệm vụ

Linh Khê Online · 15/12/2026 · P0 trải nghiệm người mới · Đề xuất triển khai dựa trên [be0397a](https://github.com/lengocquy12/da_linhkhe/tree/be0397acf3c1d6242d88443a85478705d9424dd6). Mã UI-03 là đề xuất để tách công việc này khỏi đợt làm lại toàn bộ HUD.

## 1. Mục tiêu chơi thử

Từ lúc vào game đến hết Gõ nhịp qua cống, người mới có thể chơi chính tuyến mà không cần mở nhật ký để tìm nút đi. Trên màn hình luôn ưu tiên việc cần làm ngay, hướng đi và dấu hiệu đã đến đúng chỗ. Người chơi vẫn tự chiến đấu, giải đố và quyết định lựa chọn. Giữ lời kể ở hội thoại và chi tiết.

### Vấn đề đã xác minh

- public/index.html đặt data-open-journey="journal" trên #open-journey. Nhấn mục tiêu hiện chỉ mở bảng. Trong public/game.js, questAction tạo nút dẫn đường trong bảng. Hành động của nhiệm vụ ghim nằm ở vùng riêng, cách xa nội dung chính khi nhìn trên điện thoại.
- campaign-data.mjs mô tả “hai dấu gõ” nhưng clv_main_04 bước đầu chỉ có một lệnh interact với them-cong. Bước 1/3 là thứ tự bước. Người mới có thể hiểu nhầm thành tiến độ thu thập.
- public/quest-guide.mjs đã có pinnedQuest, questTarget, guideMove. public/game.js có guideToQuestPoint, travelToRegion, refreshFieldControls, queuedFieldTravel và cancelRoute. Tận dụng luồng hiện tại.
- Khi nguy hiểm, code ẩn nút nhiệm vụ và đóng nhật ký. Đừng vô tình khóa luôn thao tác Dừng hoặc xóa dấu hiệu cần né.

## 2. Thẻ mục tiêu ngoài màn hình chơi

Thẻ nền tối viền ngọc mảnh. Trên cùng ghi “Chính tuyến · Bước 1/3” và biểu tượng cuộn thư riêng có nhãn “Nhật ký”. Dòng chính ghi hành động cụ thể. Dòng dưới ghi địa điểm hoặc một mẹo ngắn và một nút hành động nổi bật. Nhấn thân thẻ hoặc nút hành động cho cùng kết quả. Cuộn thư chỉ mở nhật ký. Dùng hai nút HTML ngang hàng, không lồng nút. Giữ đường mở nhật ký trong menu. Không đặt thêm một nút “Ghim” ngoài HUD.

| Tình huống | Dòng chính | Phụ | Hành động |
|---|---|---|---|
| Đang ở thôn | Kiểm tra Thềm cống | Cốc Lam Vụ | Tự đi |
| Cùng bản đồ, còn xa | Kiểm tra Thềm cống | Theo dấu vàng | Tự đi |
| Đang di chuyển | Đang đến Thềm cống | Cốc Lam Vụ | Dừng |
| Đã vào tầm | Kiểm tra Thềm cống | PC hiện phím E, mobile không hiện phím | Kiểm tra |
| Bước 2, ở xa | Hạ Bàn Căn Mộc Ảnh | Tới bãi quái | Tự đi |
| Bước 2, đã đến | Hạ Bàn Căn Mộc Ảnh | Né vệt báo, đánh khi rễ hạ | Chọn quái |
| Bước 3, ở xa | Gạt Van phụ trên | Cốc Lam Vụ | Tự đi |
| Bước 3, ở gần | Gạt Van phụ trên | Đã đến nơi | Gạt van |

Nút khi đã đến phải thực hiện đúng hành động ghi trên nhãn. Nếu đang có nút tương tác tại chỗ, dùng chung handler, giữ phím E và tránh tạo hai nút cạnh nhau có cùng chức năng. Không gửi lệnh nếu marker đang gần là một đối tượng khác. Nếu đã ở tầm lúc nhận bước thì hiện luôn hành động tại chỗ. “Chọn quái” chỉ chọn mục tiêu hợp lệ, không tự dùng chiêu. Nếu thao tác chọn hiện có tự đánh, thay nút bằng gợi ý “Dùng kỹ năng” và viền mục tiêu.

### Phản hồi trong thế giới

- Ngoài khung hình hiện mũi tên nhỏ ở mép an toàn hướng về mục tiêu cùng bản đồ. Khác bản đồ hiện tên vùng. Không tính hướng bằng tọa độ của hai bản đồ khác nhau.
- Trong khung hình hiện một dấu thoi vàng trên mục tiêu và vòng mảnh ở chân. Dùng phép chiếu camera sẵn có. Dấu vẽ không nhận click, tôn trọng giảm chuyển động, không che thanh máu hay vùng nguy hiểm. Tránh vẽ trùng dấu chọn marker hiện có.
- Tới nơi, nhấn sáng nút tương tác một lần. Chỉ cập nhật bước khi server xác nhận. Thẻ chuyển ngay sang việc tiếp theo, chờ người chơi bấm Tự đi lần nữa.
- Khi né đòn, giữ lời nhắc ngắn nếu còn chỗ và Dừng nếu đang chạy. Giữ bảo vệ hiện tại với mở bảng, hồi sinh và thử thách. Không mở lại tác vụ khi hết nguy hiểm nếu người chơi đã hủy.

## 3. Viết lại bốn nhiệm vụ đầu trên HUD

Dùng dữ liệu quest.id + stepNumber đã đối chiếu với loại bước và mục tiêu. Ưu tiên tên thật và động từ của tương tác. Nội dung rút gọn ở client, giữ nguyên ID, phần thưởng, cốt truyện và luật server. Tránh cắt chuỗi giữa tên riêng. Không hiển thị toàn bộ chuỗi dưới đây cùng lúc.

| Nhiệm vụ | Lần lượt hiện từng bước |
|---|---|
| clv_main_01 | Gặp Mộc Tầm → Kiểm tra Bia đá → Về gặp Mộc Tầm |
| clv_main_02 | Tìm Thợ Nêm → Chọn lối qua Cọc trắng → Đưa Thợ Nêm về gặp Mộc Tầm |
| clv_main_03 | Gặp Bà Liên → Hái Lam Diệp Thảo → Lấy Thanh Thiết → Đến bàn rèn → Chọn món để chế tác |
| clv_main_04 | Kiểm tra Thềm cống → Hạ Bàn Căn Mộc Ảnh → Gạt Van phụ trên |

Khi hộ tống đứt quãng, ưu tiên vị trí đón lại từ questTarget. Khi phải chọn tuyến hoặc chế tác, mở đúng lựa chọn, không tự chọn hộ. Hướng dẫn đến Bia Phù Tín và cho xem gợi ý theo yêu cầu, không tự giải thứ tự phù văn. Dữ liệu thiếu thì giữ lời gốc cùng lối vào chi tiết. Tuyệt đối không đặt đích giả.

## 4. Nhật ký gọn

Mặc định mở nhiệm vụ đang ghim. Đặt hành động sát mục tiêu, kể cả khi đang ghim. Thu gọn các việc phụ thành “Việc phụ (n)” nếu không có việc phụ ghim. Mỗi dòng thu gọn chỉ cần tên và bước. Khi ghim việc phụ, thẻ ngoài game chuyển sang việc đó. Giữ lối “Theo chính tuyến” và trạng thái người dùng chủ động gỡ ghim. Đưa mô tả, manh mối, lịch sử vào phần mở rộng. Ví dụ thưởng gọn “210 tu vi · 20 linh thạch · Lam Vụ Y ×1”. Khi không gian hẹp, ưu tiên thao tác hơn thưởng. Không hiển thị đồng thời ba nút cùng đường đi cho cùng một bước.

## 5. Yêu cầu triển khai

1. Đọc AGENTS.md, kiến trúc và lộ trình tại HEAD. Kiểm tra nhánh GFX-01 và P0b.1 hiện có. Tạo nhánh riêng codex/ui-03-quest-guide trên nền tích hợp được chọn, ghi SHA. Không tự merge nhánh khác, không ghi đè thay đổi đồng đội.
2. Tách hàm tính trạng thái thẻ và hành động từ state mới nhất. Dùng chung cho HUD và nhật ký. Loại bỏ liên kết mở bảng ở thân thẻ, giữ cho nút nhật ký. Kiểm tra cả journeyOpeners và quy tắc CSS ẩn khi nguy hiểm. Không dùng click giả vào nút ẩn.
3. Trước thao tác kiểm lại id, stepNumber, bản đồ, còn sống, điều kiện canNavigate, vùng mở, loại mục tiêu và khoảng cách. Trong cùng bản đồ dùng guideToQuestPoint. Qua vùng dùng travelToRegion và tiếp tục khi server xác nhận bản đồ hợp lệ. Giữ cơ chế đi qua cổng và hộ tống khi luật yêu cầu. Không dịch chuyển xuyên điều kiện.
4. Dừng, bấm di chuyển tay, đổi ghim, đổi bước, chết hoặc mất phiên phải xóa cả ý định đi tiếp qua vùng và tuyến cũ. Kiểm tra kỹ queuedFieldTravel vì travelToRegion hiện gán hàng đợi trước clearRoute. Hủy ở thao tác người dùng, tránh xóa lệnh hợp lệ vừa tạo. Lệnh chuyển vùng đã gửi có thể hoàn tất nhưng không được tự chạy tiếp sau khi hủy. Chặn chạm đúp gửi trùng. Nếu lệnh bị từ chối, hết hạn hoặc nhân vật đứng yên bất thường thì báo lý do và cho thử lại, không chạy lặp.
5. Khi quái chưa hồi, đi tới bãi nếu có huntSite và ghi “Chờ quái xuất hiện”. Cập nhật mục tiêu còn sống lúc đến. Không truy đuổi vô hạn, không để lộ mục tiêu ẩn. Nhiệm vụ không hỗ trợ dùng nút Chi tiết. Bảo toàn logic đột phá, bí cảnh, thương nhân, Linh Lô và kết truyện.
6. Kiểm tra public/index.html, public/game.js, public/quest-guide.mjs, public/field-hud.css, public/quests.css và public/render.mjs. Dùng lớp vẽ chung để hoạt động ở Gốc, Nhẹ, B và B+C. Không bắt buộc WebGL. Không thay lưu nhân vật, cân bằng, API, thưởng hay thêm tự đánh.

## 6. Nghiệm thu và bàn giao

- Kiểm thử hàm chọn hành động và tuyến trong tests/quest-guide.mjs hoặc bộ test riêng. Chạy npm test. Ghi kết quả thực tế.
- Trình duyệt desktop và 360×740, 390×844. Nút chạm đề xuất ít nhất 44×44 CSS px. Không đè Công pháp, minimap, joystick, chat, kỹ năng. Bàn phím Tab/Enter hoạt động. Kiểm thêm nhấn liên tục, đổi mục tiêu khi đang đi và hủy ngay sau chuyển vùng.
- Chơi từ nhân vật mới qua bốn nhiệm vụ đầu. Mục tiêu là 0 lần buộc mở nhật ký chỉ để tìm đường. Lựa chọn hộ tống và chế tác vẫn làm thủ công. Kiểm riêng từ thôn tới Thềm cống trong một lần chạm, đến nơi dừng, tương tác một lần chuyển sang bước 2, hạ quái mới chuyển bước 3. Không có bước tìm hai vật.
- Quay một đoạn từ lúc ở thôn tới khi gạt van, gồm ít nhất một lần hủy và đi lại. Bàn giao ảnh trước/sau desktop và mobile, ma trận ca đạt/chưa đạt, lệnh chạy, SHA, danh sách file, cập nhật lộ trình. Tách mô phỏng cảm ứng khỏi thiết bị thật.
- Quan sát 5 người mới không hướng dẫn. Mục tiêu đề xuất ít nhất 4 người tự tìm thấy Tự đi trong 10 giây và hiểu phải bấm gì khi đến Thềm cống. Ghi nơi họ dừng, số lần mở nhật ký để tìm đường và số lần chạm nhầm. Chưa có người thử thì ghi chưa đo.

## Prompt giao Agent

Đọc và triển khai UI-03_Huong_dan_nhiem_vu.md. Ưu tiên sửa thẻ HUD và tuyến nhiệm vụ clv_main_04 xuyên bản đồ trước, sau đó hoàn thiện 01–03, nhật ký gọn và các trường hợp còn lại theo tài liệu. Dùng lại luồng dẫn đường hiện có. Giữ nguyên quyền quyết định của người chơi. Kiểm thử theo mục 6, báo cáo rõ phần chưa làm và chưa tự merge vào main.
