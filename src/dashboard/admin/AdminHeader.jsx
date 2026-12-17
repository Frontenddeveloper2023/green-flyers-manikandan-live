// src/components/admin/AdminHeader.jsx
import React, { useState, useRef, useEffect } from "react";
import {
  X,
  Menu,
  Bell,
  User,
  Search,
  LogOut,
  Settings,
  User as UserIcon,
  ChevronDown,
} from "lucide-react";
import { Eye, EyeOff, Lock, LockOpen } from "lucide-react";
import { MdPassword } from "react-icons/md";
import { CgMenuLeft } from "react-icons/cg";
import { useDispatch } from "react-redux";
import { clearAuth } from "../../slices/adminSlice";
import {
  verifyOldPassword,
  passwordChange,
  logoutAdmin,
} from "../../api/adminService";
import { showToast } from "../../utils/toast";

const AdminHeader = ({ sidebarOpen, setSidebarOpen, adminStats }) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dispatch = useDispatch();
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
  const [showOldPass, setShowOldPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [varifyOldPass, setVarifyOldPass] = useState(true);
  const [loading, setLoading] = useState(false);

  // const adminData = JSON.parse(localStorage.getItem("adminData")); // Removed

  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await logoutAdmin(); // Call API to revoke token
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      dispatch(clearAuth()); // Clear Redux state
      // Redirect to admin login
      window.location.href = import.meta.env.VITE_BASE_URL.replace(/\/+$/, "") + "/admin";
    }
  };

  const handleProfile = () => {
    setDropdownOpen(false);
  };

  const handleChangePassword = () => {
    setChangePasswordOpen(true);
    setDropdownOpen(false);
  };

  const handleOldPassword = (e) => {
    setOldPassword(e.target.value);
  };

  const handleNewPassword = (e) => {
    const value = e.target.value.replace(/\s+/g, "");
    setNewPassword(value);

    if (confirmPassword && confirmPassword !== value) {
      setPasswordError("Passwords do not match");
    } else {
      setPasswordError("");
    }
  };

  const handleConfirmPassword = (e) => {
    const value = e.target.value.replace(/\s+/g, "");
    setConfirmPassword(value);

    if (value !== newPassword) {
      setPasswordError("Passwords do not match");
    } else {
      setPasswordError("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!newPassword || !confirmPassword) {
      setPasswordError("Please fill all fields");
      showToast.error("Please fill all fields");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("Passwords do not match");
      showToast.error("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        password: newPassword,
      };

      const response = await passwordChange(payload);

      if (response.status === 200) {
        showToast.success("Password updated successfully 🔐");
        setPasswordError("");
        handleClosePasswordForm();
      }
    } catch (error) {
      console.error(error);

      if (error.response?.status === 422) {
        const msg = error.response.data.message || "Validation error";
        showToast.error(msg);
      } else if (error.response?.status === 401) {
        showToast.error("Session expired. Please login again.");
      } else {
        showToast.error("Something went wrong. Try again later.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClosePasswordForm = () => {
    setChangePasswordOpen(false);
    setOldPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setVarifyOldPass(true);
    setPasswordError("");
    setShowOldPass(false);
    setShowNewPass(false);
    setShowConfirmPass(false);
  };

  const handlecheckOldPassword = async (e) => {
    e.preventDefault();

    if (!oldPassword?.trim()) {
      setPasswordError("Enter Old Password");
      showToast.error("Please enter your old password");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        // id: adminData.id, // Removed ID requirement, relying on session
        old_password: oldPassword,
      };

      const response = await verifyOldPassword(payload);

      if (response.data.success) {
        setPasswordError("");
        setVarifyOldPass(false);
        showToast.success("Old password verified successfully");
      } else {
        showToast.error(response.data.message || "Invalid old password");
      }
    } catch (error) {
      showToast.error(
        error.response?.data?.message ||
          "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <>
      <header className="admin-header-panel">
        <button
          className="admin-icon-btn menu-bar menu-bar-mobile"
          onClick={handleSidebar}
        >
          <CgMenuLeft size={20} />
        </button>

        <div className="admin-header-right">
          {/* <button className="admin-icon-btn">
                        <Bell size={20} />
                        <span className="admin-notification-badge">3</span>
                    </button> */}

          <div className="admin-user-dropdown" ref={dropdownRef}>
            <button
              className="admin-user-profile"
              onClick={() => setDropdownOpen(!dropdownOpen)}
            >
              <div className="admin-user-avatar">
                <User size={20} />
              </div>
              <div className="admin-user-info">
                <span className="admin-user-name">Admin</span>
              </div>
              <ChevronDown
                size={16}
                className={`dropdown-chevron ${dropdownOpen ? "rotate-180" : ""}`}
              />
            </button>

            {dropdownOpen && (
              <div className="admin-dropdown-menu">
                <button
                  className="dropdown-item"
                  onClick={handleChangePassword}
                >
                  <MdPassword size={16} />
                  <span>Change Password</span>
                </button>
                <div className="dropdown-divider"></div>
                <button
                  className="dropdown-item dropdown-item-logout"
                  onClick={handleLogout}
                >
                  <LogOut size={16} />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>
      {changePasswordOpen && (
        <div className="dashboard-form-overlay">
          <div className="password-form-container">
            <div className="dashboard-form-header">
              <div className="dashboard-form-title">
                <MdPassword size={24} className="dashboard-form-title-icon" />
                <h3>Change Password</h3>
              </div>
              <button
                className="dashboard-close-btn"
                onClick={handleClosePasswordForm}
                aria-label="Close edit profile"
              >
                <X size={20} />
              </button>
            </div>

            <form className="Edit-form">
              {varifyOldPass && (
                <div className="password">
                  <label>Old Password</label>
                  <div className="edit-input-userName flex items-center">
                    <input
                      value={oldPassword}
                      type={showOldPass ? "text" : "password"}
                      placeholder="Enter Old Password"
                      onChange={handleOldPassword}
                      style={{ outline: "none" }}
                      required
                    />

                    <span onClick={() => setShowOldPass(!showOldPass)}>
                      {showOldPass ? <Eye size={18} /> : <EyeOff size={18} />}
                    </span>
                  </div>
                </div>
              )}

              {!varifyOldPass && (
                <div>
                  <div className="password">
                    <label>New Password</label>
                    <div className="edit-input-userName flex items-center">
                      <input
                        value={newPassword}
                        type={showNewPass ? "text" : "password"}
                        placeholder="Enter New Password"
                        onChange={handleNewPassword}
                        style={{ outline: "none" }}
                      />

                      <span onClick={() => setShowNewPass(!showNewPass)}>
                        {showNewPass ? <Eye size={18} /> : <EyeOff size={18} />}
                      </span>
                    </div>
                  </div>

                  <div className="password">
                    <label>Confirm Password</label>
                    <div className="edit-input-userName flex items-center">
                      <input
                        value={confirmPassword}
                        type={showConfirmPass ? "text" : "password"}
                        placeholder="Enter Confirm Password"
                        onChange={handleConfirmPassword}
                        style={{ outline: "none" }}
                      />

                      <span
                        onClick={() => setShowConfirmPass(!showConfirmPass)}
                      >
                        {showConfirmPass ? (
                          <LockOpen size={18} />
                        ) : (
                          <Lock size={18} />
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {passwordError && (
                <p
                  style={{
                    color: "red",
                    fontSize: "13px",
                    marginBottom: "0px",
                  }}
                >
                  {passwordError}
                </p>
              )}

              <div className="form-actions">
                {loading && (
                  <>
                    <div className="Edit-Submit flex justify-center items-center">
                      <div className="admin-loading-spinner"></div>
                      <span>Verifying...</span>
                    </div>
                  </>
                )}

                {!loading && varifyOldPass && (
                  <button
                    className="Edit-Submit"
                    onClick={handlecheckOldPassword}
                  >
                    Submit
                  </button>
                )}

                {!loading && !varifyOldPass && (
                  <button className="Edit-Submit" onClick={handleSubmit}>
                    Save Changes
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminHeader;
