import { useState, useEffect, useMemo, useCallback } from "react";

export const useAirports = () => {
  const [airports, setAirports] = useState([]);

  useEffect(() => {
    import("../data/airports.json").then((data) => {
      setAirports(data.default);
    });
  }, []);

  const airportMap = useMemo(
    () => new Map(airports.map((a) => [a.iata, a])),
    [airports],
  );

  const getAirport = useCallback(
    (iata) => airportMap.get(iata?.toUpperCase()),
    [airportMap],
  );

  return { getAirport };
};
