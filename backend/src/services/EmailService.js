const nodemailer = require('nodemailer')
const dotenv = require('dotenv');
dotenv.config()
var inlineBase64 = require('nodemailer-plugin-inline-base64');

const sendEmailCreateOrder = async (email, orderItems) => {
  let transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: {
      user: process.env.MAIL_ACCOUNT,
      pass: process.env.MAIL_PASSWORD,
    },
  });

  let listItem = '';
  orderItems.forEach((order) => {
    const imageTag = order.image 
      ? `<div style="margin-top: 8px;"><img src="${order.image}" alt="${order.name}" style="max-width: 120px; border-radius: 6px; border: 1px solid #eee;" /></div>`
      : '';

    listItem += `<div style="padding: 10px 0; border-bottom: 1px solid #eee;">
      <div>Bạn đã đặt sản phẩm <b>${order.name}</b> với số lượng: <b>${order.amount}</b> và giá là: <b>${order.price} VND</b></div>
      ${imageTag}
    </div>`;
  });

  await transporter.sendMail({
    from: process.env.MAIL_ACCOUNT,
    to: email,
    subject: "Bạn đã đặt hàng thành công tại Tuny Shop",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
        <h3 style="color: #9255FD;">Cảm ơn bạn đã mua sắm tại Tuny Shop!</h3>
        <p>Chi tiết đơn hàng của bạn:</p>
        ${listItem}
      </div>
    `,
  });
}

module.exports = {
  sendEmailCreateOrder
}