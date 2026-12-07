# Thiết kế bản đồ mở đầu Cốc Lam Vụ

Bố cục cho Hồi I của Linh Khê Online, từ lúc người giữ mạch nghe ba tiếng gõ đến khi vượt Thử Mạch. Người chơi bắt đầu ở vòng nghỉ, theo suối xuống cứu bãi thuốc và mở cửa xả, rồi trở về tấm bia đầu tiên để lên Trúc Cơ. Phương án dùng một vùng chung, một lượt riêng ở cửa xả và một lượt cá nhân tại bia đá. [Hồ sơ nhiệm vụ Cốc Lam Vụ](../../NHIEM-VU-COC-LAM-VU.md)

![Phối cảnh pixel art Cốc Lam Vụ nhìn từ trên xuống](coc-lam-vu-concept.png)

**Nguồn gốc vùng.** Cốc Lam Vụ, vòng nghỉ, bãi thuốc, hệ van và Thử Mạch thuộc nội dung Linh Khê. Manh mối về **Lạc Nguyệt Thành** nằm trong ghi chép đoàn hàng ở tuyến bãi thuốc. Địa danh lấy từ chương 1375 và được theo dõi ở [bản đồ tuyến sau](LUYEN-KHI-DEN-NGUYEN-ANH.md#địa-danh-nguyên-tác-nối-vào-tuyến-chơi). Bản vẽ Cốc Lam Vụ thể hiện tuyến nhiệm vụ trong game. [Quy tắc bám nguyên tác](../../QUY-TAC-NGUYEN-TAC.md)

## Địa hình và đường đi

Bắc ở phía trên. Vòng nghỉ đứng trên nền cao, bia đá ở tây bắc và bờ sương ở đông bắc. Suối từ khe đá chảy qua thềm cống, qua van phụ trên và van phụ dưới rồi đổ về cửa xả ở phía nam. Mương tại van dưới tách nước về bãi thuốc ở phía đông. Khe quặng nằm tiếp sau bãi thuốc, dựa vào vách đá. Lối bờ cao nối cửa xả với đường về vòng nghỉ và bia đá.

```text
                           BẮC

Bia đá / Thử Mạch ─ Vòng nghỉ ── Lối ngắn có sói ────┐
        │           ├─────────── Lối lau, 2 cọc ─────┤
        │           │                           Hốc trú Thợ Nêm
Bờ cạn / Cầu gỗ ────┤
        │           ├─────────── Van trên
        │           │                ↓
Lối bờ cao          ├─────────── Van dưới ─ Bãi thuốc ─ Khe quặng
        │           │                ↓
        └───────────┴─────────── Cửa xả, hai bờ và van giảm áp

                 ↓ Dòng chính xuôi về cửa xả
```

Đường bờ cạn và cầu gỗ tạo hai cách đi giữa bãi thuốc và vòng nghỉ. Bờ cạn ngắn, có một đoạn chỉ khô giữa hai nhịp nước. Cầu gỗ khô suốt lượt và vòng qua bậu đá nên mất thêm thời gian. Ba vị trí treo đèn nằm ở bờ cạn, bậu đá và đầu cầu. Chỉ mở đường bờ cao từ phía cửa xả khi người chơi đã hoàn thành chặng cửa xả.

## Đặt nhân vật và điểm tương tác

| Khu vực | Mốc nhìn thấy từ đường đi | Cách chơi |
| --- | --- | --- |
| **Vòng nghỉ** | Nền sa thạch tròn, cọc phao, cờ hổ phách. | Mộc Tầm đứng cạnh cọc phao. Điểm hồi sinh ở lòng sân. Bãi thử sáu đường tu và hai bàn chế tác ở mép sân, chừa đường đi tới bia và bờ sương. |
| **Bia đá bên khe** | Bia dựng giữa thềm đá, có bờ khô ở hai phía và ba gợn chạy ngược khi đo. | Người chơi đo dòng ở nhiệm vụ đầu. Khi đủ điều kiện mở Thử Mạch, dùng lại thềm này để đổi bờ qua hai đợt nước, rồi trở về giữ tâm bia. |
| **Bờ sương** | Một lối đất rộng, một lối men lau có hai cọc trắng, búa vuông ở chân cầu. | Một Lang Sương giữ lối ngắn. Lối lau vòng ngoài vùng phát hiện. Hai đường gặp tại hốc trú của Thợ Nêm. Hộ tống bác về cọc phao bằng một trong hai lối. |
| **Bãi thuốc và khe quặng** | Luống thuốc trên nền cao, luống thấp cạnh mương đục, vỉa đá có vạch sơn. | Bà Liên ở đầu luống. Mộc Ảnh thường hoạt động trên khoảnh đất rìa bãi để giới thiệu vòng răng cưa. Chừa đường thu Lam Diệp Thảo và Thanh Thiết, rồi quay về bàn nghề ở vòng nghỉ. |
| **Thềm cống và van phụ trên** | Hai dấu gõ trên bậc đá, hai nút rễ hình thoi nối về chốt van. | Mộc Tầm đợi ở đầu thềm. Bàn Căn Mộc Ảnh giữ chốt. Người chơi né vòng răng cưa, phá một nút rồi mở van. Chừa một khoảng đất trống để bước ra khỏi vòng. |
| **Van phụ dưới và miệng mương** | Tay van đồng ở bệ khô, miệng mương có mép đá sáng, gợn chéo đánh dấu phía nước tới. | Đi solo thì gài chốt rồi chạy qua thông mương. Đi hai người thì chia vị trí giữ van và thông mương. Khi đủ hai nhịp, dòng nước chạy tới chân luống và mở đường xuống cửa xả. |
| **Cửa xả** | Hai cửa đá, hai bờ phẳng và một bệ van giảm áp có đường tới từ cả hai phía. | Mộc Tầm và Thợ Nêm đứng ngoài lối vào. Trong sân, né ngang cú lao của Hàm Tỏa Sương Lang rồi chuyển sang bờ khô để mở van khi đổi pha. Đọc thẻ ở lối vào, theo bờ cao về bia. |

## Quy cách dựng thử

- Dùng góc nhìn trên xuống ba phần tư, nền cỏ ngọc, suối xanh lam và đá sáng. Gom tre, mận đỏ và sương về rìa. Giữ nền trống phía dưới nhân vật để chân, viền báo đòn và mép bờ còn đọc rõ ở tỷ lệ camera trong game.
- Dựng mặt đất, nước, vật cản, đạo cụ tiền cảnh và dấu báo động thành từng lớp. Đường đi qua bậc và cầu phải khớp mép va chạm. Đánh dấu vùng nghỉ, tầm phát hiện, ranh quay về và điểm thao tác trong dữ liệu bản đồ của máy chủ. Dùng cùng tọa độ cho dấu báo trên máy khách. [Kiến trúc Linh Khê Online](../../KIEN-TRUC.md)
- Thử lối ngắn với dải vồ 72 × 180 đơn vị, có chỗ né ngang ở cả hai phía. Kiểm cả đường lau và hốc trú khi sói trở về bãi. Quái quay đầu trước ranh vòng nghỉ.
- Từ chốt van dưới đến miệng mương, đo theo đường chạy thực tế. Mục tiêu khoảng 5 giây ở tốc độ thường, trong cửa sổ giữ chốt thử 8 giây. Sân boss chừa dải lao 104 × 300 đơn vị và khoảng né ngang hai bên. Với nhịp báo nước thử 1,3 giây, lấy 180–200 đơn vị làm mốc thiết kế ban đầu cho quãng từ vị trí xa nhất tới mép bờ khô. Đo lại sau khi đặt vật cản. [Nhịp và vùng báo đòn](../../NHAN-VAT-VA-KY-NANG-COC-LAM-VU.md)

## Ca kiểm tra khi có bản chơi thử

1. Một người theo các mốc từ vòng nghỉ đến bia và bờ sương, hộ tống Thợ Nêm bằng lối lau. Đi thử lối ngắn ở lượt sau và né cú vồ ở cả hai hướng.
2. Một người chạy từ van dưới tới mương trong cửa sổ giữ chốt. Hai người thử đổi vai ở nhịp kế tiếp và quan sát cùng đường gợn, cùng bờ khô, cùng thời điểm nước tới luống.
3. Đứng ở rìa xa nhất trong sân cửa xả, chuyển bờ khi nước báo và đến được van từ cả hai bờ. Sau trận, về bia theo lối bờ cao và vượt hai đợt nước bằng cùng tín hiệu gợn chéo.

Ảnh là concept bố cục mốc 4B. Khi dựng thử, cần thể hiện bậc bờ cạn và lối khô nối bệ van dưới với miệng mương, rồi đo tỷ lệ và va chạm trong game. Bản demo hiện tại dùng khung 1.440 × 960 và tâm vòng nghỉ tại `(728, 538)`. Thiết kế này chọn đưa vòng nghỉ lên nửa trên để theo tuyến nhiệm vụ Hồi I. [Thông số bản demo](../../world.mjs)

## Nguồn ảnh concept

Ảnh được tạo bằng ImageGen tích hợp với [bản đồ demo](../../public/valley-pixel.png) làm tham chiếu phong cách.

<details>
<summary>Prompt tạo ảnh</summary>

Create one original landscape 3:2 pixel-art OVERWORLD LEVEL DESIGN CONCEPT for Cốc Lam Vụ, the opening valley of Vietnamese-inspired 2D multiplayer cultivation RPG Linh Khê Online. The attached image is a STYLE REFERENCE ONLY: preserve the visual vocabulary of jade grass, blue-green streams, golden sandstone, red plum trees, handcrafted crunchy square pixels, and high overhead three-quarter game camera. Design a fresh geography described below. Entire map fills the frame edge to edge. It should look like a real walkable in-game map, zoomed out so all places are visible. No horizon or perspective vanishing point. Theme: a small valley settlement tended by people living and growing medicinal plants beside old waterworks.

Use north at the top. Distinct layout priorities:
- Upper center (50% across, 22% down): main starting hub, a broad bright cream-stone round plaza with a circular medallion, an orange-flagged tide-marker post, two modest waterside work stalls on the outer edge. The plaza has a readable west path and east path.
- Upper left (28%, 24%): a single tall gray carved stele in a clear open stone apron beside a gorge and the narrow stream. There is a clear walkway back to the plaza. Make the apron broad, with one dry stone shelf on either side, ringed by low stones.
- Upper right (77%, 26%): the foggy reed bank encounter. Two visually distinct walkable routes leaving the plaza and rejoining at one sheltered nook beside a small timber footbridge. A wide short pale dirt lane runs through open grass; the longer parallel path curls through short amber reeds with two bright white posts. The pale short lane and reed lane are clearly separated by a strip of vegetation so both are readable. Fog is sparse, ground stays visible. One small square-headed hammer near the shelter.
- A narrow teal stream enters at the upper-left cliff, snakes north to south in the western third, bends toward lower center. Two separate clearly visible WATER GATES ON THE SAME DESCENDING WATER SYSTEM: one rooted, pale stone sluice with a brass control on the central-west rocks (36%, 45%), one bronze handwheel on the open lower retaining wall (43%, 60%). Footpaths link the gates with broad clean walkable platforms. A small practical wooden bridge over a side channel helps connect the upper and lower area. Keep water channels compact so walking space dominates.
- Mid-to-lower right (62%, 66%): four or five orderly raised blue-green medicinal herb beds and a modest low shed. A short clearly walkable strip of pale stone links the lower watergate to the mouth of the irrigation ditch beside the first bed. A separate small exposed teal ore outcrop with ochre survey marks at far right (83%, 67%) connects by a spur from the garden.
- Bottom center (48%, 85%): the main downstream outlet, a memorable two-portal ancient sandstone floodgate with dark teal water and a broad, open boss arena. Two dry, flat pale stone fighting banks on either side of a shallow channel have an obvious dry cross-connection and room to sidestep. A brass pressure valve on a central dry spur is accessible from both banks. The arena is a clean open combat space, not a walled maze. Just outside its entry, one raised riverbank path leads back north as a visual loop.
- Surrounding slopes and forest define the silhouette without covering paths. Keep the inside readable: generous flat ground, consistent actor-relative scale, and connected paths with clear edges. Warm bright upper quarter, cool jade and cyan around the sluices. Red plum canopies sparingly at the outer boundaries. Crisp 16-bit pixel clusters and stepped edges. Water, paths, pale platforms and landmarks read at thumbnail size.
No people, creatures, text, numbers, pins, lines, arrows, icons, compass, frame, interface or legend. A single continuous environment. No real photographs, painterly blur, dramatic alternate perspective, or franchise references.

</details>
