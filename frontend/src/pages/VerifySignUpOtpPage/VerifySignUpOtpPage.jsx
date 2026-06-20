import React, { useEffect, useState, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import * as UserService from "../../services/UserService";
import * as message from "../../components/Message/Message";
import imageLogo from "../../assets/images/logo.png";
import { SafetyOutlined, MailOutlined } from "@ant-design/icons";
import "../SignInPage/SignInPage.css";

const VerifySignUpOtpPage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const email = location.state?.email || "";
  const hasCheckedRef = useRef(false);

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [resendLoading, setResendLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  // Nếu không có email (truy cập trực tiếp), chuyển về đăng ký - chỉ check một lần lúc mount
  useEffect(() => {
    if (!hasCheckedRef.current) {
      hasCheckedRef.current = true;
      if (!email) {
        navigate("/sign-up");
      }
    }
  }, []);

  // Đếm ngược cooldown gửi lại OTP
  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(
        () => setResendCooldown(resendCooldown - 1),
        1000,
      );
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError("");

    if (!otp.trim() || otp.length !== 6) {
      setError("OTP phải gồm đúng 6 chữ số");
      return;
    }

    setLoading(true);
    try {
      const data = await UserService.verifySignupOtp({ email, otp });
      if (data?.status === "OK") {
        message.success(
          "Xác thực thành công! Tài khoản đã được tạo. Vui lòng đăng nhập.",
        );
        navigate("/sign-in");
      } else {
        setError(data?.message || "OTP sai hoặc hết hạn");
      }
    } catch (err) {
      setError("Không thể kết nối tới server");
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0) return;
    setResendLoading(true);
    setError("");
    try {
      // Gửi lại yêu cầu đăng ký (sẽ tạo OTP mới)
      const data = await UserService.signupUser(
        location.state?.signupData || {
          username: "",
          email,
          password: "",
          confirmPassword: "",
        },
      );
      if (data?.status === "OK") {
        message.success("Mã OTP mới đã được gửi đến email của bạn!");
        setResendCooldown(60); // 60 giây cooldown
        setOtp("");
      } else {
        setError(data?.message || "Không thể gửi lại OTP");
      }
    } catch (err) {
      setError("Không thể kết nối tới server");
    } finally {
      setResendLoading(false);
    }
  };

  if (!email) return null;

  return (
    <div className="auth-page">
      <div className="auth-bg-overlay" />
      <div className="auth-wrapper">
        {/* Logo */}
        <div className="auth-logo-section">
          <img src={imageLogo} alt="Logo" className="auth-logo" />
          <p className="auth-brand">Tuny Shop</p>
        </div>

        <form className="auth-form" onSubmit={handleVerifyOtp}>
          <h1 className="auth-title">Xác thực tài khoản</h1>
          <p className="auth-subtitle">
            Mã OTP đã được gửi đến <strong>{email}</strong>
          </p>

          {error && <div className="auth-error">{error}</div>}

          <div className="auth-input-box">
            <input
              type="text"
              placeholder="Nhập mã OTP 6 chữ số"
              inputMode="numeric"
              maxLength={6}
              value={otp}
              onChange={(e) => {
                const val = e.target.value;
                if (/^\d{0,6}$/.test(val)) setOtp(val);
              }}
              disabled={loading}
              className="auth-otp-input"
              autoFocus
            />
            <SafetyOutlined className="auth-icon-left" />
          </div>

          <button
            type="submit"
            className="auth-btn"
            disabled={loading || otp.length !== 6}
          >
            {loading ? "Đang xác thực..." : "Xác thực OTP"}
          </button>

          <div className="auth-resend-row">
            <span className="auth-resend-text">Không nhận được mã?</span>
            <button
              type="button"
              className="auth-link-btn"
              onClick={handleResendOtp}
              disabled={resendLoading || resendCooldown > 0}
            >
              {resendCooldown > 0
                ? `Gửi lại sau ${resendCooldown}s`
                : resendLoading
                  ? "Đang gửi..."
                  : "Gửi lại OTP"}
            </button>
          </div>

          <button
            type="button"
            className="auth-btn auth-btn-secondary"
            onClick={() => navigate("/sign-up")}
            disabled={loading}
          >
            Quay lại đăng ký
          </button>
        </form>
      </div>
    </div>
  );
};

export default VerifySignUpOtpPage;
