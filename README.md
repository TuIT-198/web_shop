<p align="center">
  <img src="https://img.shields.io/badge/PERN-Stack-blue?style=for-the-badge" alt="PERN Stack"/>
  <img src="https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=white" alt="React 18"/>
  <img src="https://img.shields.io/badge/Express-4-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express 4"/>
  <img src="https://img.shields.io/badge/PostgreSQL-15-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL 15"/>
  <img src="https://img.shields.io/badge/Docker-Ready-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Docker"/>
  <img src="https://img.shields.io/badge/VNPay-Integrated-red?style=for-the-badge" alt="VNPay"/>
  <img src="https://img.shields.io/badge/Deploy-Vercel-000?style=for-the-badge&logo=vercel&logoColor=white" alt="Vercel"/>
</p>

# 🖥️ Tuny Shop — Website Mua Bán Linh Kiện Máy Tính

> Đồ án website thương mại điện tử chuyên bán linh kiện máy tính (CPU, VGA, RAM, SSD...) xây dựng trên nền tảng **PERN Stack** (PostgreSQL – ExpressJS – ReactJS – Node.js), tích hợp thanh toán trực tuyến **VNPay**, gửi email tự động qua **Resend API** và triển khai thực tế lên **Vercel**.

---

## 📋 Mục lục

- [Tính năng](#-tính-năng)
- [Công nghệ sử dụng](#-công-nghệ-sử-dụng)
- [Kiến trúc hệ thống](#-kiến-trúc-hệ-thống)
- [Cấu trúc thư mục](#-cấu-trúc-thư-mục)
- [Cơ sở dữ liệu](#-cơ-sở-dữ-liệu)
- [API Endpoints](#-api-endpoints)
- [Cài đặt & Chạy](#-cài-đặt--chạy)
- [Biến môi trường](#-biến-môi-trường)
- [Triển khai (Deploy)](#-triển-khai-deploy)
- [Tác giả](#-tác-giả)

---

## ✨ Tính năng

### 👤 Khách hàng

| Tính năng            | Mô tả                                                                                                  |
| -------------------- | ------------------------------------------------------------------------------------------------------ |
| 🔐 Đăng ký (OTP)     | Đăng ký tài khoản với xác thực OTP qua email trước khi hoàn tất                                        |
| 🔑 Đăng nhập         | Hỗ trợ đăng nhập bằng Email hoặc Username, xác thực JWT (Access Token + Refresh Token tự động làm mới) |
| 🔑 Quên mật khẩu     | Khôi phục tài khoản qua mã OTP gửi tới email                                                           |
| 🔍 Tìm kiếm & Lọc    | Tìm linh kiện theo từ khóa, lọc theo danh mục phần cứng (CPU, VGA, RAM, SSD...), sắp xếp giá           |
| 🛒 Giỏ hàng          | Thêm, tăng/giảm số lượng, xóa sản phẩm — kiểm tra tồn kho, state được lưu trữ qua redux-persist        |
| 💳 Thanh toán VNPay  | Tích hợp cổng VNPay Sandbox: quét QR, nhập thẻ ATM/Visa — tự động cập nhật trạng thái đơn              |
| 💵 Thanh toán COD    | Thanh toán tiền mặt khi nhận hàng                                                                      |
| 📧 Email xác nhận    | Tự động gửi hóa đơn chi tiết (kèm ảnh sản phẩm) qua email sau khi đặt hàng thành công                  |
| 📦 Lịch sử đơn hàng  | Xem danh sách đơn, trạng thái vận chuyển, chi tiết linh kiện đã mua                                    |
| ❌ Hủy đơn hàng      | Hủy đơn khi còn ở trạng thái "Chờ xác nhận" — tự động hoàn trả tồn kho                                 |
| 👤 Thông tin cá nhân | Cập nhật họ tên, SĐT, địa chỉ, thành phố, ảnh đại diện (Base64)                                        |
| 📄 Trang thông tin   | Giới thiệu, Chính sách bảo hành, Đổi trả, Hướng dẫn mua hàng, FAQ                                      |

### 🛡️ Quản trị viên (Admin)

| Tính năng             | Mô tả                                                                                 |
| --------------------- | ------------------------------------------------------------------------------------- |
| 📊 Dashboard          | Biểu đồ cột doanh thu 12 tháng (Recharts), biểu đồ tròn trạng thái đơn, thẻ tổng quan |
| 📦 Quản lý sản phẩm   | CRUD linh kiện, upload ảnh Base64, xóa mềm (`is_active`), xóa nhiều cùng lúc          |
| 📂 Quản lý danh mục   | Thêm / xóa danh mục phần cứng (hỗ trợ phân cấp cha-con qua `parent_id`)               |
| 👥 Quản lý người dùng | Xem danh sách, phân quyền admin, xóa / xóa nhiều tài khoản                            |
| 🚚 Quản lý đơn hàng   | Cập nhật trạng thái (Pending → Shipping → Delivered), biểu đồ tròn phân bổ trạng thái |
| 📤 Xuất Excel         | Xuất bảng dữ liệu ra file Excel (antd-table-saveas-excel)                             |

---

## 🛠 Công nghệ sử dụng

### Backend

| Công nghệ     | Phiên bản | Vai trò                                        |
| ------------- | --------- | ---------------------------------------------- |
| Node.js       | ≥ 18      | Runtime JavaScript phía server                 |
| Express.js    | 4.18      | Web framework xử lý REST API                   |
| Sequelize     | 6.37      | ORM tương tác PostgreSQL                       |
| PostgreSQL    | 15        | Cơ sở dữ liệu quan hệ                          |
| JsonWebToken  | 8.5       | Xác thực & phân quyền (Access + Refresh Token) |
| Bcryptjs      | 2.4       | Mã hóa mật khẩu (salt 10 rounds)               |
| Resend API    | —         | Gửi email xác nhận đơn hàng & OTP qua HTTP     |
| Moment.js     | 2.30      | Xử lý thời gian (VNPay)                        |
| QS            | 6.15      | Query string (VNPay URL signing)               |
| Cookie-parser | 1.4       | Quản lý cookies                                |

### Frontend

| Công nghệ         | Phiên bản | Vai trò                                  |
| ----------------- | --------- | ---------------------------------------- |
| React             | 18.2      | Thư viện xây dựng giao diện              |
| Vite              | 5.2       | Build tool & dev server                  |
| Ant Design        | 5.21      | Thư viện component UI                    |
| Redux Toolkit     | 1.8       | Quản lý state tập trung                  |
| Redux Persist     | 6.0       | Lưu trữ giỏ hàng qua localStorage        |
| React Query       | 4.17      | Server-state & data fetching             |
| React Router DOM  | 6.4       | Điều hướng SPA                           |
| Recharts          | 2.5       | Biểu đồ cột & tròn (Dashboard Admin)     |
| Styled Components | 5.3       | CSS-in-JS styling                        |
| React Slick       | 0.29      | Carousel / Slider hình ảnh trang chủ     |
| Axios             | 1.2       | HTTP client gọi API (auto refresh token) |
| JWT Decode        | 3.1       | Giải mã token phía client                |

### DevOps & Deploy

| Công nghệ               | Vai trò                                                   |
| ----------------------- | --------------------------------------------------------- |
| Docker & Docker Compose | Container hóa 3 service (PostgreSQL + Backend + Frontend) |
| Nginx                   | Reverse proxy `/api` → backend + phục vụ SPA static files |
| Vercel                  | Deploy frontend lên production với CDN toàn cầu           |

---

## 🏗 Kiến trúc hệ thống

```
┌──────────────────────────────────────────────────────────────┐
│                       CLIENT (Browser)                       │
│            React 18 + Vite + Ant Design + Recharts           │
│     Redux Toolkit + Redux Persist   |   React Query          │
│              Styled Components      |   React Slick          │
└───────────────────────┬──────────────────────────────────────┘
                        │  HTTP / Axios (auto JWT refresh)
                        ▼
┌──────────────────────────────────────────────────────────────┐
│                    BACKEND (Express 4.18)                    |
│  ┌──────────┐  ┌────────────┐  ┌───────────────────────────┐ │
│  │  Routes  │→│ Controllers│→  │        Services           │ │
│  │  (5 modules)│ (5 modules)│  │  User, Product, Order,    │ │
│  └──────────┘  └────────────┘  │  Dashboard, Email, JWT    │ │
│  ┌─────────────────────────┐   └──────────┬────────────────┘ │
│  │      Middleware         │              │                  │
│  │  authMiddleWare (Admin) │              │                  │
│  │  authUserMiddleWare     │              │                  │
│  │  authTokenMiddleWare    │              │                  │
│  └─────────────────────────┘              ▼                  │
│                                ┌─────────────────────┐       │
│                                │   Sequelize ORM     │       │
│                                └────────┬────────────┘       │
└─────────────────────────────────────────┼────────────────────┘
                                          │
              ┌───────────────────────────┼───────────────────┐
              │       PostgreSQL 15       │                   │
              │  10 Tables + 3 Enums +    │                   │
              │  13 Indexes + 5 Triggers  │                   │
              └───────────────────────────┘                   │
                                                              │
         ┌──────────────┐              ┌──────────────────────┘
         │   VNPay API  │              │  Resend API          |
         │ (HMAC-SHA512)│              │ (Email OTP & Hóa đơn)|
         └──────────────┘              └──────────────────────┘
```

---

## 📁 Cấu trúc thư mục

```
my_shop/
├── docker-compose.yml              # 3 containers: db + backend + frontend
├── database/
│   └── webDb.sql                   # Schema + enums + indexes + triggers + seed data
│
├── backend/
│   ├── Dockerfile                  # node:20-alpine → port 5157
│   ├── package.json
│   └── src/
│       ├── index.js                # Express server + DB sync + seed data
│       ├── config/
│       │   └── db.js               # Sequelize ↔ PostgreSQL config
│       ├── models/
│       │   ├── index.js            # Associations (1:N, N:M, self-ref)
│       │   ├── UserModel.js
│       │   ├── ProductModel.js
│       │   ├── CategoryModel.js
│       │   ├── ProductCategoryModel.js
│       │   ├── CartModel.js
│       │   ├── CartItemModel.js
│       │   ├── OrderModel.js
│       │   ├── OrderItemModel.js
│       │   ├── ShippingAddressModel.js
│       │   └── PaymentModel.js
│       ├── routes/
│       │   ├── index.js            # Route aggregator
│       │   ├── UserRouter.js
│       │   ├── ProductRouter.js
│       │   ├── OrderRouter.js
│       │   ├── PaymentRouter.js
│       │   └── DashboardRouter.js
│       ├── controllers/
│       │   ├── UserController.js
│       │   ├── ProductController.js
│       │   ├── OrderController.js
│       │   ├── PaymentController.js
│       │   └── DashboardController.js
│       ├── services/
│       │   ├── UserService.js      # Auth, CRUD, OTP (in-memory pending signups)
│       │   ├── ProductService.js   # CRUD, slug, pagination, filter, sort
│       │   ├── OrderService.js     # Order lifecycle, stock management, transactions
│       │   ├── JwtService.js       # Access (30min) + Refresh (365d) tokens
│       │   ├── EmailService.js     # Resend API: đơn hàng + OTP + đăng ký
│       │   └── DashboardService.js # Stats, revenue chart, orders by status
│       ├── middleware/
│       │   └── authMiddleware.js   # 3 levels: Admin / Owner-or-Admin / Any-Auth
│       └── utils/
│           └── VNPayHelper.js      # VNPay URL signing (HMAC-SHA512) & verify
│
└── frontend/
    ├── Dockerfile                  # Multi-stage: Vite build → Nginx
    ├── nginx.conf                  # SPA fallback + proxy /api → backend:5157
    ├── vercel.json                 # SPA rewrite rules cho Vercel
    ├── package.json
    └── src/
        ├── index.jsx               # Entry: Provider + PersistGate + QueryClient
        ├── App.jsx                 # Router config + auto JWT refresh
        ├── index.css               # Global styles, primary color #9255FD
        ├── contant.js              # Delivery & payment method constants
        ├── utils.js                # Helpers: convertPrice, getBase64, chart data
        ├── assets/images/          # Logo + 3 slider banners
        ├── hooks/
        │   ├── useDebounce.js      # Debounce hook cho search
        │   └── useMutationHook.js  # Wrapper cho React Query useMutation
        ├── pages/                  # 20 pages
        │   ├── HomePage/               # Slider + sản phẩm nổi bật
        │   ├── ProductsPage/           # Danh sách sản phẩm + tìm kiếm
        │   ├── TypeProductPage/        # Lọc theo danh mục
        │   ├── ProductDetailsPage/     # Chi tiết linh kiện
        │   ├── SignInPage/             # Đăng nhập (Email/Username)
        │   ├── SignUpPage/             # Đăng ký
        │   ├── VerifySignUpOtpPage/    # Xác thực OTP đăng ký
        │   ├── ForgotPasswordPage/     # Quên mật khẩu (OTP)
        │   ├── OrderPage/              # Giỏ hàng
        │   ├── PaymentPage/            # Thanh toán (COD / VNPay)
        │   ├── OrderSuccess/           # Đặt hàng thành công
        │   ├── MyOrder/                # Lịch sử đơn hàng
        │   ├── DetailsOrderPage/       # Chi tiết đơn hàng
        │   ├── ProfilePage/            # Thông tin cá nhân
        │   ├── AdminPage/              # Dashboard quản trị
        │   ├── AboutPage/              # Giới thiệu
        │   ├── FaqPage/                # Câu hỏi thường gặp
        │   ├── PurchaseGuidePage/      # Hướng dẫn mua hàng
        │   ├── WarrantyPolicyPage/     # Chính sách bảo hành
        │   ├── ReturnPolicyPage/       # Chính sách đổi trả
        │   └── NotFoundPage/           # Trang 404
        ├── components/             # 21 components
        │   ├── HeaderCompoent/         # Header: nav, search, cart badge, user menu
        │   ├── FooterComponent/        # Footer
        │   ├── CardComponent/          # Card sản phẩm (hover effect)
        │   ├── SliderComponent/        # Carousel trang chủ (react-slick)
        │   ├── ProductDetailsComponent/# Chi tiết SP + chọn số lượng
        │   ├── AddressSelect/          # Chọn Tỉnh/Huyện/Xã
        │   ├── AdminProduct/           # CRUD sản phẩm (Admin)
        │   ├── AdminUser/              # CRUD người dùng (Admin)
        │   ├── AdminRoute/             # Route guard kiểm tra isAdmin
        │   ├── OrderAdmin/             # Quản lý đơn + PieChart
        │   ├── TableComponent/         # Bảng Ant Design + xuất Excel
        │   ├── DefaultComponent/       # Layout: Header + children + Footer
        │   ├── ButtonComponent/        # Nút bấm tái sử dụng
        │   ├── ButtonInputSearch/      # Ô tìm kiếm
        │   ├── InputComponent/         # Input tái sử dụng
        │   ├── InputForm/              # Form input với label
        │   ├── DrawerComponent/        # Ant Design Drawer
        │   ├── ModalComponent/         # Ant Design Modal
        │   ├── LoadingComponent/       # Ant Design Spin
        │   ├── Message/                # Toast notifications
        │   └── TypeProduct/            # Link danh mục sản phẩm
        ├── redux/
        │   ├── store.js                # configureStore + redux-persist (localStorage)
        │   └── slides/
        │       ├── userSlide.js        # State đăng nhập (updateUser, resetUser)
        │       ├── orderSlide.js       # State giỏ hàng (add, remove, qty, persist)
        │       └── productSlide.js     # State tìm kiếm (searchProduct)
        ├── routes/
        │   └── index.js                # Route definitions + isPrivated/isAdmin flags
        └── services/
            ├── UserService.js          # Auth + CRUD API calls
            ├── ProductService.js       # Product API calls
            ├── OrderService.js         # Order + VNPay API calls
            ├── PaymentService.js       # Payment config
            └── DashboardService.js     # Stats + Charts API calls
```

---

## 🗄 Cơ sở dữ liệu

Hệ thống sử dụng **PostgreSQL 15** với **10 bảng**, **3 enum types**, **13 indexes** và **5 triggers** tự động cập nhật `updated_at`.

### Enum Types

```sql
order_status_enum:   'pending' | 'paid' | 'shipping' | 'delivered' | 'cancelled'
payment_status_enum: 'unpaid' | 'paid' | 'refunded' | 'failed'
payment_method_enum: 'cod' | 'bank_transfer' | 'momo' | 'vnpay' | 'paypal'
```

### Sơ đồ quan hệ

```
users ──1:N──► orders ──1:1──► shipping_addresses
  │                │
  │              1:N
  │                ▼
  │           order_items ◄──N:1── products
  │                                   │
 1:1                                 N:M
  │                                   │
  ▼                                   ▼
carts ──1:N──► cart_items       product_categories ◄──N:1── categories
                                                              │
                                                          1:N (self-ref)
                                                              ▼
                                                        categories (parent_id)

orders ──1:N──► payments
```

### Chi tiết các bảng

| Bảng                 | Khóa chính | Mô tả                                                                                                       |
| -------------------- | ---------- | ----------------------------------------------------------------------------------------------------------- |
| `users`              | UUID       | Tài khoản, mật khẩu (bcrypt), `is_admin`, `refresh_token`, `otp_code`, `otp_expiry`                         |
| `categories`         | UUID       | Danh mục phân cấp (self-referencing `parent_id`), `name`, `slug`                                            |
| `products`           | UUID       | Linh kiện: `price`, `stock_quantity`, `discount` (0-100%), `is_active` (soft delete), `images_json` (JSONB) |
| `product_categories` | Composite  | Bảng trung gian N:M giữa products ↔ categories                                                              |
| `carts`              | UUID       | Giỏ hàng 1:1 với user (`user_id` UNIQUE)                                                                    |
| `cart_items`         | Composite  | Chi tiết giỏ: `product_id`, `quantity`, `unit_price`                                                        |
| `orders`             | UUID       | Đơn hàng: `status` (enum), `total_amount`, `payment_method`, `payment_status`                               |
| `order_items`        | UUID       | Chi tiết đơn: `quantity`, `unit_price`, `total_price` (GENERATED ALWAYS AS computed)                        |
| `shipping_addresses` | UUID       | Địa chỉ giao: `recipient_name`, `province`, `district`, `ward`, `detail_address`                            |
| `payments`           | UUID       | Thanh toán: `amount`, `payment_method`, `transaction_id`, `status`                                          |

### Dữ liệu mẫu (Auto seed)

Hệ thống tự động tạo dữ liệu mẫu khi khởi chạy lần đầu:

- **1 Admin:** `admin@gmail.com` / `admin123`
- **1 Customer:** `customer@gmail.com` / `admin123`
- **5 Danh mục:** Tablet, VGA, CPU, RAM, SSD
- **4 Sản phẩm mẫu:** ASUS ROG Strix RTX 4090, Intel Core i9-14900K, Corsair DDR5 32GB, Samsung 990 Pro 1TB

---

## 🌐 API Endpoints

### User (`/api/user`)

| Method   | Endpoint             | Mô tả                           | Auth     |
| -------- | -------------------- | ------------------------------- | -------- |
| `POST`   | `/sign-up`           | Đăng ký (gửi OTP xác thực)      | ❌       |
| `POST`   | `/verify-signup-otp` | Xác thực OTP đăng ký            | ❌       |
| `POST`   | `/sign-in`           | Đăng nhập (email hoặc username) | ❌       |
| `POST`   | `/log-out`           | Đăng xuất                       | ❌       |
| `POST`   | `/refresh-token`     | Làm mới Access Token            | ❌       |
| `POST`   | `/forgot-password`   | Gửi OTP quên mật khẩu           | ❌       |
| `POST`   | `/verify-otp`        | Xác thực OTP                    | ❌       |
| `POST`   | `/reset-password`    | Đặt mật khẩu mới                | ❌       |
| `GET`    | `/get-details/:id`   | Xem thông tin cá nhân           | ✅ User  |
| `PUT`    | `/update-user/:id`   | Cập nhật thông tin              | ✅ User  |
| `GET`    | `/getAll`            | Lấy tất cả user                 | 🔒 Admin |
| `DELETE` | `/delete-user/:id`   | Xóa user                        | 🔒 Admin |
| `POST`   | `/delete-many`       | Xóa nhiều user                  | 🔒 Admin |

### Product (`/api/product`)

| Method   | Endpoint             | Mô tả                                             | Auth     |
| -------- | -------------------- | ------------------------------------------------- | -------- |
| `GET`    | `/get-all`           | Danh sách SP (phân trang, lọc, sắp xếp, tìm kiếm) | ❌       |
| `GET`    | `/get-details/:id`   | Chi tiết sản phẩm                                 | ❌       |
| `GET`    | `/get-all-type`      | Lấy tất cả danh mục                               | ❌       |
| `POST`   | `/create`            | Tạo sản phẩm                                      | 🔒 Admin |
| `PUT`    | `/update/:id`        | Cập nhật sản phẩm                                 | 🔒 Admin |
| `DELETE` | `/delete/:id`        | Xóa / ẩn sản phẩm                                 | 🔒 Admin |
| `POST`   | `/delete-many`       | Xóa nhiều sản phẩm                                | 🔒 Admin |
| `DELETE` | `/delete-type/:name` | Xóa danh mục                                      | 🔒 Admin |

### Order (`/api/order`)

| Method   | Endpoint                 | Mô tả               | Auth     |
| -------- | ------------------------ | ------------------- | -------- |
| `POST`   | `/create/:id`            | Tạo đơn hàng        | ✅ User  |
| `GET`    | `/get-all-order/:id`     | Lịch sử đơn hàng    | ✅ User  |
| `GET`    | `/get-details-order/:id` | Chi tiết đơn        | ✅ Auth  |
| `DELETE` | `/cancel-order/:id`      | Hủy đơn hàng        | ✅ User  |
| `GET`    | `/get-all-order`         | Tất cả đơn (admin)  | 🔒 Admin |
| `PUT`    | `/update-status/:id`     | Cập nhật trạng thái | 🔒 Admin |

### Payment (`/api/payment`)

| Method | Endpoint              | Mô tả                    | Auth    |
| ------ | --------------------- | ------------------------ | ------- |
| `POST` | `/vnpay/create-url`   | Tạo URL thanh toán VNPay | ✅ Auth |
| `GET`  | `/vnpay/vnpay-return` | Xử lý callback VNPay     | ❌      |

### Dashboard (`/api/dashboard`)

| Method | Endpoint         | Mô tả                                                 | Auth     |
| ------ | ---------------- | ----------------------------------------------------- | -------- |
| `GET`  | `/stats`         | Thống kê tổng quan (revenue, orders, users, products) | 🔒 Admin |
| `GET`  | `/revenue`       | Biểu đồ doanh thu 12 tháng                            | 🔒 Admin |
| `GET`  | `/orders-status` | Phân bổ đơn hàng theo trạng thái                      | 🔒 Admin |

> **Ghi chú:** ❌ Public | ✅ Cần đăng nhập | 🔒 Cần quyền Admin

---

## 🚀 Cài đặt & Chạy

### Yêu cầu

- **Docker Desktop** (khuyến nghị) hoặc:
  - Node.js ≥ 18
  - PostgreSQL ≥ 15

### Cách 1: Docker Compose (Khuyến nghị)

```bash
# Clone repository
git clone <repo-url>
cd my_shop

# Tạo file .env từ mẫu
cp .env.example .env
# Chỉnh sửa biến môi trường trong .env

# Khởi chạy toàn bộ hệ thống
docker-compose up -d --build
```

Docker sẽ tự động:

1. 🗄️ Khởi tạo PostgreSQL 15 + import `webDb.sql` (schema + seed data)
2. ⚙️ Build & chạy Backend ExpressJS trên cổng **5157**
3. 🎨 Build Frontend (Vite) → phục vụ qua Nginx trên cổng **3000**

**Truy cập:** http://localhost:3000

### Cách 2: Chạy thủ công

```bash
# 1. Khởi động PostgreSQL và tạo database
psql -U postgres -c "CREATE DATABASE ecommerce_db;"
psql -U postgres -d ecommerce_db -f database/webDb.sql

# 2. Chạy Backend
cd backend
cp .env.example .env        # Chỉnh sửa biến môi trường
npm install
npm start                   # http://localhost:5157

# 3. Chạy Frontend (mở terminal khác)
cd frontend
npm install
npm run dev                 # http://localhost:3000 (proxy → 5157)
```

### Tài khoản mặc định

| Vai trò       | Email                | Mật khẩu   |
| ------------- | -------------------- | ---------- |
| 🔒 Admin      | `admin@gmail.com`    | `admin123` |
| 👤 Khách hàng | `customer@gmail.com` | `admin123` |

---

## 🔐 Biến môi trường

### Root (`.env`) — dùng cho Docker Compose

```env
# Database
DB_USER=postgres
DB_PASS=postgres_password_123
DB_NAME=ecommerce_db

# JWT
JWT_ACCESS_TOKEN=your_access_token_secret
JWT_REFRESH_TOKEN=your_refresh_token_secret

# Email (Resend API)
RESEND_API_KEY=your_resend_api_key
SENDER_EMAIL=onboarding@resend.dev

# VNPay Sandbox
VNP_TMN_CODE=your_vnpay_terminal_code
VNP_HASH_SECRET=your_vnpay_hash_secret
VNP_URL=https://sandbox.vnpayment.vn/paymentv2/vpcpay.html
VNP_RETURN_URL=http://localhost:3000/api/payment/vnpay/vnpay-return

# Timezone
TZ=Asia/Ho_Chi_Minh
```

### Frontend (`.env`)

```env
VITE_API_URL=http://localhost:5157/api
```

---

## 🌍 Triển khai (Deploy)

Dự án đã được triển khai thực tế trên môi trường Production:

### Frontend → Vercel

1. Kết nối GitHub repo với [Vercel](https://vercel.com)
2. Chọn thư mục `frontend/` làm Root Directory
3. Build Command: `npm run build` → Output: `dist`
4. File `vercel.json` đã cấu hình sẵn SPA rewrite cho React Router
5. Thiết lập biến `VITE_API_URL` trỏ tới Backend production

### Backend → Render / Railway

1. Chọn thư mục `backend/`
2. Build: `npm install` → Start: `node src/index.js`
3. Thiết lập toàn bộ biến môi trường (DATABASE_URL, JWT, VNPay, Resend)

### Database → Cloud PostgreSQL

1. Tạo instance PostgreSQL trên Supabase / Render / Aiven
2. Import schema: chạy nội dung `database/webDb.sql`
3. Copy connection string vào `DATABASE_URL`

---

## 📄 License

Dự án phục vụ mục đích học tập — Đồ án môn học.

---

<p align="center">
  Made with ❤️ by <strong>Tuny</strong>
</p>
