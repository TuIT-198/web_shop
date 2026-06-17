const express = require("express");
const router = express.Router();
const { authTokenMiddleWare } = require("../middleware/authMiddleware");
const PaymentController = require("../controllers/PaymentController");

// ==================== VNPay ====================
// Tạo link thanh toán VNPay (yêu cầu đăng nhập)
router.post('/vnpay/create-url', authTokenMiddleWare, PaymentController.vnpayCreateUrl);

// VNPay redirect về sau khi thanh toán (không cần auth - VNPay gọi trực tiếp)
router.get('/vnpay/vnpay-return', PaymentController.vnpayReturn);


module.exports = router;