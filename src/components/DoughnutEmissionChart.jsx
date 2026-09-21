import React from "react";
import { Doughnut } from "react-chartjs-2";
import {
    Chart as ChartJS,
    ArcElement,
    Tooltip,
    Legend
} from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

const DoughnutEmissionChart = ({ dataSet = [], hideHeader = false }) => {

    const labels = dataSet.map(item => item.name);
    const values = dataSet.map(item => item.value);
    const colors = dataSet.map(item => item.color);

    const total = values.reduce((sum, v) => sum + v, 0);
    const hasData = total > 0;

    const data = {
        labels: hasData ? labels : ["No Data"],
        datasets: [
            {
                data: hasData ? values : [1],
                backgroundColor: hasData ? colors : ["#E5E7EB"], // gray
                borderWidth: 1,
                hoverOffset: 10,
            },
        ],
    };


    const options = {
        responsive: true,
        maintainAspectRatio: false,
        layout: {
            padding: 15,
        },
        plugins: {
            legend: { display: false },
            tooltip: {
                enabled: true,
                padding: 8,
                titleFont: { size: 12, weight: '600' },
                bodyFont: { size: 12 },
                callbacks: {
                    title: (tooltipItems) => {
                        const item = tooltipItems[0];
                        if (!item) return "";
                        const label = item.label || "";
                        if (label === "No Data") return label;

                        // Wrap long label titles into multiple lines to avoid tooltip clipping inside small canvas
                        const words = label.split(" ");
                        const lines = [];
                        let currentLine = "";

                        words.forEach((word) => {
                            if ((currentLine + " " + word).trim().length > 18) {
                                if (currentLine) lines.push(currentLine.trim());
                                currentLine = word;
                            } else {
                                currentLine = (currentLine + " " + word).trim();
                            }
                        });
                        if (currentLine) lines.push(currentLine.trim());
                        return lines;
                    },
                    label: (context) => {
                        if (!hasData) return "";
                        return ` Value: ${context.raw}`;
                    }
                }
            },
        },
        cutout: "60%",
    };

    return (
        <div className="div">
            {!hideHeader && <h6 style={{ marginBottom: "10px" }}>Your Trips</h6>}
            <div
                style={{
                    width: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    alignItems: "center",
                    height: "auto",
                    minHeight: "250px"
                }}
            >
                {/* ⭐ TITLE */}

                {/* ⭐ CHART */}
                <div style={{ width: "160px", marginBottom: "8px", height: "160px" }}>
                    <Doughnut data={data} options={options} />
                </div>

                {/* ⭐ LABEL LIST BELOW THE CHART */}
                <div 
                    className="label"
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "10px",
                        width: "100%",
                        marginTop: "12px"
                    }}
                >
                    {dataSet.map((item, idx) => (
                        <div key={idx} style={{ display: "flex", alignItems: "flex-start", gap: "8px" }}>
                            <div
                                style={{
                                    width: "12px",
                                    height: "12px",
                                    borderRadius: "50%",
                                    background: item.color,
                                    flexShrink: 0,
                                    marginTop: "2px"
                                }}
                            ></div>

                            <span
                                style={{
                                    fontSize: "13px",
                                    color: "#374151",
                                    lineHeight: "1.3"
                                }}
                            >
                                {item.name}: <strong>{item.value}</strong>
                            </span>
                        </div>
                    ))}
                </div>

            </div>
        </div>
       
    );
};

export default DoughnutEmissionChart;
