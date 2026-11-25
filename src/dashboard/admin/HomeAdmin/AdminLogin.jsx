import React, { useEffect, useState, useRef } from "react";
import {
  Home,
  ArrowRight,
  Loader,
  Upload,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  Type,
  User,
  ShieldCheck,
} from "lucide-react";
import { showToast } from "../../../utils/toast";
import {
  getBackGround,
  updateBackGround,
  getLoginPageContent,
  updateLoginPageContent,
} from "../../../api/manageHome";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSave } from "@fortawesome/free-solid-svg-icons";

function AdminLogin() {
  const [activeTab, setActiveTab] = useState("admin"); // 'admin' | 'user'

  // ================= ADMIN LOGIN BACKGROUND STATE =================
  const [adminImage, setAdminImage] = useState("");
  const [adminOriginalImage, setAdminOriginalImage] = useState("");
  const [adminImageFile, setAdminImageFile] = useState(null);
  const [adminLoading, setAdminLoading] = useState(false);
  const adminFileInputRef = useRef(null);

  // ================= USER LOGIN BACKGROUND & CONTENT STATE =================
  const [userImage, setUserImage] = useState("");
  const [userOriginalImage, setUserOriginalImage] = useState("");
  const [userImageFile, setUserImageFile] = useState(null);
  const [userLoading, setUserLoading] = useState(false);
  const userFileInputRef = useRef(null);

  const [loginTitle, setLoginTitle] = useState(() => {
    return localStorage.getItem("login_page_title") || "Welcome";
  });
  const [loginDescription, setLoginDescription] = useState(() => {
    return (
      localStorage.getItem("login_page_description") ||
      localStorage.getItem("login_page_subtitle") ||
      "Sign In With"
    );
  });
  const [contentLoading, setContentLoading] = useState(false);

  const [mainLoading, setMainLoading] = useState(false);

  // 🔹 Fetch backgrounds and content on mount
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setMainLoading(true);

      // 1. Fetch User Login Content
      try {
        const res = await getLoginPageContent();
        const contentData = res.data?.data || res.data;
        if (contentData) {
          const t = contentData.title ?? contentData.login_title;
          const d =
            contentData.description ??
            contentData.subtitle ??
            contentData.login_subtitle;

          if (t !== undefined && t !== null && t !== "") {
            setLoginTitle(t);
            localStorage.setItem("login_page_title", t);
          }
          if (d !== undefined && d !== null && d !== "") {
            setLoginDescription(d);
            localStorage.setItem("login_page_description", d);
            localStorage.setItem("login_page_subtitle", d);
          }
        }
      } catch (contentErr) {
        console.warn("Could not fetch loginpage-content:", contentErr);
      }

      // 2. Fetch Admin Background Image
      try {
        const bgRes = await getBackGround();
        if (bgRes.status === 200 && bgRes.data?.data) {
          if (bgRes.data.data.background_image) {
            const fullUrl = `${import.meta.env.VITE_IMAGE_API_URL}${bgRes.data.data.background_image}`;
            setAdminImage(fullUrl);
            setAdminOriginalImage(fullUrl);
            setAdminImageFile(null);
          }
        }
      } catch (bgErr) {
        console.warn("Could not fetch admin background image:", bgErr);
      }

      // 3. Fetch User Login Background Image (from localStorage or user bg)
      try {
        const savedUserBg = localStorage.getItem("user_login_background_image");
        if (savedUserBg) {
          setUserImage(savedUserBg);
          setUserOriginalImage(savedUserBg);
        } else if (adminImage) {
          setUserImage(adminImage);
          setUserOriginalImage(adminImage);
        }
      } catch (e) {
        console.warn("Could not load user bg:", e);
      }
    } catch (err) {
      console.error(err);
      showToast.error("Failed to load background data");
    } finally {
      setMainLoading(false);
    }
  };

  // ================= ADMIN BACKGROUND HANDLERS =================
  const handleAdminImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showToast.error("Please upload a valid image file");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      showToast.error("Image size must be less than 10MB");
      return;
    }

    setAdminImageFile(file);
    setAdminImage(URL.createObjectURL(file));
  };

  const handleAdminRevert = () => {
    setAdminImage(adminOriginalImage);
    setAdminImageFile(null);
    if (adminFileInputRef.current) {
      adminFileInputRef.current.value = "";
    }
  };

  const saveAdminBackground = async () => {
    try {
      setAdminLoading(true);

      if (adminImageFile) {
        const formData = new FormData();
        formData.append("background_image", adminImageFile);

        const res = await updateBackGround(formData);
        if (res.status === 200) {
          const newPath = res.data?.data?.background_image;
          if (newPath) {
            const fullUrl = `${import.meta.env.VITE_IMAGE_API_URL}${newPath}`;
            setAdminImage(fullUrl);
            setAdminOriginalImage(fullUrl);
          }
          setAdminImageFile(null);
        }
      }

      showToast.success("Admin background saved successfully!", { autoClose: 1500 });
    } catch (err) {
      console.error(err);
      showToast.error("Failed to save admin background");
    } finally {
      setAdminLoading(false);
    }
  };

  // ================= USER BACKGROUND & CONTENT HANDLERS =================
  const handleUserImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showToast.error("Please upload a valid image file");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      showToast.error("Image size must be less than 10MB");
      return;
    }

    setUserImageFile(file);
    setUserImage(URL.createObjectURL(file));
  };

  const handleUserRevert = () => {
    setUserImage(userOriginalImage);
    setUserImageFile(null);
    if (userFileInputRef.current) {
      userFileInputRef.current.value = "";
    }
  };

  const saveUserBackground = async () => {
    try {
      setUserLoading(true);

      if (userImageFile) {
        // Also sync background image via multipart/form-data
        const formData = new FormData();
        formData.append("background_image", userImageFile);
        formData.append("type", "user_login");

        try {
          const res = await updateBackGround(formData);
          if (res.status === 200 && res.data?.data?.background_image) {
            const fullUrl = `${import.meta.env.VITE_IMAGE_API_URL}${res.data.data.background_image}`;
            setUserImage(fullUrl);
            setUserOriginalImage(fullUrl);
            localStorage.setItem("user_login_background_image", fullUrl);
          }
        } catch (apiErr) {
          console.warn("Backend update error, saving to client state:", apiErr);
          localStorage.setItem("user_login_background_image", userImage);
          setUserOriginalImage(userImage);
        }
        setUserImageFile(null);
      }

      showToast.success("User login background saved successfully!", { autoClose: 1500 });
    } catch (err) {
      console.error(err);
      showToast.error("Failed to save user login background");
    } finally {
      setUserLoading(false);
    }
  };

  // Save User Form Header Text
  const saveUserContent = async () => {
    try {
      setContentLoading(true);

      const payload = {
        title: loginTitle,
        description: loginDescription,
      };

      await updateLoginPageContent(payload);

      localStorage.setItem("login_page_title", loginTitle || "Welcome");
      localStorage.setItem("login_page_description", loginDescription || "Sign In With");
      localStorage.setItem("login_page_subtitle", loginDescription || "Sign In With");

      try {
        const cached = localStorage.getItem("landing_content_cache");
        if (cached) {
          const parsed = JSON.parse(cached);
          parsed.loginContent = {
            title: loginTitle || "Welcome",
            subtitle: loginDescription || "Sign In With",
            description: loginDescription || "Sign In With",
          };
          parsed.loginPageContent = {
            title: loginTitle || "Welcome",
            description: loginDescription || "Sign In With",
          };
          localStorage.setItem("landing_content_cache", JSON.stringify(parsed));
        }
      } catch (e) {
        console.error("Cache update error:", e);
      }

      showToast.success("User login text saved successfully!", { autoClose: 1500 });
    } catch (err) {
      console.error(err);
      showToast.error("Failed to save user login text");
    } finally {
      setContentLoading(false);
    }
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return "";
    const kb = bytes / 1024;
    if (kb < 1024) return `${kb.toFixed(1)} KB`;
    return `${(kb / 1024).toFixed(2)} MB`;
  };

  return (
    <div className="admin-hero-panel">
      {/* Header */}
      <div className="admin-dashboard-header flex justify-between items-center">
        <h1>Login Page Settings</h1>

        <div className="flex flex-wrap gap-2 items-center text-[12px]">
          <div className="icon flex gap-1 items-center">
            <Home size={17} />
            <span>Dashboard</span>
          </div>
          <ArrowRight size={15} />
          <div>Login Page</div>
        </div>
      </div>

      {/* TWO TABS: ADMIN LOGIN BACKGROUND vs USER LOGIN PAGE */}
      <div className="flex items-center gap-3 mb-4 border-b border-gray-200 pb-2">
        <button
          type="button"
          onClick={() => setActiveTab("admin")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all cursor-pointer border-0 ${
            activeTab === "admin"
              ? "!bg-[#1565c0] !text-white shadow-sm"
              : "!bg-gray-100 hover:!bg-gray-200 !text-gray-700"
          }`}
        >
          <ShieldCheck size={16} />
          <span>Admin Login Background</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("user")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all cursor-pointer border-0 ${
            activeTab === "user"
              ? "!bg-[#2e7d32] !text-white shadow-sm"
              : "!bg-gray-100 hover:!bg-gray-200 !text-gray-700"
          }`}
        >
          <User size={16} />
          <span>User Login Background & Content</span>
        </button>
      </div>

      {mainLoading ? (
        <div className="itinerary-loader-cell">
          <div className="spinner"></div>
        </div>
      ) : activeTab === "admin" ? (
        /* ================= TAB 1: ADMIN LOGIN BACKGROUND ================= */
        <div className="space-y-6">
          <div className="admin-bg-preview-card mt-4">
            <div className="admin-bg-preview-header">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <ImageIcon size={19} className="text-blue-600" />
                  <h2 className="text-base font-semibold text-gray-800 m-0">
                    Edit Admin Login Background
                  </h2>
                </div>
                <p className="text-xs text-gray-500 m-0">
                  Background image applied exclusively to the administrator portal login page (/admin). Recommended dimensions: 1700 × 1500 px. Max 10MB.
                </p>
              </div>

              {adminImageFile && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-amber-700 border border-amber-200 rounded-full text-xs font-medium">
                  <AlertCircle size={14} /> Unsaved Changes
                </span>
              )}
            </div>

            {/* Showcase Frame */}
            {adminImage ? (
              <div className="admin-bg-preview-frame">
                <img src={adminImage} alt="Admin Login Background" />
                <span
                  className={`admin-bg-badge ${
                    adminImageFile ? "admin-bg-badge-unsaved" : "admin-bg-badge-current"
                  }`}
                >
                  {adminImageFile ? (
                    <>
                      <AlertCircle size={14} /> New Preview (Unsaved)
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={14} /> Current Admin Background
                    </>
                  )}
                </span>

                {adminImageFile && (
                  <div className="admin-bg-info-overlay">
                    <span className="truncate max-w-[70%] font-medium">
                      {adminImageFile.name}
                    </span>
                    <span>{formatFileSize(adminImageFile.size)}</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="admin-bg-empty-state">
                <ImageIcon size={48} className="text-gray-400 mb-2" />
                <p className="font-semibold text-gray-700 m-0 mb-1">
                  No Background Image Set
                </p>
                <p className="text-xs text-gray-500 m-0 mb-4">
                  Upload an image for the Admin login screen
                </p>
                <button
                  type="button"
                  className="btn !bg-[#1565c0] hover:!bg-[#0d47a1] !text-white px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-2"
                  onClick={() => adminFileInputRef.current?.click()}
                >
                  <Upload size={16} /> Choose Image
                </button>
              </div>
            )}

            <input
              ref={adminFileInputRef}
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={handleAdminImageUpload}
            />

            {/* Action Bar */}
            <div className="admin-bg-action-bar">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  className="admin-btn-secondary"
                  onClick={() => adminFileInputRef.current?.click()}
                  disabled={adminLoading}
                >
                  <Upload size={16} />
                  {adminImage ? "Change Image" : "Upload Image"}
                </button>

                {adminImageFile && (
                  <button
                    type="button"
                    className="admin-btn-secondary"
                    onClick={handleAdminRevert}
                    disabled={adminLoading}
                    title="Discard changes and restore original background"
                  >
                    <RotateCcw size={15} />
                    Cancel
                  </button>
                )}
              </div>

              <button
                type="button"
                className="btn !bg-[#1565c0] hover:!bg-[#0d47a1] !text-white px-5 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 cursor-pointer"
                onClick={saveAdminBackground}
                disabled={adminLoading}
              >
                {adminLoading ? (
                  <Loader size={18} className="dashboard-btn-spinner" />
                ) : (
                  <FontAwesomeIcon icon={faSave} />
                )}
                {adminLoading ? "Saving..." : "Save Admin Background"}
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* ================= TAB 2: USER LOGIN BACKGROUND & CONTENT ================= */
        <div className="space-y-6">
          {/* Form Header Content Box */}
          <div className="admin-table-container mt-4 p-4 bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="flex items-center gap-2 mb-4 pb-2 border-b border-gray-100">
              <Type size={19} className="text-emerald-600" />
              <h2 className="text-base font-semibold text-gray-800 m-0">
                Edit User Login Form Header & Text
              </h2>
            </div>

            <div className="row g-4 items-center">
              <div className="col-12 col-lg-8">
                <div className="admin-form-group mb-3">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Edit Title (Default: Welcome)
                  </label>
                  <input
                    type="text"
                    placeholder="Enter Title (e.g. Welcome)"
                    value={loginTitle}
                    onChange={(e) => setLoginTitle(e.target.value)}
                    className="admin-input w-full p-2.5 border rounded-lg"
                  />
                  <span className="text-xs text-gray-400 mt-1 block">
                    This is the main heading shown at the top of the user login card.
                  </span>
                </div>

                <div className="admin-form-group mb-3">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Edit Subtitle (Default: Sign In With)
                  </label>
                  <input
                    type="text"
                    placeholder="Enter Subtitle (e.g. Sign In With)"
                    value={loginDescription}
                    onChange={(e) => setLoginDescription(e.target.value)}
                    className="admin-input w-full p-2.5 border rounded-lg"
                  />
                  <span className="text-xs text-gray-400 mt-1 block">
                    This is the sub-heading text displayed right below the title.
                  </span>
                </div>

                <div className="mt-3 flex">
                  <button
                    type="button"
                    className="admin-btn-primary"
                    onClick={saveUserContent}
                    disabled={contentLoading}
                  >
                    {contentLoading ? (
                      <Loader size={18} className="dashboard-btn-spinner" />
                    ) : (
                      <FontAwesomeIcon icon={faSave} />
                    )}
                    {contentLoading ? "Saving..." : "Save Content"}
                  </button>
                </div>
              </div>
            </div>
          </div>

          
        </div>
      )}
    </div>
  );
}

export default AdminLogin;
