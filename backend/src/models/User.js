// backend/src/models/User.js
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: { type: String, trim: true, default: "" },

    passwordHash: {
      type: String,
      required: true,
    },

    // ✅ Phân quyền Quản trị viên (Admin Role)
    role: {
      type: String,
      enum: ["user", "admin"], // Chỉ nhận 2 giá trị này
      default: "user",         // Mặc định tài khoản đăng ký mới luôn là 'user'
    },

    // ✅ Email change OTP
    pendingEmail: { type: String, trim: true, lowercase: true },
    emailOtpHash: { type: String },
    emailOtpExpiresAt: { type: Date },
    emailOtpAttempts: { type: Number, default: 0 },
    emailOtpLastSentAt: { type: Date },

    scentProfile: {
    gender: { type: String, default: "" },
    occasion: { type: String, default: "" },
    longevity: { type: String, default: "" }
  },
  
    // ✅ Thông tin checkout (lưu để autofill)
    checkoutProfile: {
      firstName: {
        type: String,
        trim: true,
        minlength: 2,
        maxlength: 30,
      },
      lastName: {
        type: String,
        trim: true,
        minlength: 2,
        maxlength: 30,
      },
      email: {
        type: String,
        trim: true,
        lowercase: true,
        maxlength: 254,
      },
      phone: { type: String, trim: true, default: "" },
      country: {
        type: String,
        trim: true,
        minlength: 2,
        maxlength: 56,
      },
      address1: {
        type: String,
        trim: true,
        minlength: 5,
        maxlength: 100,
      },
      address2: {
        type: String,
        trim: true,
        maxlength: 100,
        default: "",
      },
      city: {
        type: String,
        trim: true,
        minlength: 2,
        maxlength: 60,
      },
      postcode: {
        type: String,
        trim: true,
        minlength: 3,
        maxlength: 12,
      },
      updatedAt: {
        type: Date,
        default: Date.now,
      },
    },
  },
  {
    timestamps: true, // createdAt, updatedAt cho user
  }
);

module.exports = mongoose.model("User", userSchema);