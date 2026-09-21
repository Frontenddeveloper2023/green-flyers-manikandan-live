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
import { getTreesPlantedChart } from "../api/adminService";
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

const PROJECT_START_YEAR = 2026;
const CURRENT_YEAR = new Date().getFullYear();

const TreesPlanted = ({ fullView }) => {
    const [selectedYear, setSelectedYear] = useState(CURRENT_YEAR);
    const [months, setMonths] = useState([]);
    const [monthlyData, setMonthlyData] = useState([]);
    const [totalTrees, setTotalTrees] = useState(0);
    const [growthPercentage, setGrowthPercentage] = useState(0);
    const [growthType, setGrowthType] = useState("increase");
    const [loading, setLoading] = useState(false);

    const labelName = "Trees Planted";

    const allYears = Array.from(
        { length: CURRENT_YEAR - PROJECT_START_YEAR + 1 },
        (_, i) => PROJECT_START_YEAR + i
    );

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const res = await getTreesPlantedChart(selectedYear);
                const apiData = res.data || {};

                setMonths(apiData.months || []);
                setMonthlyData(apiData.data || []);
                setTotalTrees(apiData.total_trees_planted || 0);
                setGrowthPercentage(apiData.growth_percentage || 0);
                setGrowthType(apiData.growth_type || "increase");
            } catch (error) {
                console.error("Trees planted fetch error", error);
                showToast.error("Trees planted fetch error");
                setMonthlyData([]);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [selectedYear]);


    const isIncrease = growthType === "increase";

    const colors = {
        borderColor: "#0047ab",
        backgroundColor: "#0047ab57",
        pointColor: "#0047ab",
        percentageColor: isIncrease ? "#0047AB" : "#ef4444",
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
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true } },
    };

    return (
        <div className={`user-card ${ fullView === 4 ? "full-view" : ""}`}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
                <div className="user-data">
                    <h6>{labelName}</h6>
                    <h3>{totalTrees.toLocaleString()}</h3>
                </div>

                <div
                    className="percentage"
                    style={{ color: colors.percentageColor }}
                >
                    {isIncrease ? <ArrowUp size={20} /> : <ArrowDown size={20} />}
                    <span>{Math.abs(growthPercentage).toFixed(1)}%</span>
                </div>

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

export default TreesPlanted;
