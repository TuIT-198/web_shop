const { createVNPayUrl, verifyVNPayReturn } = require('../utils/VNPayHelper');
const OrderService = require('../services/OrderService');

// ==================== VNPAY ====================

/**
 * POST /api/payment/vnpay/create-url
 * Body: { orderId, amount }
 * Tạo URL thanh toán VNPay và redirect frontend đến đó
 */
const vnpayCreateUrl = async (req, res) => {
    try {
        const { orderId, amount, bankCode } = req.body;
        if (!orderId || !amount) {
            return res.status(400).json({ status: 'ERR', message: 'Thiếu orderId hoặc amount' });
        }
        const paymentUrl = createVNPayUrl(req, orderId, Number(amount), bankCode);
        return res.status(200).json({ status: 'OK', data: { paymentUrl } });
    } catch (e) {
        console.error('VNPay create URL error:', e);
        return res.status(500).json({ status: 'ERR', message: e.message });
    }
};

/**
 * GET /api/payment/vnpay/vnpay-return  (VNPay redirect về sau thanh toán)
 * VNPay gắn các query params vào URL này
 */
const vnpayReturn = async (req, res) => {
    try {
        const vnp_Params = { ...req.query };
        const { isSuccess, orderId } = verifyVNPayReturn(vnp_Params);

        // Định nghĩa URL gốc của Frontend. Có thể lấy từ biến môi trường hoặc gõ cứng.
        const frontendBaseUrl = process.env.FRONTEND_URL || 'http://localhost:3000';

        if (isSuccess && orderId) {
            // Trường hợp thanh toán thành công
            const result = await OrderService.finalizeOrderAfterPayment(orderId);
            
            // Luôn redirect thẳng về trang my-order
            return res.redirect(`${frontendBaseUrl}/my-order`);
        } else {
            // Trường hợp người dùng hủy thanh toán hoặc có lỗi
            if (orderId) {
                // Cập nhật trạng thái đơn hàng thành failed và unpaid
                await Order.updateOne(
                    { _id: orderId },
                    { 
                        status: 'failed', 
                        paymentStatus: 'unpaid' 
                    }
                );
            }
            // Hủy xong vẫn redirect về trang my-order
            return res.redirect(`${frontendBaseUrl}/my-order`);
        }
    } catch (e) {
        console.error('VNPay return error:', e);
        const frontendBaseUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
        return res.redirect(`${frontendBaseUrl}/my-order`);
    }
};

module.exports = {
    vnpayCreateUrl,
    vnpayReturn
};
