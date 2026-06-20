const axios = require('axios');
const dotenv = require('dotenv');
dotenv.config();

const sendEmailCreateOrder = async (email, orderItems) => {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("RESEND_API_KEY is not defined in environment variables. Email will not be sent.");
    return;
  }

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

  // Note: Resend Free Tier sandbox requires the "from" address to be onboarding@resend.dev
  // and can only send to the email address registered with the Resend account unless a custom domain is verified.
  const senderEmail = process.env.SENDER_EMAIL || "onboarding@resend.dev";

  try {
    const response = await axios.post(
      'https://api.resend.com/emails',
      {
        from: senderEmail,
        to: [email],
        subject: "Bạn đã đặt hàng thành công tại Tuny Shop",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
            <h3 style="color: #9255FD;">Cảm ơn bạn đã mua sắm tại Tuny Shop!</h3>
            <p>Chi tiết đơn hàng của bạn:</p>
            ${listItem}
          </div>
        `,
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
      }
    );
    console.log("Email sent successfully via Resend:", response.data);
    return response.data;
  } catch (error) {
    const errData = error.response ? JSON.stringify(error.response.data) : error.message;
    console.error("Error sending email via Resend:", errData);
    throw new Error(`Resend API Error: ${errData}`);
  }
}

const sendEmailOTP = async (email, nameOrUsername, otp) => {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("RESEND_API_KEY is not defined in environment variables. OTP email will not be sent.");
    return;
  }

  const senderEmail = process.env.SENDER_EMAIL || "onboarding@resend.dev";

  try {
    const response = await axios.post(
      'https://api.resend.com/emails',
      {
        from: senderEmail,
        to: [email],
        subject: 'Mã OTP đặt lại mật khẩu',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 30px; background: #f9f9f9; border-radius: 8px;">
              <h2 style="color: #e53935; text-align: center;">Đặt lại mật khẩu</h2>
              <p>Xin chào <strong>${nameOrUsername}</strong>,</p>
              <p>Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản của bạn.</p>
              <p>Mã OTP của bạn là:</p>
              <div style="text-align: center; margin: 24px 0;">
                  <span style="font-size: 36px; font-weight: bold; letter-spacing: 8px; color: #e53935; background: #fff; padding: 12px 24px; border-radius: 8px; border: 2px solid #e53935;">${otp}</span>
              </div>
              <p>Mã này có hiệu lực trong <strong>10 phút</strong>.</p>
              <p style="color: #888; font-size: 13px;">Nếu bạn không yêu cầu đặt lại mật khẩu, vui lòng bỏ qua email này.</p>
          </div>
        `
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
      }
    );
    console.log("OTP Email sent successfully via Resend:", response.data);
    return response.data;
  } catch (error) {
    const errData = error.response ? JSON.stringify(error.response.data) : error.message;
    console.error("Error sending OTP email via Resend:", errData);
    throw new Error(`Resend API Error: ${errData}`);
  }
}

const sendEmailSignupOTP = async (email, username, otp) => {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("RESEND_API_KEY is not defined in environment variables. Signup OTP email will not be sent.");
    return;
  }

  const senderEmail = process.env.SENDER_EMAIL || "onboarding@resend.dev";

  try {
    const response = await axios.post(
      'https://api.resend.com/emails',
      {
        from: senderEmail,
        to: [email],
        subject: 'Xác thực tài khoản - Mã OTP đăng ký',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; padding: 30px; background: #f9f9f9; border-radius: 8px;">
              <h2 style="color: #9255FD; text-align: center;">Xác thực tài khoản</h2>
              <p>Xin chào <strong>${username}</strong>,</p>
              <p>Cảm ơn bạn đã đăng ký tài khoản tại <strong>Tuny Shop</strong>.</p>
              <p>Mã OTP xác thực của bạn là:</p>
              <div style="text-align: center; margin: 24px 0;">
                  <span style="font-size: 36px; font-weight: bold; letter-spacing: 8px; color: #9255FD; background: #fff; padding: 12px 24px; border-radius: 8px; border: 2px solid #9255FD;">${otp}</span>
              </div>
              <p>Mã này có hiệu lực trong <strong>10 phút</strong>.</p>
              <p style="color: #888; font-size: 13px;">Nếu bạn không yêu cầu đăng ký tài khoản, vui lòng bỏ qua email này.</p>
          </div>
        `
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
      }
    );
    console.log("Signup OTP Email sent successfully via Resend:", response.data);
    return response.data;
  } catch (error) {
    const errData = error.response ? JSON.stringify(error.response.data) : error.message;
    console.error("Error sending signup OTP email via Resend:", errData);
    throw new Error(`Resend API Error: ${errData}`);
  }
}

module.exports = {
  sendEmailCreateOrder,
  sendEmailOTP,
  sendEmailSignupOTP
}