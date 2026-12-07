# Linh Khê Online

Game nhập vai tu tiên 2D với một phòng chơi chung tại Cốc Lam Vụ. Hai người chơi nhìn thấy nhau di chuyển, cùng đánh một mục tiêu và nhận kinh nghiệm theo đóng góp.

[Bảng kế hoạch dự án](KE-HOACH.md) nêu các mốc hình ảnh, cảm giác chiến đấu, nội dung tân thủ và lưu tiến độ.

[Cốt truyện chính · Dòng Nước Không Tên](COT-TRUYEN.md) ghi lại năm hồi và cách mở tuyến truyện tại Cốc Lam Vụ.

## Mở game

Chạy lệnh sau trong PowerShell rồi mở [Linh Khê](http://localhost:4173). Dự án dùng các module có sẵn trong Node.js 16.20 trở lên.

```powershell
Set-Location -LiteralPath 'D:\Linh-Khe-Online'
npm.cmd start
```

Nút **Thêm người chơi** mở một tab mới. Nhập hai đạo danh để thử hai nhân vật.

Nếu cổng 4173 đang được dùng, chạy bản trên ổ D bằng cổng 4174 rồi mở [Linh Khê ở cổng 4174](http://localhost:4174).

```powershell
Set-Location -LiteralPath 'D:\Linh-Khe-Online'
$env:LINH_KHE_PORT = '4174'
npm.cmd start
```

Để chơi bằng hai máy cùng mạng nội bộ, chạy đoạn dưới thay cho lệnh trên. Trình duyệt của người thứ hai mở địa chỉ `LAN` mà máy chủ in ra. Dừng máy chủ bằng `Ctrl+C`.

```powershell
Set-Location -LiteralPath 'D:\Linh-Khe-Online'
$env:LINH_KHE_HOST = '0.0.0.0'
npm.cmd start
```

## Mở trong Codex

Chọn thư mục `D:\Linh-Khe-Online` làm thư mục gốc của project Local. [AGENTS.md](AGENTS.md) là điểm bắt đầu cho các lượt làm việc tiếp theo. Xem [kiến trúc](KIEN-TRUC.md) để tìm lớp code và [kiểm thử](KIEM-THU.md) để chạy kiểm tra trước khi bàn giao.

## Điều khiển

- `W A S D`, phím mũi tên hoặc chạm đất để di chuyển. Bấm vào quái để chọn mục tiêu.
- Rời vòng nghỉ ở lối vào để bắt đầu chiến đấu.
- `1` Lạc Diệp đánh gần. `2` Tinh Xuyên gây sát thương vùng. `3` Dưỡng Tức hồi sinh lực. Các nút kỹ năng bấm được bằng chuột hoặc cảm ứng.
- Hạ năm quái để hoàn thành Trấn cốc. Nhân vật quay lại lối vào sau khi gục. Quái hồi sinh ở điểm xuất hiện sau một thời gian.

## Mã nguồn

`server.mjs` phục vụ giao diện, nhận thao tác và phát trạng thái qua SSE. `world.mjs` tính vị trí, sát thương, hồi chiêu và hồi sinh ở máy chủ. Các phiên và tiến độ được giữ trong bộ nhớ trong lúc máy chủ chạy.

**Vãn Triều** là người giữ thủy mạch của Linh Khê. Dáng nhận diện có nón mây gấp lệch như cánh diều, vai choàng hổ phách, áo chàm tím, ống đồng đo mực nước và đoản kiếm ngọc chẻ mũi.

`public/hero-van-trieu.png` gồm 12 khung của Vãn Triều, chia thành ba hàng đứng, đi và ra đòn. `public/valley-pixel.png` là bản đồ. `public/actors-pixel.png` cung cấp bốn khung quái ở hàng cuối. Các ảnh được tạo bằng công cụ ImageGen tích hợp.

<details>
<summary>Prompt tạo bản đồ và bộ sprite</summary>

**Vãn Triều.** Create a brand-new game character for the original 2D Vietnamese-inspired fantasy game Linh Khê. Deliver ONLY a transparent pixel art sprite atlas, 4 equal columns by 3 equal rows, exactly 12 sprites in strictly aligned cells, on a landscape 3:2 canvas. Facing RIGHT, seen from a top-down 3/4 gameplay camera with visible face. The character is a distinctive lean adult waterway keeper with pale cropped hair, a low asymmetrical woven reed cap folded into a sharp kite-wing rising on one side, a plum-ink indigo short coat with a single ochre amber half-cape fastened over ONE shoulder, a brass rain-gauge vial with bright aqua water clipped to the hip, thick ink-blue trousers, and a short jade water blade with two prongs and a clearly perforated droplet-shaped opening near its tip. The unique readable silhouette is the off-center folded reed hat, one angular yellow shoulder, and forked jade blade. Large readable pixel clusters and flat hand-placed pixel shading, crisp stepped edges, tightly controlled palette, sprite proportions adult, no ponytail, no scarf. Same costume and silhouette in every frame. Top row 4 subtle idle breath poses with planted feet. Middle row 4 clearly distinct walk poses with alternate leg extension and cloth bounce, foot level aligned. Bottom row 4 sword combat poses: lowered wind-up, sharp forward strike at full extension, cross-body follow-through, recovery back to guard. No slash effects that extend beyond the cell. Give every frame generous transparent gutters around blade and hat; fit the complete sprite inside its own cell, align feet along the same visual baseline and keep the body centered at the same ground point. No grids, dividers, lettering, borders, scenery, monsters, shadows, existing characters, or imitation of a known franchise.

**Bản đồ.** Original pixel art 2D wuxia multiplayer RPG overworld background, wide landscape 3:2. A distinctive bright midday jade terraced forest glade with a shallow turquoise stream only along the far-left edge, warm pale sandstone ruins and clusters of garnet-leaf plum trees on the far right, a subtle medallion of pale stone at the center on a mostly OPEN AND WALKABLE broad meadow. Near-top-down three-quarter game tile perspective, no horizon. Authentic handcrafted detailed 16-bit pixel art, deliberately crisp visible square pixel clusters, tight palette, opaque pixel edges, light golden bouncing sunlight, many small hand-placed leafy textures but large clean quiet green clearings in the inner 85%. Path crossing from lower center toward the upper right; connect top and bottom edges naturally. Elegant fairy fantasy tone. Game asset only; no characters, no enemies, no interfaces, no lettering, no borders, no gradients, no blurred painting or realistic rendering. Entire frame is an actual top-down game map.

**Sprite.** A transparent PNG sprite sheet for an original bright 16-bit pixel art 2D wuxia RPG. Exactly 4 equal columns and 4 equal rows across the square canvas, 16 individual sprites. Do not draw dividers, gridlines, labels, numerals, background or a floor. Each sprite fully isolated within its cell, vertically centered with plenty of clearance, feet aligned consistently in each row. Crisp visible pixel blocks, overhead three-quarter JRPG viewpoint, characters face to the right, strongly readable silhouettes. The same original hero in every cell of rows 1 to 3: young swordsman with dark high tied hair, cream tunic with red diagonal sash, deep jade/teal long jacket and silver straight sword. Row 1 four idle animation frames, breathing with small flutter of scarf and jacket. Row 2 four walk cycle frames with clearly alternating front and rear legs and bob, identical clothing and scale. Row 3 four fast sword swing poses from draw-back to extension to follow-through to recovery, NO attached spell trails. Row 4 monsters: first two cells the same silvery mist wolf with reddish tuft and alternate quadruped gait, last two cells the same green leaf spirit with two glowing eyes and alternating hover poses. No shadows outside subjects. No existing game characters, no text.

</details>
