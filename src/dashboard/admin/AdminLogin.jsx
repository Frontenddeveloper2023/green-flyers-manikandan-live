import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUserShield,
  faLock,
  faEye,
  faEyeSlash,
  faShield,
  faUser,
  faArrowLeft,
  faEnvelope,
  faKey,
} from "@fortawesome/free-solid-svg-icons";
import { FaArrowLeft } from "react-icons/fa";
import "./admin.css";
import { showToast } from "../../utils/toast";
import { adminLogin } from "../../api/adminService";
import { bootstrapCSRF } from "../../api/api";
import { getBackGround } from "../../api/manageHome";
import Loader from "../../components/Loader/Loader";

const AdminLogin = () => {
  const navigate = useNavigate();

  // Admin credentials (Same as before)
  const ADMIN_CREDENTIALS = {
    username: "admin",
    password: "123456",
  };
  const [bgImage, setBgImage] = useState("");

  // State management
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [mainLoading, setMainLoading] = useState(false);
  const [bgLoaded, setBgLoaded] = useState(false);

  // OTP states
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const otpInputsRef = useRef([]);
  const [countdown, setCountdown] = useState(0);
  const [otpStored, setOtpStored] = useState("");
  const [adminEmail, setAdminEmail] = useState("admin@greenflyers.com"); // Admin email for OTP

  // Dynamic Title & Subtitle for Admin Portal
  const [adminPortalTitle, setAdminPortalTitle] = useState(() => {
    return localStorage.getItem("admin_login_title") || "Admin Portal";
  });
  const [adminPortalSubtitle, setAdminPortalSubtitle] = useState(() => {
    return localStorage.getItem("admin_login_subtitle") || "Secure access for administrators";
  });

  useEffect(() => {
    try {
      const savedTitle = localStorage.getItem("admin_login_title");
      const savedSubtitle = localStorage.getItem("admin_login_subtitle");
      if (savedTitle) setAdminPortalTitle(savedTitle);
      if (savedSubtitle) setAdminPortalSubtitle(savedSubtitle);
    } catch (e) {
      console.warn("Could not load admin portal text:", e);
    }
  }, []);

  useEffect(() => {
    fetchBackground();
  }, []);

  const fetchBackground = async () => {
    try {
      setMainLoading(true);

      const res = await getBackGround();

      if (res?.status && res.data?.data?.background_image) {
        const imageUrl = `${import.meta.env.VITE_IMAGE_API_URL}${res.data.data.background_image}`;

        // 🔥 PRELOAD IMAGE
        const img = new Image();
        img.src = imageUrl;

        img.onload = () => {
          setBgImage(imageUrl);
          setBgLoaded(true); // image fully ready
        };

        img.onerror = () => {
          console.error("Background image failed to load");
          setBgLoaded(true); // avoid infinite loader
        };
      } else {
        setBgLoaded(true);
      }
    } catch (error) {
      console.error("Failed to load background image", error);
      showToast.error("Failed to load background image");
      setBgLoaded(true);
    } finally {
      setMainLoading(false);
    }
  };

  // Handle input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setError("");
  };

  // Toggle password visibility
  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  // Generate OTP
  const generateOtp = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
  };

  // Send OTP (demo)
  // const sendOtpToAdmin = () => {
  //     const generatedOtp = generateOtp();
  //     setOtpStored(generatedOtp);

  //     // For demo, show OTP in alert
  //     //alert(`Demo OTP sent to ${adminEmail}: ${generatedOtp}`);
  //     showToast.success(
  //         `Demo OTP sent to ${adminEmail}: ${generatedOtp}`,
  //         { position: "top-right", autoClose: 10000 }
  //     );

  //     return generatedOtp;
  // };

  const handleCredentialsLogin = async (e) => {
    if (e) e.preventDefault();

    setError("");
    setLoading(true);

    // Validate inputs
    if (!formData.username || !formData.password) {
      setError("Please enter both username and password");
      setLoading(false);
      return;
    }

    try {
      // await bootstrapCSRF(); // Ensure CSRF cookie is set (Moved to App.js)

      const response = await adminLogin({
        adminname: formData.username,
        password: formData.password,
      });

      if (response.data.success) {
        navigate("/admin/dashboard");
        // const adminResponse = response.data.admin
        setLoading(false);
      } else {
        setError(response.data.message || "Login failed");
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Server error. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  // Handle OTP input change
  const handleOtpChange = (index, value) => {
    if (value === "" || /^[0-9]$/.test(value)) {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);
      setError("");

      // Auto-focus next input
      if (value !== "" && index < 5) {
        otpInputsRef.current[index + 1]?.focus();
      }
    }
  };

  // Handle OTP key events
  const handleOtpKeyDown = (index, e) => {
    if (e.key === "Backspace" && otp[index] === "" && index > 0) {
      otpInputsRef.current[index - 1]?.focus();
    }
    if (e.key === "ArrowLeft" && index > 0) {
      otpInputsRef.current[index - 1]?.focus();
    }
    if (e.key === "ArrowRight" && index < 5) {
      otpInputsRef.current[index + 1]?.focus();
    }
  };

  // Handle OTP paste
  const handleOtpPaste = (e) => {
    e.preventDefault();
    const paste = e.clipboardData.getData("text").trim();

    if (!/^\d+$/.test(paste)) return;

    const updatedOtp = [...otp];
    paste.split("").forEach((char, i) => {
      if (i < updatedOtp.length) {
        updatedOtp[i] = char;
      }
    });

    setOtp(updatedOtp);
    const nextIndex = Math.min(paste.length, otp.length - 1);
    otpInputsRef.current[nextIndex]?.focus();
  };

  // Resend OTP
  const resendOtp = () => {
    if (countdown > 0) return;

    setLoading(true);
    setTimeout(() => {
      const otp = sendOtpToAdmin();
      setOtpStored(otp);
      setOtp(["", "", "", "", "", ""]);
      setCountdown(60);
      setError("");
      setLoading(false);
    }, 500);
  };

  // Verify OTP (final login step)
  const handleOtpVerify = (e) => {
    if (e) e.preventDefault();
    setError("");
    setLoading(true);

    const enteredOtp = otp.join("");

    if (enteredOtp.length !== 6) {
      setError("Please enter the complete 6-digit OTP");
      setLoading(false);
      return;
    }

    if (enteredOtp !== otpStored) {
      setError("Invalid OTP. Please try again.");
      setLoading(false);
      return;
    }

    // Simulate OTP verification
    setTimeout(() => {
      // navigate('/admin/dashboard');

      // Redirect to admin dashboard
      navigate("/admin/dashboard");

      setLoading(false);
    }, 1000);
  };

  // Handle back to home
  const handleBackToHome = () => {
    navigate("/");
  };

  // Countdown timer effect
  React.useEffect(() => {
    let timer;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown((prev) => prev - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  return (
    <>
      {mainLoading || !bgLoaded ? (
        <Loader />
      ) : (
        <div
          className="newhome-container"
          style={{
            backgroundImage: bgImage ? `url(${bgImage})` : "none",
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
            position: "relative",
          }}
        >
          {/* Overlay */}
          <div
            className="overlay"
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              backgroundColor: "rgba(0, 0, 0, 0.5)",
              zIndex: 1,
            }}
          ></div>

          <div
            className="newhome-content-wrapper"
            style={{ position: "relative", zIndex: 2 }}
          >
            {/* Back Button */}
            {/* <button
                                onClick={handleBackToHome}
                                className="admin-back-btn"
                                style={{
                                    position: 'absolute',
                                    top: '20px',
                                    left: '20px',
                                    background: 'rgba(255, 255, 255, 0.2)',
                                    border: '1px solid rgba(255, 255, 255, 0.3)',
                                    borderRadius: '50%',
                                    width: '40px',
                                    height: '40px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer',
                                    color: 'white',
                                    zIndex: 3
                                }}
                            >
                                <FaArrowLeft />
                            </button> */}

            {/* Right Side - Auth Form */}
            <div className="newhome-form-side">
              <div className="newhome-form-container">
                {/* Form Header */}
                <div className="newhome-form-header">
                  <h2>{adminPortalTitle}</h2>
                  <p className="newhome-form-subtitle">
                    {adminPortalSubtitle}
                  </p>
                </div>

                {/* Error Message */}
                {error && (
                  <div className="error-message">
                    <FontAwesomeIcon icon={faShield} />
                    <span>{error}</span>
                  </div>
                )}

                {/* Admin Login Form */}

                <div className="newhome-otp-login-section">
                  <form
                    className="newhome-login-form"
                    onSubmit={handleCredentialsLogin}
                  >
                    {/* Username Field */}
                    <div className="newhome-form-group">
                      <div className="admin-input-wrapper">
                        <FontAwesomeIcon
                          icon={faUserShield}
                          className="admin-input-icon"
                        />
                        <input
                          type="text"
                          id="username"
                          name="username"
                          value={formData.username}
                          onChange={handleInputChange}
                          className="newhome-form-input"
                          placeholder="Admin Username"
                          required
                        />
                      </div>
                    </div>

                    {/* Password Field */}
                    <div className="newhome-form-group">
                      <div className="admin-input-wrapper">
                        <FontAwesomeIcon
                          icon={faLock}
                          className="admin-input-icon"
                        />
                        <input
                          type={showPassword ? "text" : "password"}
                          id="password"
                          name="password"
                          value={formData.password}
                          onChange={handleInputChange}
                          className="newhome-form-input"
                          placeholder="Admin Password"
                          required
                        />
                        <button
                          type="button"
                          className="admin-password-toggle"
                          onClick={togglePasswordVisibility}
                        >
                          <FontAwesomeIcon
                            icon={showPassword ? faEyeSlash : faEye}
                            className="admin-toggle-icon"
                          />
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="newhome-verify-button"
                      disabled={loading}
                    >
                      {loading ? (
                        <>
                          <div className="admin-loading-spinner"></div>
                          Verifying...
                        </>
                      ) : (
                        <>
                          <FontAwesomeIcon
                            icon={faUserShield}
                            className="newhome-button-icon"
                          />
                          Sign In
                        </>
                      )}
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminLogin;
