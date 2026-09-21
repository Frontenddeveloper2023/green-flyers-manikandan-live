import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUser, faChevronDown, faSignOutAlt, faCog } from "@fortawesome/free-solid-svg-icons";
import logo from '../../assets/images/logo-backup.webp';
import './header.css';
import '../../dashboard/user-dashboard/Dashboard.css'
import { useSelector, useDispatch } from "react-redux";
import { logout } from "../../slices/userSlice";
import { logoutUser } from '../../api/userService';

const Header = () => {

    const [showDropdown, setShowDropdown] = useState(false);
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const headerRef = useRef(null);

    // ✅ USE REDUX AS SINGLE SOURCE OF TRUTH
    const { isLoggedIn, userId, name, email, profilePic } = useSelector(state =>
        state.userData || {}
    );
    // bg-image handled via CSS media query (no JS listener needed)

    // -----------------------------------------------------
    // 📌 Logout
    // -----------------------------------------------------
    // const handleLogout = () => {
    //     dispatch(logout());
    //     setShowDropdown(false);
    //     navigate("/");
    // };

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


    const handleLogin = () => { navigate("/login"); };
    const toggleDropdown = () => setShowDropdown(prev => !prev);
    const handleDashboard = () => {
        setShowDropdown(false); navigate("/dashboard");
    };
    const handleProfile = () => { setShowDropdown(false); };

    const resolveProfileImage = (profilePic) => {
        if (!profilePic) return profile;

        // Google / CDN / external
        if (profilePic.startsWith("http")) {
            return profilePic;
        }

        // Backend image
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
                        <nav className="hero-nav">

                            {/* ------------------------------------- */}
                            {/*   LOGGED IN USER                    */}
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

                                            {/* <div className="dropdown-profile-info">
                                                <div className="profile-header">

                                                    {userData?.profilePic ? (
                                                        <img src={resolveProfileImage(userData.profilePic)} className="dropdown-profile-pic" />
                                                    ) : (
                                                        <div className="dropdown-profile-placeholder">
                                                            <FontAwesomeIcon icon={faUser} />
                                                        </div>
                                                    )}

                                                    <div className="profile-details">
                                                        <h4>{userData?.name}</h4>
                                                    </div>
                                                </div>
                                            </div> */}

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
                                // NOT LOGGED IN
                                // -------------------------------------
                                <button className="hero-auth-btn primary" onClick={handleLogin}>
                                    <FontAwesomeIcon icon={faUser} />
                                    <span>Get Started</span>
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
