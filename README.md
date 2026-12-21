# -lich-phim

## Upload ảnh poster bằng ImageKit (Vercel)

Dự án đã tích hợp nút upload ảnh ngay tại trường **Ảnh poster** trong Admin.
Ảnh được gửi qua API server `/api/upload`, tải lên ImageKit và URL CDN được
điền tự động vào trường poster. URL tiếp tục được lưu cùng dữ liệu phim trong
PostgreSQL như trước.

### Cấu hình bắt buộc trên Vercel

1. Tạo tài khoản miễn phí tại https://imagekit.io/ và tạo ImageKit Media Library.
2. Trong ImageKit Dashboard, mở **Developer options / API keys** và sao chép
   **Private Key**. Không đưa Private Key vào mã frontend hoặc commit lên Git.
3. Mở Vercel → Project → **Settings → Environment Variables**.
4. Thêm hai biến:
   - `IMAGEKIT_PRIVATE_KEY`: Private Key lấy từ ImageKit.
   - `ADMIN_EMAIL`: email Admin hiện tại của website (API đăng nhập hiện tại đang kiểm tra biến này).
   - `ADMIN_PASSWORD`: mật khẩu Admin hiện tại của website (giữ đúng giá trị hiện tại).
5. Chọn các môi trường cần áp dụng (Production, Preview nếu sử dụng), lưu lại
   và **Redeploy** dự án.

### Cách sử dụng

1. Đăng nhập `/admin` bằng tài khoản quản trị hiện tại.
2. Trong form thêm phim hoặc sửa phim, tại mục **Ảnh poster**, bấm
   **Upload ảnh từ máy** và chọn ảnh.
3. Chờ upload hoàn tất. Ảnh xem trước và URL ImageKit sẽ tự điền vào form.
4. Bấm nút lưu phim như cách sử dụng trước đây.

### Giới hạn và lưu ý

- API hiện giới hạn mỗi ảnh tối đa 10 MB và chấp nhận JPG, PNG, WEBP, GIF, AVIF.
- Ảnh được lưu trên ImageKit, không nằm trong thư mục triển khai Vercel nên
  không bị mất khi redeploy website.
- Gói miễn phí có hạn mức lưu trữ/băng thông theo chính sách ImageKit tại thời điểm sử dụng.
- Xóa phim trong website không tự động xóa file trên ImageKit; việc này giúp
  tránh xóa nhầm ảnh còn được dùng ở nơi khác.
