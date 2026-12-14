# Huyền Giao và tinh anh Phàm giới

## Nguồn, chi tiết giữ và chuyển thể

**Nguồn.** Huyền Trì nối từ hệ thống cửa nước ở Cốc Lam Vụ. Xem [hồ sơ Cốc Lam Vụ](../ban-do/COC-LAM-VU.md) và [hồ sơ giao tranh Phàm giới](PHAM-GIOI-GIAO-TRAN.md). Bạch Cốt Huyền Giao và các loài canh bãi mới là nội dung Linh Khê sáng tác.

**Chi tiết giữ.** Tuyến chính dùng cảnh giới và thứ tự nhiệm vụ trong hồ sơ [Phàm giới](../../CANH-GIOI-PHAM-GIOI.md). Bia cảnh báo, đường dẫn triều và cửa xả dùng vai trò đã có ở Cốc Lam Vụ.

**Chuyển thể.** Linh Khê dùng giao long xương trắng, mai đá vôi và chuông vỡ làm hình ảnh của linh vật trấn trụ xả. Ba pha chiến đấu lấy nhịp dâng nước và vỡ trụ làm dấu nhận biết. Lời nhắc trên bia giúp người đi lẻ chuẩn bị, còn vị trí rộng quanh trụ cho tổ đội chia hai sườn.

## Tinh anh ngoài đường chính

| Kiểu giao tranh | Dấu báo và cách xử lý | Ví dụ |
| --- | --- | --- |
| Hộ giáp | Vành Chấn để trống vùng sát thân. Trầm Chùy nện hình quạt. Đọc vành đá rồi đổi bên ở nhịp sau. | Thiết Lân Giáp Thú, Thiên Tinh Thạch Vệ |
| Tầm xa | Tụ Linh tạo điểm đánh dưới chân và điểm phụ ở tinh anh. Xuyên Mạch tạo một đường dẫn linh lực. Đổi vị trí trong lúc dấu báo còn sáng. | Đăng Hoang Cổ Ảnh, Tích Quang Lôi Vệ |
| Xung phong | Phá Trận khóa một vệt rồi lao. Hồi Kích quét phía trước. Né ngang, tới sườn sau khi nó dừng. | Tứ Triều Kim Khôi, Tam Ảnh Vụ Vệ |

Một số quái thường ở bãi ngoài cũng có thế ra đòn tầm xa, hộ giáp hoặc lao. Tinh anh báo phạm vi rộng hơn và có nhịp thu thế dễ đọc hơn. Các loại quái của tuyến chính vẫn dùng hành vi đã ghi trong hồ sơ chiến đấu.

## Bạch Cốt Huyền Giao ở Huyền Trì

Huyền Trì ở phía đông nam của Cốc Lam Vụ. Đây là giao tranh chung với một sinh vật canh trụ xả, có thể tham gia ngoài tuyến nhiệm vụ. Mỗi pha có hai đòn luân phiên. Khi đòn đã trúng hoặc hụt, Huyền Giao để lộ sơ hở cho người chơi áp sát hoặc phản công từ xa. Từ 70% sinh lực trở xuống, hộ giáp khiến Huyền Giao chỉ nhận 38% sát thương ở ngoài nhịp sơ hở. Trong nhịp sơ hở ở cả ba pha, đòn phản công gây 150% sát thương.

| Pha | Đòn và vùng báo | Nhịp phản công |
| --- | --- | --- |
| **Thức Giấc** khi trên 70% sinh lực | Cốt Lao đánh thẳng theo hành lang rộng. Toái Hà đánh hình quạt phía trước. | 1,95–2,30 giây. Lách ngang rồi giữ sườn. |
| **Thủy Triều** khi còn trên 35% đến 70% | Thủy Vực tạo vành lớn và một điểm tụ phía trước. Tam Lưu có ba dải nước với khe ở giữa. | 2,20–2,35 giây. Vào khe trong hoặc băng qua khe giữa các dải. |
| **Vỡ Cốt** khi còn 35% trở xuống | Vỡ Chuông tạo ba điểm tụ. Xé Triều ghép một vành nước với hai đường chéo. | 2,45–2,55 giây. Giữ khoảng trống gần sườn hoặc lùi hẳn khỏi vành rồi quay lại. |

Người chơi góp sát thương ít nhất bằng 4% sinh lực tối đa của boss và còn ở gần khi boss ngã có phần thưởng riêng trên mặt đất. Đồ rơi tồn tại 90 giây. Bạch Cốt Giao Bội là trang bị săn từ boss. Huyền Giao Lân dùng để rèn Huyền Giao Lân Y.

## Tài nguyên hình ảnh

[Atlas Bạch Cốt Huyền Giao](../../public/art/bach-cot-huyen-giao.png) là ảnh RGBA nguyên gốc tạo bằng ImageGen, đóng gói thành 4 cột và 3 hàng ở 896 × 408 px. Các hàng theo thứ tự đứng, di chuyển và ra đòn. Mười hai khung cắt theo biên alpha và dùng chung điểm sát đất trong mỗi ô. Bộ hiệu ứng và dấu phạm vi nằm trong lớp kết xuất của game.

Prompt tạo ảnh

```text
Use case: stylized-concept. Create a production game sprite atlas for the original Vietnamese fantasy game Linh Khê Online. Genuinely transparent background. Landscape 4:3 aspect ratio. EXACTLY 4 columns by 3 rows, 12 separate equally spaced cells. Each cell displays the same whole very long river dragon boss facing right, with an identical fixed ground anchor at cell center and ample transparent gutters on all sides, so I can slice all frames evenly without seeing neighbors. All contours inside each implied invisible cell. No grid lines, no text, no numbers, no captions, no frames, no shadow on ground, no background or landscape; only the dragon sprites. Tight hand-pixelled 16-bit RPG art, crisp dark contours, clusters of flat color with strongly readable volumes, 3/4 top-down isometric orthographic camera. Original Bạch Cốt Huyền Giao is a very elongated skeleton of a Vietnamese river spirit with its S-curved tail arcing up toward the left and a rightward horned skull. Blue-black wet bones with ivory terraced limestone armor plates and aged crackled turquoise glaze, tiny dot of warm amber spirit fire in the eye, a single broken dark bronze ritual bell tethered across its neck and glowing light teal water beads where its rib cage opens. Bone neck is long and does not resemble a standard rectangular western dragon. Four pointed feet cling to the river floor. No wings. Proportions wide with an athletic sinuous S-shape, silhouette sharp at small size. Top row 4 idle breathing poses, small movement of tail and head. Middle row 4 very different crawling gait poses, stagger legs and tail stretch. Bottom row windup arched skull and open ribs, strike with whipping head extended toward right, follow through with ribs curling, settle back. All attack effects handled outside atlas, no additional effects or particles outside the sprite. Keep identical palette, head silhouette, bones and anatomy across all twelve frames. Deliver on actual transparent alpha as clean sprite sheet, absolutely no object crossing another grid cell.
```
