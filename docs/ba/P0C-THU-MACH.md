# P0c · Thử Mạch và lần đầu lên Trúc Cơ

Ngày 16/12/2026 · Nhánh `codex/p0c-thu-mach` · **Bản thử nội bộ, chờ đánh giá người mới**.

Nền `main` và `v0.2.1-alpha` cùng ở [267eb13](https://github.com/lengocquy12/da_linhkhe/commit/267eb1328500d9377872a55523a6734b104c19b4). [Đặc tả](../game-design/P0c_Thu_Mach_Truc_Co.md) và [ma trận gốc](../game-design/P0c_Ma_tran_72.csv) ở `b4a016b`. Máy chủ và ma trận ở `571c2fd`. HUD, hình ảnh và bộ kiểm trình duyệt ở `b68e01d`. Kiểm tra ghim việc phụ ở `771efb4`. Bản mã đã kiểm lần cuối ở `8271c347295c2504198d80f23db22cae65417161`. Các tệp bàn giao được commit sau mã. Giữ main và các tag cũ, chưa triển khai P1.

## Cách chơi

Chạy `npm.cmd run playtest:p0c` từ gốc nhánh thử và vào [127.0.0.1:4179 với B + C](http://127.0.0.1:4179/?gfx=c). Máy chủ chỉ lắng nghe loopback. P0c kế thừa P0b.1, lưu trong `.linh-khe-playtest/p0c/saves` và ghi sự kiện vào `.linh-khe-playtest/p0c/events`. Tạo nhân vật riêng ở 4179. Bản P0b.1 trên 4178 vẫn dùng hồ sơ của nó. Các lệnh `npm start`, `playtest`, `playtest:p0b` và `playtest:p0b1` giữ nguyên.

1. Chọn chế tác ở nhiệm vụ 03. Mở lại lời nhắc phụ để so sánh kiếm hoặc kiểm tra đan. Nếu đầy máu, giữ đan. Không tự mặc hay tự dùng.
2. Đọc lời Mộc Tầm sau nhiệm vụ 06. Bấm thân thẻ **Đến Bia Thử Mạch** để đi. Cuộn thư mở chi tiết. Nếu đang ghim việc phụ, dùng **Đường tu**. Khi thiếu tu vi, **Tới bãi** chỉ dẫn đến nguồn máy chủ gợi ý.
3. Tại bia, bấm **Vào ải** hoặc E. Tự di chuyển ra ngoài vòng nước trước khi hết thời gian. Đợt hai và ba có hai vòng thật. Trúng hai đợt thì **Về bia** rồi **Thử lại**. Thao tác rời ải và ngắt kết nối không bị ghi thành thua.
4. Sau khi lên Trúc Cơ, bấm **Chọn phái**. Sáu nút xem mô tả và bộ chiêu từ dữ liệu môn phái. Chỉ nút xác nhận mới gửi quyết định. Tiếp tục gặp Lam Độ tại Thành Vọng Tinh.

[Ảnh trước/sau theo sáu mốc và ba màn hình](../hinh-anh/p0c/index.html) · [Video Chrome 1366 × 768, WebM](../hinh-anh/p0c/thu-mach.webm) · [Đợt hai trên cảm ứng](../hinh-anh/p0c/after-390-wave.png) · [Bảng chọn phái](../hinh-anh/p0c/after-360-paths.png).

## Thay đổi và giới hạn

| Hạng mục | Trước | P0c |
|---|---|---|
| Sau nhiệm vụ 06 | Thẻ có thể chỉ mở Chi tiết | Kế hoạch dùng chung cho HUD, Nhân vật, Đường tu và nhật ký. Dựa vào `campaign.breakthrough.status`, tra điểm theo ID. Tự đi tới gần bia, chờ thao tác mới. |
| Trong ải | Đếm tròn giây, chưa hiện số lần trúng | Đếm thập phân, viền sáng tối và nêm hướng vào, chỉ dẫn theo số vòng, báo nghỉ, số lần trúng từ máy chủ. Giữ nút Rời ải. |
| Thua và thắng | Rời ải dễ lẫn với thất bại, tự mở bảng phái | Kết quả tạm theo lượt. Báo thua và quay lại đúng bia. Chỉ hiện mừng đột phá khi chuyển từ lượt đang chơi sang kết quả thắng tương ứng. Bảng phái mở theo ý người chơi. |
| Luật, tài sản | Sáu nhiệm vụ, 1.240 tu vi, đúng bia, không phí | Giữ nguyên. Không thêm Trúc Cơ Đan, không thu Ấn Thử Mạch. Vào ải hồi đầy HP và linh lực. Ba đợt, báo trước 1.320 ms, nghỉ 600 ms, bán kính 80 và 69. Mỗi lần trúng mất 44% HP tối đa làm tròn lên, HP còn ít nhất 1. Hai lần trúng dừng ải kể cả đã hồi máu. |
| Đột phá | Trúc Cơ tầng 1, tu vi về 0, đổi vùng | Giữ nguyên. Công pháp Luyện Khí ngừng hiệu lực. Cấp một vũ khí nhập phái, giữ vũ khí đang mặc. Không đổi XP, chiến đấu, rơi đồ, công thức chế tác, hồ sơ v1 hoặc tám ải sau. |

Máy chủ là nguồn kết quả. Chỉ P0c gửi cờ thử, món chế đầu, số lần trúng và mã lượt cho ải đầu. `trialResult` tạm phân biệt `failed`, `left`, `disconnect`, `won`. Thử lại xóa kết quả cũ. Đăng nhập lại không phát lại cảnh thắng. Khởi động lại xóa phản hồi tạm và giữ tiến trình đã lưu. Máy chủ ghi `trial_denied` theo lý do từ chối trước khi có lượt. `trial_attempt` và `trial_result` ghép theo `attemptId`. Kết quả P0c chỉ bổ sung số nguyên `hits` trong 0–2 và `round` trong 1–3. Không ghi tên, khóa, chat hay tọa độ vào sự kiện.

## Kiểm thử tự động

| Bài kiểm | Kết quả và bằng chứng |
|---|---|
| `npm.cmd test` tại gốc | [Nền 73/73](../hinh-anh/p0c/base.txt) và [nhánh thử 76/76](../hinh-anh/p0c/final.txt), Node 16.20.2. Có kiểm cấu hình mặc định, điều kiện thiếu nhiệm vụ dù đủ XP, thiếu XP, sai vùng, xa bia, sai bia, bấm lặp, thanh máu, nghỉ, 0 hoặc 1 trúng thắng, 2 trúng thua, thử lại, tám ải sau. |
| `npm.cmd run test:p0c` | [72/72 và 2/2 ca dùng đồ](../hinh-anh/p0c/matrix.txt), cũng kiểm trên Node 24.24.0. Hai lối hộ tống × hai món × ba công pháp × sáu phái. Mỗi tổ hợp bắt đầu từ nhân vật mới, tự kiếm nguyên liệu, cố tình đứng yên thua rồi né để thắng. Mỗi lượt có đúng một kết quả. Chọn phái lặp vẫn chỉ nhận một vũ khí. Dừng ở mục tiêu Lam Độ. |
| Kiếm và đan | Hai tuyến riêng từ đầu dùng đúng món thật. Mặc kiếm tăng 9 công. Khi đầy máu, máy chủ từ chối dùng đan và giữ số lượng. Sau khi Lang Sương gây mất 10 HP, dùng đan hồi 10 HP. Trần vẫn là 56. |
| [HTTP và hồ sơ v1](../../tests/p0c-http.mjs) | Thay phiên, chủ động rời, thua, ngắt giữa đợt hai, thắng rồi ngắt, đăng nhập lại, khởi động lại, xác nhận cùng phái và phái khác. So sánh toàn bộ hồ sơ, gồm cảnh giới, XP, bước, phái, túi, trang bị, tiền và thưởng. Kiểm quyền riêng tư và năm mã lượt riêng. |
| [Chrome trước](../hinh-anh/p0c/before.txt) và [sau](../hinh-anh/p0c/video-final.txt) | 1366 × 768 B+C, 360 × 740 Gốc và 390 × 844 B+C giảm chuyển động. Hai kích thước nhỏ dùng cảm ứng mô phỏng. Bản P0c trên cả ba màn hình chạy thua → về bia → thắng, mở sáu mô tả, xác nhận, đăng nhập lại và trò chuyện với Lam Độ. Bản trước dùng P0b.1 trên cổng tạm, đóng bảng phái tự mở để chụp cảnh thắng. |
| [Giữ nút](../hinh-anh/p0c/edges-final.txt) và [trạng thái tách riêng](../hinh-anh/p0c/stages-final.txt) | Chế độ Nhẹ, phím và cảm ứng. Từ thôn qua vùng, nhấn Dừng và nhả khi Vào ải, vẫn đứng chờ. Rời, hủy đi bằng tay, đi từ Đường tu, tải lại giữa ải. Kiểm lời nhắc kiếm và đan sau chế, đoạn đọc thẻ đồng cuối 06 và thiếu 10 tu vi. Kiểm Tới bãi không gửi chiêu. |
| [Ghim việc phụ](../hinh-anh/p0c/pin.txt) | Chrome 1366 và 360. [Giữ ghim Phù tín bờ lau khi thua](../hinh-anh/p0c/pin-360-loss.png), nêu lý do thua riêng, gỡ ghim, về bia, thắng, chọn phái, tự trở lại Lam Độ và giữ hồ sơ sau khi vào lại. |
| [Hai phiên đối chứng](../hinh-anh/p0c/ui03.txt) | Hai nhân vật ở máy chủ tạm P0b.1 thấy cùng hai đòn Tụ Khí Chưởng. Kiểm UI-03, Gốc, Nhẹ, B và B+C. [Máy chủ đang phục vụ và video](../hinh-anh/p0c/media.txt) đã được kiểm riêng. |

### Vấn đề đã phát hiện khi chạy

- Một lần bấm rất nhanh ngay sau đóng thoại cuối bị chặn trong 350 ms chống bấm lặp của UI-03. Tách thao tác đóng lời thoại khi đã có đường tới bia. Trong lần bấm hụt, nhân vật đứng gần quái và bị hạ. Tự đi giữ nguyên rủi ro gặp quái, không tự đánh, né hoặc hồi phục.
- Ở điểm sinh gần bia, một bài giữ nút ban đầu có thể nhấn sau khi nhân vật đã đến hoặc lệch sang hàng hiệu ứng. Bài kiểm hiện cho nhân vật tự đi xa bằng phím rồi ghi trạng thái ngay lúc nhấn và nhả. Chỉ chấp nhận cặp Dừng → Vào ải và xác nhận vẫn chưa vào. Không suy lỗi từ lần đo ban đầu.
- Khi ghim việc phụ, thẻ không còn chỗ báo thua. Đã tái hiện, thêm lời nhắc riêng theo đúng lượt và kiểm không lặp. Khi đã gỡ ghim, chọn phái xong trả lại chính tuyến. Nếu còn ghim việc phụ, giữ nguyên lựa chọn đó.

### Điều kiện tái lập

`npm.cmd test` và ma trận chạy độc lập. Kiểm trình duyệt dùng Playwright với Chrome 159.0.8154.59 đã có trên máy, Node 24.22.1 và `NODE_PATH` trỏ đến thư mục chứa Playwright nếu cài ngoài dự án.

```powershell
node tools/p0c-browser.mjs --before
node tools/p0c-browser.mjs --video
node tools/p0c-browser.mjs --edges 1366 360
node tools/p0c-browser.mjs --sword --pill --story --xp 360
node tools/p0c-browser.mjs --pin 1366 360
node tools/ui03-browser.mjs --combined --checks 1366
```

Các ảnh và video dùng hồ sơ v1 chuẩn bị sẵn ở từng mốc trên máy chủ tạm, điều khiển qua Chrome. Chỉ kịch bản kiểm thử gửi phím hoặc chạm để né. Không có mã tự né trong game. Ma trận chạy logic máy chủ thật với `random = 1` để không dựa vào đồ rơi may mắn và `combatRandom = 0.5` để đối chiếu cố định. Không đưa hai nguồn số này vào cấu hình chơi thử.

### Tệp chính

- `campaign.mjs`, `world.mjs`, `playtest.mjs`, `package.json` quản lý trạng thái tạm, phiên, cờ máy chủ và lệnh chạy.
- `public/quest-guide.mjs`, `public/game.js`, `public/profile-panels.mjs`, `public/field-hud.mjs`, `public/index.html`, `public/field-hud.css`, `public/render.mjs` xử lý kế hoạch hành động, hiển thị và cảnh báo.
- `tests/campaign.mjs`, `tests/p0c-matrix.mjs`, `tests/p0c.mjs`, `tests/p0c-http.mjs`, `tests/quest-guide.mjs` và [bộ kiểm Chrome](../../tools/p0c-browser.mjs) cung cấp kiểm thử. [Lộ trình](LO-TRINH-PHAT-TRIEN.md) và [thư mục bằng chứng](../hinh-anh/p0c/) lưu kết quả.
- Mục tiêu, lời thoại, vật phẩm và môn phái kế thừa `campaign-data.mjs`. Tên nút, nêm báo nguy hiểm và lời hướng dẫn là cách trình bày của Linh Khê. Không thêm cốt truyện, chiêu hay nhân vật.

## Chưa nghiệm thu trải nghiệm

Chưa kiểm điện thoại vật lý hoặc năm người chơi thật. Chưa có thời gian tự tìm nút, lý do mở nhật ký hay tỷ lệ thắng của người mới. Không suy các kết quả này từ log máy chủ hoặc từ 72 tuyến xác định.

Mỗi người dùng một hồ sơ mới, không hướng dẫn trước. Ghi thời điểm đóng thoại, lần bấm tự đi đầu tiên, số lần thử và hồi máu, có mở nhật ký để tìm đường hay không, lý do dừng, cách hiểu luật trúng hai đợt và điều họ nghĩ mình đã mất. Ghi họ có tự tìm thấy cách chọn phái. Mục tiêu ít nhất 4/5 làm được cả ba việc tìm đường, hiểu luật và chọn phái. Không ép thua. Nếu không ai thua, tách bài thử lại. Đánh giá kết quả trước khi mở rộng. Chưa có kết luận về giữ chân dài hạn.
