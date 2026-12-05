const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true }, // Mã sản phẩm dạng chuỗi (ví dụ: le-beau-le-parfum)
    name: { type: String, required: true },
    subtitle: String,
    image: String,
    bg: String,
    sizes: [String], // Mảng dung tích
    prices: Object,  // Lưu dạng Object {"75ml": 120, "125ml": 160}
    gender: String,
    longevity: String,
    occasions: [String], // Mảng các dịp sử dụng
    embedding: { 
    type: [Number] 
  }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);