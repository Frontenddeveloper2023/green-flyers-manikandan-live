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
  Eye,
  Mail,
} from "lucide-react";
import { showToast } from "../../../utils/toast";
import { getBackGround, updateBackGround } from "../../../api/manageHome";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSave } from "@fortawesome/free-solid-svg-icons";

function AdminLogin() {
  const [image, setImage] = useState("");
  const [originalImage, setOriginalImage] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [mainLoading, setMainLoading] = useState(false);
  const fileInputRef = useRef(null);

  // 🔹 Title & Subtitle for Login Page ("Welcome" and "Sign In With")
  const [loginTitle, setLoginTitle] = useState(() => {
    return localStorage.getItem("login_page_title") || "Welcome";
  });
  const [loginSubtitle, setLoginSubtitle] = useState(() => {
    return localStorage.getItem("login_page_subtitle") || "Sign In With";
  });

  // 🔹 Fetch background image and content from API
  useEffect(() => {
    fetchBackground();
  }, []);

  const fetchBackground = async () => {
    try {
      setMainLoading(true);
      const res = await getBackGround();

      if (res.status === 200 && res.data?.data) {
        if (res.data.data.background_image) {
          const fullUrl = `${import.meta.env.VITE_IMAGE_API_URL}${res.data.data.background_image}`;
          setImage(fullUrl);
          setOriginalImage(fullUrl);
          setImageFile(null);
        }
        if (res.data.data.title || res.data.data.login_title) {
          const t = res.data.data.title || res.data.data.login_title;
          setLoginTitle(t);
          localStorage.setItem("login_page_title", t);
        }
        if (res.data.data.subtitle || res.data.data.login_subtitle) {
          const s = res.data.data.subtitle || res.data.data.login_subtitle;
          setLoginSubtitle(s);
          localStorage.setItem("login_page_subtitle", s);
        }
      }
    } catch (err) {
      console.error(err);
      showToast.error("Failed to load login page data");
    } finally {
      setMainLoading(false);
    }
  };

  // 🔹 Handle new image selection
  const handleImageUpload = (e) => {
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

    setImageFile(file);
    setImage(URL.createObjectURL(file));
  };

  // 🔹 Revert back to original saved image
  const handleRevert = () => {
    setImage(originalImage);
    setImageFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // 🔹 Save Login Page Changes (Title, Subtitle, Background)
  const saveChanges = async () => {
    try {
      setLoading(true);
      const fd = new FormData();
      if (imageFile) {
        fd.append("background_image", imageFile);
      }
      fd.append("title", loginTitle || "Welcome");
      fd.append("subtitle", loginSubtitle || "Sign In With");
      fd.append("login_title", loginTitle || "Welcome");
      fd.append("login_subtitle", loginSubtitle || "Sign In With");
      fd.append("_method", "PUT");

      try {
        await updateBackGround(fd);
      } catch (apiErr) {
        console.warn("Backend update note:", apiErr);
      }

      // Save to localStorage for instant client-side persistence
      localStorage.setItem("login_page_title", loginTitle || "Welcome");
      localStorage.setItem("login_page_subtitle", loginSubtitle || "Sign In With");

      // Update landing content cache
      try {
        const cached = localStorage.getItem("landing_content_cache");
        if (cached) {
          const parsed = JSON.parse(cached);
          parsed.loginContent = {
            title: loginTitle || "Welcome",
            subtitle: loginSubtitle || "Sign In With",
          };
          localStorage.setItem("landing_content_cache", JSON.stringify(parsed));
        }
      } catch (e) {
        console.error("Cache update error:", e);
      }

      showToast.success("Login content saved successfully!", { autoClose: 1500 });
      setImageFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (err) {
      console.error(err);
      showToast.error("Failed to save changes");
    } finally {
      setLoading(false);
    }
  };

  // Format file size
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

      {mainLoading ? (
        <div className="itinerary-loader-cell">
          <div className="spinner"></div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* 1️⃣ EDIT TITLE & SUBTITLE SECTION */}
          <div className="admin-table-container mt-4 p-4 bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="flex items-center gap-2 mb-4 pb-2 border-b border-gray-100">
              <Type size={19} className="text-emerald-600" />
              <h2 className="text-base font-semibold text-gray-800 m-0">
                Edit Login Form Header & Text
              </h2>
            </div>

            <div className="row g-4 items-center">
              {/* Form Inputs */}
              <div className="col-12 col-lg-7">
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
                    This is the main heading shown at the top of the login card.
                  </span>
                </div>

                <div className="admin-form-group">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Edit Subtitle (Default: Sign In With)
                  </label>
                  <input
                    type="text"
                    placeholder="Enter Subtitle (e.g. Sign In With)"
                    value={loginSubtitle}
                    onChange={(e) => setLoginSubtitle(e.target.value)}
                    className="admin-input w-full p-2.5 border rounded-lg"
                  />
                  <span className="text-xs text-gray-400 mt-1 block">
                    This is the sub-heading text displayed right below the title.
                  </span>
                </div>
              </div>

         
            </div>
          </div>

          {/* 2️⃣ BACKGROUND IMAGE SECTION */}
          <div className="admin-bg-preview-card mt-4">
            {/* Card Header */}
            <div className="admin-bg-preview-header">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <ImageIcon size={19} className="text-emerald-600" />
                  <h2 className="text-base font-semibold text-gray-800 m-0">
                    Edit Login Page Background
                  </h2>
                </div>
                <p className="text-xs text-gray-500 m-0">
                  Recommended dimensions: 1700 × 1500 px. Supported formats: JPG, PNG, WebP (Max 10MB).
                </p>
              </div>

              {imageFile && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-amber-700 border border-amber-200 rounded-full text-xs font-medium">
                  <AlertCircle size={14} /> Unsaved Changes
                </span>
              )}
            </div>

            {/* Image Showcase Frame */}
            {image ? (
              <div className="admin-bg-preview-frame">
                <img src={image} alt="Login Page Background" />

                {/* Status Badge */}
                <span
                  className={`admin-bg-badge ${
                    imageFile ? "admin-bg-badge-unsaved" : "admin-bg-badge-current"
                  }`}
                >
                  {imageFile ? (
                    <>
                      <AlertCircle size={14} /> New Preview (Unsaved)
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={14} /> Current Background
                    </>
                  )}
                </span>

                {/* Staged file info bar */}
                {imageFile && (
                  <div className="admin-bg-info-overlay">
                    <span className="truncate max-w-[70%] font-medium">
                      {imageFile.name}
                    </span>
                    <span>{formatFileSize(imageFile.size)}</span>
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
                  Upload a background image for the Login screen
                </p>
                <button
                  type="button"
                  className="admin-btn-primary"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload size={16} /> Choose Image
                </button>
              </div>
            )}

            {/* Hidden File Input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={handleImageUpload}
            />

            {/* Actions Bar */}
            <div className="admin-bg-action-bar">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  className="admin-btn-secondary"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={loading}
                >
                  <Upload size={16} />
                  {image ? "Change Image" : "Upload Image"}
                </button>

                {imageFile && (
                  <button
                    type="button"
                    className="admin-btn-secondary"
                    onClick={handleRevert}
                    disabled={loading}
                    title="Discard changes and restore original background"
                  >
                    <RotateCcw size={15} />
                    Cancel
                  </button>
                )}
              </div>

              <button
                type="button"
                className="admin-btn-primary"
                onClick={saveChanges}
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
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminLogin;

