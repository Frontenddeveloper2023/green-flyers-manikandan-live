import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useFlightPath } from "../../hooks/useFlightPath";
import FlightPath from "./FlightPath.jsx";

const MapView = ({ originIATA, destinationIATA, originCity, destinationCity }) => {
    const mapRef = useRef(null);
    const mapInstance = useRef(null);
    const [isMapReady, setIsMapReady] = useState(false);

    const { path } = useFlightPath({
        originIATA: originIATA,
        destinationIATA: destinationIATA,
    });

    useEffect(() => {
        if (!mapRef.current || mapInstance.current) return;

        mapInstance.current = L.map(mapRef.current).setView([22.5, 78.9], 5);

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
            maxZoom: 19,
            attribution: "&copy; OpenStreetMap contributors",
        }).addTo(mapInstance.current);

        mapInstance.current.whenReady(() => {
            mapInstance.current.invalidateSize();
            setIsMapReady(true);
        });
    }, []);

    return (
        <>
            <div
                ref={mapRef}
                id="map"
                style={{ height: "100vh", width: "100%" }}
            />
            {isMapReady && (
                <FlightPath
                    map={mapInstance.current}
                    path={path}
                    originCity={originCity}
                    destinationCity={destinationCity}
                />
)}

        </>
    );
};

export default MapView;
