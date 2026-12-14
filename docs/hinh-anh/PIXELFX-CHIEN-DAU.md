# PixelFX trong chiến đấu Linh Khê

**Nguồn.** Bốn atlas dùng 58 hiệu ứng gốc từ bộ PixelFX của Patch. Vuốt thú có hai bảng màu và ánh sáng nhặt đồ có ba bảng màu, tổng cộng 61 đoạn hoạt ảnh. Các tệp nguồn, khoảng thời gian lấy mẫu và bảng màu nằm trong công cụ tạo atlas. [Bản PixelFX đã ghim](https://github.com/patch-gg/pixelfx/tree/5294518ce7c72e48b6100a744596e0acf57f2826) · [Giấy phép MIT](../../public/art/pixelfx-LICENSE.txt) · [Công cụ tạo atlas](../../tools/bake-pixelfx.mjs)

**Chi tiết giữ.** Phi kiếm, hộ oản, phù giấy, trận kỳ và Linh Điêu vẫn hiện theo đường tu. Các dấu thật, dấu giả, hướng lao và khe né giữ dấu hiệu riêng của từng trận. [Hồ sơ sáu đường tu](../../THIET-KE-SAU-LOP-COC-LAM-VU.md) · [Boss săn từng vùng](../chien-dau/BOSS-TUNG-VUNG.md) · [Huyền Giao và tinh anh](../chien-dau/HUYEN-GIAO-VA-TINH-ANH.md)

**Chuyển thể Linh Khê.** Các khung đã đổi màu, đổi tỷ lệ và lấy mẫu theo nhịp ra đòn trong game. Atlas dùng mặt nạ rỗng khi tạo hiệu ứng để giữ sprite nhân vật của Linh Khê. Các lớp Canvas tiếp tục vẽ phù, trận kỳ, dấu thân thật, ảnh giả và vùng báo nguy. Boss phát hiệu ứng khi máy chủ xác nhận đòn đã tung, trong đúng vòng, vành, dải hoặc quạt đã báo.

## Kỹ năng

| Đường tu | Phím 1 | Phím 2 | Phím 3 |
| --- | --- | --- | --- |
| Kiếm Tu | Vệt Ngự Kiếm Quyết | Vòng kiếm Vạn Kiếm Quy Tông | Kiếm Cương Hộ Thể |
| Pháp Tu | Mũi Hàn Tinh và tia chạm | Chớp sét Toái Tinh Lôi | Linh lực tụ quanh Hồi Nguyên Ấn |
| Thể Tu | Cú nện Băng Sơn Quyền | Sóng đất Kim Cang Trấn Địa | Hộ thuẫn Bất Động Kim Thân |
| Phù Tu | Lửa bật khi Ly Hỏa Phù chạm | Phù ấn Tỏa Hồn Phù | Ánh thanh tẩy Thanh Tâm Phù |
| Trận Tu | Tia hạ trận kỳ | Trận văn Tam Tài Trấn Mạch | Vòng Hồi Linh Trận |
| Ngự Thú | Vết vuốt Điêu Ảnh Lệnh | Lông linh điêu lúc hợp kích | Linh hoa lúc hộ chủ |

Kỹ năng Nhập Môn tiếp tục dùng vệt kiếm, linh cầu, vụ nổ, vòng hồi phục và tia trúng đòn. Võ học, Bí tịch và Thần thông có hiệu ứng ở nhịp chạm hoặc nhịp dựng dấu, dựa vào tâm tác động, hướng đánh và loại pháp khí trong sự kiện.

## Đòn boss

| Đối thủ | Hiệu ứng khi ra đòn |
| --- | --- |
| Lam Giác Trạch Thú | Bùn văng, vành nước, đá nứt và vệt quét đuôi |
| Vọng Tinh Kính Khôi | Tia kính, mảnh kính vỡ và quạt sương lạnh |
| Huyết Miêu Dược Mộc | Bào tử đỏ, dây rễ và rễ trồi |
| Cửu Triều Đoạn Giao, Áp Lưu Thú | Dòng nước, sóng vỡ và vành xoáy |
| Minh Đăng Hải Tước | Đốm đèn lam, luồng gió và quạt triều |
| Huyền San Thạch Giáp | Nền đá dội, gai đá và vệt quét càng |
| Ẩn Vụ Song Diện | Tia phản ảnh và vụ nổ bóng |
| Vô Khích Hắc Hạt | Độc văng và xúc tu bóng tối |
| Hợp Lưu Tam Kỳ Khôi | Trận văn, tia chạy theo trục và tinh vũ ở điểm nổ |
| Thiên Môn Vân Lang | Dải gió và lá cuốn theo hướng quét |
| Tịch Lôi Cốt Lộc | Sét đánh xuống, sét liên hoàn và vành lôi |
| Bạch Cốt Huyền Giao | Đá vỡ, dải nước và lôi theo từng vùng trúng của ba pha |

Các boss chính tuyến dùng cùng bộ hiệu ứng theo cơ chế của từng trận. Vành ngoài giữ khe trống ở tâm. Đòn nhiều dải có hiệu ứng trên từng dải đã khóa.

## Bãi săn và nhặt vật phẩm

**Nội dung Linh Khê.** Hiệu ứng dựa trên [họ quái](../../public/actor-art.mjs), [đòn đánh](../../encounters.mjs) và [quy tắc đồ rơi](../../ground-loot.mjs). Giữ nguyên hình dáng của quái, thời điểm trúng đòn, khoảng trống để né và quyền nhặt riêng. Màu sắc và chuyển động dưới đây là phần chuyển thể của game.

| Sự kiện | Hình ảnh |
| --- | --- |
| Quái đánh trực tiếp | Vết vuốt cam của Lang Sương, tia xanh của Mộc Ảnh, cú nện đá, nước bắn, lưỡi liềm tím, vệt chéo hoặc điện lóe ở điểm trúng |
| Quái thường và tinh anh có vùng báo | Vòng băng, lửa, rễ, sóng, bóng, chấn động hoặc sét theo từng loài. Hiệu ứng chỉ phát khi tung đòn và được cắt theo vùng đã báo, kể cả khi người chơi né được. |
| Quái bị hạ | Quái thường tan thành khói. Tinh anh và boss tản thành hạt sáng vàng. Túi đồ nằm phía trước hiệu ứng. |
| Hồi sinh | Quái thường tụ sáng lam, tinh anh và boss mở cổng tím, nhân vật hiện trong cột sáng xanh ngọc. Quái trở lại mang ID mới do máy chủ cấp. |
| Nhặt túi hoặc thu hái | Hạt sáng từ chỗ nhặt bay về tay người nhận. Màu ngà, lam ngọc và vàng lần lượt ứng với ba độ hiếm. Túi nhiều món dùng màu của món hiếm nhất. |

Hiệu ứng nhặt chỉ phát sau khi máy chủ cấp vật phẩm. Nhặt quá xa, lấy túi của người khác, nhặt lại hoặc thu hái khi nguồn chưa hồi đều không tạo ánh sáng.

Để tạo lại bốn atlas, dùng `node tools/bake-pixelfx.mjs <thư-mục-PixelFX>` với bản nguồn đã ghim ở trên.
