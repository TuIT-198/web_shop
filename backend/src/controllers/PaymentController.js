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

        const frontendBaseUrl = process.env.VNP_RETURN_URL.replace('/order/vnpay-return', '');

        if (isSuccess && orderId) {
            const result = await OrderService.finalizeOrderAfterPayment(orderId);
            if (result.status === 'OK') {
                return res.redirect(`${frontendBaseUrl}/order/vnpay-return?status=success&orderId=${orderId}`);
            } else {
                return res.redirect(`${frontendBaseUrl}/order/vnpay-return?status=fail&message=${encodeURIComponent(result.message)}&orderId=${orderId}`);
            }
        } else {
            // Thanh toán thất bại hoặc chữ ký không hợp lệ
            if (orderId) {
                // Cập nhật đơn hàng sang trạng thái failed
                const { Order } = require('../models');
                await Order.update({ status: 'payment_failed' }, { where: { _id: orderId } });
            }
            return res.redirect(`${frontendBaseUrl}/order/vnpay-return?status=fail&orderId=${orderId || ''}`);
        }
    } catch (e) {
        console.error('VNPay return error:', e);
        const frontendBaseUrl = process.env.VNP_RETURN_URL.replace('/order/vnpay-return', '');
        return res.redirect(`${frontendBaseUrl}/order/vnpay-return?status=error`);
    }
};

module.exports = {
    vnpayCreateUrl,
    vnpayReturn
};
