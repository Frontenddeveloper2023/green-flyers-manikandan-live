import { useState, useEffect } from "react";
import { useAirports } from "../src/hooks/useAirports";

export const useFlightPath = ({ originIATA, destinationIATA }) => {
    const [path, setPath] = useState([]);
    const { getAirport } = useAirports(); // assume getAirport is stable

    useEffect(() => {
        // early exit if no IATA codes
        if (!originIATA || !destinationIATA) {
            setPath([]);
            return;
        }

        const fetchPath = () => {
            const origin = getAirport(originIATA);
            const destination = getAirport(destinationIATA);

            if (!origin || !destination) {
                setPath([]);
                return;
            }

            // Simple straight line between origin and destination
            setPath([
                [origin.lat, origin.lng],
                [destination.lat, destination.lng],
            ]);
        };

        fetchPath();
    }, [originIATA, destinationIATA, getAirport]); // 🔹 run when IATA codes or getAirport function changes

    return { path };
};
