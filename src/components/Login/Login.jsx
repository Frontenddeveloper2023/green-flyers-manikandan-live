// src/components/auth/Login.jsx
import React, { useState, useEffect, useRef } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faEnvelope,
  faShield,
  faLeaf,
  faGlobe,
  faUserCircle,
} from "@fortawesome/free-solid-svg-icons";
import { Link, useNavigate } from "react-router-dom";
import { useGoogleLogin } from "@react-oauth/google";
import { ArrowLeft as FaArrowLeft, Mail as MdEmail } from "lucide-react";
const FcGoogle = ({ size = 20, style = {}, ...props }) => (
  <img
    src="https://api.iconify.design/logos/google-icon.svg"
    alt="Google"
    width={size}
    height={size}
    style={{ display: "inline-block", verticalAlign: "middle", ...style }}
    {...props}
  />
);
import { showToast } from "../../utils/toast";
import { getCta1Prefix } from "../../utils/prefixHelper";

import { useDispatch } from "react-redux";
import { login } from "../../slices/userSlice";
import "./login.css";
import {
  authApi,
  googleLogin,
  loginUser,
  sendOTP,
  registerUser,
  veriflyOTP,
  getLoginPageContent,
} from "../../Redux";
import Loader from "../Loader/Loader";
import Header from "../../Pages/Header/Header";
import Footer from "../../Pages/Footer/Footer";
import useLandingData from "../../hooks/useLandingData";

const Login = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Dynamic Landing data for Welcome & Sign In With editable content
  const { data: landingData } = useLandingData();

  const [liveLoginTitle, setLiveLoginTitle] = useState(() => {
    return (
      landingData?.loginContent?.title ||
      localStorage.getItem("login_page_title") ||
      "Welcome"
    );
  });

  const [liveLoginSubtitle, setLiveLoginSubtitle] = useState(() => {
    return (
      landingData?.loginContent?.description ||
      landingData?.loginContent?.subtitle ||
      localStorage.getItem("login_page_description") ||
      localStorage.getItem("login_page_subtitle") ||
      "Sign In With"
    );
  });

  useEffect(() => {
    let isMounted = true;
    getLoginPageContent()
      .then((res) => {
        if (!isMounted) return;
        const data = res.data?.data || res.data;
        if (data) {
          if (data.title) {
            setLiveLoginTitle(data.title);
            localStorage.setItem("login_page_title", data.title);
          }
          if (data.description || data.subtitle) {
            const desc = data.description || data.subtitle;
            setLiveLoginSubtitle(desc);
            localStorage.setItem("login_page_description", desc);
            localStorage.setItem("login_page_subtitle", desc);
          }
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (landingData?.loginContent?.title) {
      setLiveLoginTitle(landingData.loginContent.title);
    }
    if (landingData?.loginContent?.description || landingData?.loginContent?.subtitle) {
      setLiveLoginSubtitle(landingData.loginContent.description || landingData.loginContent.subtitle);
    }
  }, [landingData]);

  const loginTitle = liveLoginTitle;
  const loginSubtitle = liveLoginSubtitle;

  // form & auth states
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const otpInputsRef = useRef([]);
  const [countdown, setCountdown] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingAnimation, setLoadingAnimation] = useState(false);

  const [newUser, setNewUser] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    firstName: "",
    lastName: "",
  });
  const [otpStored, setOtpStored] = useState("");
  const [emailOpen, setEmailOpen] = useState(false);

  const MAX_RESEND_LIMIT = 3;
  const [resendCount, setResendCount] = useState(0);

  const [backButtonVisible, setBackButtonVisible] = useState(false);

  // Reset back to email input and clear old email
  const resetToEmailInput = () => {
    setIsOtpSent(false);
    setEmailOpen(true);
    setFormData({ email: "", firstName: "", lastName: "" });
    setOtp(["", "", "", "", "", ""]);
    setCountdown(0);
    setResendCount(0);
    setBackButtonVisible(true);
    setError("");
  };

  // Timer for resend countdown
  useEffect(() => {
    let timer;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown((prev) => prev - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  // handle input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;

    if (name === "firstName" || name === "lastName") {
      // Allow only alphabets and spaces, or an empty string
      if (!/^[A-Za-z\s]*$/.test(value)) {
        return;
      }
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  // OTP input logic: allow only digits, auto-focus next, handle backspace, allow direct overwriting
  const handleOtpChange = (index, value) => {
    if (value === "") {
      const next = [...otp];
      next[index] = "";
      setOtp(next);
      setError("");
      return;
    }

    // Extract only digits
    const digitsOnly = value.replace(/\D/g, "");
    if (!digitsOnly) return;

    // Take the last typed digit to easily overwrite existing numbers
    const lastDigit = digitsOnly.slice(-1);
    const next = [...otp];
    next[index] = lastDigit;
    setOtp(next);
    setError("");

    if (index < 5) {
      otpInputsRef.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === "Backspace" && otp[index] === "" && index > 0) {
      otpInputsRef.current[index - 1]?.focus();
    }
    // handle arrow navigation
    if (e.key === "ArrowLeft" && index > 0) {
      otpInputsRef.current[index - 1]?.focus();
    }
    if (e.key === "ArrowRight" && index < 5) {
      otpInputsRef.current[index + 1]?.focus();
    }
  };

  const sendOtp = async (e) => {
    if (e) e.preventDefault();
    setError("");

    const normalizedEmail = (formData.email || "").trim().toLowerCase();

    if (!normalizedEmail) {
      setError("Please enter your email address");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        email: normalizedEmail,
      };

      // await bootstrapCSRF(); // Handled in App.js
      const response = await sendOTP(payload);

      if (response.data.status) {
        showToast.success("OTP sent to your Email Id", { autoClose: 1000 });
        setIsOtpSent(true);
        setNewUser(false);
        setOtp(["", "", "", "", "", ""]);
        setCountdown(60); // 60 seconds
        setResendCount(0);
        setTimeout(() => {
          otpInputsRef.current[0]?.focus();
        }, 100);
      } else {
        setError(response.data.message || "Failed to send OTP");
      }
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message || "Something went wrong. Try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  // Resend OTP
  const resendOtp = async () => {
    if (countdown > 0 || loading) return;

    if (resendCount >= MAX_RESEND_LIMIT) {
      setError(
        "You have reached the maximum resend limit. Please try again later.",
      );
      return;
    }

    setError("");
    setLoading(true);

    try {
      const normalizedEmail = (formData.email || "").trim().toLowerCase();
      const payload = {
        email: normalizedEmail,
      };

      const response = await sendOTP(payload);

      if (response.data.status) {
        showToast.success("OTP resent successfully");
        setOtp(["", "", "", "", "", ""]);
        setCountdown(60); // 60 seconds
        setResendCount((prev) => prev + 1); // ✅ increment count
        setTimeout(() => {
          otpInputsRef.current[0]?.focus();
        }, 100);
      } else {
        setError(response.data.message || "Failed to resend OTP");
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Something went wrong. Try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  // Verify OTP
  const handleOTPVerify = async (e) => {
    if (e) e.preventDefault();

    setError("");
    setLoading(true);

    const enteredOtp = otp.join("");
    const normalizedEmail = (formData.email || "").trim().toLowerCase();

    // 1️⃣ OTP validation
    if (enteredOtp.length !== 6) {
      setError("Please enter the complete 6-digit OTP");
      setLoading(false);
      return;
    }

    try {
      // 2️⃣ Verify OTP with backend
      const verifyPayload = { email: normalizedEmail, otp: enteredOtp };

      const verifyResponse = await veriflyOTP(verifyPayload);

      if (!verifyResponse.data.status) {
        setError(verifyResponse.data.message || "OTP verification failed. Please try again.");
        setOtp(["", "", "", "", "", ""]);
        setTimeout(() => {
          otpInputsRef.current[0]?.focus();
        }, 50);
        setLoading(false);
        return;
      }

      // 🔥 NEW USER
      if (verifyResponse.data.is_new_user) {
          setNewUser(true);
          setLoading(false);
          return;
      }

      // 🔥 EXISTING USER
      showToast.success("Logged in successfully", { autoClose: 1000 });

      const user = verifyResponse.data.user;

      // Using cookie-based auth now; no token storage needed

      dispatch(
        login({
          userId: user.userId,
          name: user.name || user.userName,
          email: user.email || user.userEmail,
          profilePic: user.profilePic,
          created: user.created_at || user.created,
          offsetCredit: user.offsetCredit || 0,
        }),
      );

      navigate(`/${getCta1Prefix()}/dashboard`);
    } catch (error) {
      console.error("OTP verify error:", error);
      setError(
        error.response?.data?.message ||
        "Something went wrong. Please try again.",
      );
      setOtp(["", "", "", "", "", ""]);
      setTimeout(() => {
        otpInputsRef.current[0]?.focus();
      }, 50);
      setLoading(false);
    }
  };

  // handle registration form submit (new user)
  const handleNewUserSubmit = async (e) => {
    if (e) e.preventDefault();
    setError("");

    const firstName = (formData.firstName || "").trim();
    const lastName = (formData.lastName || "").trim();

    // 🟢 REGEX for only letters and spaces
    const nameRegex = /^[A-Za-z\s]+$/;

    // VALIDATION
    if (!firstName) {
      showToast.error("First Name is required");
      return;
    }
    if (firstName.length < 3) {
      showToast.error("First Name must be at least 3 characters");
      return;
    }
    if (firstName.length > 15) {
      showToast.error("First Name must not exceed 15 characters");
      return;
    }

    if (!lastName) {
      showToast.error("Last Name is required");
      return;
    }
    if (lastName.length > 15) {
      showToast.error("Last Name must not exceed 15 characters");
      return;
    }

    setLoading(true);

    try {
      const normalizedEmail = (formData.email || "").trim().toLowerCase();
      const payload = {
        userName: `${firstName} ${lastName}`,
        email: normalizedEmail,
      };

      const response = await registerUser(payload);

      const user = response.data.user;

      // Using cookie-based auth now; no token storage needed

      dispatch(
        login({
          userId: user.userId,
          name: user.name || user.userName,
          email: user.email || user.userEmail,
          profilePic: user.profilePic,
          created: user.created_at || user.created,
          offsetCredit: user.offsetCredit || 0,
        }),
      );

      setLoading(false);
      navigate(`/${getCta1Prefix()}/dashboard`);
    } catch (error) {
      console.error("Add New User error:", error);
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const paste = e.clipboardData.getData("text").trim();

    if (!/^\d+$/.test(paste)) return; // only digits allowed

    const updatedOtp = [...otp];

    paste.split("").forEach((char, i) => {
      if (i < updatedOtp.length) {
        updatedOtp[i] = char;
      }
    });

    setOtp(updatedOtp);

    // focus last input or next empty input
    const nextIndex = Math.min(paste.length, otp.length - 1);
    otpInputsRef.current[nextIndex]?.focus();
  };

  const handleGoogleLogin = useGoogleLogin({
    flow: "implicit",
    onSuccess: async (tokenResponse) => {
      try {
        setLoadingAnimation(true);

        // await bootstrapCSRF(); // Handled in App.js

        const accessToken = tokenResponse.access_token;

        const profileData = await dispatch(
          authApi.endpoints.googleUserInfo.initiate(accessToken, { subscribe: false })
        ).unwrap();

        const response = await googleLogin({
          token: accessToken,
          userName: profileData.name,
          userEmail: profileData.email,
          profilePic: profileData.picture,
        });

        const user = response.data.user;

        dispatch(
          login({
            userId: user.userId,
            name: user.name,
            email: user.email,
            profilePic: user.profilePic,
            created: user.created_at,
            offsetCredit: user.offsetCredit,
          }),
        );

        navigate(`/${getCta1Prefix()}/dashboard`);
      } catch {
        setError("Google login failed");
      } finally {
        setLoadingAnimation(false);
      }
    },

    // ✅ User closes popup / cancels login
    onError: (error) => {
      console.warn("Google login cancelled or failed", error);
      setLoadingAnimation(false); // ✅ stop loader
      setError("Google login cancelled.");
    },

    // ✅ VERY IMPORTANT (popup closed manually)
    onNonOAuthError: () => {
      setLoadingAnimation(false); // ✅ stop loader
    },
  });

  const handleBack = () => {
    if (isOtpSent) {
      // ✅ Back from OTP returns to email input and clears old email
      resetToEmailInput();
      return;
    }
    setEmailOpen(false); // hide email form
    setIsOtpSent(false); // reset OTP state
    setNewUser(false); // reset new user registration
    setFormData({ email: "", firstName: "", lastName: "" }); // reset form
    setOtp(["", "", "", "", "", ""]); // clear OTP
    setCountdown(0); // stop countdown
    setResendCount(0); // reset resend attempts
    setBackButtonVisible(false); // hide back button
    setError(""); // clear any errors
  };

  return (
    <div className="login-page-wrapper">
      <Header />
      <div className="newlogin-container">
        <div className="newlogin-content-wrapper">
          <div className="newlogin-form-side">
            <div className="newhome-form-container">
              <div className="newhome-form-header">
                <h2>{loginTitle}</h2>
                <div className="newhome-auth-toggle">
                  <p>{loginSubtitle}</p>
                </div>
              </div>

              {error && (
                <div className="error-message" role="alert">
                  <FontAwesomeIcon icon={faShield} />
                  <span>{error}</span>
                </div>
              )}

              {!emailOpen && (
                <div className="newhome-social-login-section">
                  <div className="newhome-social-buttons">
                    {/* <button
                                            onClick={() => { handleGoogleLogin(); setLoadingAnimation(true); }}
                                            className="google"
                                        >
                                            <FcGoogle size={24} className='ml-5' />
                                            <span>Google Account</span>
                                        </button>  */}

                    <button
                      onClick={() => {
                        setEmailOpen(true);
                        setBackButtonVisible(true);
                      }}
                      className="email"
                    >
                      <MdEmail size={24} className="ml-5 text-[#1565C0]" />
                      <span>Email Address</span>
                    </button>
                  </div>
                </div>
              )}

              {emailOpen && (
                <div className="newhome-otp-login-section">
                  {!isOtpSent && !newUser ? (
                    // EMAIL INPUT -> SEND OTP
                    <form className="newhome-login-form" onSubmit={sendOtp}>
                      <div className="newhome-form-group">
                        <div className="input-with-icon">
                          <FontAwesomeIcon
                            icon={faEnvelope}
                            className="input-icon"
                          />
                          <input
                            type="email"
                            id="email"
                            name="email"
                            value={formData.email}
                            onChange={handleInputChange}
                            className="newhome-form-input"
                            placeholder="Email Address"
                            required
                            autoComplete="email"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="newhome-otp-button"
                        disabled={loading}
                      >
                        <FontAwesomeIcon
                          icon={faEnvelope}
                          className="newhome-button-icon"
                        />
                        {loading ? "Sending..." : "Send OTP"}
                      </button>
                    </form>
                  ) : isOtpSent && !newUser ? (
                    // OTP INPUTS -> VERIFY
                    <form
                      className="newhome-otp-form"
                      onSubmit={handleOTPVerify}
                    >
                      <div className="newhome-form-group">
                        <label className="otp-label">Enter 6-digit OTP</label>
                        <div
                          className="newhome-otp-inputs"
                          aria-label="OTP inputs"
                        >
                          {otp.map((digit, index) => (
                            <input
                              key={index}
                              id={`otp-${index}`}
                              ref={(el) => (otpInputsRef.current[index] = el)}
                              type="text"
                              inputMode="numeric"
                              maxLength="2"
                              value={digit}
                              onFocus={(e) => e.target.select()}
                              onChange={(e) =>
                                handleOtpChange(index, e.target.value)
                              }
                              onKeyDown={(e) => handleOtpKeyDown(index, e)}
                              onPaste={(e) => handleOtpPaste(e)}
                              className="newhome-otp-input"
                              placeholder="•"
                              aria-label={`OTP digit ${index + 1}`}
                            />
                          ))}
                        </div>

                        <p className="newhome-otp-info">
                          We sent a 6-digit code to {formData.email}
                        </p>
                      </div>

                      <button
                        type="submit"
                        className="newhome-verify-button"
                        disabled={loading}
                      >
                        {loading ? "Verifying..." : "Verify & Continue"}
                      </button>

                      <div className="flex flex-col items-center justify-center gap-2">
                        {resendCount >= MAX_RESEND_LIMIT && (
                          <button
                            type="button"
                            onClick={resetToEmailInput}
                            className="flex items-center gap-2 text-sm font-semibold text-[#1e6091] hover:text-[#1565C0] hover:underline cursor-pointer bg-transparent border-none py-1"
                          >
                            <FaArrowLeft size={14} />
                            <span>Back to Login</span>
                          </button>
                        )}

                        <div className="flex justify-center items-center mt-1">
                          {countdown > 0 ? (
                            resendCount >= MAX_RESEND_LIMIT ? (
                              <span className="text-red-500 text-sm">
                                Resend limit reached ({countdown}s)
                              </span>
                            ) : (
                              <span>Resend OTP in {countdown}s</span>
                            )
                          ) : resendCount >= MAX_RESEND_LIMIT ? (
                            <span className="text-red-500 text-sm">
                              Resend limit reached
                            </span>
                          ) : (
                            <button
                              type="button"
                              className="newhome-resend-button"
                              onClick={resendOtp}
                              disabled={loading}
                            >
                              Resend OTP ({MAX_RESEND_LIMIT - resendCount} left)
                            </button>
                          )}
                        </div>
                      </div>
                    </form>
                  ) : (
                    // NEW USER: collect name and finish registration
                    <form
                      className="newhome-login-form"
                      onSubmit={handleNewUserSubmit}
                    >
                      <div className="newhome-form-group">
                        <div className="input-with-icon">
                          <FontAwesomeIcon
                            icon={faUserCircle}
                            className="input-icon"
                          />
                          <input
                            type="text"
                            id="firstName"
                            name="firstName"
                            value={formData.firstName}
                            onChange={handleInputChange}
                            className="newhome-form-input"
                            placeholder="First Name"
                            required
                            minLength={3}
                            maxLength={15}
                          />
                        </div>
                      </div>

                      <div className="newhome-form-group">
                        <div className="input-with-icon">
                          <FontAwesomeIcon
                            icon={faUserCircle}
                            className="input-icon"
                          />
                          <input
                            type="text"
                            id="lastName"
                            name="lastName"
                            value={formData.lastName}
                            onChange={handleInputChange}
                            className="newhome-form-input"
                            placeholder="Last Name"
                            required
                            minLength={1}
                            maxLength={15}
                          />
                        </div>
                      </div>

                      <div className="newhome-form-group">
                        <div className="input-with-icon">
                          <FontAwesomeIcon
                            icon={faEnvelope}
                            className="input-icon"
                          />
                          <input
                            type="email"
                            id="email-reg"
                            name="email"
                            value={formData.email}
                            className="newhome-form-input"
                            placeholder="Email Address"
                            disabled
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="newhome-otp-button"
                        disabled={loading}
                      >
                        {loading
                          ? "Creating Account..."
                          : "Complete Registration"}
                      </button>
                    </form>
                  )}
                </div>
              )}

              <div className="newhome-terms !text-center !px-1 !mt-3">
                <p className="!text-[11.5px] sm:!text-[12.5px] !leading-relaxed !text-[#1e293b] !m-0">
                  By continuing, you agree to our{" "}
                  <Link
                    to="/TermsOfService"
                    target="_blank"
                    className="team !text-[#0369a1] !font-semibold hover:!underline"
                  >
                    Terms of Service
                  </Link>{" "}
                  <span>and</span>{" "}
                  <Link
                    to="/privacyPolicy"
                    target="_blank"
                    className="team !text-[#0369a1] !font-semibold hover:!underline"
                  >
                    Privacy Policy
                  </Link>
                </p>
              </div>
            </div>
          </div>

          {emailOpen && backButtonVisible && (
            <div className="back-button text-[#1e6091]" onClick={handleBack}>
              <FaArrowLeft size={22} />
            </div>
          )}
        </div>

        {loadingAnimation && (
          <div className="loadingAnimation">
            <Loader />
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default Login;
