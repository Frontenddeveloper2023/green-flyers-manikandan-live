import React, { useMemo } from 'react';
import { ArrowLeft, Plane, Leaf, Upload, Coins } from 'lucide-react';


const TripDetailsTab = ({ currentItineraryId, itineraries = [], onBack, onOpenTripDetails }) => {

    const allItineraries = useMemo(() => [...itineraries], [itineraries]);

    const currentItinerary = useMemo(() => {
        if (!currentItineraryId) return null;
        return allItineraries.find(it => it.ItineraryId === currentItineraryId);
    }, [currentItineraryId, allItineraries]);


    function kmToMiles(km) {
        return (km * 0.621371).toFixed(2);
    }


    const tripDetails = currentItinerary ? [
        { label: 'Airline', value: currentItinerary.airline || 'N/A' },

        { label: 'Class', value: currentItinerary.class || 'N/A' },

        { label: 'No. of Passengers', value: currentItinerary.passengers || 0 },

        {
            label: 'Trip Type',
            value: currentItinerary.tripType === "oneway" ? "One Way" : "Round Trip"
        },

        {
            label: 'Distance',
            value: `${Number(currentItinerary.distance).toFixed(2)} km / ${kmToMiles(currentItinerary.distance)} miles`
        },

        {
            label: 'Emission',
            value: (
                <>
                    {(currentItinerary.emission / 1000).toFixed(2)} tonnes /{" "}
                    {currentItinerary.emission} kg
                </>
            )
        },

    ] : [];


    return (

        <>
            <div className="vendors-trip-details-tab">
                {/* // In your component */}

                {currentItinerary ? (
                    <div className="vendors-trip-details-content">
                        {/* Trip Details Table */}
                        <div className="vendors-trip-table">
                            <table className="vendors-details-table">
                                <tbody>
                                    {tripDetails.map((detail, index) => (
                                        <tr key={index} className={index % 2 === 0 ? 'vendors-table-row-even' : 'vendors-table-row-odd'}>
                                            <td className="vendors-table-label">{detail.label}</td>
                                            <td className="vendors-table-value">{detail.value}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ) : (
                    <div className="vendors-empty-message">
                        <Plane size={40} className="vendors-empty-icon" />
                        <p>No flight selected. Please select one from the itinerary page.</p>
                        <button onClick={onBack} className="vendors-btn-secondary">
                            Go Back
                        </button>
                    </div>
                )}
            </div>
        </>

    );
};

export default TripDetailsTab;