const mongoose = require("mongoose");

const CartItemSchema = new mongoose.Schema(
  {
    key: { type: String, required: true },      // "id|size"
    id: { type: String, required: true },       // product id (frontend)
    name: String,
    subtitle: String,
    image: String,
    size: String,
    price: Number,
    qty: { type: Number, default: 1 },
  },
  { _id: false }
);

const CartSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, unique: true, index: true },
    items: { type: [CartItemSchema], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Cart", CartSchema);
