# Sprite pixel của 11 boss vùng

**Nguồn.** Hồ sơ trận xác định tên, địa hình, cử chỉ và đòn đánh. Hồ sơ tạo hình Phàm giới xác định góc nhìn pixel, hướng mặt và điểm đặt sprite. Cả 11 tạo hình do Linh Khê sáng tác. [Boss săn từng vùng](../chien-dau/BOSS-TUNG-VUNG.md) · [Hồ sơ tạo hình Phàm giới](SPRITE-PHAM-GIOI.md)

**Chi tiết giữ.** Linh Khê giữ chất liệu và quy tắc của từng vùng trong thiết kế đã chuyển thể, gồm thủy mạch, vận phù, trận kỳ và lôi tuyến. Cảnh giới, diễn tiến hai pha và vùng báo trước lấy từ hồ sơ trận.

**Chuyển thể.** 11 atlas được tạo bằng ImageGen cho dự án, chọn và đóng gói riêng để dùng trong game. Atlas PNG trong `public/art/region-bosses/` có hai hàng tương ứng hai pha. Mỗi hàng có bốn khung theo thứ tự đứng, lấy đà, ra đòn, thu thế. Một ô rộng 160 và cao 132 pixel, với điểm chân (80, 117). Khi chuyển pha, silhouette đổi theo hàng ảnh và điểm chân vẫn bám tọa độ máy chủ.

| Boss | Dáng ở pha đầu | Dấu hiệu chuyển pha | Cử chỉ trước và khi tung đòn |
| --- | --- | --- | --- |
| **Lam Giác Trạch Thú** | Thân trâu đầm lầy bè thấp, đôi sừng nguyệt màu lam, vai phủ giáp bùn | Giáp bùn tách, mang lam và mào ba mũi trồi ra | Khuỵu chân trước, nghiêng sừng rồi húc sát mặt đất |
| **Vọng Tinh Kính Khôi** | Khôi đồng nổi, lồng ngực là mặt kính bát giác tối | Mặt kính tách thành bốn mảnh quanh sao trắng | Mở hai tay để tụ quang rồi giật khung kính ra lúc phóng tia |
| **Huyết Miêu Dược Mộc** | Cội dược mộc với rễ móc và chuông hạt đỏ sẫm | Thân hé như xương sườn, lộ tâm đỏ, túi hạt bung thành cánh | Co rễ và phồng túi hạt, sau đó quất rễ và tung bào tử |
| **Cửu Triều Đoạn Giao** | Hàm dẹt kiểu giao ngạc, khóa đá vuông qua vai | Gông tách đôi, vây ngọc dựng lên | Cuộn người về chân trụ rồi bật hàm, đuôi xổ ra theo sóng |
| **Minh Đăng Hải Tước** | Chim biển chân dài, đèn đồng ngay mỏ, ba phao ở đuôi | Đèn ở mỏ tắt, cánh quạt lộ gân ngọc xanh | Gập cổ và nhấc chân, vươn mỏ và xòe một cánh khi xuất chiêu |
| **Huyền San Thạch Giáp** | Rùa đá bè thấp, mai ngà cõng các trụ san hô | Ba mảnh mai nâng lên, lộ san hô đỏ và các nhánh mới | Rút đầu và hạ mai, nện đất bằng hai chân trước |
| **Ẩn Vụ Song Diện** | Áo dài nổi với hai mặt nạ lệch trên vai | Mặt nạ tách cao thấp, gấu áo tách thành hai dải sáng | Hai mặt nạ khép sát rồi văng về hai hướng lúc đổi ảnh |
| **Vô Khích Hắc Hạt** | Bọ cạp đá đen, càng đỏ thẫm, đuôi đốt góc cạnh | Đuôi hé lõi đỏ và nọc chẻ hai | Ghìm càng xuống, dựng đuôi rồi đâm thấp qua đầu |
| **Hợp Lưu Tam Kỳ Khôi** | Khôi gỗ ngọc chân nặng, ba lá kỳ đỏ, vàng và lam | Ba lá kỳ xoè ra, giáp vai dựng thành mặt rộng | Chống hai chân, nâng tay rồi thúc trục kỳ vào đất |
| **Thiên Môn Vân Lang** | Vân lang bờm ngà và đuôi tách hai buồm mây | Hai buồm mây dựng tách hướng, bờm xoè viền trắng | Hạ ngực, ghìm vuốt, đổi hướng quét bằng thân và đuôi |
| **Tịch Lôi Cốt Lộc** | Hươu xương tím than, gạc góc vuông, lõi trống lôi sắc hổ phách | Gạc mở ba tầng và lồng sườn tách, lộ lõi lôi sáng | Hạ cổ và nhấc một móng, dậm hai chân rồi hất gạc lên |

## Khung prompt dùng chung

> Draw a new original production sprite sheet for one Vietnamese xianxia pixel MMORPG boss. Use the species anatomy, phase-two transformation and readable action in the table. Make exactly eight isolated sprites in a four-column, two-row landscape sheet. The top row is phase one and the bottom row is phase two. Left to right draw grounded idle, clear anticipatory windup, strong attack key pose, then follow-through. Each column is a genuine new pose. Keep right-facing three-quarter overhead perspective, palette, anatomy and ground baseline consistent. Keep the entire silhouette inside each cell with empty gutters. Chunky sharply stepped pixel clusters, selective outline and restrained palette. Transparent background. No captions, grid, scenery, ground, particles, cast shadows or existing IP.

PNG tải theo atlas của boss xuất hiện trong vùng. Hiệu ứng ở gần cơ thể dùng màu và hình khác nhau theo từng boss. Dấu báo điểm trúng vẫn dùng hình học của máy chủ để người chơi đọc khe né.
