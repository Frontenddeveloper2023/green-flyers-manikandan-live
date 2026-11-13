// src/components/admin/AdminDashboard.jsx
import React from 'react';
import { Plane, Home, ArrowRight, User2, User, Loader } from 'lucide-react';
import UserGrowthChart from '../../components/UserGrowthChart';
import CarbonOffsetProgressChart from '../../components/CarbonOffsetProgressChart'; // Add this import
import { useState, useEffect } from 'react';
import EmissionsChart from '../../components/EmissionsChart';
import UserOffsetDistribution from '../../components/UserOffsetDistribution';
import { LuTreePalm } from "react-icons/lu";
import { GoProjectRoadmap } from "react-icons/go";
import emission from "/emission-icon.png";
import ProjectType from '../../components/projectType';
import { useNavigate } from 'react-router-dom';
import TreesPlanted from '../../components/TreesPlanted';
import { getDashboardStats, getPendingList } from '../../api/adminService';
import { showToast } from "../../utils/toast";

const AdminDashboard = ({ adminStats }) => {

    const [isFullScreen, setIsFullScreen] = useState(null);
    const [selectedVerification, setSelectedVerification] = useState(null);
    const [showUserDetails, setShowUserDetails] = useState(false);
    const [totals, setTotals] = useState(() => {
        if (adminStats && (adminStats.total_users !== undefined || adminStats.totalUsers !== undefined)) {
            return adminStats;
        }
        try {
            const cached = localStorage.getItem("admin_dashboard_totals");
            return cached ? JSON.parse(cached) : null;
        } catch {
            return null;
        }
    });
    const [loading, setLoading] = useState(!totals);
    const [pendingList, setPendingList] = useState([]);
    const [pendingLoading, setPendingLoading] = useState(false);
    const navigate = useNavigate();

    const handleVerifyOpen = () => {
        alert("Verifying is Not Implemented Yet!");
    }

    useEffect(() => {
        if (adminStats && (adminStats.total_users !== undefined || adminStats.totalUsers !== undefined)) {
            setTotals(adminStats);
            setLoading(false);
        }
    }, [adminStats]);

    useEffect(() => {
        const fetchTotals = async () => {
            try {
                if (!totals) setLoading(true);
                const res = await getDashboardStats();
                if (res.data) {
                    setTotals(res.data);
                    try {
                        localStorage.setItem("admin_dashboard_totals", JSON.stringify(res.data));
                    } catch {}
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchTotals();
    }, []);

    useEffect(() => {
        const fetchPending = async () => {
            try {
                setPendingLoading(true);
                const res = await getPendingList();
                setPendingList(res.data.data || []);
            } catch (error) {
                console.error("Pending list error:", error);
                showToast.error("Pending list error:");
            } finally {
                setPendingLoading(false);
            }
        };

        fetchPending();
    }, []);


    const getFlagColor = (flagStatus) => {
        switch (flagStatus) {
            case 'green': return 'green';
            case 'amber': return 'amber';
            case 'red': return 'red';
            default: return '#6b7280';
        }
    };

    const getFlagDot = (flagStatus) => {
        const colorMap = {
            green: '#22c55e',  // green
            amber: '#f59e0b',  // amber / yellow
            red: '#ef4444',    // red
        };

    }

    const handleUserNameClick = (verification) => {
        // setSelectedVerification(verification);
        // setShowUserDetails(true);
        navigate(`/admin/verification`);
    };

    const getRAGStatus = (itinerary) => {
        const percentage = Number(itinerary) || 0;

        if (percentage === 0) return "red";
        if (percentage > 0 && percentage < 100) return "amber";
        if (percentage >= 100) return "green";

        return "red";
    };




    return (
        <div className="admin-dashboard-panel">
            <div className="admin-dashboard-header flex justify-between items-center text-[12px]">
                <h1 className=''>Dashboard</h1>
                {/* <div className='flex gap-2 items-center'>
                    <div className="icon flex gap-1 items-center">
                        <Home size={17} />
                        <span>Home</span>
                    </div>
                    <ArrowRight size={15} />
                    <div className="div">Dashboard</div>
                </div> */}
            </div>

            {/* Key Metrics Grid */}
            <div className="admin-stats-grid">

                <div className="box-container">

                    <div className="box box-1" title='Users who have offset at least 6 months once'>
                        <div className="userData">
                            <h1>
                                {/* {loading ? "—" : totals?.active_enrolled_users} / {loading ? "—" : totals?.total_users} */}
                                {loading ? "—" : totals?.total_users}
                            </h1>

                            <div className='flex flex-wrap gap-0.5'>
                                {/* <h6>Total Active Users</h6>
                                 <h6>/</h6> */}
                                <h6>Total Enrolled Users</h6>
                            </div>

                        </div>
                        <User2 size={100} className="box-icon" />
                    </div>

                    <div className="box box-2">
                        <div className="userData">
                            <h1>
                                {loading
                                    ? "—"
                                    : `${totals?.total_emissions_offset * 1000} kg / ${totals?.total_emissions_offset} tonnes`}
                            </h1>
                            <h6>Total Emissions Offset</h6>
                        </div>
                        <img className="box-icon w-26 mb-1" src={emission} alt="" />
                    </div>

                    <div className="box box-3">
                        <div className="userData">
                            <h1>
                                {loading ? "—" : totals?.total_trees_planted}
                            </h1>
                            <h6>Total Trees Planted</h6>
                        </div>
                        <LuTreePalm size={100} className="box-icon" />
                    </div>

                    <div className="box box-4">
                        <div className="userData">
                            <h1>
                                {loading ? "—" : totals?.total_project_contributors}
                            </h1>
                            <h6>Total Projects Contributed</h6>
                        </div>
                        <GoProjectRoadmap size={100} className="box-icon" />
                    </div>

                </div>


                {/*Total User & Emissons*/}
                <div className="row-admin user-emission">
                    {/* Normal view */}
                    <div className="user chart-card">
                        <button
                            className="fullscreen-btn"
                            onClick={() => setIsFullScreen(1)}
                        >
                            ⛶
                        </button>

                        <UserGrowthChart />
                    </div>

                    {/* Fullscreen Modal */}
                    {isFullScreen === 1 && (
                        <div className="chart-modal">
                            <button
                                className="close-btn"
                                onClick={() => setIsFullScreen(null)}
                            >
                                ✕
                            </button>

                            <div className="chart-fullscreen">
                                <UserGrowthChart fullView={isFullScreen} />
                            </div>
                        </div>
                    )}

                    {/* Normal view */}
                    <div className="carbon-card chart-card">
                        <button
                            className="fullscreen-btn"
                            onClick={() => setIsFullScreen(2)}
                        >
                            ⛶
                        </button>

                        <EmissionsChart chartType="line" />
                    </div>

                    {/* Fullscreen Modal */}
                    {isFullScreen === 2 && (
                        <div className="chart-modal">
                            <button
                                className="close-btn"
                                onClick={() => setIsFullScreen(null)}
                            >
                                ✕
                            </button>

                            <div className="carbon-card full-view chart-card">
                                <EmissionsChart chartType="line" />
                            </div>
                        </div>
                    )}
                </div>

                {/* Total Planted & Carbon */}
                <div className="row-tree trees-offset">

                    {/* Carbon Offset Progress - Now with Line Chart */}
                    <div className="carbon-card chart-card">
                        <button
                            className="fullscreen-btn"
                            onClick={() => setIsFullScreen(3)}
                        >
                            ⛶
                        </button>

                        <CarbonOffsetProgressChart />
                    </div>


                    {isFullScreen === 3 && (
                        <div className="chart-modal">
                            <button
                                className="close-btn"
                                onClick={() => setIsFullScreen(null)}
                            >
                                ✕
                            </button>

                            <div className="carbon-card full-view chart-card">
                                <CarbonOffsetProgressChart />
                            </div>
                        </div>
                    )}

                    {/* Normal view */}
                    <div className="trees-planted chart-card">
                        <button
                            className="fullscreen-btn"
                            onClick={() => setIsFullScreen(4)}
                        >
                            ⛶
                        </button>
                        <TreesPlanted />
                    </div>

                    {/* Fullscreen Modal */}
                    {isFullScreen === 4 && (
                        <div className="chart-modal">
                            <button
                                className="close-btn"
                                onClick={() => setIsFullScreen(null)}
                            >
                                ✕
                            </button>

                            <div className="chart-fullscreen">
                                <TreesPlanted fullView={isFullScreen} />
                            </div>
                        </div>
                    )}
                </div>

                {/*Project Types & User Offset Distribution*/}
                <div className="row-type">

                    <UserOffsetDistribution />

                    <ProjectType />

                </div>

                {/* Pending Verifications */}

            </div>
        </div>
    );
};

export default AdminDashboard;