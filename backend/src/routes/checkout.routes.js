const router = require("express").Router();
// 1. Đổi cách import thành destructuring (thêm ngoặc nhọn để lấy đúng hàm authRequired)
const { authRequired } = require("../middleware/auth.middleware"); 
const validate = require("../middleware/validate.middleware");
const checkoutSchema = require("../validators/checkout.schema");
const { checkout } = require("../controllers/checkout.controller");

// 2. Thay chữ 'auth' thành 'authRequired'
router.post("/", authRequired, validate(checkoutSchema), checkout);

module.exports = router;