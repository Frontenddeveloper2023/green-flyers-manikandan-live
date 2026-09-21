// import React, { useMemo, useState } from "react";
// import "./EmissionsRecorded.css";

// import {
//     Chart as ChartJS,
//     CategoryScale,
//     LinearScale,
//     BarElement,
//     Title,
//     Tooltip,
//     Legend,
// } from "chart.js";
// import { Bar } from "react-chartjs-2";
// import { getUserDistribution } from "../api/adminService";

// ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

// const UserOffsetDistribution = () => {
//     const currentYear = new Date().getFullYear();
//     const startYear = 2024;

//     const [selectedYear, setSelectedYear] = useState(currentYear);

//     // ✅ Year dropdown list
//     const allYears = Array.from(
//         { length: currentYear - startYear + 1 },
//         (_, i) => startYear + i
//     );

//     // ✅ Year-wise data
//     const yearlyData = {
//         [currentYear - 1]: [
//             { name: "Fully Offset", value: 50, color: "#22c55e" },
//             { name: "Partial Offset", value: 30, color: "#f59e0b" },
//             { name: "No Offset", value: 20, color: "#ef4444" },
//         ],
//         [currentYear]: [
//             { name: "Fully Offset", value: 45, color: "#22c55e" },
//             { name: "Partial Offset", value: 35, color: "#f59e0b" },
//             { name: "No Offset", value: 20, color: "#ef4444" },
//         ],
//     };

//     const offsetData = yearlyData[selectedYear] || [];

//     const labels = offsetData.map(item => item.name);
//     const values = offsetData.map(item => item.value);
//     const colors = offsetData.map(item => item.color);

//     const data = useMemo(
//         () => ({
//             labels,
//             datasets: [
//                 {
//                     label: "Offset (%)",
//                     data: values,
//                     backgroundColor: colors,
//                     borderRadius: 8,
//                     borderSkipped: false,
//                     barThickness: 30,
//                 },
//             ],
//         }),
//         [labels, values, colors]
//     );

//     const options = {
//         responsive: true,
//         maintainAspectRatio: false,
//         plugins: {
//             legend: { display: false },
//             tooltip: { mode: "index", intersect: false },
//         },
//         scales: {
//             x: {
//                 grid: { color: "#f1f5f9" },
//                 ticks: { color: "#374151" },
//             },
//             y: {
//                 beginAtZero: true,
//                 max: 100,
//                 suggestedMax: 100,
//                 grid: { color: "#f1f5f9" },
//                 ticks: {
//                     color: "#374151",
//                     callback: (value) => `${value}%`,
//                 },
//             },
//         },
//     };

//     return (
//         <div className="user-card">
//             {/* Title and Year Filter */}
//             <div
//                 className="user-data"
//                 style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px" }}
//             >
//                 <h6>User Distribution</h6>
//                 <select
//                     value={selectedYear}
//                     onChange={(e) => setSelectedYear(Number(e.target.value))}
//                     className="year-select"
//                 >
//                     {allYears.map((year) => (
//                         <option key={year} value={year}>
//                             {year}
//                         </option>
//                     ))}
//                 </select>
//             </div>

//             {/* Chart */}
//             <div style={{ width: "100%", height: "100%" }}>
//                 <Bar data={data} options={options} />
//             </div>
//         </div>
//     );
// };

// export default UserOffsetDistribution;
import React, { useEffect, useMemo, useState } from "react";
import "./EmissionsRecorded.css";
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
import { getUserDistribution } from "../api/adminService";
import { showToast } from "../utils/toast";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const COLOR_MAP = {
    "Fully Offset": "#22c55e",
    "Partial Offset": "#f59e0b",
    "No Offset": "#ef4444",
};

const UserOffsetDistribution = () => {
    const PROJECT_START_YEAR = 2026;
    const CURRENT_YEAR = new Date().getFullYear();

    const [selectedYear, setSelectedYear] = useState(CURRENT_YEAR);
    const [offsetData, setOffsetData] = useState([]);
    const [loading, setLoading] = useState(false);

    const allYears = Array.from(
        { length: CURRENT_YEAR - PROJECT_START_YEAR + 1 },
        (_, i) => PROJECT_START_YEAR + i
    );


    // ✅ Fetch API data when year changes
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const res = await getUserDistribution(selectedYear);

                // ✅ FIX HERE
                setOffsetData(Array.isArray(res.data?.data) ? res.data.data : []);
            } catch (error) {
                console.error("User distribution fetch error", error);
                showToast.error("User distribution fetch error");
                setOffsetData([]);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [selectedYear]);


    const labels = offsetData.map(item => item.name);
    const values = offsetData.map(item => item.value);
    const colors = offsetData.map(
        item => COLOR_MAP[item.name] || "#94a3b8"
    );

    const data = useMemo(() => ({
        labels,
        datasets: [
            {
                label: "Offset",
                data: values,
                backgroundColor: colors,
                borderRadius: 8,
                borderSkipped: false,
                barThickness: 30,
            },
        ],
    }), [labels, values, colors]);

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: { intersect: false },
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

    return (
        <div className="user-card">
            <div
                className="user-data"
                style={{ display: "flex", justifyContent: "space-between" }}
            >
                <h6>User Distribution</h6>

                <select
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(Number(e.target.value))}
                    className="year-select"
                >
                    {allYears.map(year => (
                        <option key={year} value={year}>{year}</option>
                    ))}
                </select>
            </div>

            <div style={{ width: "100%", height: "100%" }}>
                {loading ? (
                    <p style={{ textAlign: "center" }}>Loading...</p>
                ) : offsetData.length === 0 ? (
                    <p style={{ textAlign: "center" }}>No data available</p>
                ) : (
                    <Bar data={data} options={options} />
                )}
            </div>
        </div>
    );
};

export default UserOffsetDistribution;
