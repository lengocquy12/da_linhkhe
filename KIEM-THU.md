# Kiểm thử Linh Khê Online

Chạy từ thư mục dự án bằng Node.js 16.20 trở lên. Bộ kiểm thử dùng thư viện chuẩn Node.js.

```powershell
Set-Location -LiteralPath 'D:\Linh-Khe-Online'
npm.cmd test
```

| Tệp | Điều kiện đạt |
| --- | --- |
| `tests/motion.mjs` | Con trỏ đổi đúng tọa độ khi camera bám nhân vật, khung đứng, đi và đánh thay đổi đúng |
| `tests/entrance.mjs` | Đứng trong vòng nghỉ không bị quái gây sát thương |
| `tests/combat.mjs` | Hai người góp sát thương cùng nhận kinh nghiệm, quái hồi sinh với ID mới và đầy HP |
| `tests/online.mjs` | Hai phiên thấy chung phòng, nhìn thấy di chuyển và nhận cùng sự kiện trúng đòn |

## Kiểm tra bằng trình duyệt

1. Chạy `npm.cmd start` rồi mở [Linh Khê](http://127.0.0.1:4173/). Nếu cổng đang được dùng, xem cách chọn cổng khác trong [README](README.md).
2. Vào cốc bằng hai tên khác nhau. Dùng nút **Thêm người chơi** để mở tab thứ hai.
3. Rời vòng nghỉ bằng `WASD` hoặc bấm đất. Kiểm tra camera bám nhân vật, bản đồ nhỏ và vị trí bên tab còn lại.
4. Kiểm tra sprite Vãn Triều ở cả hai tab khi đứng yên, di chuyển và đổi hướng. Chọn quái rồi dùng `1` và `2` để thấy tư thế ra đòn, vệt kiếm, đạn và số sát thương. Dùng `3` sau khi mất máu để xem vòng hồi phục.
5. Cùng đánh một mục tiêu rồi xem kinh nghiệm của hai người và quái xuất hiện lại.
