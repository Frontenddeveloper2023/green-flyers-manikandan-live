import React, { useEffect, useState } from "react";
import "./Contact.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faNewspaper } from "@fortawesome/free-solid-svg-icons";
import { Link } from "react-router-dom";
import { formatCta2Url } from "../../utils/prefixHelper";
// import { getCalltoAction2 } from "../...../ReduxmanageHome"; // Removed
import { emailSend, getSTMP } from "../../Redux";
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
    <section className="contact-section relative overflow-hidden">
      {/* Dim, gentle overlay so the background image is visible with a soft, light presence */}
      <div
        className="absolute top-0 left-0 w-full h-full"
        style={{
          backgroundColor: "rgba(248, 253, 248, 0.45)",
          pointerEvents: "none",
          zIndex: 0,
        }}
        aria-hidden="true"
      />
      <div
        className="container relative"
        style={{ zIndex: 1, paddingLeft: "20px", paddingRight: "20px" }}
      >
        <div className="flex flex-wrap -mx-3 items-center relative">
          {/* Left Side - Content */}

          {loading ? (
            <div className="w-full min-[992px]:w-1/2 shrink-0 px-3 mb-4 min-[992px]:mb-0">
              <Skeleton height={40} width={300} style={{ marginBottom: 15 }} />
              <Skeleton count={3} />
              <Skeleton width={150} height={40} style={{ marginTop: 20 }} />
            </div>
          ) : (
            cta && (
              <div className="w-full min-[992px]:w-1/2 shrink-0 px-3 mb-4 min-[992px]:mb-0 max-lg:!text-center">
                <h2 className="section-title mb-3">{cta.title}</h2>
                <p className="contact-description mb-4 whitespace-pre-line">
                  {cta.description}
                </p>

                <div className="flex flex-wrap gap-3 max-lg:!justify-center">
                  {(() => {
                    const btnUrl = formatCta2Url(
                      cta.button_url ||
                      cta.button_link ||
                      cta.url ||
                      cta.link ||
                      localStorage.getItem("cta2_button_url") ||
                      "/greenskies"
                    );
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
                        className="btn border border-[#0d6efd] !text-[#0d6efd] bg-transparent hover:bg-[#0d6efd] hover:!text-white"
                      >
                        <FontAwesomeIcon icon={faNewspaper} className="mr-2" />
                        {btnText}
                      </a>
                    ) : (
                      <Link to={btnUrl} className="btn contact-newsroom-btn">
                        <FontAwesomeIcon icon={faNewspaper} className="mr-2" />
                        {btnText}
                      </Link>
                    );
                  })()}
                </div>
              </div>
            )
          )}

          {/* Right Side - Form */}
          <div className="w-full min-[992px]:w-1/2 shrink-0 px-3">
            <div className="contact-form-card relative !border !border-[#c8e6c9]/60 !rounded-[20px] !p-5 sm:!p-7 md:!p-8 !shadow-sm hover:!shadow-md !transition-all !duration-300">
              <h4 className="mb-2 !text-[20px] sm:!text-[22px] !font-bold !text-green-700/90 !tracking-tight">
                {Array.isArray(formContent)
                  ? formContent[0]?.title
                  : formContent?.title || "Get Started Today"}
              </h4>
              <p className="text-muted mb-3 !text-[13.5px] sm:!text-[14px] !leading-relaxed">
                {Array.isArray(formContent)
                  ? formContent[0]?.description
                  : formContent?.description ||
                  "We'll help you make a real impact"}
              </p>

              <form onSubmit={handleSubmit} className="!space-y-2">
                {/* Line 1 - Name */}
                <div className="flex flex-wrap -mx-1">
                  <div className="w-full shrink-0 px-1">
                    <label className="form-label mb-1 !text-[12px] sm:!text-[12.5px] !font-semibold !text-neutral-700">
                      Name <span className="!text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="firstName"
                      className="form-control form-control-compact !border !border-[#c8e6c9] focus:!border-[#2e7d32] focus:!ring-2 focus:!ring-[#2e7d32]/15 !rounded-lg !px-3 !py-1.5 !text-[13px] sm:!text-[13.5px] !text-neutral-800 placeholder:!text-neutral-400 !bg-white/90 focus:!bg-white !transition-all"
                      value={form.firstName}
                      onChange={handleChange}
                      required
                      placeholder="Your full name"
                      minLength="3"
                      maxLength="50"
                    />
                  </div>
                </div>

                {/* Line 2 - Phone & Email */}
                <div className="flex flex-wrap -mx-1 gap-y-2">
                  <div className="w-full md:w-1/2 shrink-0 px-1">
                    <label className="form-label mb-1 !text-[12px] sm:!text-[12.5px] !font-semibold !text-neutral-700">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      id="phone"
                      className="form-control form-control-compact !border !border-[#c8e6c9] focus:!border-[#2e7d32] focus:!ring-2 focus:!ring-[#2e7d32]/15 !rounded-lg !px-3 !py-1.5 !text-[13px] sm:!text-[13.5px] !text-neutral-800 placeholder:!text-neutral-400 !bg-white/90 focus:!bg-white !transition-all"
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="Phone number"
                      maxLength="20"
                    />
                  </div>

                  <div className="w-full md:w-1/2 shrink-0 px-1">
                    <label className="form-label mb-1 !text-[12px] sm:!text-[12.5px] !font-semibold !text-neutral-700">
                      Email Address <span className="!text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      id="email"
                      className="form-control form-control-compact !border !border-[#c8e6c9] focus:!border-[#2e7d32] focus:!ring-2 focus:!ring-[#2e7d32]/15 !rounded-lg !px-3 !py-1.5 !text-[13px] sm:!text-[13.5px] !text-neutral-800 placeholder:!text-neutral-400 !bg-white/90 focus:!bg-white !transition-all"
                      value={form.email}
                      onChange={handleChange}
                      required
                      placeholder="name@company.com"
                    />
                  </div>
                </div>

                {/* Line 3 - Message */}
                <div className="flex flex-wrap -mx-1">
                  <div className="w-full shrink-0 px-1">
                    <div className="flex justify-between items-center mb-1">
                      <label className="form-label mb-0 !text-[12px] sm:!text-[12.5px] !font-semibold !text-neutral-700">
                        Your Message <span className="!text-red-500">*</span>
                      </label>
                      <span className="char-counter text-muted !text-[11px] sm:!text-[11.5px]">
                        {form.message.length}/300
                      </span>
                    </div>
                    <textarea
                      id="message"
                      rows="2"
                      className="form-control form-control-compact message-textarea !border !border-[#c8e6c9] focus:!border-[#2e7d32] focus:!ring-2 focus:!ring-[#2e7d32]/15 !rounded-lg !px-3 !py-1.5 !text-[13px] sm:!text-[13.5px] !text-neutral-800 placeholder:!text-neutral-400 !bg-white/90 focus:!bg-white !transition-all !min-h-[52px]"
                      value={form.message}
                      onChange={handleChange}
                      required
                      maxLength="300"
                      placeholder="Add details of your Org and Trips..."
                    />
                  </div>
                </div>

                <div
                  ref={captchaContainerRef}
                  className="pt-0.5 flex justify-center !overflow-hidden"
                  style={{ minHeight: "58px" }}
                >
                  {showCaptcha && (
                    <div className="scale-[0.72] sm:scale-90 origin-center">
                      <ReCAPTCHA
                        sitekey={import.meta.env.VITE_SITE_KEY}
                        onChange={setCaptchaVal}
                      />
                    </div>
                  )}
                </div>

                <div className="flex justify-center !pt-1">
                  <button
                    type="submit"
                    className="btn bg-[#198754] hover:bg-[#157347] text-white btn-compact !w-auto !min-w-[160px] sm:!min-w-[180px] !px-5 !py-2 !text-[14px] sm:!text-[15px] !font-semibold !rounded-lg !mx-auto !shadow-sm hover:!shadow-md hover:!-translate-y-0.5 !transition-all !cursor-pointer"
                    disabled={sending}
                  >
                    {sending ? "Sending..." : "Contact Us"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
