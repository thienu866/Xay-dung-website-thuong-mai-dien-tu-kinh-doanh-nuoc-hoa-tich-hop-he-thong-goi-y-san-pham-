const jwt = require("jsonwebtoken");
const User = require("../models/User"); // Nhớ import model User để truy vấn Database

// 1. Middleware kiểm tra đăng nhập (Giữ nguyên code của bạn)
function authRequired(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) return res.status(401).json({ message: "Missing token" });

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = payload.userId;
    next();
  } catch {
    return res.status(401).json({ message: "Invalid token" });
  }
}

// 2. Middleware MỚI: Kiểm tra quyền Admin
async function isAdmin(req, res, next) {
  try {
    // req.userId đã được hàm authRequired tạo ra ở bước trước
    if (!req.userId) {
      return res.status(401).json({ message: "Chưa xác thực người dùng!" });
    }

    // Tìm user trong Database dựa vào ID
    const user = await User.findById(req.userId);

    // Kiểm tra xem user có tồn tại và trường role có phải là 'admin' không
    if (user && user.role === "admin") {
      next(); // Là Admin -> Cho phép đi tiếp vào API
    } else {
      return res.status(403).json({ message: "Từ chối truy cập! Chức năng này chỉ dành cho Quản trị viên." });
    }
  } catch (error) {
    return res.status(500).json({ message: "Lỗi máy chủ khi xác thực quyền", error: error.message });
  }
}

// Xuất cả 2 hàm để sử dụng ở các file Routes
module.exports = { authRequired, isAdmin };