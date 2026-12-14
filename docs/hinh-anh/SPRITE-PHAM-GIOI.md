# Sprite Phàm giới · Linh Khê Online

Bộ ảnh gồm sáu tạo hình nhân vật và mười họ quái tự thiết kế cho Linh Khê. Cùng một họ quái có thể xuất hiện ở nhiều vùng với vai trò và cơ chế khác nhau. Bốn họ ở Cốc Lam Vụ có hình khối phân biệt ngay ở kích cỡ khi chơi.

## Nguồn, chi tiết giữ và chuyển thể

**Bảng Nhân vật UI-01, 14/12/2026.** [Ảnh thiết kế](../images/thiet-ke.png) do chủ dự án cung cấp định hướng bố cục, màu xanh thông, nét vàng, núi sương và trận pháp. Linh Khê giữ Vãn Triều lúc nhập môn và khung đứng của từng phái sau khi chọn đường tu. [Nền mới](../../public/art/character-valley.webp) do ImageGen tạo riêng cho game, gồm tùng, thác, lầu trên núi và bệ đá khắc trận pháp. Tệp được chuyển sang WebP ở kích thước gốc 1.254 × 1.254. Chân dung được dựng riêng trên bệ. [Các biểu tượng](../../public/hud-art.mjs) được vẽ bằng lưới pixel theo bảng màu của game. Hình ô đồ biểu thị loại trang bị, tên và cấp nâng lấy từ món đang mặc. Các chi tiết trang trí thuộc phần chuyển thể giao diện.

**Nguồn thiết kế** dùng [hồ sơ sáu lớp](../../THIET-KE-SAU-LOP-COC-LAM-VU.md), [đối chiếu võ học nguyên tác](../../DOI-CHIEU-VO-HOC-NGUYEN-TAC.md) và [nhiệm vụ Cốc Lam Vụ](../../NHIEM-VU-COC-LAM-VU.md). Các hồ sơ này ghi riêng các chương làm cơ sở cho kỹ pháp và nhịp giao tranh.

**Chi tiết giữ** gồm kiếm mang và động tác chém của Kiếm Tu, vận mạch kết ấn của Pháp Tu, trụ và hộ oản của Thể Tu, viết phù của Phù Tu, cắm kỳ của Trận Tu và sai linh thú của Ngự Thú. Dụng cụ giữ mạch, thợ giữ van và chất liệu bờ sương thuộc nhận diện của Linh Khê.

**Chuyển thể** thành nhân vật chơi và sinh vật nguyên bản. Quần áo, cấu trúc quái, bảng màu và từng tư thế dưới đây là thiết kế dành cho Linh Khê. ImageGen tích hợp tạo ảnh PNG riêng theo từng bộ. Các khung được chuẩn hóa ô, căn điểm chạm đất và bỏ đốm alpha ngoài thân trước khi đưa vào game.

## Sáu đường tu

| Ảnh | Dáng và vật dụng | Đánh thường | Thi triển |
|---|---|---|---|
| [Kiếm Tu](../../public/art/kiem_tu.png) | Nữ kiếm thủ mảnh, nón lau gấp lệch, áo chàm, vai vàng đất, đoản kiếm ngọc chẻ mũi. | Xoay lườn và đưa kiếm ra ngang hông. | Dựng mũi kiếm, trải chân rồi quét rộng. |
| [Pháp Tu](../../public/art/phap_tu.png) | Pháp sư tóc bạc, vạt tím nhạt, trượng ngắn đầu gốm khuyết. | Đưa trượng thẳng về trước. | Dựng trượng, hai tay nâng và mở tay áo. |
| [Thể Tu](../../public/art/the_tu.png) | Thân rộng, áo dày vàng đất, hộ oản vuông màu ngà, chân bọc vải sẫm. | Xoay hông, giữ tay trái và đẩy quyền phải. | Hạ trụ, khép hai oản rồi mở thế chắn. |
| [Phù Tu](../../public/art/phu_tu.png) | Thợ ghi nước áo trà, bìa ép ngà, chồng phù ở hông, bút nhỏ. | Bật cổ tay đưa lá phù ra khỏi bìa. | Kéo bút thành nét rộng rồi đẩy bìa tới trước. |
| [Trận Tu](../../public/art/tran_tu.png) | Người đo mạch áo xanh đồng, địa bàn trước ngực, ba cọc nhô cao ở lưng. | Phóng cọc ngắn theo hướng đã đo. | Mở địa bàn, khuỵu gối và cắm cọc. |
| [Ngự Thú](../../public/art/ngu_thu.png) | Dáng thấp nghiêng tới, áo rêu chồng lớp, đoản côn và lệnh bài hổ phách. | Đánh ngắn bằng đoản côn. | Giương lệnh bài ra hiệu. Lam Vụ Linh Điêu chạy bên chủ trong game. |

## Quái và boss

| Ảnh | Chất liệu và dáng nhận diện | Nhịp chuyển động |
|---|---|---|
| [Lang Sương](../../public/art/lang-suong.png) | Thân gỗ xám rêu dài, mặt nạ lau chẻ, mắt ngọc, đuôi tết ba dải lau khô. | Bước cao từng chân, hạ vai sát đất rồi vồ. |
| [Mộc Ảnh](../../public/art/moc-anh.png) | Ve gỗ ba rễ, ba khe mắt trên vỏ hạt, lá quạt khô và chuông đồng treo bụng. | Chạy giật theo rễ, nâng thân rồi quật một chân rễ. |
| [Bàn Căn Mộc Ảnh](../../public/art/ban-can.png) | Sập gỗ, ống dẫn đồng và dầm chân rễ kết thành một cỗ cửa xả sống. | Bò nặng theo cụm rễ, nhả đòn khóa chốt và quét rễ. |
| [Hàm Tỏa Sương Lang](../../public/art/ham-toa.png) | Thú canh cửa bằng tre đen và gỗ phiến, mõm khóa đồng nứt, dầm cao trên vai. | Hạ gối, kéo khóa sát nền, lao dài rồi ghìm chân trước. |
| [Họ thạch khôi](../../public/art/stone.png) | Dầm đá vuông, một mắt khe tím, cánh tay cột vỡ và đèn trổ nơi vai. | Dồn trọng lượng từng chân, vung cột lên rồi nện. |
| [Họ giáp bãi](../../public/art/shoal.png) | Vỏ xoắn, mai giống ngói men chàm và càng tạc thành khung cửa lệch. | Rà ngang theo chân cuống, thu thân rồi thúc càng. |
| [Họ triều kình](../../public/art/tide.png) | Vây diều chàm ngọc, sống sườn tre, khuyên đồng ở mũi và đuôi neo. | Đập vây lệch, đổi hướng đuôi rồi gập vây lao. |
| [Họ linh đăng](../../public/art/mist.png) | Ba đèn hạt gỗ kết lại, cánh mực xanh rêu, đầu chim và tua vải sáng. | Quạt cánh, rũ tua đèn, nghiêng mình quét cánh phải. |
| [Họ khích nham](../../public/art/rift.png) | Bọ đá huyền, đuôi móc phiến, khe lõi đồng đỏ và càng vỡ cạnh. | Đổi trụ chân, gập rồi phóng lưỡi càng. |
| [Họ lôi thú](../../public/art/storm.png) | Hươu đen như than với sừng phân nhánh hứng sét, ngực xoáy lam, đuôi lụa khoáng. | Sải chân cao, cụp sừng húc rồi bật đầu trở lại. |

## Quy cách sử dụng

- Nhân vật dùng PNG RGBA kích thước **640 × 640**, gồm **4 cột × 4 hàng**. Các hàng lần lượt là đứng, đi, đánh thường và thi triển.
- Quái dùng PNG RGBA kích thước **768 × 480**, gồm **4 cột × 3 hàng**. Các hàng lần lượt là đứng, di chuyển và tấn công.
- Tất cả sprite gốc hướng về bên phải. Giao diện lật ảnh khi đi sang trái và vẽ riêng hiệu ứng kỹ năng, bóng chân và vùng báo đòn.
- Đã kiểm tra **216 khung** có hình, khác nhau trong từng atlas, giữ nền alpha và có khoảng trống ngăn các ô.

## Bộ prompt tạo ảnh

Khối yêu cầu chung cho nhân vật là sprite pixel art 16-bit nguyên bản của Linh Khê nhìn chếch từ trên xuống, nhân vật hướng phải, đầy đủ tay chân và vũ khí, nền PNG trong suốt, lưới ngầm 4 × 4 với khoảng trống quanh từng ô. Hàng một đứng thở, hàng hai đi luân phiên chân, hàng ba đánh thường từ nạp lực tới thu thế và hàng bốn dùng kỹ năng với dáng tay riêng. Mỗi bộ dùng nhận diện áo, vũ khí và động tác trong bảng sáu đường tu.

Khối yêu cầu chung cho quái là sprite pixel art 16-bit nguyên bản của Linh Khê nhìn chếch từ trên xuống, hướng phải, nền PNG trong suốt, lưới ngầm 4 × 3. Hàng một đứng thở, hàng hai di chuyển theo cấu tạo chân hoặc vây, hàng ba lên đòn, duỗi, thu và hồi. Bộ giáp bãi có một lượt ImageGen xử lý alpha bổ sung, giữ 12 tư thế, mai ngói, càng màu ngà và mắt đỏ. Không đặt chữ hay vệt kỹ năng trong các ô ảnh.

