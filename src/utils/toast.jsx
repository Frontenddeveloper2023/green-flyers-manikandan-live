import React from "react";
import { toast } from "react-toastify";
import { Check as FiCheck, Info as FiInfo, X as FiX } from "lucide-react";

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
        message={msg}
        bgClass="toast-icon-info"
      />,
      { icon: false, closeButton: false, ...options },
    ),
  error: (msg, options = {}) =>
    toast.error(
      <ToastContent
        iconComponent={<FiX size={18} color="#ffffff" strokeWidth={3} />}
        message={msg}
        bgClass="toast-icon-error"
      />,
      { icon: false, closeButton: false, ...options },
    ),
  success: (msg, options = {}) =>
    toast.success(
      <ToastContent
        iconComponent={<FiCheck size={18} color="#ffffff" strokeWidth={3} />}
        message={msg}
        bgClass="toast-icon-success"
      />,
      { icon: false, closeButton: false, ...options },
    ),
  warning: (msg, options = {}) =>
    toast.warning(
      <ToastContent
        iconComponent={<span style={{ color: "#ffffff", fontWeight: "800", fontSize: "18px", lineHeight: 1 }}>!</span>}
        message={msg}
        bgClass="toast-icon-warning"
      />,
      { icon: false, closeButton: false, ...options },
    ),
};
