const express = require("express");
const router = express.Router();

const { authRequired } = require("../middleware/auth.middleware");
const Cart = require("../models/Cart");
const Order = require("../models/Order");

// POST /api/orders/checkout
router.post("/checkout", authRequired, async (req, res) => {
  try {
    const cart = await Cart.findOne({ userId: req.userId }).lean();
    const items = cart?.items || [];

    if (!items.length) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    const totalQty = items.reduce((s, x) => s + (Number(x.qty) || 0), 0);
    const totalPrice = items.reduce(
      (s, x) => s + (Number(x.qty) || 0) * (Number(x.price) || 0),
      0
    );

    const order = await Order.create({
      userId: req.userId,
      items,
      totalQty,
      totalPrice,
      status: "pending",
    });

    // ✅ clear cart sau khi checkout
    await Cart.findOneAndUpdate(
      { userId: req.userId },
      { $set: { items: [] } },
      { new: true }
    );

    return res.json({
      message: "Checkout success",
      orderId: order._id,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Checkout failed" });
  }
});

// (tuỳ chọn) GET /api/orders : lấy lịch sử đơn hàng
router.get("/", authRequired, async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .lean();
    return res.json({ orders });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to load orders" });
  }
});

module.exports = router;
