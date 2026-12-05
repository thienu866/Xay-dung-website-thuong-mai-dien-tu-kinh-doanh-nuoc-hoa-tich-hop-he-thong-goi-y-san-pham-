require("dotenv").config({ override: true });

const express = require("express");
const cors = require("cors");

// ✅ 1. Import thư viện Swagger
const swaggerUI = require("swagger-ui-express");
const swaggerJsDoc = require("swagger-jsdoc");

const connectDB = require("./src/config/db");
const authRoutes = require("./src/routes/auth.routes");
const cartRoutes = require("./src/routes/cart.routes"); 
const orderRoutes = require("./src/routes/order.routes");
const checkoutRoutes = require("./src/routes/checkout.routes");
const userRoutes = require("./src/routes/user.routes");
const chatRoutes = require("./src/routes/chat.routes");
const paypalRoutes = require("./src/routes/paypal.routes");
const productRoutes = require("./src/routes/product.routes");

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN,
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  })
);

app.use(express.json());

// ==========================================
// ✅ 2. CẤU HÌNH SWAGGER API DOCUMENTATION
// ==========================================
const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Thanh Thiên Fragrance API",
      version: "1.0.0",
      description: "Tài liệu hệ thống API E-commerce tích hợp Trí tuệ nhân tạo (Vector Search).",
      contact: {
        name: "Nguyễn Lê Thanh Thiên",
      },
    },
    servers: [
      {
        url: `http://localhost:${process.env.PORT || 5000}`,
        description: "Local Server",
      },
    ],
  },
  // Đường dẫn trỏ tới các file routes để tự động quét comment tài liệu
  apis: ["./src/routes/*.js"], 
};

const swaggerSpecs = swaggerJsDoc(swaggerOptions);

// Kích hoạt đường dẫn xem tài liệu
app.use("/api-docs", swaggerUI.serve, swaggerUI.setup(swaggerSpecs));
// ==========================================

app.get("/health", (req, res) => res.json({ ok: true }));

app.use("/api/auth", authRoutes);
app.use("/api/cart", cartRoutes); 
app.use("/api/orders", orderRoutes);
app.use("/api/checkout", checkoutRoutes);
app.use("/api/users", userRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/paypal", paypalRoutes);
app.use("/api/products", productRoutes);

const PORT = process.env.PORT || 5000;

connectDB(process.env.MONGO_URI).then(() => {
  app.listen(PORT, () => {
    console.log(`✅ API running at http://localhost:${PORT}`);
    console.log(`📖 Swagger API Docs running at http://localhost:${PORT}/api-docs`); // Thêm thông báo
  });
});