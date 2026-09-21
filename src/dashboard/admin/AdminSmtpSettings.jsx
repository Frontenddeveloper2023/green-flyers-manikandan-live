import React, { useState, useEffect } from "react";
import {
  Save,
  Mail,
  Server,
  Shield,
  Key,
  ArrowRight,
  Home,
  Loader,
  Eye,
  EyeOff,
} from "lucide-react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSave } from "@fortawesome/free-solid-svg-icons";
import { getSTMP, updateSTMP } from "../../api/adminService";
import { showToast } from "../../utils/toast";

const AdminSmtpSettings = () => {
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Default form structure for SMTP
  const [formData, setFormData] = useState({
    smtpHost: "",
    smtpPort: "",
    smtpUsername: "",
    smtpPassword: "",
    senderEmail: "",
    senderName: "",
    encryptionProtocol: "TLS",
  });

  useEffect(() => {
    const fetchSmtpSettings = async () => {
      try {
        const response = await getSTMP();
        const data = response.data?.data || response.data || {};
        setFormData({
          smtpHost: data.mail_host || "",
          smtpPort: data.mail_port || "",
          smtpUsername: data.mail_username || "",
          smtpPassword: data.mail_password || "",
          senderEmail: data.mail_from_address || "",
          senderName: data.mail_from_name || "",
          encryptionProtocol: data.mail_encryption || "TLS",
        });
      } catch (error) {
        console.error("Failed to fetch SMTP settings", error);
      }
    };
    fetchSmtpSettings();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const {
      smtpHost,
      smtpPort,
      smtpUsername,
      smtpPassword,
      senderEmail,
      senderName,
      encryptionProtocol,
    } = formData;

    if (
      !smtpHost ||
      !smtpPort ||
      !smtpUsername ||
      !smtpPassword ||
      !senderEmail ||
      !senderName ||
      !encryptionProtocol
    ) {
      showToast.error("All fields are required!");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        mail_host: formData.smtpHost,
        mail_port: formData.smtpPort,
        mail_username: formData.smtpUsername,
        mail_password: formData.smtpPassword,
        mail_encryption: formData.encryptionProtocol,
        mail_from_address: formData.senderEmail,
        mail_from_name: formData.senderName,
      };
      await updateSTMP(payload);
      showToast.success("SMTP Settings saved successfully!");
    } catch (error) {
      console.error("Failed to save SMTP settings", error);
      showToast.error("Failed to save SMTP settings.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-hero-panel">
      <div className="admin-dashboard-header flex justify-between items-center">
        <h1 className="">SMTP Settings</h1>
        <div className="flex flex-wrap gap-2 items-center text-[12px]">
          <div className="icon flex gap-1 items-center">
            <Home size={17} />
            <span>Dashboard</span>
          </div>
          <ArrowRight size={15} />
          <div className="div">SMTP Settings</div>
        </div>
      </div>

      <div className="admin-table-container">
        <div className="admin-controls">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* SMTP Host */}
              <div className="admin-form-group mb-0">
                <label>SMTP Host Server</label>
                <input
                  type="text"
                  name="smtpHost"
                  value={formData.smtpHost}
                  onChange={handleChange}
                  placeholder="e.g., smtp.gmail.com"
                  required
                  className="admin-input"
                />
              </div>

              {/* SMTP Port */}
              <div className="admin-form-group mb-0">
                <label>SMTP Port</label>
                <input
                  type="number"
                  name="smtpPort"
                  value={formData.smtpPort}
                  onChange={handleChange}
                  placeholder="e.g., 587 or 465"
                  required
                  className="admin-input"
                />
              </div>

              {/* SMTP Username */}
              <div className="admin-form-group mb-0">
                <label>SMTP Username (Email)</label>
                <input
                  type="email"
                  name="smtpUsername"
                  value={formData.smtpUsername}
                  onChange={handleChange}
                  placeholder="e.g., myemail@gmail.com"
                  required
                  className="admin-input"
                />
              </div>

              {/* SMTP Password */}
              <div className="admin-form-group mb-0">
                <label>App Password / SMTP Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="smtpPassword"
                    value={formData.smtpPassword}
                    onChange={handleChange}
                    placeholder="Enter your secure password"
                    required
                    autoComplete="new-password"
                    className="admin-input w-full pr-10"
                  />
                  {/* <button
                                    type="button"
                                    className="absolute inset-y-0 right-3 pr-3 flex items-center text-gray-500 hover:text-gray-700"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button> */}
                </div>
              </div>

              {/* Sender Email */}
              <div className="admin-form-group mb-0">
                <label>Sender Email Address (From)</label>
                <input
                  type="email"
                  name="senderEmail"
                  value={formData.senderEmail}
                  onChange={handleChange}
                  placeholder="e.g., noreply@greenflyers.com"
                  required
                  className="admin-input"
                />
              </div>

              {/* Sender Name */}
              <div className="admin-form-group mb-0">
                <label>Sender Name</label>
                <input
                  type="text"
                  name="senderName"
                  value={formData.senderName}
                  onChange={handleChange}
                  placeholder="e.g., Green Flyers Club"
                  required
                  className="admin-input"
                />
              </div>

              {/* Encryption Option */}
              <div className="admin-form-group mb-0">
                <label>Encryption Protocol</label>
                <select
                  name="encryptionProtocol"
                  value={formData.encryptionProtocol}
                  onChange={handleChange}
                  className="admin-input"
                >
                  <option value="tls">TLS</option>
                  <option value="ssl">SSL</option>
                  <option value="none">None</option>
                </select>
              </div>
            </div>

            <div className="faq-v-footer mt-2">
              <button
                type="submit"
                className="admin-btn-primary"
                disabled={loading}
              >
                {loading ? (
                  <Loader size={18} className="dashboard-btn-spinner" />
                ) : (
                  <FontAwesomeIcon icon={faSave} />
                )}
                {loading ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminSmtpSettings;
