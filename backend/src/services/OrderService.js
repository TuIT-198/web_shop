const {
  Order,
  OrderItem,
  ShippingAddress,
  Product,
  User,
} = require("../models");
const EmailService = require("../services/EmailService");
const { Op } = require("sequelize");
const sequelize = require("../config/db");

const formatOrder = (order) => {
  if (!order) return null;
  const json = order.toJSON();

  // Map OrderItems back to original frontend JSONB structure
  const orderItems = (json.OrderItems || []).map((item) => ({
    name: item.product?.name || "",
    image: item.product?.image || "",
    price: Number(item.unitPrice),
    amount: item.quantity,
    product: item.productId,
    discount: item.discount,
    countInstock: item.product?.countInStock || 0,
  }));

  // Map ShippingAddress back to original frontend JSONB structure
  const shippingAddress = json.ShippingAddress
    ? {
        fullName: json.ShippingAddress.recipientName,
        phone: json.ShippingAddress.phone,
        address: json.ShippingAddress.detailAddress,
        city: json.ShippingAddress.province,
      }
    : {};

  return {
    _id: json._id,
    orderItems,
    shippingAddress,
    paymentMethod:
      json.paymentMethod === "cod" ? "later_money" : json.paymentMethod,
    itemsPrice: Number(json.totalPrice) - Number(json.shippingPrice),
    shippingPrice: Number(json.shippingPrice),
    totalPrice: Number(json.totalPrice),
    user: json.userId,
    isPaid: json.paymentStatus === "paid" || json.status === "paid",
    paidAt: json.paidAt,
    isDelivered: json.status === "delivered",
    shippingMethod: json.shippingMethod || "FAST",
    deliveredAt: json.deliveredAt,
    status: json.status === "paid" ? "confirmed" : json.status, // Map 'paid' back to 'confirmed' for frontend UI mapping
    createdAt: json.createdAt,
    updatedAt: json.updatedAt,
  };
};

const createOrder = async (newOrder) => {
  const {
    orderItems,
    paymentMethod,
    itemsPrice,
    shippingPrice,
    totalPrice,
    fullName,
    shippingMethod,
    address,
    city,
    phone,
    user,
    isPaid,
    paidAt,
    email,
  } = newOrder;

  const t = await sequelize.transaction();
  try {
    // Validate required fields
    if (!user || !fullName || !address || !city || !phone || !email) {
      await t.rollback();
      return {
        status: "ERR",
        message:
          "Thiếu thông tin bắt buộc (người dùng, tên, địa chỉ, thành phố, sdt, email)",
      };
    }

    if (!orderItems || orderItems.length === 0) {
      await t.rollback();
      return {
        status: "ERR",
        message: "Giỏ hàng trống. Vui lòng thêm sản phẩm trước khi đặt hàng.",
      };
    }

    // Validate quantities
    const invalidItems = orderItems.filter(
      (item) =>
        !item.amount || item.amount < 1 || !Number.isInteger(item.amount),
    );
    if (invalidItems.length) {
      await t.rollback();
      return {
        status: "ERR",
        message:
          "Số lượng sản phẩm không hợp lệ. Vui lòng nhập số nguyên lớn hơn 0.",
      };
    }

    const isOnlinePayment = paymentMethod === "vnpay";
    const productIds = orderItems.map((item) => item.product);

    const productsData = await Product.findAll({
      where: { _id: productIds },
      transaction: t,
    });

    // Chuyển mảng sản phẩm thành Map để tìm kiếm nhanh trong memory (O(1))
    const productsMap = new Map(productsData.map((p) => [p._id.toString(), p]));
    const insufficientItems = [];

    // Kiểm tra tồn kho và cập nhật (trong memory + database)
    for (const orderItem of orderItems) {
      if (!orderItem.product || !orderItem.amount) {
        await t.rollback();
        return {
          status: "ERR",
          message: "Dữ liệu sản phẩm không hợp lệ. Vui lòng thử lại.",
        };
      }

      const product = productsMap.get(orderItem.product.toString());

      if (!product || product.countInStock < orderItem.amount) {
        insufficientItems.push({
          name: orderItem.name || product?.name || orderItem.product,
          currentStock: product ? product.countInStock : 0,
          requested: orderItem.amount,
        });
      } else if (!isOnlinePayment) {
        // COD: Trực tiếp trừ tồn kho của sản phẩm đã tìm thấy (không cần find lại)
        await product.update(
          {
            countInStock: product.countInStock - orderItem.amount,
            selled: (product.selled || 0) + orderItem.amount,
          },
          { transaction: t },
        );
      }
    }

    if (insufficientItems.length) {
      await t.rollback();
      const details = insufficientItems
        .map((item) => {
          if (item.currentStock === 0) {
            return `"${item.name}" đã hết hàng`;
          }
          return `"${item.name}" chỉ còn ${item.currentStock} sản phẩm (bạn đặt ${item.requested})`;
        })
        .join(", ");
      return {
        status: "ERR",
        message: `Không thể đặt hàng: ${details}`,
      };
    }

    // Tạo Order
    const createdOrder = await Order.create(
      {
        userId: user,
        status: isPaid ? "paid" : "pending",
        totalPrice: Number(totalPrice),
        paymentMethod: paymentMethod === "later_money" ? "cod" : paymentMethod,
        paymentStatus: isPaid ? "paid" : "unpaid",
        shippingMethod: shippingMethod || "FAST",
        shippingPrice: Number(shippingPrice),
        paidAt: isPaid ? paidAt || new Date() : null,
      },
      { transaction: t },
    );

    const orderItemsData = orderItems.map((item) => ({
      orderId: createdOrder._id,
      productId: item.product,
      quantity: item.amount,
      unitPrice: Number(item.price),
      discount: item.discount || 0,
    }));

    await OrderItem.bulkCreate(orderItemsData, { transaction: t });

    // Tạo địa chỉ giao hàng
    await ShippingAddress.create(
      {
        orderId: createdOrder._id,
        recipientName: fullName,
        phone: phone,
        province: city,
        detailAddress: address,
      },
      { transaction: t },
    );

    await t.commit();

    if (createdOrder) {
      if (!isOnlinePayment) {
        if (email && email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
          EmailService.sendEmailCreateOrder(email, orderItems).catch(
            (emailErr) => {
              console.error(
                "Email send failed in background (non-fatal):",
                emailErr.message,
              );
            },
          );
        }
      }
      return {
        status: "OK",
        message: "SUCCESS",
        data: {
          orderId: createdOrder._id,
          totalPrice: createdOrder.totalPrice,
        },
      };
    }
  } catch (e) {
    await t.rollback();
    throw e;
  }
};

const finalizeOrderAfterPayment = async (orderId) => {
  const t = await sequelize.transaction();
  try {
    const order = await Order.findByPk(orderId, {
      include: [
        { model: OrderItem, include: [{ model: Product, as: "product" }] },
        { model: User, as: "user" },
      ],
      transaction: t,
    });

    if (!order) {
      await t.rollback();
      return { status: "ERR", message: "Order not found" };
    }

    if (order.paymentStatus === "paid") {
      await t.rollback();
      return { status: "OK", message: "Order already paid" };
    }

    const insufficientItems = [];
    for (const item of order.OrderItems) {
      const productData = await Product.findOne({
        where: {
          _id: item.productId,
          countInStock: { [Op.gte]: item.quantity },
        },
        transaction: t,
      });
      if (!productData) {
        insufficientItems.push({
          productId: item.productId,
          quantity: item.quantity,
        });
      }
    }

    if (insufficientItems.length > 0) {
      await t.rollback();
      return {
        status: "ERR",
        message: `Các sản phẩm sau hết hàng: ${insufficientItems.map((i) => i.productId).join(", ")}. Vui lòng liên hệ hỗ trợ để hoàn tiền.`,
        data: { insufficientItems },
      };
    }

    for (const item of order.OrderItems) {
      const productData = await Product.findByPk(item.productId, {
        transaction: t,
      });

      if (productData) {
        await productData.update(
          {
            countInStock: productData.countInStock - item.quantity,
            selled: (productData.selled || 0) + item.quantity,
          },
          { transaction: t },
        );
      }
    }

    await order.update(
      {
        paymentStatus: "paid",
        status: "pending",
        paidAt: new Date(),
      },
      { transaction: t },
    );

    await t.commit();
    console.log(`Order ${orderId} marked as paid.`);

    // Gửi email (ngoài transaction)
    const userEmail = order.user && order.user.email;
    if (userEmail) {
      const emailItems = order.OrderItems.map((i) => ({
        name: i.product ? i.product.name : i.productId,
        image: i.product ? i.product.image : "",
        price: i.unitPrice,
        amount: i.quantity,
      }));
      try {
        EmailService.sendEmailCreateOrder(userEmail, emailItems).catch((emailErr) => {
          console.error(
            "Failed to send email on finalize in background:",
            emailErr.message,
          );
        });
      } catch (err) {
        console.error(
          "Failed to send email on finalize (non-fatal):",
          err.message,
        );
      }
    }

    return {
      status: "OK",
      message: "Order finalized successfully",
      data: { orderId: order._id, totalPrice: order.totalPrice },
    };
  } catch (error) {
    await t.rollback();
    console.error("Error finalizing order:", error);
    return { status: "ERR", message: error.message };
  }
};

const getAllOrderDetails = async (id) => {
  try {
    const orders = await Order.findAll({
      where: { userId: id },
      include: [
        { model: OrderItem, include: ["product"] },
        { model: ShippingAddress },
      ],
      order: [
        ["createdAt", "DESC"],
        ["updatedAt", "DESC"],
      ],
    });

    const formattedOrders = (orders || []).map((order) => formatOrder(order));

    return {
      status: "OK",
      message: "SUCCESS",
      data: formattedOrders,
    };
  } catch (e) {
    throw e;
  }
};

const getOrderDetails = async (id) => {
  try {
    const order = await Order.findByPk(id, {
      include: [
        { model: OrderItem, include: ["product"] },
        { model: ShippingAddress },
      ],
    });
    if (order === null) {
      return {
        status: "ERR",
        message: "Đơn hàng không tồn tại",
      };
    }

    return {
      status: "OK",
      message: "SUCCESS",
      data: formatOrder(order),
    };
  } catch (e) {
    throw e;
  }
};

const cancelOrderDetails = async (id, data) => {
  const t = await sequelize.transaction();
  try {
    for (const orderItem of data) {
      const productData = await Product.findOne({
        where: {
          _id: orderItem.product,
          selled: { [Op.gte]: orderItem.amount },
        },
        transaction: t,
      });
      if (productData) {
        await productData.update(
          {
            countInStock: productData.countInStock + orderItem.amount,
            selled: productData.selled - orderItem.amount,
          },
          { transaction: t },
        );
      } else {
        await t.rollback();
        return {
          status: "ERR",
          message: `Sản phẩm với id: ${orderItem.product} không thể hoàn kho`,
        };
      }
    }

    const order = await Order.findByPk(id, { transaction: t });
    if (!order) {
      await t.rollback();
      return {
        status: "ERR",
        message: "Đơn hàng không tồn tại",
      };
    }

    if (order.status === "cancelled") {
      await t.rollback();
      return {
        status: "ERR",
        message: "Đơn hàng đã bị hủy trước đó",
      };
    }
    if (
      order.status === "delivered" ||
      order.status === "shipping" ||
      order.status === "paid" ||
      order.paymentStatus === "paid"
    ) {
      await t.rollback();
      return {
        status: "ERR",
        message: "Đơn hàng đã được giao hoặc đã thanh toán, không thể hủy",
      };
    }

    await order.update(
      {
        status: "cancelled",
      },
      { transaction: t },
    );

    await t.commit();
    return {
      status: "OK",
      message: "SUCCESS",
    };
  } catch (e) {
    await t.rollback();
    throw e;
  }
};

const cancelOrderAfterPaymentFailure = async (orderId) => {
  try {
    await Order.update(
      {
        status: "cancelled",
        paymentStatus: "unpaid",
      },
      {
        where: { _id: orderId },
      },
    );
  } catch (error) {
    console.error("Error in cancelOrderAfterPaymentFailure:", error);
    throw error;
  }
};

const getAllOrder = async () => {
  try {
    const allOrder = await Order.findAll({
      include: [
        { model: OrderItem, include: ["product"] },
        { model: ShippingAddress },
      ],
      order: [
        ["createdAt", "DESC"],
        ["updatedAt", "DESC"],
      ],
    });
    const formattedOrders = allOrder.map((order) => formatOrder(order));
    return {
      status: "OK",
      message: "SUCCESS",
      data: formattedOrders,
    };
  } catch (e) {
    throw e;
  }
};

const updateOrderStatus = async (orderId, status) => {
  try {
    const order = await Order.findByPk(orderId);
    if (!order) {
      return {
        status: "ERR",
        message: "Đơn hàng không tồn tại",
      };
    }

    let dbStatus = status;
    if (status === "confirmed") {
      dbStatus = "paid";
    }

    await order.update({ status: dbStatus });

    const updatedOrder = await Order.findByPk(orderId, {
      include: [
        { model: OrderItem, include: ["product"] },
        { model: ShippingAddress },
      ],
    });

    return {
      status: "OK",
      message: "SUCCESS",
      data: formatOrder(updatedOrder),
    };
  } catch (e) {
    throw e;
  }
};

module.exports = {
  createOrder,
  finalizeOrderAfterPayment,
  getAllOrderDetails,
  getOrderDetails,
  cancelOrderDetails,
  getAllOrder,
  updateOrderStatus,
  cancelOrderAfterPaymentFailure,
};
