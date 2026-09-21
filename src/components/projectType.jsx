import React, { useEffect, useMemo, useState } from "react";
import { getProjectsTypeChart } from "../api/adminService";
import { showToast } from "../utils/toast";

const COLORS = ["#2ca58d", "#1f3c5b", "#0070B1", "#2a9d8f", "#264653"];

function ProjectType() {
    // 🔒 Project rule
    const PROJECT_START_YEAR = 2026;
    const CURRENT_YEAR = new Date().getFullYear();

    const [selectedYear, setSelectedYear] = useState(CURRENT_YEAR);
    const [chartData, setChartData] = useState([]);
    const [loading, setLoading] = useState(false);


    // ✅ Continuous years (2026 → current year)
    const allYears = Array.from(
        { length: CURRENT_YEAR - PROJECT_START_YEAR + 1 },
        (_, i) => PROJECT_START_YEAR + i
    );

    // 🔹 Fetch API data
    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const res = await getProjectsTypeChart(selectedYear);

                const formatted = res.data.data.map((item) => ({
                    label: item.project_type,
                    value: item.count,
                    percentage: ((item.count / res.data.total_project) * 100).toFixed(1),
                }));

                setChartData(formatted);


                setChartData(formatted);
            } catch (error) {
                console.error("Failed to load project type chart", error);
                showToast.error("Failed to load project type chart");
                setChartData([]);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [selectedYear]);

    const maxValue = useMemo(() => {
        return chartData.length
            ? Math.max(...chartData.map((d) => d.value))
            : 0;
    }, [chartData]);

    return (
        <div style={styles.card} className="project-card">
            <div
                className="admin-metric-header"
                style={{ display: "flex", justifyContent: "space-between" }}
            >
                <h6>Project Types</h6>

                <select
                    className="year-select"
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(Number(e.target.value))}
                >
                    {allYears.map((year) => (
                        <option key={year} value={year}>
                            {year}
                        </option>
                    ))}
                </select>
            </div>

            <div style={styles.chart} className="hide-scrollbar mt-3">
                {loading ? (
                    <p style={{ fontSize: 12 }}>Loading...</p>
                ) : chartData.length === 0 ? (
                    <p style={{ fontSize: 12 }}>No data available</p>
                ) : (
                    chartData.map((item, index) => (
                        <div key={item.label} style={styles.row}>
                            {/* <span style={styles.value}>{item.value}</span> */}
                            <span style={styles.value} className="flex">
                                {/* <div>
                                    {item.value}
                                </div>

                                <div>
                                    /
                                </div> */}

                                <div>
                                    {Math.round(item.percentage)}%
                                </div>
                                
                            </span>

                            <div style={styles.barWrapper}>
                                <div style={styles.barWrapper}>
                                    <div
                                        style={{
                                            ...styles.bar,
                                            width: `${item.percentage}%`,
                                            backgroundColor: COLORS[index % COLORS.length],
                                        }}
                                    />
                                </div>

                            </div>

                            <span style={styles.label}>{item.label}</span>                            

                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

export default ProjectType;


/* ---------------- STYLES ---------------- */

const styles = {
    card: {
        background: "#fff",
        borderRadius: "14px",
        padding: "20px",
        width: "100%",
        maxWidth: "665px",
        height: "220px",
        overflow: "auto",
        boxShadow: "0 6px 20px rgba(0,0,0,0.08)",
        fontFamily: "Inter, sans-serif",
        scrollbarWidth: "none",
        msOverflowStyle: "none",
    },
    chart: {
        display: "flex",
        flexDirection: "column",
        gap: "12px",
    },
    row: {
        display: "grid",
        gridTemplateColumns: "40px 1fr 100px",
        alignItems: "center",
        gap: "10px",
    },
    value: {
        fontSize: "12px",
        color: "#444",
        textAlign: "right",
    },
    barWrapper: {
        background: "#f1f1f1",
        borderRadius: "8px",
        height: "18px",
        overflow: "hidden",
    },
    bar: {
        height: "100%",
        borderRadius: "8px",
        transition: "width 0.4s ease",
    },
    label: {
        fontSize: "12px",
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
    },
};
