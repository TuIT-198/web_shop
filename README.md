<div align="center">
  <h1>🛒 E-commerce Web Shop</h1>
  <p><i>Hệ thống bán hàng trực tuyến toàn diện với giao diện hiện đại và trình quản lý mạnh mẽ</i></p>
</div>

---

## 🌟 Tính năng nổi bật

Dự án là một hệ thống thương mại điện tử hoàn chỉnh, được chia làm hai phân hệ chính phục vụ hai đối tượng người dùng khác nhau:

### 🛍️ Phân hệ Khách hàng (Customer)
*   **🔑 Xác thực & Bảo mật**: Đăng ký, Đăng nhập, Xác thực qua mã OTP email an toàn.
*   **🔍 Duyệt sản phẩm**: Xem toàn bộ sản phẩm, Lọc sản phẩm theo danh mục, Tìm kiếm sản phẩm nhanh chóng.
*   **📦 Giỏ hàng thông minh**: Thêm/xóa sản phẩm, Cập nhật số lượng linh hoạt, Tính toán tổng tiền theo thời gian thực.
*   **💳 Thanh toán**: Form nhập thông tin địa chỉ giao hàng chi tiết (Tỉnh/Thành, Quận/Huyện, Phường/Xã), hỗ trợ thanh toán tiền mặt (COD).
*   **📜 Lịch sử mua hàng**: Theo dõi trạng thái đơn hàng (Chờ xác nhận, Đang giao, Đã giao), Xem lại chi tiết từng đơn hàng.
*   **👤 Quản lý tài khoản**: Chỉnh sửa thông tin cá nhân, cập nhật Avatar, thay đổi mật khẩu.

### 🛡️ Phân hệ Quản trị viên (Admin Dashboard)
*   **📊 Bảng điều khiển (Dashboard)**: Thống kê tổng quan về doanh thu, số lượng người dùng, đơn hàng, sản phẩm. Biểu đồ trực quan (Pie chart).
*   **📝 Quản lý Sản phẩm**: Thêm mới, Chỉnh sửa, Xóa (Đơn/Nhiều) sản phẩm. Upload và Preview ảnh sản phẩm trực tiếp (Base64). Quản lý loại sản phẩm.
*   **👥 Quản lý Người dùng**: Xem danh sách tài khoản, Phân quyền người dùng (Admin / Khách hàng), Xóa tài khoản vi phạm.
*   **🚚 Quản lý Đơn hàng**: Theo dõi toàn bộ đơn hàng của khách, thay đổi trạng thái giao hàng (Pending -> Shipping -> Delivered -> Cancelled).
*   **🔎 Tìm kiếm & Lọc dữ liệu**: Tích hợp thanh tìm kiếm thông minh trên từng cột của bảng dữ liệu (Table), giúp Admin quản lý kho hàng nghìn sản phẩm dễ dàng.

---

## 🛠 Công nghệ sử dụng (Frontend Stack)

Hệ thống được xây dựng trên nền tảng các công nghệ và thư viện hiện đại nhất của hệ sinh thái React:

*   **⚛️ ReactJS (Hooks)**: Nền tảng cốt lõi xây dựng giao diện UI dạng Component-based.
*   **🎨 Ant Design (antd)**: Thư viện UI Kit cao cấp. Cung cấp các hệ thống Layout, Grid, Form, Table, Modal, Message đạt chuẩn enterprise.
*   **🛣️ React Router DOM**: Quản lý đa luồng (Routing) mượt mà không cần tải lại trang (SPA - Single Page Application).
*   **🧠 Redux Toolkit**: Quản lý State toàn cục (Global State), đặc biệt tối ưu cho việc lưu trữ thông tin User, Access Token và trạng thái Giỏ hàng.
*   **🔄 React Query (@tanstack/react-query)**: Công cụ mạnh mẽ để gọi API (Data Fetching), tự động cache dữ liệu, đồng bộ hóa (synchronization) và cập nhật UI ngay lập tức khi có thay đổi (Mutations).
*   **📈 Recharts**: Thư viện vẽ biểu đồ thống kê trực quan cho trang Admin.

---

## 📂 Kiến trúc Thư mục

Dự án tuân thủ nguyên tắc thiết kế rõ ràng, tách biệt logic và giao diện thành 2 phần: **Pages** và **Components**.

### 1. 🌐 Pages (`src/pages`)
Đóng vai trò là các "Căn phòng" hoàn chỉnh tương ứng với một đường link (URL) cụ thể. Pages đóng vai trò "Container", import các Components lại để hiển thị tổng thể.

*   **Dành cho luồng Mua sắm**:
    *   🏠 `HomePage`: Trang chủ giới thiệu, banner quảng cáo.
    *   📱 `ProductsPage` / `TypeProductPage`: Hiển thị danh sách sản phẩm.
    *   🔍 `ProductDetailsPage`: Xem chi tiết 1 sản phẩm.
*   **Dành cho luồng Thanh toán**:
    *   🛒 `OrderPage`: Giỏ hàng hiện tại.
    *   💳 `PaymentPage`: Nhập địa chỉ và xác nhận thanh toán.
    *   🎉 `OrderSuccess`: Màn hình chúc mừng đặt hàng thành công.
*   **Dành cho luồng Cá nhân**:
    *   👤 `Profile`: Cập nhật hồ sơ.
    *   📦 `MyOrder` / `DetailsOrderPage`: Lịch sử đơn hàng cá nhân.
*   **Dành cho luồng Quản trị**:
    *   ⚙️ `AdminPage`: Bảng điều khiển tổng hợp của Quản trị viên.

### 2. 🧩 Components (`src/components`)
Đóng vai trò là các "Viên gạch" - thành phần giao diện nhỏ, độc lập, có thể tái sử dụng ở vô số các Pages khác nhau.

*   **🛠 Core UI (Tái sử dụng cao)**:
    *   `ButtonComponent`, `InputComponent`: Khung nhập liệu và nút bấm chuẩn hoá.
    *   `TableComponent`: Bảng hiển thị thông minh, hỗ trợ checkbox, pagination.
    *   `ModalComponent`, `DrawerComponent`: Cửa sổ popup, trượt ngang.
    *   `LoadingComponent`, `Message`: Trạng thái tải trang và thông báo.
*   **👑 Admin Components (Module Quản trị)**:
    *   `AdminProduct`: Bảng thao tác kho sản phẩm.
    *   `AdminUser`: Bảng thao tác tài khoản.
    *   `OrderAdmin`: Bảng thao tác vận đơn.
*   **🚀 Feature Components (Tính năng phụ trợ)**:
    *   `AddressSelect`: Module chọn Tỉnh/Huyện/Xã liên hoàn.
    *   `HeaderComponent`, `FooterComponent`: Thanh menu và chân trang chuẩn.

---

## 🧠 Cấu trúc Logic & Xử lý dữ liệu (Technical Highlights)

Dự án sở hữu nhiều kỹ thuật xử lý dữ liệu phức tạp để tối ưu trải nghiệm người dùng:

### 1. Luồng dữ liệu thời gian thực (React Query)
Hệ thống sử dụng triệt để bộ đôi `useQuery` và `useMutation`:
- Khi Admin tạo/sửa/xóa một sản phẩm, `useMutation` sẽ gọi API. 
- Ngay khi API báo thành công, hiệu ứng `useEffect` sẽ kích hoạt: tự động đóng Modal, hiển thị dấu tick ✅ thành công, và gọi lệnh `refetch()` để bảng Table lập tức hiển thị dữ liệu mới nhất mà **không cần ép người dùng nhấn F5**.

### 2. Xử lý Ảnh (Base64 Encode)
- Tránh việc phải thiết lập hệ thống lưu trữ ảnh phức tạp (như AWS S3), dự án dùng API `FileReader` của Javascript (hàm `getBase64`) để mã hóa hình ảnh ngay tại trình duyệt.
- Chuyển đổi file vật lý thành chuỗi ký tự Base64, hiển thị ngay lập tức ra màn hình (Live Preview) và lưu trữ trực tiếp dưới dạng string vào cơ sở dữ liệu.

### 3. Tìm kiếm & Lọc tĩnh (Client-side Filtering)
- Tích hợp tính năng search trực tiếp vào tiêu đề cột của thư viện Ant Design.
- Sử dụng thuật toán `.toLowerCase().includes()` để quét qua dữ liệu đã tải về, tạo cảm giác tìm kiếm nhanh như chớp (Lightning-fast search) cho Quản trị viên khi lọc sản phẩm hoặc người dùng.

---

## 🚀 Hướng dẫn cài đặt và chạy dự án

Vui lòng làm theo các bước dưới đây để thiết lập môi trường phát triển trên máy cá nhân của bạn:

**1. Clone dự án về máy**
```bash
git clone <đường-dẫn-repo-của-bạn>
```

**2. Di chuyển vào thư mục Frontend**
```bash
cd web_shop/frontend
```

**3. Cài đặt các thư viện phụ thuộc (Dependencies)**
```bash
npm install
# hoặc sử dụng yarn: yarn install
```

**4. Cấu hình Biến môi trường**
Tạo một file `.env` ở thư mục gốc của frontend và cấu hình URL của Backend Server (Ví dụ):
```env
REACT_APP_API_URL=http://localhost:3001/api
```

**5. Khởi chạy dự án**
```bash
npm start
# hoặc: npm run dev
```

🌐 Dự án sẽ được tự động mở trên trình duyệt tại địa chỉ: `http://localhost:3000`

---
*Phát triển bởi [Tên của bạn] - Đồ án lập trình Website E-commerce.*
