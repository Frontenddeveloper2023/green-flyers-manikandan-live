import React, { useEffect, useMemo, useState } from "react";
import "./CarbonOffsetProgressChart.css";
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";
import { ArrowUp, ArrowDown } from "lucide-react";
import { getEmissionAndOffsets } from "../api/userService";

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend
);

const EmissionsAndOffset = ({ userId, unit = "kg CO₂", refreshKey, onTotalEmission, hideHeader = false }) => {
    const [months, setMonths] = useState([]);
    const [emissions, setEmissions] = useState([]);
    const [offsets, setOffsets] = useState([]);
    const [loading, setLoading] = useState(false);

    // Using cookie-based auth; no client-side token

    // ✅ Fetch API data
    useEffect(() => {
        const fetchData = async (isBackground = false) => {
            try {
                if (!isBackground) setLoading(true);
                const res = await getEmissionAndOffsets(userId);
                const apiData = res.data || {};

                setMonths(apiData.months || []);
                setEmissions(apiData.emissions || []);
                setOffsets(apiData.offsets || []);

                onTotalEmission?.({
                    kg: apiData.total_emission_kg_till_date || 0,
                    ton: apiData.total_emission_tonnes_till_date || 0,
                });
            } catch (error) {
                console.error("Emission & offset fetch error", error);
            } finally {
                if (!isBackground) setLoading(false);
            }
        };

        if (userId) {
            fetchData();
            
            // Poll every 5 seconds for live stats updates
            const intervalId = setInterval(() => {
                fetchData(true);
            }, 5000);

            return () => clearInterval(intervalId);
        }
    }, [userId, refreshKey]); // ✅ KEY FIX


    const data = useMemo(() => ({
        labels: months,
        datasets: [
            {
                label: "Emissions",
                data: emissions,
                backgroundColor: "rgba(0, 124, 197, 0.7)",
            },
            {
                label: "Offsets",
                data: offsets,
                backgroundColor: "rgba(3, 85, 63, 0.7)",
            },
        ],
    }), [months, emissions, offsets]);

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                align: "start",
                padding: { bottom: 12 },
                labels: { 
                    usePointStyle: true,
                    padding: 8,
                    boxWidth: 8,
                    font: {
                        size: 11
                    }
                },
            },
            tooltip: {
                callbacks: {
                    label: (ctx) =>
                        `${ctx.dataset.label}: ${ctx.parsed.y} ${unit}`,
                },
            },
        },
        scales: {
            x: {
                ticks: {
                    font: { size: 9 },
                    maxRotation: 0,
                    autoSkip: true,
                },
                grid: {
                    display: false
                }
            },
            y: {
                beginAtZero: true,
                ticks: {
                    font: { size: 9 },
                },
            },
        },
    };

    return (
        <div className="div" style={{ width: "100%", minWidth: 0 }}>
            {/* Header */}
            {!hideHeader && (
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <h6>Emissions and Offsets</h6>
                </div>
            )}

            <div style={{ width: "100%", height: "230px", minWidth: 0, position: "relative" }}>
                <Bar data={data} options={options} />
            </div>
        </div>
    );
};

export default EmissionsAndOffset;
