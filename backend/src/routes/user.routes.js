const express = require("express");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const { body, validationResult } = require("express-validator");

const { authRequired } = require("../middleware/auth.middleware");
const User = require("../models/User");
const { sendOtpEmail } = require("../utils/mailer");

const router = express.Router();

function hashOtp(otp) {
  return crypto.createHash("sha256").update(String(otp)).digest("hex");
}

function genOtp6() {
  // 100000 -> 999999
  return String(Math.floor(100000 + Math.random() * 900000));
}

/**
 * POST /api/users/change-password
 * body: { currentPassword, newPassword }
 */
router.post(
  "/change-password",
  authRequired,
  [
    body("currentPassword").notEmpty().withMessage("Current password is required"),
    body("newPassword").isLength({ min: 6 }).withMessage("New password min 6 chars"),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
      const user = await User.findById(req.userId);
      if (!user) return res.status(404).json({ message: "User not found" });

      const ok = await bcrypt.compare(req.body.currentPassword, user.passwordHash);
      if (!ok) return res.status(401).json({ message: "Current password is incorrect" });

      user.passwordHash = await bcrypt.hash(req.body.newPassword, 10);
      await user.save();

      return res.json({ message: "Password updated successfully" });
    } catch (err) {
      return res.status(500).json({ message: err.message });
    }
  }
);

/**
 * POST /api/users/email-change/request
 * body: { newEmail }
 *
 * - tạo OTP (6 số)
 * - lưu pendingEmail, emailOtpHash, emailOtpExpiresAt
 * - gửi mail OTP vào newEmail
 */
router.post(
  "/email-change/request",
  authRequired,
  [body("newEmail").isEmail().withMessage("Email invalid").normalizeEmail()],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
      const user = await User.findById(req.userId);
      if (!user) return res.status(404).json({ message: "User not found" });

      const newEmail = req.body.newEmail.toLowerCase();

      if (newEmail === user.email) {
        return res.status(400).json({ message: "This is your current email" });
      }

      const existed = await User.findOne({ email: newEmail });
      if (existed) return res.status(409).json({ message: "Email already exists" });

      // ✅ rate limit cơ bản (30s/ lần)
      const now = Date.now();
      if (user.emailOtpLastSentAt && now - user.emailOtpLastSentAt.getTime() < 30_000) {
        return res.status(429).json({ message: "Please wait before requesting another OTP" });
      }

      const otp = genOtp6();
      user.pendingEmail = newEmail;
      user.emailOtpHash = hashOtp(otp);
      user.emailOtpExpiresAt = new Date(now + 10 * 60 * 1000); // 10 phút
      user.emailOtpAttempts = 0;
      user.emailOtpLastSentAt = new Date(now);

      await user.save();

      // ✅ gửi OTP thật
      await sendOtpEmail({ to: newEmail, otp, name: user.name });

      return res.json({ message: "OTP sent to your new email" });
    } catch (err) {
      return res.status(500).json({ message: err.message });
    }
  }
);
/**
 * PATCH /api/users/phone
 * body: { phone }
 */
router.patch(
  "/phone",
  authRequired,
  [
    body("phone")
      .trim()
      .notEmpty()
      .withMessage("Phone is required")
      .matches(/^\+?[0-9]{8,15}$/)
      .withMessage("Phone must be 8-15 digits, optional leading +"),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
      const user = await User.findById(req.userId);
      if (!user) return res.status(404).json({ message: "User not found" });

      const phone = String(req.body.phone).trim();

      user.phone = phone;
      await user.save();

      return res.json({
        message: "Phone updated successfully",
        user: { id: user._id, name: user.name, email: user.email, phone: user.phone },
      });
    } catch (err) {
      return res.status(500).json({ message: err.message });
    }
  }
);

/**
 * POST /api/users/email-change/verify
 * body: { otp }
 *
 * - check otp hash + expire + attempts
 * - nếu ok: user.email = pendingEmail, clear otp fields
 */
router.post(
  "/email-change/verify",
  authRequired,
  [body("otp").matches(/^\d{6}$/).withMessage("OTP must be 6 digits")],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
      const user = await User.findById(req.userId);
      if (!user) return res.status(404).json({ message: "User not found" });

      if (!user.pendingEmail || !user.emailOtpHash || !user.emailOtpExpiresAt) {
        return res.status(400).json({ message: "No pending email change request" });
      }

      if (user.emailOtpExpiresAt.getTime() < Date.now()) {
        return res.status(400).json({ message: "OTP expired. Please request a new one." });
      }

      // ✅ giới hạn sai 5 lần
      user.emailOtpAttempts = Number(user.emailOtpAttempts || 0) + 1;
      if (user.emailOtpAttempts > 5) {
        // clear để bắt request lại
        user.pendingEmail = undefined;
        user.emailOtpHash = undefined;
        user.emailOtpExpiresAt = undefined;
        user.emailOtpAttempts = 0;
        await user.save();

        return res.status(429).json({ message: "Too many attempts. Please request a new OTP." });
      }

      const ok = hashOtp(req.body.otp) === user.emailOtpHash;
      if (!ok) {
        await user.save();
        return res.status(400).json({ message: "OTP is incorrect" });
      }

      // ✅ update email
      user.email = user.pendingEmail;

      // clear otp
      user.pendingEmail = undefined;
      user.emailOtpHash = undefined;
      user.emailOtpExpiresAt = undefined;
      user.emailOtpAttempts = 0;

      await user.save();

      return res.json({
        message: "Email updated successfully",
        user: { id: user._id, name: user.name, email: user.email, phone: user.phone },

      });
    } catch (err) {
      if (err?.code === 11000) return res.status(409).json({ message: "Email already exists" });
      return res.status(500).json({ message: err.message });
    }
  }
);

module.exports = router;
