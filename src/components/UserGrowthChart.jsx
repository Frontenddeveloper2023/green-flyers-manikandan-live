import React, { useEffect, useState } from "react";
import "./UserGrowthChart.css";
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler,
} from "chart.js";
import { Line } from "react-chartjs-2";
import { ArrowUp, ArrowDown } from "lucide-react";
import { getTotalUsers } from "../api/adminService";
import { showToast } from "../utils/toast";

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

// 🔒 Project rule
const PROJECT_START_YEAR = 2026;
const CURRENT_YEAR = new Date().getFullYear();

const UserGrowthChart = ({ fullView }) => {
    const [selectedYear, setSelectedYear] = useState(CURRENT_YEAR);
    const [months, setMonths] = useState([]);
    const [monthlyData, setMonthlyData] = useState([]);
    const [totalUsers, setTotalUsers] = useState(0);
    const [growthPercentage, setGrowthPercentage] = useState(0);
    const [growthType, setGrowthType] = useState("increase");
    const [loading, setLoading] = useState(false);
    const labelName = "Total Users";

    // ✅ Continuous years (2026 → current year)
    const allYears = Array.from(
        { length: CURRENT_YEAR - PROJECT_START_YEAR + 1 },
        (_, i) => PROJECT_START_YEAR + i
    );

    // ✅ Fetch API data
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const res = await getTotalUsers(selectedYear);

                const apiData = res.data || {};

                setMonths(apiData.months || []);
                setMonthlyData(apiData.data || []);
                setTotalUsers(apiData.total_users || 0);
                setGrowthPercentage(apiData.growth_percentage || 0);
                setGrowthType(apiData.growth_type || "increase");
            } catch (error) {
                console.error("Total users fetch error", error);
                showToast.error("Total users fetch error");
                setMonthlyData([]);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [selectedYear]);

    // if (loading) {
    //     return (
    //         <div className="user-card">
    //             <h6>{labelName}</h6>
    //             <p style={{ color: "#64748b" }}>Loading...</p>
    //         </div>
    //     );
    // }

    // if (!Array.isArray(monthlyData) || monthlyData.length === 0) {
    //     return (
    //         <div className="user-card">
    //             <h6>{labelName} ({selectedYear})</h6>
    //             <p style={{ color: "#64748b" }}>No data available</p>
    //         </div>
    //     );
    // }

    const isIncrease = growthType === "increase";

    const colors = {
        borderColor: "#3e9b0a",
        backgroundColor: "#3e9b0a57",
        pointColor: "#3e9b0a",
        percentageColor: isIncrease ? "#3e9b0a" : "#ef4444",
    };

    const data = {
        labels: months,
        datasets: [
            {
                label: labelName,
                data: monthlyData,
                borderColor: colors.borderColor,
                backgroundColor: colors.backgroundColor,
                pointBackgroundColor: colors.pointColor,
                pointBorderColor: "#ffffff",
                pointBorderWidth: 2,
                fill: true,
                tension: 0.5,
                borderWidth: 3,
                pointRadius: 4,
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: { intersect: false },
        },
        scales: {
            y: { beginAtZero: true },
        },
    };

    return (
        <div className={`user-card ${fullView === 1  ? "full-view" : ""}`}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
                <div className="user-data">
                    <h6>{labelName}</h6>
                    <h3>{totalUsers.toLocaleString()}</h3>
                </div>

                <div className="percentage" style={{ color: colors.percentageColor }}>
                    {isIncrease ? <ArrowUp size={20} /> : <ArrowDown size={20} />}
                    <span>{Math.abs(growthPercentage).toFixed(1)}%</span>
                </div>

                {/* ✅ Year Filter */}
                <div className="flex flex-row justify-center items-center">
                    <select
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(Number(e.target.value))}
                        className="year-select"
                    >
                        {allYears.map((year) => (
                            <option key={year} value={year}>
                                {year}
                            </option>
                        ))}
                    </select>
                </div>
                
            </div>

            <div style={{ width: "100%", height: "180px" }}>    
                {loading ? (
                    <p style={{ textAlign: "center" }}>Loading...</p>
                ) : (
                        <Line data={data} options={options} />
                )}
            </div>
        </div>
    );
};

export default UserGrowthChart;
