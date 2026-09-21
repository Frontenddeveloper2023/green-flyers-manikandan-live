import React, { useEffect, useMemo, useState } from "react";
import "./CarbonOffsetProgressChart.css";
import { getEmissionOffsetsChart } from "../api/adminService";
import { showToast } from "../utils/toast";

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
import { ArrowUp, ArrowDown } from "lucide-react";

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

const EmissionsChart = ({ chartType = "line", unit = "kg CO₂" }) => {
    const currentYear = new Date().getFullYear();
    const startYear = 2026;

    const [selectedYear, setSelectedYear] = useState(currentYear);
    const [labels, setLabels] = useState([]);
    const [emissions, setEmissions] = useState([]);
    const [offsets, setOffsets] = useState([]);

    const [emissionGrowth, setEmissionGrowth] = useState(0);
    const [emissionGrowthType, setEmissionGrowthType] = useState("increase");

    const [offsetGrowth, setOffsetGrowth] = useState(0);
    const [offsetGrowthType, setOffsetGrowthType] = useState("increase");

    const [loading, setLoading] = useState(false);

    const allYears = Array.from(
        { length: currentYear - startYear + 1 },
        (_, i) => startYear + i
    );

    // ✅ Fetch API data
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const res = await getEmissionOffsetsChart(selectedYear);
                const apiData = res.data || {};

                setLabels(apiData.months || []);
                setEmissions(apiData.emissions || []);
                setOffsets(apiData.offsets || []);

                setEmissionGrowth(apiData.emission_growth_percentage || 0);
                setEmissionGrowthType(apiData.emission_growth_type || "increase");

                setOffsetGrowth(Math.abs(apiData.offset_growth_percentage || 0));
                setOffsetGrowthType(apiData.offset_growth_type || "increase");

            } catch (err) {
                console.error("Emission-offset chart error", err);
                showToast.error("Emission-offset chart error");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [selectedYear]);

    const data = useMemo(() => ({
        labels,
        datasets: [
            {
                label: "Emissions Recorded",
                data: emissions,
                borderColor: "#007cc5",
                backgroundColor:
                    chartType === "line"
                        ? "rgba(0, 124, 197, 0.15)"
                        : "rgba(0, 124, 197, 0.7)",
                fill: chartType === "line",
                tension: 0.4,
                borderWidth: 3,
            },
            {
                label: "Emission Offset",
                data: offsets,
                borderColor: "#03553f",
                backgroundColor:
                    chartType === "line"
                        ? "rgba(3, 85, 63, 0.15)"
                        : "rgba(3, 85, 63, 0.7)",
                fill: chartType === "line",
                tension: 0.4,
                borderWidth: 3,
            },
        ],
    }), [labels, emissions, offsets, chartType]);

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: true,
                labels: {
                    usePointStyle: true,
                    pointStyle: "circle",
                    padding: 16,
                },
            },
            tooltip: {
                mode: "index",
                intersect: false,
                callbacks: {
                    label: (ctx) =>
                        `${ctx.dataset.label}: ${ctx.parsed.y} ${unit}`,
                },
            },
        },
        scales: {
            y: {
                beginAtZero: true,
                ticks: {
                    callback: (value) => `${value} ${unit}`,
                },
            },
        },
    };

    const ChartComponent = chartType === "line" ? Line : Bar;

    return (
        <div>
            <div className="admin-metric-header">
                <h6>Emissions</h6>

                <div style={{ display: "flex", gap: 12 }}>
                    {/* Emission Growth */}
                    {/* <div
                        style={{
                            color: emissionGrowthType === "increase" ? "green" : "red",
                            display: "flex",
                            alignItems: "center",
                            gap: 4,
                        }}
                    >
                        {emissionGrowthType === "increase"
                            ? <ArrowUp size={16} />
                            : <ArrowDown size={16} />
                        }
                        {emissionGrowth}%
                    </div> */}

                    {/* Offset Growth */}
                    <div
                        style={{
                            color: offsetGrowthType === "increase" ? "green" : "red",
                            display: "flex",
                            alignItems: "center",
                            gap: 4,
                        }}
                    >
                        {offsetGrowthType === "increase"
                            ? <ArrowUp size={16} />
                            : <ArrowDown size={16} />
                        }
                        {offsetGrowth}% Offset
                    </div>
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

            <div style={{ width: "100%", height: "200px" }}>
                {loading ? (
                    <p style={{ textAlign: "center" }}>Loading...</p>
                ) : (
                    <ChartComponent data={data} options={options} />
                )}
            </div>
        </div>
    );
};

export default EmissionsChart;
