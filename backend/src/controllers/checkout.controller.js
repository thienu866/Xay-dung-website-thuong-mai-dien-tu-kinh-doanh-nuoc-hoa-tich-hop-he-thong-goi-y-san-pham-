const Cart = require("../models/Cart");
const Order = require("../models/Order");
const User = require("../models/User");

exports.checkout = async (req, res) => {
  try {
    const userId = req.userId;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    // 1) lấy cart của user
    const cart = await Cart.findOne({ userId });
    const items = cart?.items || [];

    if (!items.length) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    // 2) tính total
    const totalQty = items.reduce((sum, x) => sum + (Number(x.qty) || 1), 0);
    const itemsTotal = items.reduce(
      (sum, x) => sum + (Number(x.price) || 0) * (Number(x.qty) || 1),
      0
    );

    const shippingFee = req.body.deliveryOption === "nextday" ? 12 : 0;
    const totalPrice = itemsTotal + shippingFee;

    // 3) tạo order (snapshot billingAddress + delivery + payment)
    const order = await Order.create({
      userId,
      items,
      totalQty,
      totalPrice,
      status: "pending",
      billingAddress: {
        firstName: req.body.firstName,
        lastName: req.body.lastName,
        email: req.body.email,
        phone: req.body.phone,
        country: req.body.country,
        address1: req.body.address1,
        address2: req.body.address2,
        city: req.body.city,
        postcode: req.body.postcode,
      },
      deliveryOption: req.body.deliveryOption,
      paymentMethod: req.body.paymentMethod,
    });

    // 4) lưu info checkout vào tài khoản (User) để lần sau autofill
    // Bạn cần thêm field checkoutProfile vào User model (mục 5)
    await User.findByIdAndUpdate(userId, {
      checkoutProfile: {
        firstName: req.body.firstName,
        lastName: req.body.lastName,
        email: req.body.email,
        phone: req.body.phone,
        country: req.body.country,
        address1: req.body.address1,
        address2: req.body.address2,
        city: req.body.city,
        postcode: req.body.postcode,
        updatedAt: new Date(),
      },
    });

    // 5) clear cart
    cart.items = [];
    await cart.save();

    return res.status(201).json({ orderId: order._id });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Checkout failed" });
  }
};
