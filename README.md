#  XÂY DỰNG WEBSITE THƯƠNG MẠI ĐIỆN TỬ KINH DOANH NƯỚC HOA CÓ TÍCH HỢP HỆ THỐNG GỢI Ý SẢN PHẨM (RECOMMENDATION SYSTEM)

Đồ án tốt nghiệp ngành Công nghệ Thông tin – Trường Đại học Thủy Lợi.  
**Sinh viên thực hiện:** Nguyễn Lê Thanh Thiên

---

##  Tính năng nổi bật

* **Tìm kiếm ngữ nghĩa (AI Semantic Search):** Cho phép tìm kiếm nước hoa bằng câu mô tả tự nhiên (ví dụ: *"nước hoa nam mùi ngọt ấm đi tiệc tối"*) sử dụng **MongoDB Atlas Vector Search** (1024 chiều, độ đo Cosine Similarity).
* **Tìm kiếm bằng giọng nói (Voice-to-Text):** Tích hợp **Web Speech API** ngay trên trình duyệt, hỗ trợ nhận diện Tiếng Việt và Tiếng Anh.
* **Gợi ý cá nhân hóa (Scent Profile):** Khách hàng thiết lập hồ sơ mùi hương (giới tính, dịp sử dụng, độ lưu hương) để hệ thống tính toán và hiển thị danh sách sản phẩm kèm tỷ lệ phù hợp (*Match Percentage*).
* **Giao diện thích ứng (Adaptive UI):** Tự động thay đổi màu nền và độ tương phản trên từng thẻ sản phẩm theo mã màu đặc trưng (`bg`) lưu trong cơ sở dữ liệu.
* **Nghiệp vụ thương mại điện tử đầy đủ:** Xem chi tiết sản phẩm, chọn dung tích tự động cập nhật giá, đồng bộ giỏ hàng, thanh toán trực tuyến (môi trường Sandbox), theo dõi lịch sử đơn hàng và hỗ trợ song ngữ (VI/EN).
* **Trang quản trị (Admin Dashboard):** Quản lý sản phẩm (CRUD), quản lý đơn hàng, người dùng và tự động sinh/đồng bộ dữ liệu Vector AI khi thêm hoặc cập nhật sản phẩm.

---

##  Công nghệ sử dụng

* **Frontend:** ReactJS (Vite), HTML5, CSS3, Web Speech API
* **Backend:** Node.js, Express.js, RESTful API, JWT Authentication, Bcrypt
* **Cơ sở dữ liệu:** MongoDB Atlas (NoSQL) & MongoDB Atlas Vector Search
* **Trí tuệ nhân tạo:** AI Embedding API (1024-dimensional vectors)

---

##  Cấu trúc thư mục

```text
├── backend/          # Mã nguồn máy chủ (Node.js, Express, MongoDB, AI API)
└── my-react-app/     # Mã nguồn giao diện người dùng (React + Vite)
