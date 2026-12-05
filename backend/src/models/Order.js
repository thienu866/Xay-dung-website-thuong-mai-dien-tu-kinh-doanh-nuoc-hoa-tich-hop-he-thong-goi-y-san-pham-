const mongoose = require("mongoose");

const OrderItemSchema = new mongoose.Schema(
  {
    key: { type: String, required: true },
    id: { type: String, required: true },
    name: String,
    subtitle: String,
    image: String,
    size: String,
    price: Number,
    qty: { type: Number, default: 1 },
  },
  { _id: false }
);

const OrderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      index: true,
      required: true,
    },

    items: {
      type: [OrderItemSchema],
      default: [],
    },

    totalQty: {
      type: Number,
      default: 0,
    },

    totalPrice: {
      type: Number,
      default: 0,
    },

    status: {
      type: String,
      default: "pending", // pending / paid / shipped ...
    },

    // ✅ Thông tin thanh toán
    billingAddress: {
      firstName: {
        type: String,
        trim: true,
        minlength: 2,
        maxlength: 30,
        required: true,
      },
      lastName: {
        type: String,
        trim: true,
        minlength: 2,
        maxlength: 30,
        required: true,
      },
      email: {
        type: String,
        trim: true,
        lowercase: true,
        maxlength: 254,
        required: true,
      },
      phone: {
        type: String,
        trim: true,
        minlength: 8,
        maxlength: 15,
        required: true,
      },
      country: {
        type: String,
        trim: true,
        minlength: 2,
        maxlength: 56,
        required: true,
      },
      address1: {
        type: String,
        trim: true,
        minlength: 5,
        maxlength: 100,
        required: true,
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
        required: true,
      },
      postcode: {
        type: String,
        trim: true,
        minlength: 3,
        maxlength: 12,
        required: true,
      },
    },

    // ✅ Tuỳ chọn giao hàng
    deliveryOption: {
      type: String,
      enum: ["standard", "nextday"],
      default: "standard",
    },

    // ✅ Phương thức thanh toán
    paymentMethod: {
      type: String,
      enum: ["card", "paypal"],
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Order", OrderSchema);
