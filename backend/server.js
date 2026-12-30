require("dotenv").config();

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

const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, cb) => {
      // Cho phép request không có origin (Postman, health check, curl)
      if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
      return cb(new Error(`CORS blocked for origin: ${origin}`));
    },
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
        url: process.env.RENDER_EXTERNAL_URL || `http://localhost:${process.env.PORT || 5000}`,
        description: process.env.RENDER_EXTERNAL_URL ? "Production Server" : "Local Server",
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