# Hướng dẫn kết nối Google Sheets làm Database cho VNU FoodMap

Hệ thống được thiết kế để chạy mượt ngay cả khi mở trực tiếp file `index.html` (sử dụng dữ liệu dự phòng 14 quán ăn có sẵn trong `js/fallback-data.js`). Để kích hoạt **Database thật đọc & ghi 2 chiều với Google Sheets**, bạn chỉ cần làm đúng 5 bước sau (mất khoảng 3 phút):

## Bước 1: Tạo Google Sheet mới
1. Truy cập [sheets.new](https://sheets.new) để tạo bảng tính mới, đặt tên là **`VNU FoodMap Database`**.
2. Đổi tên trang tính mặc định (`Sheet1`) thành **`Restaurants`**.
3. Chọn **Tệp (File) → Nhập (Import) → Tải lên (Upload)** và chọn file `backend-sheets/restaurants_seed.csv` trong dự án này.
   - Ở mục *Vị trí nhập*, chọn **Thay thế trang tính hiện tại (Replace current sheet)**.
   - Bấm **Nhập dữ liệu**.

## Bước 2: Gắn mã nguồn Google Apps Script
1. Trên thanh menu của Google Sheets, chọn **Tiện ích mở rộng (Extensions) → Apps Script**.
2. Xóa toàn bộ code mẫu trong file `Code.gs` và dán toàn bộ nội dung từ file `backend-sheets/Code.gs` vào.
3. Nhấn biểu tượng **Lưu (Ctrl + S)**.

## Bước 3: Khởi tạo các trang tính phụ
1. Trên thanh công cụ Apps Script, chọn hàm **`setupSheets`** ở ô dropdown rồi bấm **Chạy (Run)**.
2. Cấp quyền truy cập Google Sheets cho tài khoản của bạn (nếu hiện cảnh báo *Ứng dụng chưa được xác minh*, chọn **Nâng cao → Đi tới... (không an toàn) → Cho phép**).
3. Quay lại Google Sheets, bạn sẽ thấy đã có đủ 3 tab:
   - `Restaurants` (Danh sách quán ăn — bạn chỉ cần thêm dòng mới ở đây là web tự cập nhật!)
   - `Registrations` (Tự động lưu đơn đăng ký sự kiện VNU Food Fair, mách quán mới & báo quán đóng cửa)
   - `Reviews` (Tự động lưu đánh giá của sinh viên gửi từ trang web)

## Bước 4: Xuất bản (Deploy) Web App
1. Ở góc trên bên phải Apps Script, bấm **Triển khai (Deploy) → Triển khai mới (New deployment)**.
2. Chọn biểu tượng bánh răng → **Ứng dụng web (Web app)**.
3. Cấu hình:
   - **Mô tả**: `VNU FoodMap API v1`
   - **Thực thi với tư cách**: `Tôi (Me)`
   - **Ai có quyền truy cập**: `Bất kỳ ai (Anyone)`
4. Bấm **Triển khai (Deploy)** và copy đường link **URL ứng dụng web** (có dạng `https://script.google.com/macros/s/.../exec`).

## Bước 5: Dán URL vào Website
1. Mở file `js/config.js`.
2. Dán đường link vừa copy vào biến `APPS_SCRIPT_URL`:
   ```js
   APPS_SCRIPT_URL: 'https://script.google.com/macros/s/YOUR_DEPLOY_ID/exec',
   ```
3. Mở lại `index.html` — dữ liệu quán ăn và mọi form đăng ký/đánh giá sẽ đồng bộ 2 chiều trực tiếp với Google Sheets!

## Cách cập nhật ảnh thật & video của nhóm
- **Đổi ảnh quán ăn**: Dán link ảnh thật (từ Google Drive public/Imgur/Cloudinary hoặc thư mục `assets/`) vào cột `image_url` trong tab `Restaurants`.
- **Đổi video YouTube/TikTok**: Sửa `YOUTUBE_EMBED_URL` trong file `js/config.js`.
- **Đổi SĐT / Email / Fanpage**: Sửa mục `CONTACT` trong file `js/config.js`.
