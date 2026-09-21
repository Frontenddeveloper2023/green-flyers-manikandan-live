import React, { useMemo } from "react";
import { MapPin } from "lucide-react";
import MapView from "../../components/Mapview";

const FlightRouteTab = ({ currentItineraryId, itineraries = [], onBack }) => {
  const currentItinerary = useMemo(() => {
    if (!currentItineraryId) return null;
    return itineraries.find((it) => it.ItineraryId === currentItineraryId);
  }, [currentItineraryId, itineraries]);

  const { origin, destination, originCity, destinationCity } = currentItinerary;

  if (!currentItinerary) {
    return (
      <div className="vendors-empty-message">
        <MapPin size={40} />
        <p>No flight selected</p>
        <button onClick={onBack}>Go Back</button>
      </div>
    );
  }

  return (
    <div className="vendors-map-container">
      <MapView
        originIATA={origin}
        destinationIATA={destination}
        originCity={originCity}
        destinationCity={destinationCity}
      />
    </div>
  );
};

export default FlightRouteTab;
