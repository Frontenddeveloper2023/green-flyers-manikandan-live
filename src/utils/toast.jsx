import React from "react";
import { toast } from "react-toastify";
import { Check as FiCheck, Info as FiInfo, X as FiX } from "lucide-react";

/**
 * Converts technical / backend / API / HTTP status error messages
 * into clean, meaningful, user-friendly messages.
 */
const sanitizeMessage = (input, type = "info") => {
  const defaultMessages = {
    error: "Something went wrong. Please try again.",
    warning: "Please check your details and try again.",
    info: "Here's an update for you.",
    success: "Done successfully.",
  };

  // Handle objects (e.g. Error, RTK Query error, Axios error) or empty values
  let raw = "";
  if (typeof input === "string") {
    raw = input.trim();
  } else if (input && typeof input === "object") {
    raw =
      input?.data?.message ||
      input?.response?.data?.message ||
      input?.message ||
      input?.error ||
      "";
    if (typeof raw !== "string") raw = "";
    raw = raw.trim();
  }

  if (!raw) return defaultMessages[type] || defaultMessages.info;

  const lower = raw.toLowerCase();

  // Offline / Network failures
  if (
    !navigator.onLine ||
    /network\s*error|fetch_error|failed to fetch|err_internet_disconnected|err_network|econnrefused|enotfound|offline|net::/i.test(
      raw
    )
  ) {
    return "Unable to connect. Please check your internet connection and try again.";
  }

  // Timeout
  if (/timeout|timed out|econnaborted/i.test(raw)) {
    return "This is taking longer than expected. Please try again in a moment.";
  }

  // Authentication / Session expired (401)
  if (
    /\b401\b|unauthenticated|unauthorized|token.*expired|session.*expired|jwt|csrf/i.test(
      raw
    )
  ) {
    return "Your session has expired. Please sign in again.";
  }

  // Permission denied (403)
  if (/\b403\b|forbidden|access denied|not authorized/i.test(raw)) {
    return "You don't have permission to perform this action.";
  }

  // Not found (404)
  if (/\b404\b|route.*not found|endpoint.*not found/i.test(raw)) {
    return "We couldn't find what you were looking for. Please try again.";
  }

  // Rate limit (429)
  if (/\b429\b|too many requests|rate limit/i.test(raw)) {
    return "Too many attempts. Please wait a moment and try again.";
  }

  // Validation error (422)
  if (/\b422\b|unprocessable/i.test(raw)) {
    return "Please check your details and try again.";
  }

  // Hide backend/framework names, API calls, URLs, SQL, stack traces, and status codes
  const containsTechnicalDetails =
    /\b(status code|http error|axios|fetch|api\b|endpoint|backend|server error|internal server|parsing_error|timeout_error|custom_error|sqlstate|mysql|postgres|pdo|laravel|sanctum|eloquent|exception|stack trace|syntax error|referenceerror|typeerror|undefined|null|cors|bad gateway|service unavailable|gateway timeout|err_[a-z_]+)\b/i.test(
      raw
    ) ||
    /\b(400|401|403|404|405|408|409|419|422|429|500|502|503|504)\b/.test(raw) ||
    /https?:\/\/|\/api\/|\/auth\/|\/admin\//i.test(raw) ||
    raw.includes("at ") && raw.includes(".js:") ||
    lower === "error" ||
    lower === "failed";

  if (containsTechnicalDetails) {
    return defaultMessages[type] || defaultMessages.error;
  }

  // Clean up any leftover technical prefixes like "Error: "
  const cleaned = raw.replace(/^(error|warning|notice|api error)\s*:\s*/i, "").trim();

  return cleaned || defaultMessages[type] || defaultMessages.info;
};

const ToastContent = ({ iconComponent, message, bgClass }) => (
  <div style={{ display: "flex", alignItems: "center", gap: "14px", width: "100%" }}>
    <div className={`toast-custom-icon ${bgClass}`}>
      {iconComponent}
    </div>
    <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
      <span style={{ fontSize: "14px", fontWeight: "600", color: "#1e293b", lineHeight: "1.4" }}>
        {message}
      </span>
    </div>
  </div>
);

export const showToast = {
  info: (msg, options = {}) =>
    toast.info(
      <ToastContent
        iconComponent={<FiInfo size={18} color="#ffffff" strokeWidth={2.5} />}
        message={sanitizeMessage(msg, "info")}
        bgClass="toast-icon-info"
      />,
      { icon: false, closeButton: false, ...options },
    ),
  error: (msg, options = {}) =>
    toast.error(
      <ToastContent
        iconComponent={<FiX size={18} color="#ffffff" strokeWidth={3} />}
        message={sanitizeMessage(msg, "error")}
        bgClass="toast-icon-error"
      />,
      { icon: false, closeButton: false, ...options },
    ),
  success: (msg, options = {}) =>
    toast.success(
      <ToastContent
        iconComponent={<FiCheck size={18} color="#ffffff" strokeWidth={3} />}
        message={sanitizeMessage(msg, "success")}
        bgClass="toast-icon-success"
      />,
      { icon: false, closeButton: false, ...options },
    ),
  warning: (msg, options = {}) =>
    toast.warning(
      <ToastContent
        iconComponent={<span style={{ color: "#ffffff", fontWeight: "800", fontSize: "18px", lineHeight: 1 }}>!</span>}
        message={sanitizeMessage(msg, "warning")}
        bgClass="toast-icon-warning"
      />,
      { icon: false, closeButton: false, ...options },
    ),
};
