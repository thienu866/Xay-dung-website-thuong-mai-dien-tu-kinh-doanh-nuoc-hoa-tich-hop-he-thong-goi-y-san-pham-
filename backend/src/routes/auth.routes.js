const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { body, validationResult } = require("express-validator");

const User = require("../models/User");
const { authRequired } = require("../middleware/auth.middleware");

const router = express.Router();

function signToken(userId) {
  if (!process.env.JWT_SECRET) throw new Error("Missing JWT_SECRET in .env");
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

/**
 * POST /api/auth/signup
 * body: { name, email, password }
 */
router.post(
  "/signup",
  [
    body("name").trim().notEmpty().withMessage("Name is required"),
    body("email").isEmail().withMessage("Email invalid").normalizeEmail(),
    body("password").isLength({ min: 6 }).withMessage("Password min 6 chars"),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
      const { name, email, password } = req.body;

      const existed = await User.findOne({ email });
      if (existed) return res.status(409).json({ message: "Email already exists" });

      const passwordHash = await bcrypt.hash(password, 10);
      const user = await User.create({ name, email, passwordHash });

      const token = signToken(user._id);

      return res.status(201).json({
        token,
        // Đã bổ sung trường role
        user: { id: user._id, name: user.name, email: user.email, role: user.role },
      });
    } catch (err) {
      if (err?.code === 11000) {
        return res.status(409).json({ message: "Email already exists" });
      }
      return res.status(500).json({ message: err.message });
    }
  }
);

/**
 * POST /api/auth/signin
 * body: { email, password }
 */
router.post(
  "/signin",
  [
    body("email").isEmail().withMessage("Email invalid").normalizeEmail(),
    body("password").notEmpty().withMessage("Password is required"),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
      const { email, password } = req.body;

      const user = await User.findOne({ email });
      if (!user) return res.status(401).json({ message: "Invalid email or password" });

      const ok = await bcrypt.compare(password, user.passwordHash);
      if (!ok) return res.status(401).json({ message: "Invalid email or password" });

      const token = signToken(user._id);

      return res.json({
        token,
        // Đã bổ sung trường role
        user: { id: user._id, name: user.name, email: user.email, role: user.role },
      });
    } catch (err) {
      return res.status(500).json({ message: err.message });
    }
  }
);

/**
 * GET /api/auth/me (protected)
 */
router.get("/me", authRequired, async (req, res) => {
  try {
    // Thêm trường role vào phần lấy dữ liệu (select)
    const user = await User.findById(req.userId).select("_id name email role");
    if (!user) return res.status(404).json({ message: "User not found" });
    return res.json({ user });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

/**
 * PUT /api/auth/scent-profile (Protected)
 * Lưu kết quả bài Quiz vào tài khoản người dùng
 */
router.put("/scent-profile", authRequired, async (req, res) => {
  try {
    const { gender, occasion, longevity } = req.body;
    
    // Tìm user theo ID (lấy từ authRequired) và cập nhật trường scentProfile
    const updatedUser = await User.findByIdAndUpdate(
      req.userId,
      { 
        scentProfile: { gender, occasion, longevity } 
      },
      { new: true } // Trả về data mới sau khi update
    ).select("-passwordHash"); // Không trả về mật khẩu để bảo mật

    if (!updatedUser) {
      return res.status(404).json({ message: "Không tìm thấy người dùng" });
    }

    return res.json({ 
      message: "Đã lưu hồ sơ mùi hương thành công!",
      user: updatedUser 
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});
module.exports = router;