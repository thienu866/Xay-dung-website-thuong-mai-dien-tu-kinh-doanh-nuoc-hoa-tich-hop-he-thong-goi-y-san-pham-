const express = require("express");
const router = express.Router();

const { authRequired } = require("../middleware/auth.middleware");
const Cart = require("../models/Cart");
const Order = require("../models/Order");
const User = require("../models/User"); // dùng để kiểm tra quyền admin nếu Order không populate

const VALID_STATUSES = [
  "pending",
  "processing",
  "shipping",
  "delivered",
  "cancelled",
];

// Helper kiểm tra admin đơn giản (nếu đã có middleware adminOnly thì thay thế)
async function adminRequired(req, res, next) {
  try {
    const user = await User.findById(req.userId).select("role isAdmin").lean();
    const isAdmin = user?.role === "admin" || user?.isAdmin === true;
    if (!isAdmin) {
      return res.status(403).json({ message: "Admin access required" });
    }
    return next();
  } catch (err) {
    return res.status(500).json({ message: "Authorization check failed" });
  }
}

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
      shippingAddress: req.body?.shippingAddress || {},
    });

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

// GET /api/orders : lịch sử đơn hàng của người dùng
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

// GET /api/orders/admin/all : danh sách toàn bộ đơn hàng cho Admin
router.get("/admin/all", authRequired, adminRequired, async (req, res) => {
  try {
    const { status } = req.query;
    const filter = status && status !== "all" ? { status } : {};

    const orders = await Order.find(filter)
      .populate("userId", "name email phone")
      .sort({ createdAt: -1 })
      .lean();

    return res.json({ orders });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to load admin orders" });
  }
});

// PATCH /api/orders/admin/:id/status : cập nhật trạng thái đơn hàng
router.patch("/admin/:id/status", authRequired, adminRequired, async (req, res) => {
  try {
    const { status } = req.body;
    if (!VALID_STATUSES.includes(status)) {
      return res.status(400).json({ message: "Invalid order status" });
    }

    const updated = await Order.findByIdAndUpdate(
      req.params.id,
      { $set: { status } },
      { new: true }
    ).lean();

    if (!updated) {
      return res.status(404).json({ message: "Order not found" });
    }

    return res.json({ message: "Status updated", order: updated });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to update status" });
  }
});

// DELETE /api/orders/admin/:id : xóa đơn hàng
router.delete("/admin/:id", authRequired, adminRequired, async (req, res) => {
  try {
    const deleted = await Order.findByIdAndDelete(req.params.id).lean();
    if (!deleted) {
      return res.status(404).json({ message: "Order not found" });
    }
    return res.json({ message: "Order deleted" });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Failed to delete order" });
  }
});

module.exports = router;