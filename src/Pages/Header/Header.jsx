import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUser, faChevronDown, faSignOutAlt, faCog, faNewspaper } from "@fortawesome/free-solid-svg-icons";
import logo from '../../assets/images/logo-backup.webp';
import './Header.css';
import '../../dashboard/user-dashboard/Dashboard.css';
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../../slices/userSlice";
import { logoutUser } from '../../Redux';
import useLandingData from '../../hooks/useLandingData';
import { getCta1Prefix, formatCta2Url } from '../../utils/prefixHelper';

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

    const cta2BtnUrl = formatCta2Url(
        landingData?.callToAction2?.button_url ||
        landingData?.callToAction2?.button_link ||
        landingData?.callToAction2?.url ||
        landingData?.callToAction2?.link ||
        localStorage.getItem("cta2_button_url") ||
        "/greenskies"
    );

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
                <div className="flex flex-wrap -mx-3 items-center">

                    {/* LOGO */}
                    <div className="w-1/2 shrink-0 px-3">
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
                    <div className="w-1/2 shrink-0 px-3 text-right">
                        {/* ========================================================================= */}
                        {/* PREVIOUS TEXT-BASED NAVBAR (RESTORED / ENABLED)                           */}
                        {/* ========================================================================= */}
                        <nav className="hero-nav !flex !flex-row !items-center !justify-end !gap-2 sm:!gap-3">
                            {(() => {
                                const isExternal = cta2BtnUrl.startsWith("http://") || cta2BtnUrl.startsWith("https://");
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

                            {isLoggedIn ? (
                                <div className="hero-user-menu">
                                    <button className="user-profile-btn !p-0.5 sm:!p-2 !gap-0.5 sm:!gap-1" onClick={toggleDropdown}>
                                        {profilePic ? (
                                            <img
                                                src={resolveProfileImage(profilePic)}
                                                className="profile-pic max-sm:!w-[29.5px] max-sm:!h-[29.5px] !w-[32px] !h-[32px] sm:!w-[40px] sm:!h-[40px] !m-0"
                                                width="32"
                                                height="32"
                                                alt="User Profile"
                                            />
                                        ) : (
                                            <div className="profile-pic-placeholder max-sm:!w-[29.5px] max-sm:!h-[29.5px] !w-[32px] !h-[32px] sm:!w-[40px] sm:!h-[40px] max-sm:!text-[12.5px]">
                                                <FontAwesomeIcon icon={faUser} />
                                            </div>
                                        )}

                                        <span className="user-name">
                                            {name || "User"}
                                        </span>

                                        <FontAwesomeIcon
                                            icon={faChevronDown}
                                            className={`dropdown-arrow max-sm:!text-[9px] ${showDropdown ? "rotate" : ""}`}
                                        />
                                    </button>

                                    {showDropdown && (
                                        <div className="profile-dropdown">
                                            <div className="dropdown-divider-user"></div>

                                            <button className="dropdown-item1 flex justify-center" onClick={handleDashboard}>
                                                <FontAwesomeIcon icon={faUser} />
                                                <span>Dashboard</span>
                                            </button>

                                            <div className="dropdown-divider-user"></div>

                                            <button className="dropdown-item1 logout-item" onClick={handleLogout}>
                                                <FontAwesomeIcon icon={faSignOutAlt} />
                                                <span>Logout</span>
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <button
                                    className="hero-auth-btn primary max-sm:!w-[32px] max-sm:!h-[32px] max-sm:!p-0 max-sm:!rounded-full max-sm:!inline-flex max-sm:!items-center max-sm:!justify-center"
                                    onClick={handleLogin}
                                    title={cta1BtnName}
                                    aria-label={cta1BtnName}
                                >
                                    <FontAwesomeIcon icon={faUser} className="max-sm:!text-[13px]" />
                                    <span className="max-sm:!hidden">{cta1BtnName}</span>
                                </button>
                            )}
                        </nav>

                        {/* ========================================================================= */}
                        {/* NEW ICON-ONLY / COMPACT NAVBAR (COMMENTED OUT AS REQUESTED)                */}
                        {/* ========================================================================= */}
                        {/*
                        <nav className="hero-nav !flex !flex-row !items-center !justify-end !gap-2 sm:!gap-3">
                            {(() => {
                                const isExternal = cta2BtnUrl.startsWith("http://") || cta2BtnUrl.startsWith("https://");
                                return isExternal ? (
                                    <a
                                        href={cta2BtnUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="hero-auth-btn newsroom-btn !w-9 !h-9 sm:!w-10 sm:!h-10 md:!w-auto md:!h-auto !p-0 md:!py-2 md:!px-4 !rounded-full md:!rounded-xl !inline-flex !items-center !justify-center !gap-2 !shadow-sm hover:!shadow-md hover:!-translate-y-0.5 !transition-all"
                                        title={cta2BtnName}
                                        aria-label={cta2BtnName}
                                    >
                                        <FontAwesomeIcon icon={faNewspaper} className="!text-[14px] sm:!text-[15px] md:!text-[13px]" />
                                        <span className="!hidden md:!inline !text-[13px] lg:!text-[14px] !whitespace-nowrap">{cta2BtnName}</span>
                                    </a>
                                ) : (
                                    <Link
                                        to={cta2BtnUrl}
                                        className="hero-auth-btn newsroom-btn !w-9 !h-9 sm:!w-10 sm:!h-10 md:!w-auto md:!h-auto !p-0 md:!py-2 md:!px-4 !rounded-full md:!rounded-xl !inline-flex !items-center !justify-center !gap-2 !shadow-sm hover:!shadow-md hover:!-translate-y-0.5 !transition-all"
                                        title={cta2BtnName}
                                        aria-label={cta2BtnName}
                                    >
                                        <FontAwesomeIcon icon={faNewspaper} className="!text-[14px] sm:!text-[15px] md:!text-[13px]" />
                                        <span className="!hidden md:!inline !text-[13px] lg:!text-[14px] !whitespace-nowrap">{cta2BtnName}</span>
                                    </Link>
                                );
                            })()}

                            {isLoggedIn ? (
                                <div className="hero-user-menu">
                                    <button
                                        className="user-profile-btn !p-0 md:!py-1.5 md:!px-2.5 !border-0 md:!border md:!border-[#c8e6c9]/60 !bg-transparent md:!bg-white/80 md:!rounded-xl !cursor-pointer !flex !items-center !gap-2"
                                        onClick={toggleDropdown}
                                        title={name || "User Profile"}
                                        aria-label={name || "User Profile"}
                                    >
                                        {profilePic ? (
                                            <img
                                                src={resolveProfileImage(profilePic)}
                                                className="profile-pic !w-9 !h-9 sm:!w-10 sm:!h-10 md:!w-8 md:!h-8 !rounded-full !border-2 !border-[#1e6091] !object-cover !m-0 !shadow-sm hover:!shadow-md md:hover:!scale-100 hover:!scale-105 !transition-all"
                                                alt="User Profile"
                                            />
                                        ) : (
                                            <div className="profile-pic-placeholder !w-9 !h-9 sm:!w-10 sm:!h-10 md:!w-8 md:!h-8 !rounded-full !bg-[#1e6091] !text-white !flex !items-center !justify-center !shadow-sm hover:!shadow-md hover:!scale-105 md:hover:!scale-100 !transition-all">
                                                <FontAwesomeIcon icon={faUser} className="!text-[14px] sm:!text-[15px] md:!text-[13px]" />
                                            </div>
                                        )}

                                        <span className="user-name !hidden md:!inline !text-[13px] lg:!text-[14px] !font-semibold !text-neutral-700">
                                            {name || "User"}
                                        </span>

                                        <FontAwesomeIcon
                                            icon={faChevronDown}
                                            className={`dropdown-arrow !hidden md:!inline !text-xs !text-neutral-500 ${showDropdown ? "rotate" : ""}`}
                                        />
                                    </button>

                                    {showDropdown && (
                                        <div className="profile-dropdown">
                                            <div className="dropdown-divider-user"></div>

                                            <button className="dropdown-item1 flex justify-center" onClick={handleDashboard}>
                                                <FontAwesomeIcon icon={faUser} />
                                                <span>Dashboard</span>
                                            </button>

                                            <div className="dropdown-divider-user"></div>

                                            <button className="dropdown-item1 logout-item" onClick={handleLogout}>
                                                <FontAwesomeIcon icon={faSignOutAlt} />
                                                <span>Logout</span>
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <button
                                    className="hero-auth-btn primary !w-9 !h-9 sm:!w-10 sm:!h-10 md:!w-auto md:!h-auto !p-0 md:!py-2 md:!px-4 !rounded-full md:!rounded-xl !inline-flex !items-center !justify-center !gap-2 !shadow-sm hover:!shadow-md hover:!-translate-y-0.5 !transition-all !cursor-pointer"
                                    onClick={handleLogin}
                                    title={cta1BtnName}
                                    aria-label={cta1BtnName}
                                >
                                    <FontAwesomeIcon icon={faUser} className="!text-[14px] sm:!text-[15px] md:!text-[13px]" />
                                    <span className="!hidden md:!inline !text-[13px] lg:!text-[14px] !whitespace-nowrap">{cta1BtnName}</span>
                                </button>
                            )}
                        </nav>
                        */}
                    </div>

                </div>
            </div>
        </header>
    );
};

export default Header;