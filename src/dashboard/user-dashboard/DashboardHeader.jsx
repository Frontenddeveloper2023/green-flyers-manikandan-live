import React, { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { showToast } from "../../utils/toast";
import { FileText, X, UserPen as FaUserEdit, Upload as FaUpload } from "lucide-react";

import {
  faBell,
  faUser,
  faSignOutAlt,
  faCog,
  faExclamationTriangle,
  faEdit,
  faChevronDown,
  faNewspaper,
} from "@fortawesome/free-solid-svg-icons";
import { useSelector, useDispatch } from "react-redux";
import { updateProfile, logout } from "../../slices/userSlice";

import logo1 from "../../assets/images/logo-backup.webp";
import profile from "../../assets/images/profile.png";
import bgLarge from "/header-bg3.webp";
import bgSmall from "/5.webp";
import { Link, useNavigate } from "react-router-dom";
import useLandingData from "../../hooks/useLandingData";
import { formatCta2Url } from "../../utils/prefixHelper";
import "../../Pages/Header/Header.css";
import {
  editUser,
  getNotificationSend,
  updateNotification,
  logoutUser,
} from "../../Redux";
// import { bootstrapCSRF } from '../...../Reduxapi';

const DashboardHeader = ({ onOpenTripDetails }) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  // Dynamic Landing data for CTA 2 Green Skies Newsroom button
  const { data: landingData } = useLandingData();

  const cta2BtnName =
    landingData?.callToAction2?.button_name ||
    landingData?.callToAction2?.button_text ||
    localStorage.getItem("cta2_button_name") ||
    localStorage.getItem("cta2_button_text") ||
    "Green Skies Newsroom";

  const cta2BtnUrl = formatCta2Url(
    landingData?.callToAction2?.button_url ||
    landingData?.callToAction2?.button_link ||
    landingData?.callToAction2?.url ||
    landingData?.callToAction2?.link ||
    localStorage.getItem("cta2_button_url") ||
    "/greenskies"
  );

  const [isEditOptionOpen, setIsEditOptionOpen] = useState(false);
  const [editFirstName, setEditFirstName] = useState("");
  const [editLastName, setEditLastName] = useState("");
  const [editUserProfile, setEditUserProfile] = useState(null); // preview (URL or default)
  const [uploadedFile, setUploadedFile] = useState(null);
  const [loading, setLoading] = useState(false); // actual File object
  const [error, setError] = useState(false);
  const [success, setSuccess] = useState(false);
  const [adminNotifications, setAdminNotifications] = useState([]);
  const Navigation = useNavigate();

  const userData = useSelector((state) => state.userData);
  const dispatch = useDispatch();

  const dropdownRef = useRef(null);
  const notificationsRef = useRef(null);
  const fileInputRef = useRef(null);

  const resolveProfileImage = (profilePic) => {
    if (!profilePic) return profile;

    if (/^https?:\/\//i.test(profilePic)) {
      return profilePic;
    }

    return `${import.meta.env.VITE_IMAGE_API_URL.replace(/\/$/, "")}/${profilePic.replace(/^\/+/, "")}`;
  };

  useEffect(() => {
    if (userData) {
      const nameParts = (userData.name || "").trim().split(/\s+/);
      setEditFirstName(nameParts[0] || "");
      setEditLastName(nameParts.slice(1).join(" ") || "");

      setEditUserProfile(resolveProfileImage(userData.profilePic));

      setUploadedFile(null);
    }
  }, [userData, isEditOptionOpen]);

  // Handle Escape key to close modal
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape") {
        handleCloseEditModal();
      }
    };
    if (isEditOptionOpen) {
      window.addEventListener("keydown", handleEscape);
    }
    return () => window.removeEventListener("keydown", handleEscape);
  }, [isEditOptionOpen]);

  useEffect(() => {
    let intervalId;

    const fetchNotifications = async () => {
      try {
        const res = await getNotificationSend(userData.userId);

        if (res.data.success) {
          setAdminNotifications(res.data.notifications || []);

          // console.log("Fetched notifications", res.data.notifications);
        }
      } catch (error) {
        console.error("Failed to load notifications", error);
        // ❌ no toast spam
      }
    };

    // initial fetch
    fetchNotifications();

    // poll every 3 seconds
    intervalId = setInterval(fetchNotifications, 3000);

    return () => clearInterval(intervalId);
  }, [userData.userId]);

  useEffect(() => {
    return () => {
      if (editUserProfile?.startsWith("blob:")) {
        URL.revokeObjectURL(editUserProfile);
      }
    };
  }, [editUserProfile]);

  const [bgImage, setBgImage] = useState(
    window.innerWidth <= 600 ? bgSmall : bgLarge,
  );

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth <= 600) {
        setBgImage(bgSmall);
      } else {
        setBgImage(bgLarge);
      }
    };

    window.addEventListener("resize", handleResize);

    // cleanup
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
      if (
        notificationsRef.current &&
        !notificationsRef.current.contains(event.target)
      ) {
        setIsNotificationsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Event handlers
  const handleLogout = async () => {
    try {
      await logoutUser(); // Call API to clear cookie
    } catch (error) {
      console.error("Logout failed", error);
    }

    // 1️⃣ Clear Redux auth state
    dispatch(logout());

    // 2️⃣ Redirect AFTER logout is done
    Navigation("/");
  };

  const handleEditProfilePicture = useCallback((e) => {
    e.stopPropagation();
    e.preventDefault();
    setIsDropdownOpen(false);
    setIsEditOptionOpen(true);
  }, []);

  const MAX_FILE_SIZE_MB = 5;
  const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const isValidType = file.type.startsWith("image/");

    if (!isValidType) {
      showToast.error("Only image files are allowed");
      e.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      showToast.error("File size must be 5 MB or less");
      e.target.value = "";
      return;
    }

    // ✅ Store file
    setUploadedFile(file);

    // ✅ Update preview ONLY when file exists
    const previewUrl = URL.createObjectURL(file);
    setEditUserProfile(previewUrl);
  };

  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  const seconds = String(now.getSeconds()).padStart(2, "0");
  const formattedDate = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;

  const handleEditSubmit = async (e) => {
    if (e) e.preventDefault();

    const firstName = (editFirstName || "").trim();
    const lastName = (editLastName || "").trim();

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
    if (!nameRegex.test(firstName)) {
      showToast.error("First Name should only contain letters");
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
    if (!nameRegex.test(lastName)) {
      showToast.error("Last Name should only contain letters");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();

      const fullName = `${firstName} ${lastName}`;

      // ✅ MATCH BACKEND FIELD NAMES EXACTLY
      formData.append("userName", fullName);
      formData.append("lastModification", formattedDate);

      // ✅ Only send image if selected
      if (uploadedFile) {
        formData.append("profilePic", uploadedFile);
      }

      // ✅ Laravel-style PUT override (if backend needs it)
      formData.append("_method", "PUT");

      const response = await editUser(userData.userId, formData);

      if (response.status === 200 || response.status === 201) {
        const updatedUserFromAPI = response.data.user;

        dispatch(
          updateProfile({
            ...userData,
            name: updatedUserFromAPI.userName,
            profilePic: updatedUserFromAPI.profilePic || userData.profilePic,
            lastModified: updatedUserFromAPI.lastModification,
          }),
        );

        setIsEditOptionOpen(false);
        showToast.success("Profile updated successfully 🎉");
      }
    } catch (error) {
      showToast.error(error.response?.data?.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  const handleCloseEditModal = () => {
    // Reset form state when closing
    if (userData) {
      const nameParts = (userData.name || "").trim().split(/\s+/);
      setEditFirstName(nameParts[0] || "");
      setEditLastName(nameParts.slice(1).join(" ") || "");
      setEditUserProfile(resolveProfileImage(userData.profilePic) || profile);
    }
    setIsEditOptionOpen(false);
    setError(false);
    setSuccess(false);
  };

  const handleNotificationClick = (notification) => {
    const targetId =
      notification?.ItineraryId ||
      notification?.itineraryId ||
      notification?.itinerary_id ||
      notification?.Itinerary_id;

    if (onOpenTripDetails) {
      onOpenTripDetails(targetId, "past");
    }
    handleNotificationRead(notification.id);
  };

  const handleNotificationRead = async (id) => {
    try {
      await updateNotification(id);
      // fetchNotifications();
      setIsNotificationsOpen(false);
    } catch (error) {
      console.error("Failed to update notification", error);
      showToast.error("Failed to mark notification as read");
    }
  };

  const unreadCount = adminNotifications.filter(
    (n) => n.is_read === "false",
  ).length;

  const formatDate = (dateStr) => {
    if (!dateStr) return "";

    const formatted = dateStr.replace(" ", "T");
    const date = new Date(formatted);

    if (isNaN(date)) return "Invalid Date";

    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();

    return `${day}/${month}/${year}`;
  };

  return (
    <div
      className="dashboard-header"
      style={{
        backgroundImage: `url(${bgImage})`,
        backgroundSize: "cover",
      }}
    >
      <div className="container">
        {/* Left Side - Logo */}
        <div className="header-logo">
          <Link to="/" className="flex items-center">
            <img
              src={logo1}
              alt="Green Flyers Logo"
              className="hero-logo"
              width="162"
              height="109"
              decoding="async"
            />
          </Link>
          {/* <span className='logo-text'>Green Flyers Club</span> */}
        </div>

        {/* Right Side - User Actions */}
        {/* ========================================================================= */}
        {/* PREVIOUS HEADER DESIGN (RESTORED / ENABLED)                               */}
        {/* ========================================================================= */}
        <div className="header-actions !flex !flex-row !items-center !justify-end !gap-2 sm:!gap-3">
          <div className="order-1">
            {(() => {
              const isExternal =
                cta2BtnUrl.startsWith("http://") ||
                cta2BtnUrl.startsWith("https://");
              return isExternal ? (
                <a
                  href={cta2BtnUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hero-auth-btn newsroom-btn max-sm:!w-[32px] max-sm:!h-[32px] max-sm:!p-0 max-sm:!rounded-full max-sm:!inline-flex max-sm:!items-center max-sm:!justify-center"
                  title={cta2BtnName}
                  aria-label={cta2BtnName}
                >
                  <FontAwesomeIcon icon={faNewspaper} className="max-sm:!text-[13px]" />
                  <span className="max-sm:!hidden">{cta2BtnName}</span>
                </a>
              ) : (
                <Link
                  to={cta2BtnUrl}
                  className="hero-auth-btn newsroom-btn max-sm:!w-[32px] max-sm:!h-[32px] max-sm:!p-0 max-sm:!rounded-full max-sm:!inline-flex max-sm:!items-center max-sm:!justify-center"
                  title={cta2BtnName}
                  aria-label={cta2BtnName}
                >
                  <FontAwesomeIcon icon={faNewspaper} className="max-sm:!text-[13px]" />
                  <span className="max-sm:!hidden">{cta2BtnName}</span>
                </Link>
              );
            })()}
          </div>

          <div className="!flex !items-center !gap-2 sm:!gap-3 order-2">
            <div className="notification-wrapper" ref={notificationsRef}>
              <button
                className={`notification-btn ${adminNotifications.length > 0 ? "has-notifications" : ""} !w-[32px] !h-[32px] sm:!w-[40px] sm:!h-[40px] !text-[12px] sm:!text-[15px]`}
                onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
              >
                <FontAwesomeIcon icon={faBell} />
                {unreadCount > 0 && (
                  <span className="notification-badge !w-[15px] !h-[15px] !text-[9px] -top-1 -right-1">
                    {unreadCount}
                  </span>
                )}
              </button>

              {isNotificationsOpen && (
                <div className="notifications-dropdown">
                  <div className="notifications-header">
                    <h3>Notifications</h3>
                  </div>

                  {adminNotifications.length > 0 ? (
                    <div className="notifications-list">
                      {adminNotifications.map((item) => {
                        const isRead = item.is_read === "true";

                        return (
                          <div key={item.id} className={`notification-item`}>
                            <FontAwesomeIcon
                              icon={faExclamationTriangle}
                              className="notification-icon"
                            />

                            <div className="notification-content">
                              <>
                                <h4>{item.title}</h4>
                                <p>{item.message}</p>
                              </>

                              <span className="notification-date">
                                <span className="notification-date">
                                  {formatDate(item.created_at)}
                                </span>
                              </span>
                            </div>

                            <button
                              className={`action-btn 
        ${item.status === "approved" ? "btn-approved" : ""} 
        ${item.status === "rejected" || item.status === "deleted" ? "btn-rejected" : ""}
        ${item.is_read === "true" ? "btn-disabled" : ""}
    `}
                              disabled={item.is_read === "true"}
                              onClick={() => {
                                if (item.is_read === "true") return;
                                handleNotificationClick(item);
                              }}
                            >
                              {item.status === "deleted" ||
                                item.status === "reminder"
                                ? "Read"
                                : "View"}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="no-notifications">
                      <p>No notifications</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="hero-user-menu" ref={dropdownRef}>
              <button
                className="user-profile-btn !p-0.5 sm:!p-2 !gap-0.5 sm:!gap-1"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                aria-label="User menu"
                aria-expanded={isDropdownOpen}
              >
                <div className="profile-pic max-sm:!w-[29.5px] max-sm:!h-[29.5px] !w-[32px] !h-[32px] sm:!w-[40px] sm:!h-[40px] !m-0">
                  <img
                    src={resolveProfileImage(userData.profilePic)}
                    alt="Profile"
                    className="profile-pic max-sm:!w-[29.5px] max-sm:!h-[29.5px] !w-[32px] !h-[32px] sm:!w-[40px] sm:!h-[40px] !m-0"
                    onError={(e) => {
                      e.target.src = profile;
                    }}
                  />
                </div>
                <span className="user-name header-user-name !hidden sm:!inline !text-[13px] md:!text-[14px]">
                  {(userData?.name || "").length > 10
                    ? (userData?.name || "").substring(0, 10) + "…"
                    : userData?.name || ""}
                </span>

                <FontAwesomeIcon
                  icon={faChevronDown}
                  className={`dropdown-arrow header-dropdown-icon max-sm:!text-[9px] !text-[10px] sm:!text-xs ${isDropdownOpen ? "rotate" : ""}`}
                />
              </button>

              {isDropdownOpen && (
                <div className="profile-home">
                  <div className="dropdown-profile-info">
                    <div className="profile-header">
                      <div className="profile-image-section">
                        <div className="profile-image-container">
                          <img
                            src={resolveProfileImage(userData.profilePic)}
                            alt="Profile"
                            className="dropdown-profile-pic"
                            onError={(e) => {
                              e.target.src = profile;
                            }}
                          />
                          <button
                            className="edit-profile-icon"
                            onClick={handleEditProfilePicture}
                            title="Edit profile picture"
                            aria-label="Edit profile picture"
                          >
                            <FontAwesomeIcon icon={faEdit} />
                          </button>
                        </div>
                      </div>
                      <div className="profile-details">
                        <div className="name-section text-left">
                          <h4>{userData?.name}</h4>
                          {userData?.lastModified && (
                            <p
                              style={{
                                fontSize: "11px",
                                color: "#666",
                                marginTop: "2px",
                                marginBottom: "0",
                              }}
                            >
                              Last updated:{" "}
                              {new Date(userData.lastModified).toLocaleString(
                                "en-US",
                                {
                                  year: "numeric",
                                  month: "short",
                                  day: "numeric",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                  hour12: true,
                                },
                              )}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="dropdown-divider-user"></div>

                  <div className="dropdown-menu1">
                    <button
                      className="dropdown-item1 logout-item"
                      onClick={handleLogout}
                    >
                      <FontAwesomeIcon
                        icon={faSignOutAlt}
                        className="dropdown-icon"
                      />
                      <span>Logout</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* NEW ICON-ONLY / COMPACT ACTIONS NAVBAR (COMMENTED OUT AS REQUESTED)        */}
        {/* ========================================================================= */}
        {/*
        <div className="header-actions !flex !flex-row !items-center !justify-end !gap-2 sm:!gap-3">
          <div>
            {(() => {
              const isExternal =
                cta2BtnUrl.startsWith("http://") ||
                cta2BtnUrl.startsWith("https://");
              return isExternal ? (
                <a
                  href={cta2BtnUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hero-auth-btn newsroom-btn !w-8 !h-8 sm:!w-9 sm:!h-9 md:!w-auto md:!h-auto !p-0 md:!py-1.5 md:!px-3.5 !rounded-full md:!rounded-xl !inline-flex !items-center !justify-center !gap-1.5 !shadow-sm hover:!shadow-md hover:!-translate-y-0.5 !transition-all"
                  title={cta2BtnName}
                  aria-label={cta2BtnName}
                >
                  <FontAwesomeIcon icon={faNewspaper} className="!text-[12px] sm:!text-[13px] md:!text-[11px]" />
                  <span className="!hidden md:!inline !text-[13px] lg:!text-[14px] !whitespace-nowrap">{cta2BtnName}</span>
                </a>
              ) : (
                <Link
                  to={cta2BtnUrl}
                  className="hero-auth-btn newsroom-btn !w-8 !h-8 sm:!w-9 sm:!h-9 md:!w-auto md:!h-auto !p-0 md:!py-1.5 md:!px-3.5 !rounded-full md:!rounded-xl !inline-flex !items-center !justify-center !gap-1.5 !shadow-sm hover:!shadow-md hover:!-translate-y-0.5 !transition-all"
                  title={cta2BtnName}
                  aria-label={cta2BtnName}
                >
                  <FontAwesomeIcon icon={faNewspaper} className="!text-[12px] sm:!text-[13px] md:!text-[11px]" />
                  <span className="!hidden md:!inline !text-[13px] lg:!text-[14px] !whitespace-nowrap">{cta2BtnName}</span>
                </Link>
              );
            })()}
          </div>

          <div className="notification-wrapper" ref={notificationsRef}>
            <button
              className={`notification-btn ${adminNotifications.length > 0 ? "has-notifications" : ""} !w-[32px] !h-[32px] sm:!w-[36px] sm:!h-[36px] md:!w-[38px] md:!h-[38px] !text-[12px] sm:!text-[14px] !rounded-full !flex !items-center !justify-center !p-0`}
              onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
              title="Notifications"
              aria-label="Notifications"
            >
              <FontAwesomeIcon icon={faBell} />
              {unreadCount > 0 && (
                <span className="notification-badge !w-[15px] !h-[15px] !text-[9px] -top-1 -right-1">
                  {unreadCount}
                </span>
              )}
            </button>

            {isNotificationsOpen && (
              <div className="notifications-dropdown">
                <div className="notifications-header">
                  <h3>Notifications</h3>
                </div>

                {adminNotifications.length > 0 ? (
                  <div className="notifications-list">
                    {adminNotifications.map((item) => {
                      const isRead = item.is_read === "true";

                      return (
                        <div key={item.id} className={`notification-item`}>
                          <FontAwesomeIcon
                            icon={faExclamationTriangle}
                            className="notification-icon"
                          />

                          <div className="notification-content">
                            <>
                              <h4>{item.title}</h4>
                              <p>{item.message}</p>
                            </>

                            <span className="notification-date">
                              <span className="notification-date">
                                {formatDate(item.created_at)}
                              </span>
                            </span>
                          </div>

                          <button
                            className={`action-btn 
      ${item.status === "approved" ? "btn-approved" : ""} 
      ${item.status === "rejected" || item.status === "deleted" ? "btn-rejected" : ""}
      ${item.is_read === "true" ? "btn-disabled" : ""}
  `}
                            disabled={item.is_read === "true"}
                            onClick={() => {
                              if (item.is_read === "true") return;
                              handleNotificationClick(item);
                            }}
                          >
                            {item.status === "deleted" ||
                              item.status === "reminder"
                              ? "Read"
                              : "View"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="no-notifications">
                    <p>No notifications</p>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="hero-user-menu" ref={dropdownRef}>
            <button
              className="user-profile-btn !p-0 md:!py-1 md:!px-2.5 !border-0 md:!border md:!border-[#c8e6c9]/60 !bg-transparent md:!bg-white/80 md:!rounded-xl !cursor-pointer !flex !items-center !gap-1.5"
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              aria-label="User menu"
              aria-expanded={isDropdownOpen}
              title={userData?.name || "User Profile"}
            >
              <div className="profile-pic !w-[32px] !h-[32px] sm:!w-[36px] sm:!h-[36px] md:!w-[34px] md:!h-[34px] !m-0 !rounded-full !overflow-hidden !border-2 !border-[#1e6091] !shadow-sm hover:!shadow-md hover:!scale-105 md:hover:!scale-100 !transition-all">
                <img
                  src={resolveProfileImage(userData.profilePic)}
                  alt="Profile"
                  className="profile-pic !w-full !h-full !object-cover !m-0"
                  onError={(e) => {
                    e.target.src = profile;
                  }}
                />
              </div>

              <span className="user-name header-user-name !hidden md:!inline !text-[13px] lg:!text-[14px] !font-semibold !text-neutral-700">
                {(userData?.name || "").length > 10
                  ? (userData?.name || "").substring(0, 10) + "…"
                  : userData?.name || "User"}
              </span>

              <FontAwesomeIcon
                icon={faChevronDown}
                className={`dropdown-arrow header-dropdown-icon !hidden md:!inline !text-[10px] sm:!text-xs ${isDropdownOpen ? "rotate" : ""}`}
              />
            </button>

            {isDropdownOpen && (
              <div className="profile-home">
                <div className="dropdown-profile-info">
                  <div className="profile-header">
                    <div className="profile-image-section">
                      <div className="profile-image-container">
                        <img
                          src={resolveProfileImage(userData.profilePic)}
                          alt="Profile"
                          className="dropdown-profile-pic"
                          onError={(e) => {
                            e.target.src = profile;
                          }}
                        />
                        <button
                          className="edit-profile-icon"
                          onClick={handleEditProfilePicture}
                          title="Edit profile picture"
                          aria-label="Edit profile picture"
                        >
                          <FontAwesomeIcon icon={faEdit} />
                        </button>
                      </div>
                    </div>
                    <div className="profile-details">
                      <div className="name-section text-left">
                        <h4>{userData?.name}</h4>
                        {userData?.lastModified && (
                          <p
                            style={{
                              fontSize: "11px",
                              color: "#666",
                              marginTop: "2px",
                              marginBottom: "0",
                            }}
                          >
                            Last updated:{" "}
                            {new Date(userData.lastModified).toLocaleString(
                              "en-US",
                              {
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                                hour12: true,
                              },
                            )}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="dropdown-divider-user"></div>

                <div className="dropdown-menu1">
                  <button
                    className="dropdown-item1 logout-item"
                    onClick={handleLogout}
                  >
                    <FontAwesomeIcon
                      icon={faSignOutAlt}
                      className="dropdown-icon"
                    />
                    <span>Logout</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
        */}
      </div>

      {/* Edit Profile Modal */}
      {isEditOptionOpen &&
        createPortal(
          <div
            className="dashboard-form-overlay !fixed !inset-0 !z-[9999] !w-screen !h-screen !flex !items-center !justify-center !p-4 !bg-black/50 !backdrop-blur-[4px] !overflow-y-auto"
            onClick={handleCloseEditModal}
          >
            <div
              className="edit-form-container !relative !m-auto !w-full !max-w-[420px] !max-h-[90vh] !overflow-y-auto !bg-white !rounded-2xl !shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="dashboard-form-header">
                <div className="dashboard-form-title">
                  <FaUserEdit size={24} className="dashboard-form-title-icon" />
                  <h3>Edit profile</h3>
                </div>
                <button
                  className="dashboard-close-btn"
                  onClick={handleCloseEditModal}
                  aria-label="Close edit profile"
                >
                  <X size={20} />
                </button>
              </div>

              <form className="Edit-form" onSubmit={handleEditSubmit}>
                <div className="edit-profile-pic">
                  <img
                    src={editUserProfile}
                    alt="Profile preview"
                    onError={(e) => {
                      e.target.src = profile;
                    }}
                  />
                  <label
                    className="edit-Image-icon"
                    title="Change profile picture"
                  >
                    <FaUpload />
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      style={{ display: "none" }}
                      onChange={handleFileSelect}
                    />
                  </label>
                </div>

                <div className="edit-name">
                  <input
                    id="firstName"
                    className="edit-input-userName"
                    value={editFirstName}
                    type="text"
                    placeholder="First Name"
                    onChange={(e) => setEditFirstName(e.target.value)}
                    required
                    minLength={3}
                    maxLength={15}
                  />
                </div>

                <div className="edit-name">
                  <input
                    id="lastName"
                    className="edit-input-userName"
                    value={editLastName}
                    type="text"
                    placeholder="Last Name"
                    onChange={(e) => setEditLastName(e.target.value)}
                    required
                    minLength={1}
                    maxLength={15}
                  />
                </div>

                {/* <div className="form-actions">
                                <button type="submit" className="Edit-Submit">
                                    Save Changes
                                </button>
                            </div> */}

                <button className="vendors-upload-btn">
                  {loading ? (
                    <>
                      <div className="vendors-loading-spinner"></div>
                      Changing...
                    </>
                  ) : (
                    <>
                      <FileText size={16} />
                      Save Changes
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};

export default DashboardHeader;
