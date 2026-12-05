const express = require("express");
const router = express.Router();

const { authRequired } = require("../middleware/auth.middleware");
const Cart = require("../models/Cart");

// GET /api/cart
router.get("/", authRequired, async (req, res) => {
  try {
    const cart = await Cart.findOne({ userId: req.userId }).lean();
    res.json({ items: cart?.items || [] });
  } catch (e) {
    res.status(500).json({ message: "Failed to load cart" });
  }
});

// PUT /api/cart
router.put("/", authRequired, async (req, res) => {
  try {
    const items = Array.isArray(req.body.items) ? req.body.items : [];

    const cart = await Cart.findOneAndUpdate(
      { userId: req.userId },
      { $set: { items } },
      { new: true, upsert: true }
    ).lean();

    res.json({ items: cart.items || [] });
  } catch (e) {
    res.status(500).json({ message: "Failed to save cart" });
  }
});

module.exports = router;
