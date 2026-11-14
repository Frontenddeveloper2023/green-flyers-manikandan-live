import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUser, faChevronDown, faSignOutAlt, faCog, faNewspaper } from "@fortawesome/free-solid-svg-icons";
import logo from '../../assets/images/logo-backup.webp';
import './Header.css';
import '../../dashboard/user-dashboard/Dashboard.css';
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../../slices/userSlice";
import { logoutUser } from '../../api/userService';
import useLandingData from '../../hooks/useLandingData';
import { getCta1Prefix } from '../../utils/prefixHelper';

const Header = () => {
    const [showDropdown, setShowDropdown] = useState(false);
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const headerRef = useRef(null);

    // ✅ Landing data for dynamic button names
    const { data: landingData } = useLandingData();

    // CTA 2 controls Green Skies Newsroom button name & link
    const cta2BtnName =
        landingData?.callToAction2?.button_name ||
        landingData?.callToAction2?.button_text ||
        localStorage.getItem("cta2_button_name") ||
        localStorage.getItem("cta2_button_text") ||
        "Green Skies Newsroom";

    const cta2BtnUrl =
        landingData?.callToAction2?.button_url ||
        landingData?.callToAction2?.button_link ||
        landingData?.callToAction2?.url ||
        landingData?.callToAction2?.link ||
        localStorage.getItem("cta2_button_url") ||
        "/greenskies";

    // CTA 1 controls Get Started button name
    const cta1BtnName =
        landingData?.callToAction1?.button_name ||
        landingData?.callToAction1?.button_text ||
        localStorage.getItem("cta1_button_name") ||
        localStorage.getItem("cta1_button_text") ||
        "Get Started";

    // ✅ USE REDUX AS SINGLE SOURCE OF TRUTH
    const { isLoggedIn, userId, name, email, profilePic } = useSelector(state =>
        state.userData || {}
    );

    const handleLogout = async () => {
        try {
            await logoutUser(); // Call API to clear cookie
        } catch (error) {
            console.error("Logout failed", error);
        }

        // 1️⃣ Clear Redux auth state
        dispatch(logout());
        setShowDropdown(false);

        // 2️⃣ Redirect AFTER logout is done
        navigate("/");
    };

    const cta1Prefix = getCta1Prefix(cta1BtnName);

    const handleLogin = () => { navigate(`/${cta1Prefix}/login`); };
    const toggleDropdown = () => setShowDropdown(prev => !prev);
    const handleDashboard = () => {
        setShowDropdown(false);
        navigate(`/${cta1Prefix}/dashboard`);
    };

    const resolveProfileImage = (profilePic) => {
        if (!profilePic) return "";
        if (profilePic.startsWith("http")) return profilePic;
        return `${import.meta.env.VITE_IMAGE_API_URL}${profilePic}`;
    };

    return (
        <header
            ref={headerRef}
            className="hero-modern-header header-bg-responsive"
        >
            <div className="container">
                <div className="row align-items-center">

                    {/* LOGO */}
                    <div className="col-6">
                        <Link to="/" className="flex items-center">
                            <img
                                src={logo}
                                alt="Green Flyers Club Logo"
                                className="hero-logo"
                                width="162"
                                height="109"
                                decoding="async"
                            />
                        </Link>
                    </div>

                    {/* RIGHT SIDE */}
                    <div className="col-6 text-end">
                        <nav className="hero-nav !flex !flex-col sm:!flex-row !items-end sm:!items-center !justify-end !gap-2 sm:!gap-3">
                            {/* EXTRA BUTTON: Driven by CTA 2 name & url from admin */}
                            {(() => {
                                const isExternal = cta2BtnUrl.startsWith("http://") || cta2BtnUrl.startsWith("https://");
                                return isExternal ? (
                                    <a
                                        href={cta2BtnUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="hero-auth-btn newsroom-btn !text-[12px] sm:!text-[13px] md:!text-[14px] !py-1.5 sm:!py-2 !px-3 sm:!px-4 !rounded-lg sm:!rounded-xl !inline-flex !items-center !justify-center !gap-1.5 sm:!gap-2 !shadow-sm !leading-tight !w-auto"
                                        title={cta2BtnName}
                                    >
                                        <FontAwesomeIcon icon={faNewspaper} className="!text-[11px] sm:!text-[12px]" />
                                        <span className="!whitespace-nowrap">{cta2BtnName}</span>
                                    </a>
                                ) : (
                                    <Link
                                        to={cta2BtnUrl}
                                        className="hero-auth-btn newsroom-btn !text-[12px] sm:!text-[13px] md:!text-[14px] !py-1.5 sm:!py-2 !px-3 sm:!px-4 !rounded-lg sm:!rounded-xl !inline-flex !items-center !justify-center !gap-1.5 sm:!gap-2 !shadow-sm !leading-tight !w-auto"
                                        title={cta2BtnName}
                                    >
                                        <FontAwesomeIcon icon={faNewspaper} className="!text-[11px] sm:!text-[12px]" />
                                        <span className="!whitespace-nowrap">{cta2BtnName}</span>
                                    </Link>
                                );
                            })()}

                            {/* ------------------------------------- */}
                            {/*   LOGGED IN USER                      */}
                            {/* ------------------------------------- */}
                            {isLoggedIn ? (
                                <div className="hero-user-menu">
                                    <button className="user-profile-btn" onClick={toggleDropdown}>
                                        {/* Profile Pic */}
                                        {profilePic ? (
                                            <img
                                                src={resolveProfileImage(profilePic)}
                                                className="profile-pic"
                                                width="32"
                                                height="32"
                                                alt="User Profile"
                                            />
                                        ) : (
                                            <div className="profile-pic-placeholder">
                                                <FontAwesomeIcon icon={faUser} />
                                            </div>
                                        )}

                                        {/* Username */}
                                        <span className="user-name">
                                            {name || "User"}
                                        </span>

                                        <FontAwesomeIcon
                                            icon={faChevronDown}
                                            className={`dropdown-arrow ${showDropdown ? "rotate" : ""}`}
                                        />
                                    </button>

                                    {/* DROPDOWN */}
                                    {showDropdown && (
                                        <div className="profile-dropdown">
                                            <div className="dropdown-divider-user"></div>

                                            {/* Dashboard */}
                                            <button className="dropdown-item1 flex justify-center" onClick={handleDashboard}>
                                                <FontAwesomeIcon icon={faUser} />
                                                <span>Dashboard</span>
                                            </button>

                                            <div className="dropdown-divider-user"></div>

                                            {/* Logout */}
                                            <button className="dropdown-item1 logout-item" onClick={handleLogout}>
                                                <FontAwesomeIcon icon={faSignOutAlt} />
                                                <span>Logout</span>
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                // -------------------------------------
                                // NOT LOGGED IN - Get Started
                                // -------------------------------------
                                <button
                                    className="hero-auth-btn primary !text-[12px] sm:!text-[13px] md:!text-[14px] !py-1.5 sm:!py-2 !px-3 sm:!px-4 !rounded-lg sm:!rounded-xl !inline-flex !items-center !justify-center !gap-1.5 sm:!gap-2 !shadow-sm !leading-tight !w-auto"
                                    onClick={handleLogin}
                                >
                                    <FontAwesomeIcon icon={faUser} className="!text-[11px] sm:!text-[12px]" />
                                    <span className="!whitespace-nowrap">{cta1BtnName}</span>
                                </button>
                            )}
                        </nav>
                    </div>

                </div>
            </div>
        </header>
    );
};

export default Header;
