const express = require("express");
const router = express.Router();
const Product = require("../models/Product");
const { authRequired, isAdmin } = require("../middleware/auth.middleware");

// Import thư viện AI của Google
const { CohereClient } = require("cohere-ai");
// Khởi tạo AI với API Key từ file .env
const cohere = new CohereClient({
  token: process.env.COHERE_API_KEY,
});

// 1. API: ĐƯA DỮ LIỆU TỪ FILE LÊN MONGODB
router.get("/seed", async (req, res) => {
  try {
    const { ALL_PRODUCTS } = require("../knowledge/products");
    await Product.deleteMany({});
    await Product.insertMany(ALL_PRODUCTS);
    res.json({ message: "Đã đưa toàn bộ dữ liệu sản phẩm lên MongoDB thành công!" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 2. API: LẤY DANH SÁCH & GỢI Ý SẢN PHẨM (Scoring System)
/**
 * @swagger
 * /api/products:
 *   get:
 *     summary: Lấy danh sách sản phẩm và gợi ý
 *     tags: [Products]
 *     parameters:
 *       - in: query
 *         name: gender
 *         schema:
 *           type: string
 *         description: Giới tính (Nam/Nữ)
 *       - in: query
 *         name: longevity
 *         schema:
 *           type: string
 *         description: Độ lưu hương
 *       - in: query
 *         name: occasion
 *         schema:
 *           type: string
 *         description: Hoàn cảnh (Dạ tiệc, Hẹn hò...)
 *     responses:
 *       200:
 *         description: Trả về danh sách sản phẩm đã được chấm điểm (Scoring System)
 */
router.get("/", async (req, res) => {
  try {
    const { gender, longevity, occasion } = req.query;

    if (!gender && !longevity && !occasion) {
      const products = await Product.find({});
      return res.json({ items: products });
    }

    const allProducts = await Product.find({});
    
    const scoredProducts = allProducts.map(product => {
      let score = 0;
      let maxScore = 0;

      if (gender) {
        maxScore += 40;
        if (product.gender === gender) score += 40;
      }
      
      if (occasion) {
        maxScore += 40;
        if (product.occasions && product.occasions.includes(occasion)) score += 40;
      }
      
      if (longevity) {
        maxScore += 20;
        if (product.longevity === longevity) score += 20;
      }

      const matchPercentage = maxScore === 0 ? 0 : Math.round((score / maxScore) * 100);

      return {
        ...product.toObject(),
        matchScore: score,
        matchPercentage: matchPercentage 
      };
    });

    const recommendations = scoredProducts
      .filter(p => p.matchPercentage > 0)
      .sort((a, b) => b.matchPercentage - a.matchPercentage);

    res.json({ items: recommendations.slice(0, 10) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// TÍNH NĂNG AI: VECTOR EMBEDDING (PHẢI ĐẶT TRƯỚC /:id)
// ==========================================
// ==========================================
// TÍNH NĂNG AI: VECTOR EMBEDDING
// ==========================================
/**
 * @swagger
 * /api/products/generate-embeddings:
 *   get:
 *     summary: Khởi tạo Vector Embedding cho sản phẩm
 *     tags: [AI & Products]
 *     description: Tự động quét các sản phẩm chưa có Vector, gọi Cohere API để tạo mảng số 1024 chiều và lưu vào MongoDB.
 *     responses:
 *       200:
 *         description: Trạng thái tạo vector thành công
 *       500:
 *         description: Lỗi kết nối AI hoặc Database
 */
router.get("/generate-embeddings", async (req, res) => {
  try {
    const apiKey = process.env.COHERE_API_KEY;
    console.log("Đang kết nối Cohere AI với Key:", apiKey ? apiKey.substring(0, 5) + "..." : "CHƯA CÓ KEY");

    const products = await Product.find({ embedding: { $exists: false } });
    
    if (products.length === 0) {
      return res.json({ message: "Toàn bộ sản phẩm đã có Vector!" });
    }

    let count = 0;
    for (const product of products) {
      const textToEmbed = `Nước hoa ${product.name}. Dành cho ${product.gender}. Thích hợp cho hoàn cảnh: ${product.occasions ? product.occasions.join(", ") : ""}. Độ lưu hương: ${product.longevity}.`;
      
      console.log(`Đang phân tích: ${product.name}...`);
      
      // Gọi Cohere AI (Sử dụng model đa ngôn ngữ tối ưu cho Tiếng Việt)
      const response = await cohere.embed({
        texts: [textToEmbed],
        model: "embed-multilingual-v3.0",
        inputType: "search_document"
      });
      
      // Lấy mảng Vector và lưu vào DB
      product.embedding = response.embeddings[0]; 
      await product.save();
      count++;
    }

    console.log(`Hoàn tất tạo vector cho ${count} sản phẩm!`);
    res.json({ message: `Đã dùng Cohere AI tạo Vector thành công cho ${count} sản phẩm!` });
  } catch (error) {
    console.error("Lỗi AI chi tiết:", error);
    res.status(500).json({ error: error.message });
  }
});
/**
 * TÌM KIẾM NGỮ NGHĨA (SEMANTIC SEARCH) VỚI COHERE & MONGODB ATLAS
 * Endpoint: /api/products/semantic-search?q=câu_tìm_kiếm
 */
/**
 * @swagger
 * /api/products/semantic-search:
 *   get:
 *     summary: Tìm kiếm nước hoa bằng AI (Semantic Search)
 *     tags: [AI & Products]
 *     description: Sử dụng Cohere AI và MongoDB Vector Search để tìm kiếm sản phẩm theo ngữ nghĩa tự nhiên.
 *     parameters:
 *       - in: query
 *         name: q
 *         schema:
 *           type: string
 *         required: true
 *         description: Câu tìm kiếm (VD "Tôi cần mùi hương đi tiệc cho nam")
 *     responses:
 *       200:
 *         description: Trả về danh sách sản phẩm khớp nhất kèm độ tương đồng (score)
 *       400:
 *         description: Thiếu từ khóa tìm kiếm
 */
router.get("/semantic-search", async (req, res) => {
  try {
    const queryText = req.query.q;
    if (!queryText) {
      return res.status(400).json({ message: "Vui lòng nhập nội dung tìm kiếm" });
    }

    // 1. Dùng Cohere AI biến câu gõ của khách thành Vector
    const response = await cohere.embed({
      texts: [queryText],
      model: "embed-multilingual-v3.0",
      inputType: "search_query" // Loại input chuyên dùng để tìm kiếm
    });
    
    const queryVector = response.embeddings[0];
    console.log("Chiều dài Vector tìm kiếm:", queryVector.length);

    // 2. Gọi lệnh $vectorSearch của MongoDB để tìm sản phẩm giống nhất
    const results = await Product.aggregate([
      {
        $vectorSearch: {
          index: "vector_index", // Tên Index bạn vừa đặt trên Atlas
          path: "embedding",     // Trường chứa Vector trong Database
          queryVector: queryVector,
          numCandidates: 100,     // Số lượng sản phẩm quét qua
          limit: 5               // Trả về tối đa 5 kết quả tốt nhất
        }
      },
      {
        // 3. Thêm điểm số tương đồng (Score) vào kết quả để trả về
        $project: {
          embedding: 0, // Ẩn dãy số dài loằng ngoằng đi cho nhẹ web
          score: { $meta: "vectorSearchScore" }
        }
      }
    ]);

    res.json({ items: results });
  } catch (error) {
    console.error("Lỗi Semantic Search:", error);
    res.status(500).json({ error: error.message });
  }
});
// 3. API: LẤY CHI TIẾT 1 SẢN PHẨM
router.get("/:id", async (req, res) => {
  try {
    const product = await Product.findOne({ id: req.params.id });
    if (!product) return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ==========================================
// CÁC API DÀNH RIÊNG CHO QUẢN TRỊ VIÊN (ADMIN)
// ==========================================

// 4. API: THÊM SẢN PHẨM MỚI (Chỉ Admin)
router.post("/", authRequired, isAdmin, async (req, res) => {
  try {
    const newProduct = new Product(req.body);
    const savedProduct = await newProduct.save();
    res.status(201).json(savedProduct);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: "Mã sản phẩm (ID) này đã tồn tại!" });
    }
    res.status(500).json({ error: error.message });
  }
});

// 5. API: XÓA SẢN PHẨM (Chỉ Admin)
router.delete("/:id", authRequired, isAdmin, async (req, res) => {
  try {
    const deletedProduct = await Product.findOneAndDelete({ id: req.params.id });
    
    if (!deletedProduct) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm để xóa" });
    }
    
    res.json({ message: "Đã xóa sản phẩm thành công!" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;