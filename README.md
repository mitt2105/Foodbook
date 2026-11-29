# FOODBOOK

FOODBOOK là sổ tay khám phá và quản lý địa điểm ăn uống. Giao diện responsive theo phong cách hồng pastel, hỗ trợ tìm kiếm, lọc khu vực/danh mục, yêu thích và chọn địa điểm ngẫu nhiên.

## Nền tảng

- Frontend: React + Vite.
- Website: Vercel (giao diện và API quản trị cùng origin).
- Database và hình ảnh: Supabase.
- Quản trị: API server-side trên Vercel, session cookie HttpOnly/Secure/SameSite.
- Không sử dụng dữ liệu mẫu mặc định; danh sách bắt đầu trống và chỉ hiển thị dữ liệu trong Supabase.

## Cấu hình Vercel

Kết nối repository mitt2105/Foodbook với Vercel và triển khai project ở thư mục gốc.

Thêm Environment Variables trong Vercel (Production; Preview nếu cần):

    VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
    VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY

    SUPABASE_URL=https://YOUR_PROJECT.supabase.co
    SUPABASE_SERVICE_ROLE_KEY=YOUR_SUPABASE_SERVICE_ROLE_KEY

    FOODBOOK_ADMIN_USERNAME=admin
    FOODBOOK_ADMIN_PASSWORD=YOUR_STRONG_ADMIN_PASSWORD
    FOODBOOK_SESSION_SECRET=YOUR_RANDOM_SECRET_AT_LEAST_32_CHARACTERS

- VITE_SUPABASE_URL và VITE_SUPABASE_ANON_KEY được dùng trong trình duyệt. Anon/publishable key có thể công khai; RLS vẫn phải được bật.
- SUPABASE_SERVICE_ROLE_KEY, FOODBOOK_ADMIN_PASSWORD và FOODBOOK_SESSION_SECRET chỉ được đặt trong Vercel server environment. Tuyệt đối không đặt tiền tố VITE_ cho các giá trị này, không commit vào GitHub và không gửi qua chat.
- Tên tài khoản mặc định là admin nếu không đặt FOODBOOK_ADMIN_USERNAME.
- Đặt FOODBOOK_ADMIN_USERNAME=admin và nhập mật khẩu quản trị bạn chọn vào FOODBOOK_ADMIN_PASSWORD trong Vercel (chỉ server-side). Không ghi mật khẩu thật trong README, mã nguồn hoặc GitHub. Trước khi website công khai, hãy dùng mật khẩu dài, riêng biệt (khuyến nghị ít nhất 16 ký tự).
- FOODBOOK_SESSION_SECRET cần một chuỗi ngẫu nhiên dài tối thiểu 32 ký tự.

Sau khi thêm biến môi trường, chọn Redeploy trong Vercel để áp dụng.

## Supabase

1. Tạo hoặc sử dụng project Supabase hiện có.
2. Chạy supabase/schema.sql khi tạo database mới. Nếu database đã có schema, chỉ chạy migration tương ứng; không chạy lại thao tác tạo dữ liệu tùy tiện.
3. Bật Row Level Security. API quản trị sử dụng service-role key phía server; key này không được đưa vào frontend.
4. Bucket foodbook-images cần tồn tại và đặt public để ảnh địa điểm hiển thị. API cấp signed upload URL sau khi xác thực quản trị; trình duyệt không nhận service-role key.

## Cập nhật database hiện có

Nếu project Supabase đã có dữ liệu từ phiên bản cũ, mở SQL Editor và chạy file `supabase/migrations/20261129_cleanup_food_categories.sql`. Migration này chuẩn hóa các danh mục cũ và xóa trường phân loại không còn sử dụng. Không chạy lại file này nếu đã áp dụng thành công.

## Chạy frontend

    npm install
    npm run dev

Các API trong thư mục api/ chạy trên Vercel. Để chạy frontend cùng API cục bộ, dùng Vercel CLI và cấu hình các biến môi trường trong file local không được commit.

## GitHub Pages

GitHub Pages chỉ phục vụ frontend tĩnh và không chạy được API quản trị trong thư mục api/. Trên Pages, danh sách địa điểm được tải trực tiếp bằng Supabase anon/publishable key, chỉ đọc các bản ghi active theo RLS; chức năng quản trị chỉ hoạt động trên Vercel. Thêm `VITE_SUPABASE_URL` và `VITE_SUPABASE_ANON_KEY` vào GitHub Actions secrets để bật danh sách trên Pages. Vite giữ base path `/Foodbook/` trong GitHub Actions; Vercel sử dụng `/`.

## Bảo mật

- Không lưu mật khẩu quản trị trong mã nguồn frontend.
- Cookie phiên quản trị có thuộc tính HttpOnly, SameSite=Strict và Secure khi chạy production.
- Mọi thao tác thêm/sửa/xóa và cấp signed upload URL đều yêu cầu session quản trị hợp lệ.
- Đổi mật khẩu bằng cách cập nhật FOODBOOK_ADMIN_PASSWORD trong Vercel rồi redeploy.

Preview deployment trigger.
