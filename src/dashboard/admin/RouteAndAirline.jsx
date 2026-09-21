import React from "react";

function RouteAndAirline({ details }) {
    const APIDetails = [
        { origin: "DEL", destination: "BOM", airline: "IndiGo" },
        { origin: "BLR", destination: "DEL", airline: "Air India" },
        { origin: "MAA", destination: "HYD", airline: "Vistara" },
        { origin: "CCU", destination: "BOM", airline: "Akasa Air" },
        { origin: "COK", destination: "BLR", airline: "SpiceJet" },
    ];

    const DBDetails = [
        { origin: "DXB", destination: "DEL", airline: "Emirates" },
        { origin: "SIN", destination: "BLR", airline: "Singapore Airlines" },
        { origin: "LHR", destination: "BOM", airline: "British Airways" },
        { origin: "JFK", destination: "DEL", airline: "Air India" },
        { origin: "DOH", destination: "MAA", airline: "Qatar Airways" },
    ];

    // ✅ Choose data source based on prop
    const itineraries = details === "api" ? APIDetails : DBDetails;

    // ✅ Export function
    const exportToExcel = () => {
        if (!itineraries || itineraries.length === 0) return;

        const excelData = itineraries.map((item, index) => ({
            No: index + 1,
            Origin: item.origin,
            Destination: item.destination,
            Airline: item.airline,
        }));

        const worksheet = XLSX.utils.json_to_sheet(excelData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Routes");

        const excelBuffer = XLSX.write(workbook, {
            bookType: "xlsx",
            type: "array",
        });

        const blob = new Blob([excelBuffer], {
            type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        });

        saveAs(
            blob,
            `${details === "api" ? "API_Routes_Airlines" : "DB_Routes_Airlines"}.xlsx`
        );
    };

    return (
        <div className="admin-table-container">
            <div className="admin-table-scroll">
                <table className="admin-table">
                    <thead className="admin-table-header">
                        <tr>
                            <th>No</th>
                            <th>Origin</th>
                            <th>Destination</th>
                            <th>Airline</th>
                        </tr>
                    </thead>
                    <tbody className="admin-table-body">
                        {itineraries.map((item, index) => (
                            <tr key={index}>
                                <td>{index + 1}</td>
                                <td>{item.origin}</td>
                                <td>{item.destination}</td>
                                <td>{item.airline}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default RouteAndAirline;
