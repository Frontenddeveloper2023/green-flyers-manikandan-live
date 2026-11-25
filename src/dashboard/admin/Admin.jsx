// src/components/Admin.jsx
import React, { useState, useEffect, lazy, Suspense } from 'react';
import { Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom';
import AdminSidebar from './AdminSidebar';
import AdminHeader from './AdminHeader';
import './admin.css';
import "react-datepicker/dist/react-datepicker.css";
import { getDashboardStats } from '../../api/adminService';

// Lazy load admin pages
const AdminDashboard = lazy(() => import('./AdminDashboard'));
const AdminVendors = lazy(() => import('./AdminVendors'));
const AdminVerification = lazy(() => import('./AdminVerification'));
const AdminNotifications = lazy(() => import('./AdminNotification'));
const AdminUsers = lazy(() => import('./AdminUsers'));
const AdminSmtpSettings = lazy(() => import('./AdminSmtpSettings'));
const AdminHero = lazy(() => import('./HomeAdmin/AdminHero'));
const AdminCards = lazy(() => import('./HomeAdmin/AdminCards'));
const AdminFaq = lazy(() => import('./HomeAdmin/AdminFaq'));
const AdminCardMeta = lazy(() => import('./HomeAdmin/AdminCardMeta'));
const AdminCta2 = lazy(() => import('./HomeAdmin/AdminCta2'));
const AdminFormContent = lazy(() => import('./HomeAdmin/AdminFormContent'));
const AdminCta1 = lazy(() => import('./HomeAdmin/AdminCta1'));
const AdminLogin = lazy(() => import('./HomeAdmin/AdminLogin'));
const AdminAPICalls = lazy(() => import('./AdminAPICalls'));
const AdminTermsofService = lazy(() => import('./HomeAdmin/AdminTermsofService'));
const AdminPrivacyPolicy = lazy(() => import('./HomeAdmin/AdminPrivacyPolicy'));
const AdminVendorContent = lazy(() => import('./HomeAdmin/AdminVendorContent'));
const AdminBlog = lazy(() => import('./HomeAdmin/AdminBlog'));

const Admin = () => {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [adminStats, setAdminStats] = useState({
        totalUsers: 0,
        totalVendors: 0,
        pendingVerifications: 0,
        totalEmissions: 0,
        totalOffset: 0,
        totalTrees: 0,
    });

    const [adminActivity, setAdminActivity] = useState([]);
    const navigate = useNavigate();
    const location = useLocation();

    // Check authentication
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkAuthAndFetchStats = async () => {
            try {
                // Verify session by fetching stats
                const response = await getDashboardStats();

                if (response.data) {
                    setIsAuthenticated(true);
                    setAdminStats(response.data); // Assuming response.data matches structure or I need to map it
                } else {
                    throw new Error("No data");
                }

                // If we want dummy activity for now or fetch it too
                setAdminActivity([
                    { message: 'John Doe uploaded offset certificate for NYC → LAX', time: '2 hours ago' },
                    { message: 'New vendor "EcoProjects" registered', time: '4 hours ago' },
                    { message: '15 offset certificates approved', time: '1 day ago' },
                    { message: 'System backup completed successfully', time: '1 day ago' },
                ]);

            } catch (error) {
                console.error("Admin auth check failed", error);
                setIsAuthenticated(false);
                navigate('/admin');
            } finally {
                setLoading(false);
            }
        };

        checkAuthAndFetchStats();
    }, [navigate]);

    // Get active tab from current route - UPDATED
    const getActiveTabFromRoute = () => {
        const path = location.pathname;
        if (path.includes('vendorContent')) return 'vendorContent';
        if (path.includes('vendors')) return 'vendors';
        if (path.includes('verification')) return 'verification';
        if (path.includes('notifications')) return 'notifications';
        if (path.includes('users')) return 'users';
        if (path.includes('smtp')) return 'smtp';
        if (path.includes('apicalls')) return 'apicalls';
        if (path.includes('hero')) return 'hero';
        if (path.includes('cards')) return 'cards';
        if (path.includes('card-meta')) return 'card-meta';
        if (path.includes('cta1')) return 'cta1';
        if (path.includes('faq')) return 'faq';
        if (path.includes('cta2')) return 'cta2';
        if (path.includes('formContent')) return 'formContent';
        if (path.includes('bgAdmin')) return 'bgAdmin';
        if (path.includes('team')) return 'team';
        if (path.includes('policy')) return 'policy';
        if (path.includes('blogs')) return 'blogs';
        return 'dashboard';
    };

    const [activeTab, setActiveTab] = useState(getActiveTabFromRoute());

    // Update active tab when route changes
    useEffect(() => {
        setActiveTab(getActiveTabFromRoute());
    }, [location.pathname]);

    const handleTabChange = (tabId) => {
        const route = tabId === 'dashboard' ? '/admin/dashboard' : `/admin/${tabId}`;
        navigate(route);
    };

    // Show loading while checking authentication
    if (loading) {
        return (
            <div className="admin-loading">
                <div className="admin-loading-spinner"></div>
                <p>Checking authentication...</p>
            </div>
        );
    }

    // Redirect to login if not authenticated
    if (!isAuthenticated) {
        return <Navigate to="/admin" replace />;
    }

    return (
        <div className="admin-container">
            <AdminSidebar
                activeTab={activeTab}
                setActiveTab={handleTabChange}
                sidebarOpen={sidebarOpen}
                setSidebarOpen={setSidebarOpen}
            />

            <div className={`admin-main-content ${sidebarOpen ? 'admin-sidebar-open' : ''}`}>
                <AdminHeader
                    sidebarOpen={sidebarOpen}
                    setSidebarOpen={setSidebarOpen}
                    adminStats={adminStats}
                />

                <main className="admin-main-panel">
                    <Suspense fallback={
                        <div className="admin-loading">
                            <div className="admin-loading-spinner"></div>
                            <p>Loading panel...</p>
                        </div>
                    }>
                        <Routes>
                            <Route
                                path="dashboard"
                                element={<AdminDashboard adminStats={adminStats} adminActivity={adminActivity} />}
                            />
                            <Route path="vendors" element={<AdminVendors />} />
                            <Route path="verification" element={<AdminVerification />} />
                            <Route path="notifications" element={<AdminNotifications />} />
                            <Route path="users" element={<AdminUsers />} />
                            <Route path="smtp" element={<AdminSmtpSettings />} />
                            <Route path='apicalls' element={<AdminAPICalls />} />

                            <Route path="hero" element={<AdminHero />} />
                            <Route path="cards" element={<AdminCards />} />
                            <Route path="card-meta" element={<AdminCardMeta />} />
                            <Route path="cta1" element={<AdminCta1 />} />
                            <Route path="faq" element={<AdminFaq />} />
                            <Route path="cta2" element={<AdminCta2 />} />
                            <Route path="vendorContent" element={<AdminVendorContent />} />
                            <Route path="formContent" element={<AdminFormContent />} />
                            <Route path="bgAdmin" element={<AdminLogin />} />
                            <Route path="team" element={<AdminTermsofService />} />
                            <Route path="policy" element={<AdminPrivacyPolicy />} />
                            <Route path="blogs" element={<AdminBlog />} />


                            <Route index element={<Navigate to="dashboard" replace />} />
                            <Route path="*" element={<Navigate to="dashboard" replace />} />
                        </Routes>
                    </Suspense>
                </main>
            </div>
        </div>
    );
};

export default Admin;