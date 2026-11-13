import React, { useEffect, useState } from "react";
import "./Contact.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBolt } from "@fortawesome/free-solid-svg-icons";
import { Link } from "react-router-dom";
// import { getCalltoAction2 } from "../../api/manageHome"; // Removed
import { emailSend, getSTMP } from "../../api/adminService";
import { showToast } from "../../utils/toast";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

import ReCAPTCHA from "react-google-recaptcha";
import { useRef } from "react";
const Contact = ({ cta, formContent, loading }) => {
  // const [cta, setCta] = useState(null); // Removed
  const [form, setForm] = useState({
    firstName: "",
    phone: "",
    email: "",
    message: "",
  });
  const [showCaptcha, setShowCaptcha] = useState(false);
  const captchaContainerRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setShowCaptcha(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" },
    );

    if (captchaContainerRef.current) {
      observer.observe(captchaContainerRef.current);
    }
    return () => observer.disconnect();
  }, []);
  // useEffect(() => {
  //   fetchSteps();
  // }, []);

  const [sending, setSending] = useState(false);
  const [captchaVal, setCaptchaVal] = useState(null);

  // const fetchSteps = async () => {
  //   try {
  //     const res = await getCalltoAction2();
  //
  //     if (res?.status && res.data?.data) {
  //       setCta(res.data.data);
  //     }
  //   } catch (error) {
  //     toast.error("Failed to load steps", { autoClose: 1500 });
  //   } finally {
  //     onLoaded?.();
  //   }
  // };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const name = (form.firstName || "").trim();
    const phone = (form.phone || "").trim();
    const message = (form.message || "").trim();

    // 🟢 REGEX for letters and spaces
    const nameRegex = /^[A-Za-z\s]+$/;

    // VALIDATION
    if (!name) {
      showToast.error("Name is required");
      return;
    }
    if (name.length < 3) {
      showToast.error("Name must be at least 3 characters");
      return;
    }
    if (name.length > 50) {
      showToast.error("Name must not exceed 50 characters");
      return;
    }
    if (!nameRegex.test(name)) {
      showToast.error("Name should only contain letters");
      return;
    }

    if (phone && phone.length > 20) {
      showToast.error("Phone Number must not exceed 20 characters");
      return;
    }

    if (!message) {
      showToast.error("Message is required");
      return;
    }
    if (message.length > 300) {
      showToast.error("Message must not exceed 300 characters");
      return;
    }

    if (!captchaVal) {
      showToast.error("Please verify you are not a robot!", {
        autoClose: 3000,
      });
      return;
    }

    setSending(true);

    const formatContactEmailHTML = ({ form }) => {
      return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>New Contact Request</title>
</head>

<body style="margin:0;padding:0;background-color:#f4f6f8;font-family:Arial,Helvetica,sans-serif;">

<table width="100%" cellpadding="0" cellspacing="0">
  <tr>
    <td align="center" style="padding:40px 0;">
      
      <table width="600" cellpadding="0" cellspacing="0"
        style="background:#ffffff;border-radius:8px;box-shadow:0 2px 8px rgba(0,0,0,0.05);">

        <!-- Header -->
        <tr>
          <td style="padding:16px 32px;border-bottom:1px solid #eaeaea;">
            <h2 style="margin:0;color:#2e7d32;">Green Flyers Club</h2>
          </td>
        </tr>

        <!-- Body -->
        <tr>
          <td style="padding:8px 32px 32px;">

            <h3 style="color:#2e7d32;margin-top:0;">
              New Contact Request
            </h3>

            <p style="font-size:15px;color:#333;margin-top:0;">
              You have received a new contact request from <strong>${String(form.firstName).trim()}</strong>:
            </p>

            <!-- Contact Details Box -->
            <table width="100%" cellpadding="10" cellspacing="0"
              style="margin-top:20px;border-collapse:collapse;border:1px solid #eaeaea;">
              
              <tr style="background:#f9f9f9;">
                <td style="width:140px;"><strong>Name</strong></td>
                <td>${form.firstName}</td>
              </tr>

              <tr>
                <td><strong>Email</strong></td>
                <td>${form.email}</td>
              </tr>

              <tr style="background:#f9f9f9;">
                <td><strong>Phone</strong></td>
                <td>${form.phone || "N/A"}</td>
              </tr>

              <tr>
                <td valign="top"><strong>Message</strong></td>
                <td>${form.message}</td>
              </tr>
            </table>

            <p style="font-size:14px;color:#555;margin-top:24px;">
              Please respond to this request at your earliest convenience.
            </p>

            <p style="font-size:14px;color:#333;margin-top:30px;">
              Regards,<br/>
              <strong>Green Flyers Club</strong>
            </p>

          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="
            padding:16px 32px;
            background:#fafafa;
            border-top:1px solid #eaeaea;
            font-size:12px;
            color:#777;
            text-align:center;
          ">
            © ${new Date().getFullYear()} Green Flyers Club. All rights reserved.
          </td>
        </tr>

      </table>

    </td>
  </tr>
</table>

</body>
</html>
`;
    };

    const htmlMessage = formatContactEmailHTML({ form });

    try {
      let targetEmailId = import.meta.env.VITE_CONTACT_TO_EMAIL; // Fallback email
      try {
        const stmpRes = await getSTMP();
        const settingsData = stmpRes?.data?.data || stmpRes?.data;
        if (settingsData && settingsData.mail_from_address) {
          targetEmailId = settingsData.mail_from_address;
        }
      } catch (err) {
        console.warn("Could not fetch SMTP settings, using default email.");
      }

      await emailSend({
        emailId: targetEmailId,
        subject: "New Contact Form Submission",
        message: htmlMessage,
      });

      showToast.success("Email sent successfully!", { autoClose: 1500 });
      setForm({
        firstName: "",
        phone: "",
        email: "",
        message: "",
      });
      setCaptchaVal(null); // Reset captcha
      setShowCaptcha(false);
    } catch (error) {
      console.error("Email send failed", error);
      showToast.error("Failed to send email", { autoClose: 1500 });
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="contact-section py-4 py-lg-5">
      <div className="container position-relative">
        <div className="row align-items-center position-relative">
          {/* Left Side - Content */}

          {loading ? (
            <div className="col-lg-6 mb-4 mb-lg-0">
              <Skeleton height={40} width={300} style={{ marginBottom: 15 }} />
              <Skeleton count={3} />
              <Skeleton width={150} height={40} style={{ marginTop: 20 }} />
            </div>
          ) : (
            cta && (
              <div className="col-lg-6 mb-4 mb-lg-0">
                <h2 className="section-title mb-3">{cta.title}</h2>
                <p className="contact-description mb-4 whitespace-pre-line">
                  {cta.description}
                </p>

                <div className="d-flex flex-wrap gap-3">
                  {(() => {
                    const btnUrl =
                      cta.button_url ||
                      cta.button_link ||
                      cta.url ||
                      cta.link ||
                      localStorage.getItem("cta2_button_url") ||
                      "/greenskies";
                    const btnText =
                      cta.button_name ||
                      cta.button_text ||
                      cta.buttonText ||
                      cta.btn_text ||
                      localStorage.getItem("cta2_button_name") ||
                      localStorage.getItem("cta2_button_text") ||
                      "Green Skies Newsroom";
                    const isExternal =
                      btnUrl.startsWith("http://") || btnUrl.startsWith("https://");

                    return isExternal ? (
                      <a
                        href={btnUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-outline-primary"
                      >
                        <FontAwesomeIcon icon={faBolt} className="me-2" />
                        {btnText}
                      </a>
                    ) : (
                      <Link to={btnUrl} className="btn btn-outline-primary">
                        <FontAwesomeIcon icon={faBolt} className="me-2" />
                        {btnText}
                      </Link>
                    );
                  })()}
                </div>
              </div>
            )
          )}

          {/* Right Side - Form */}
          <div className="col-lg-6">
            <div className="contact-form-card shadow-sm border-0 position-relative">
              <h4 className="mb-2">
                {Array.isArray(formContent)
                  ? formContent[0]?.title
                  : formContent?.title || "Get Started Today"}
              </h4>
              <p className="text-muted mb-3">
                {Array.isArray(formContent)
                  ? formContent[0]?.description
                  : formContent?.description ||
                    "We'll help you make a real impact"}
              </p>

              <form onSubmit={handleSubmit}>
                <div className="row g-2 mb-2">
                  <div className="col-md-6">
                    <label className="form-label mb-1">Name *</label>
                    <input
                      type="text"
                      id="firstName"
                      className="form-control form-control-compact"
                      value={form.firstName}
                      onChange={handleChange}
                      required
                      placeholder="Name"
                      minLength="3"
                      maxLength="50"
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label mb-1">Phone Number</label>
                    <input
                      type="tel"
                      id="phone"
                      className="form-control form-control-compact"
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="Phone Number (Optional)"
                      maxLength="20"
                    />
                  </div>
                </div>

                <div className="mb-2">
                  <label className="form-label mb-1">Email Address *</label>
                  <input
                    type="email"
                    id="email"
                    className="form-control form-control-compact"
                    value={form.email}
                    onChange={handleChange}
                    required
                    placeholder="Enter your email"
                  />
                </div>

                <div className="mb-2">
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <label className="form-label mb-0">Your Message *</label>
                    <span className="char-counter text-muted">
                      {form.message.length}/300
                    </span>
                  </div>
                  <textarea
                    id="message"
                    rows="3"
                    className="form-control form-control-compact message-textarea"
                    value={form.message}
                    onChange={handleChange}
                    required
                    maxLength="300"
                    placeholder="Add details of your Org and Trips as applicable"
                  />
                </div>

                <div
                  ref={captchaContainerRef}
                  className="mb-2 d-flex justify-content-center"
                  style={{ minHeight: "78px" }}
                >
                  {showCaptcha && (
                    <ReCAPTCHA
                      sitekey={import.meta.env.VITE_SITE_KEY}
                      onChange={setCaptchaVal}
                    />
                  )}
                </div>

                <button
                  type="submit"
                  className="btn btn-success w-100 btn-compact"
                  disabled={sending}
                >
                  {sending ? "Sending..." : "Contact Us"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
