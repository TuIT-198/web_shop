const express = require("express");
const router = express.Router();
const { authTokenMiddleWare } = require("../middleware/authMiddleware");
const PaymentController = require("../controllers/PaymentController");

// ==================== VNPay ====================
// Tạo link thanh toán VNPay
router.post('/vnpay/create-url', authTokenMiddleWare, PaymentController.vnpayCreateUrl);

// VNPay redirect về sau khi thanh toán 
router.get('/vnpay/vnpay-return', PaymentController.vnpayReturn);


module.exports = router;