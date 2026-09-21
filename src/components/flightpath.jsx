import { useEffect } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
    iconRetinaUrl: markerIcon2x,
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
});


const FlightPath = ({ map, path, label, originCity, destinationCity }) => {
    useEffect(() => {
        if (!map || !path || path.length === 0) return;

        const polyline = L.polyline(path, { color: "blue" }).addTo(map);

        // Add markers with tooltips at start and end
        const startMarker = L.marker(path[0]).addTo(map).bindTooltip(`Origin:${originCity}`, { permanent: true, direction: "top" });
        const endMarker = L.marker(path[path.length - 1]).addTo(map).bindTooltip(`Destination:${destinationCity}`, { permanent: true, direction: "top" });

        // Fit bounds to show the entire route
        if (path.length > 0) {
            map.fitBounds(polyline.getBounds(), { padding: [50, 50] });
        }

        return () => {
            polyline.remove();
            startMarker.remove();
            endMarker.remove();
        };
    }, [map, path, originCity, destinationCity]);

    return null;
};

export default FlightPath;
