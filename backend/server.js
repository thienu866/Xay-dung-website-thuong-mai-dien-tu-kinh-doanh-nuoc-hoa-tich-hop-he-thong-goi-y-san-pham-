
require("dotenv").config();

const express = require("express");
const cors = require("cors");

// 1. Import Swagger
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

// ==========================================
// 2. CẤU HÌNH CORS CHO LOCAL + VERCEL
// ==========================================

const allowedOrigins = (
  process.env.CLIENT_ORIGIN || "http://localhost:5173"
)
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const isAllowedOrigin = (origin) => {
  if (!origin) return true;

  if (allowedOrigins.includes(origin)) return true;

  try {
    const { hostname, protocol } = new URL(origin);

    if (protocol !== "https:") return false;

    return (
      hostname === "thanh-thien-fragrance.vercel.app" ||
      /^thanh-thien-fragrance-[a-z0-9-]+-thien-9cf5\.vercel\.app$/.test(
        hostname
      )
    );
  } catch {
    return false;
  }
};

app.use(
  cors({
    origin: (origin, cb) => {
      if (isAllowedOrigin(origin)) return cb(null, true);

      return cb(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  })
);

// ==========================================
// 3. EXPRESS MIDDLEWARE
// ==========================================

app.use(express.json());

// ==========================================
// 4. SWAGGER API DOCUMENTATION
// ==========================================

const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Thanh Thiên Fragrance API",
      version: "1.0.0",
      description:
        "Tài liệu hệ thống API E-commerce tích hợp Trí tuệ nhân tạo (Vector Search).",
      contact: {
        name: "Nguyễn Lê Thanh Thiên",
      },
    },
    servers: [
      {
        url:
          process.env.RENDER_EXTERNAL_URL ||
          `http://localhost:${process.env.PORT || 5000}`,
        description: process.env.RENDER_EXTERNAL_URL
          ? "Production Server"
          : "Local Server",
      },
    ],
  },
  apis: ["./src/routes/*.js"],
};

const swaggerSpecs = swaggerJsDoc(swaggerOptions);

app.use(
  "/api-docs",
  swaggerUI.serve,
  swaggerUI.setup(swaggerSpecs)
);

// ==========================================
// 5. HEALTH CHECK
// ==========================================

app.get("/health", (req, res) => {
  res.json({ ok: true });
});

// ==========================================
// 6. API ROUTES
// ==========================================

app.use("/api/auth", authRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/checkout", checkoutRoutes);
app.use("/api/users", userRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/paypal", paypalRoutes);
app.use("/api/products", productRoutes);

// ==========================================
// 7. START SERVER
// ==========================================

const PORT = process.env.PORT || 5000;

connectDB(process.env.MONGO_URI).then(() => {
  app.listen(PORT, () => {
    console.log(`API running at http://localhost:${PORT}`);
    console.log(
      `Swagger API Docs running at http://localhost:${PORT}/api-docs`
    );
  });
});
