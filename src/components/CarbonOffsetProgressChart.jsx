import React, { useEffect, useMemo, useState } from "react";
import "./CarbonOffsetProgressChart.css";
import { ArrowUp, ArrowDown } from "lucide-react";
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
    BarElement,
} from "chart.js";
import { Line, Bar } from "react-chartjs-2";
import { getOffsetsProcessChart } from "../api/adminService";
import { showToast } from "../utils/toast";

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler,
    BarElement
);

const CarbonOffsetProgressChart = ({
    chartType = "line",
}) => {
    const currentYear = new Date().getFullYear();
    const startYear = 2026;

    const [selectedYear, setSelectedYear] = useState(currentYear);
    const [labels, setLabels] = useState([]);
    const [chartValues, setChartValues] = useState([]);
    const [offsetPercentage, setOffsetPercentage] = useState(0);
    const [loading, setLoading] = useState(false);
    const [growthPercentage, setGrowthPercentage] = useState(0);
    const [growthType, setGrowthType] = useState("increase");
    const labelName = "Carbon Offset Progress";


    const allYears = Array.from(
        { length: currentYear - startYear + 1 },
        (_, i) => startYear + i
    );


    // ✅ Fetch API data
    useEffect(() => {
        const fetchChartData = async () => {
            try {
                setLoading(true);
                const res = await getOffsetsProcessChart(selectedYear);
                const apiData = res.data || {};

                setLabels(apiData.months || []);
                setChartValues(apiData.data || []);
                setOffsetPercentage(apiData.progress_percentage || 0);

                // ✅ growth mapping
                setGrowthPercentage(apiData.growth_percentage || 0);
                setGrowthType(apiData.growth_type || "increase");

            } catch (error) {
                console.error(error);
                showToast.error("Carbon Offsets Process fetch error");
            }finally{
                setLoading(false);
            }
        };

        fetchChartData();
    }, [selectedYear]);




    const data = useMemo(
        () => ({
            labels,
            datasets: [
                {
                    label: "Carbon Offset %",
                    data: chartValues,
                    borderColor: "#10b981",
                    backgroundColor:
                        chartType === "line"
                            ? "rgba(16, 185, 129, 0.15)"
                            : "rgba(16, 185, 129, 0.7)",
                    fill: chartType === "line",
                    tension: 0.4,
                    borderWidth: 3,
                    pointRadius: 4,
                    pointBackgroundColor: "#10b981",
                    pointBorderColor: "#ffffff",
                    pointBorderWidth: 2,
                },
            ],
        }),
        [labels, chartValues, chartType]
    );

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                callbacks: {
                    label: (context) => `Offset: ${context.parsed.y}%`,
                },
            },
        },
        scales: {
            y: {
                beginAtZero: true,
                max: 100,
                ticks: {
                    callback: (value) => `${value}%`,
                },
            },
        },
    };

    const ChartComponent = chartType === "line" ? Line : Bar;


    return (

        <div>
            <div className="admin-metric-header">
                <h6>Carbon Offset Progress</h6>

                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 4,
                        color: growthType === "increase" ? "#16a34a" : "#dc2626",
                        fontWeight: 600,
                        fontSize: "14px"
                    }}
                >
                    {growthType === "increase" ? (
                        <ArrowUp size={16} />
                    ) : (
                        <ArrowDown size={16} />
                    )}
                    <span>{Math.abs(growthPercentage)}%</span>
                </div>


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

            <div style={{ width: "100%", height: "200px" }} >
                {loading ? (
                    <p style={{ textAlign: "center" }}>Loading...</p>
                ) : (
                    <ChartComponent data={data} options={options} />
                )}
            </div>
        </div>
    );
};

export default CarbonOffsetProgressChart;
