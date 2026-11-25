// src/components/admin/AdminSidebar.jsx
import {
    Home,
    Users,
    ShieldCheck,
    Bell,
    FileText,
    LogOut,
    LayoutDashboard,
    LayoutGrid,
    HelpCircle,
    Megaphone,
    Menu,
    X,
    ChevronsRight,
    ChevronsLeft,
    Sidebar,
    Mail
} from 'lucide-react';
import { FaEdit, FaFileContract, FaNewspaper } from "react-icons/fa";
import { AiOutlineFileProtect } from "react-icons/ai";
import { TbTransfer } from "react-icons/tb";
import React, { useRef, useEffect, } from "react";
import logo from '../../assets/images/logo.webp'
import { useNavigate } from 'react-router-dom';
import { clearAuth } from '../../slices/adminSlice';
import { logoutAdmin } from '../../api/adminService';
import { useDispatch } from 'react-redux';


const AdminSidebar = ({ activeTab, setActiveTab, sidebarOpen, setSidebarOpen }) => {
    const adminMenuItems = [
        { id: 'dashboard', label: 'Dashboard', icon: Home },
        { id: 'vendors', label: 'Manage Vendors', icon: FileText },
        { id: 'verification', label: 'Offset Verification', icon: ShieldCheck },
        { id: 'users', label: 'User Management', icon: Users },
        { id: 'notifications', label: 'Notifications Reminder', icon: Bell },
        { id: 'apicalls', label: 'API Calls', icon: TbTransfer },
        { id: 'smtp', label: 'SMTP Settings', icon: Mail },
    ];

    const webMenuItems = [
        { id: 'hero', label: 'Carousel', icon: LayoutDashboard },
        { id: 'cards', label: 'Manage Cards', icon: LayoutGrid },
        { id: 'card-meta', label: 'Social Sharing Meta', icon: FaEdit },
        { id: 'cta1', label: 'Call To Action(1)', icon: Megaphone },
        { id: 'faq', label: 'FAQ', icon: HelpCircle },
        { id: 'cta2', label: 'Call To Action(2)', icon: Megaphone },
        { id: 'vendorContent', label: 'Vendor Section', icon: FileText },
        { id: 'formContent', label: 'Form-Content', icon: FileText },
        { id: 'bgAdmin', label: 'Login Page', icon: FaEdit },
        { id: 'team', label: 'Terms of Service', icon: FaFileContract },
        { id: 'policy', label: 'Privacy Policy', icon: AiOutlineFileProtect },
        { id: 'blogs', label: 'Blogs & Categories', icon: FaNewspaper },
    ];


    const dispatch = useDispatch();


    const navigation = useNavigate()
    // const handleLogout = () => {
    //     localStorage.removeItem('isAdminLoggedIn');
    //     localStorage.removeItem('adminData');
    //     navigation("/admin")
    // };

    const handleLogout = async (e) => {
        e.preventDefault();
        try {
            await logoutAdmin(); // Call API to revoke token
        } catch (error) {
            console.error("Logout failed:", error);
        } finally {
            dispatch(clearAuth()); // Clear Redux state
            // Redirect to admin login
            window.location.href = (import.meta.env.VITE_BASE_URL) + 'admin';
        }
    };


    const sidebarRef = useRef(null);

    // Close when clicking outside
    useEffect(() => {
        const handleOutsideClick = (e) => {
            if (sidebarOpen && sidebarRef.current && !sidebarRef.current.contains(e.target)) {
                setSidebarOpen(false); // CLOSE SIDEBAR
            }
        };

        document.addEventListener("mousedown", handleOutsideClick);

        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
        };
    }, [sidebarOpen]);


    return (

        <>
            {/* BACKDROP (only visible when sidebar open) */}
            {sidebarOpen && <div className="admin-sidebar-backdrop"></div>}
            <div ref={sidebarRef} className={`admin-sidebar-panel ${sidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
                <div className='admin-sidemenu'>
                    <div className="admin-sidebar-header">
                        <div className="admin-sidebar-logo ">
                            <img src={logo} alt="EcoOffset Logo" />
                            <span>GREEN FLYERS CLUB</span>
                        </div>
                    </div>

                    <nav className="admin-sidebar-nav">
                        {adminMenuItems.map((item) => {
                            const Icon = item.icon;
                            return (
                                <button
                                    key={item.id}
                                    className={`admin-nav-item ${activeTab === item.id ? 'admin-nav-active' : ''}`}
                                    onClick={() => { setActiveTab(item.id); setSidebarOpen(false); }}
                                >
                                    <Icon size={15} />
                                    <span>{item.label}</span>
                                </button>
                            );
                        })}
                    </nav>

                    <hr />

                    <div>

                        <nav className="admin-sidebar-nav">
                            <h6 className=' text-white px-4'>Manage Home</h6>
                            {webMenuItems.map((item) => {
                                const Icon = item.icon;
                                return (
                                    <button
                                        key={item.id}
                                        className={`admin-nav-item ${activeTab === item.id ? 'admin-nav-active' : ''}`}
                                        onClick={() => { setActiveTab(item.id); setSidebarOpen(false); }}
                                    >
                                        <Icon size={15} />
                                        <span>{item.label}</span>
                                    </button>
                                );
                            })}
                        </nav>

                    </div>

                    <div className="admin-sidebar-footer">
                        <button
                            className="admin-nav-item admin-logout-btn"
                            onClick={handleLogout}
                        >
                            <LogOut size={20} />
                            <span>Logout</span>
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
};

export default AdminSidebar;