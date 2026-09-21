import React, { useState, useMemo, useEffect, useRef } from 'react';
import { ArrowLeft, Leaf, Upload, Plane, TableProperties } from 'lucide-react';
import OffsetProjectsTab from './OffsetProjectsTab';
import UploadCertificateTab from './UploadCertificateTab';
import TripDetailsTab from './TripDetailsTab';
import FlightRouteTab from './FlightRouteTab';
import Pastoffsets from './Pastoffsets';
import { FaChevronRight } from "react-icons/fa";
import { FaChevronLeft } from "react-icons/fa";
import { FaMapMarkedAlt } from "react-icons/fa";
import { airportToState } from '../../constants/airportToState';

const OffsetVendors = ({ onBack, itineraries = [], onUpdateItinerary, currentItineraryId, onUploadProof, onTabChange, activeTab: externalActiveTab, onRefresh }) => {
    const [internalActiveTab, setInternalActiveTab] = useState(externalActiveTab || 'projects');
    const [selectedState, setSelectedState] = useState('all');

    // Sync with external active tab
    useEffect(() => {
        if (externalActiveTab && externalActiveTab !== internalActiveTab) {
            setInternalActiveTab(externalActiveTab);
        }
    }, [externalActiveTab]);

    // Handle tab change
    const handleTabChange = (tab) => {
        setInternalActiveTab(tab);
        if (onTabChange) {
            onTabChange(tab);
        }
    };

    // Demo data for itinerary
    const allItineraries = useMemo(() => [...itineraries], [itineraries]);

    // Get current itinerary
    const currentItinerary = useMemo(() => {
        if (!currentItineraryId) return null;
        return allItineraries.find(it => it.ItineraryId === currentItineraryId);
    }, [currentItineraryId, allItineraries]);

    const status = currentItinerary?.status;
    const departureDate = currentItinerary?.date;

    const isPending = status === "pending";
    const isPartial = status === "partial";
    const isCompleted = status === "completed";

    const offsetHistoryEnabled = currentItinerary?.offset_history === true;


    // Check if departure date is in the future
    const isFutureDate = useMemo(() => {
        if (!departureDate) return false;
        try {
            const tripDate = new Date(departureDate);
            const today = new Date();
            today.setHours(0, 0, 0, 0); // Reset time to compare only dates
            tripDate.setHours(0, 0, 0, 0);
            return tripDate > today;
        } catch {
            return false;
        }
    }, [departureDate]);

    // Combined condition for upload tab: disable if completed OR future date
    const isUploadDisabled = isCompleted || isFutureDate;

    // Get states for current itinerary
    const states = useMemo(() => {
        const statesList = ['Anywhere in India'];

        if (currentItinerary) {
            const originState = airportToState[currentItinerary.origin];
            const destinationState = airportToState[currentItinerary.destination];

            if (originState && !statesList.includes(originState)) {
                statesList.push(originState);
            }
            if (destinationState && !statesList.includes(destinationState)) {
                statesList.push(destinationState);
            }
        }

        return statesList;
    }, [currentItinerary, airportToState]);

    // Reset selected state when current itinerary changes
    useEffect(() => {
        setSelectedState('all');
    }, [currentItineraryId]);

    const formatDate = (dateStr) => {
        try {
            return new Date(dateStr).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
            });
        } catch {
            return 'N/A';
        }
    };

    const scrollRef = useRef(null);

    const scrollLeft = () => {
        scrollRef.current.scrollBy({ left: -150, behavior: "smooth" });
    };

    const scrollRight = () => {
        scrollRef.current.scrollBy({ left: 150, behavior: "smooth" });
    };

    return (
        <div>
            <div className="vendors-container">
                <div className="vendors-tabs-wrapper">
                    <div className="mobile-response-vendors-nav">
                        <FaChevronLeft onClick={scrollLeft} />
                    </div>

                    <div className="vendors-tabs-navigation" ref={scrollRef}>
                        {/* Trips */}
                        <button
                            className={`vendors-tab-btn ${internalActiveTab === "trip" ? "vendors-tab-active" : ""}`}
                            onClick={() => handleTabChange("trip")}
                        >
                            <Plane size={18} />
                            Trips & Offsets
                        </button>

                        {/* Route */}
                        <button
                            className={`vendors-tab-btn ${internalActiveTab === "flight" ? "vendors-tab-active" : ""}`}
                            onClick={() => handleTabChange("flight")}
                        >
                            <FaMapMarkedAlt size={18} />
                            Route
                        </button>

                        {/* Offset Projects */}
                        <button
                            className={`vendors-tab-btn 
                                ${internalActiveTab === "projects" ? "vendors-tab-active" : ""} 
                                ${isCompleted ? "tab-disabled" : ""}
                            `}
                            disabled={isCompleted}
                            onClick={() => !isCompleted && handleTabChange("projects")}
                        >
                            <Leaf size={18} />
                            Offset Projects
                        </button>

                        {/* Upload Certificate - Now disabled for future dates too */}
                        <button
                            className={`vendors-tab-btn 
                                ${internalActiveTab === "upload" ? "vendors-tab-active" : ""} 
                                ${isUploadDisabled ? "tab-disabled" : ""}
                            `}
                            disabled={isUploadDisabled}
                            onClick={() => !isUploadDisabled && handleTabChange("upload")}
                            title={isFutureDate ? "Cannot upload certificate for future trips" : "Upload Offset Certificate"}
                        >
                            <Upload size={18} />
                            Upload Offset Certificate
                        </button>

                        {/* Offset History */}
                        <button
                            className={`vendors-tab-btn 
    ${internalActiveTab === "past" ? "vendors-tab-active" : ""} 
    ${!offsetHistoryEnabled ? "tab-disabled" : ""}
  `}
                            disabled={!offsetHistoryEnabled}
                            onClick={() => offsetHistoryEnabled && handleTabChange("past")}
                            title={!offsetHistoryEnabled ? "Offset history not available" : "Offset History"}
                        >
                            <TableProperties size={18} />
                            Offset History
                        </button>

                    </div>

                    <div className="mobile-response-vendors-nav">
                        <FaChevronRight onClick={scrollRight} />
                    </div>
                </div>

                {/* Tab Content */}
                <div className="vendors-tab-content-wrapper">
                    <div className="vendors-header-actions">
                        <div className="d-flex align-items-center gap-4">
                            <div className="vendors-date-display gap-1">
                                <span className='text-[14px] text-[#7e7e7e] font-semibold'>Departure date</span>
                                <span className='text-[1rem] text-uppercase'>
                                    {currentItinerary ? formatDate(currentItinerary.date) : 'N/A'}
                                    {isFutureDate && <span className="text-orange-500 text-xs ml-1">(Future)</span>}
                                </span>
                            </div>

                            <div className="vendors-date-display">
                                <span className='text-[14px] text-[#7e7e7e] font-semibold'>Route</span>
                                <div className="vendors-route-display">
                                    <span className="vendors-route-origin">
                                        {currentItinerary ? currentItinerary.origin : 'N/A'}
                                    </span>
                                    <span className="vendors-route-arrow">→</span>
                                    <span className="vendors-route-destination">
                                        {currentItinerary ? currentItinerary.destination : 'N/A'}
                                    </span>
                                </div>
                            </div>
                        </div>
                        {internalActiveTab === "projects" && (
                            <div className="vendors-filter-group">
                                <select
                                    value={selectedState}
                                    onChange={(e) => setSelectedState(e.target.value)}
                                    className="vendors-state-filter"
                                >
                                    {states.map(state => (
                                        <option
                                            key={state}
                                            value={state === 'Anywhere in India' ? 'all' : state}
                                        >
                                            {state}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}
                    </div>

                </div>

                {internalActiveTab === 'trip' && (
                    <TripDetailsTab
                        itineraries={itineraries}
                        currentItineraryId={currentItineraryId}
                    />
                )}

                {internalActiveTab === 'flight' && (
                    <FlightRouteTab
                        itineraries={itineraries}
                        currentItineraryId={currentItineraryId}
                    />
                )}

                {internalActiveTab === 'projects' && !isCompleted && (
                    <OffsetProjectsTab
                        currentItineraryId={currentItineraryId}
                        currentItinerary={currentItinerary}
                        itineraries={itineraries}
                        selectedState={selectedState}
                    />
                )}

                {internalActiveTab === 'upload' && !isUploadDisabled && (
                    <UploadCertificateTab
                        currentItineraryId={currentItineraryId}
                        currentItinerary={currentItinerary}
                        itineraries={itineraries}
                        onUpdateItinerary={onUpdateItinerary}
                        onBack={onBack}
                        selectedState={selectedState}
                        states={states}
                        onRefresh={onRefresh}
                    />
                )}

                {internalActiveTab === 'past' && offsetHistoryEnabled && (
                    <Pastoffsets
                        itineraries={itineraries}
                        currentItineraryId={currentItineraryId}
                        currentItinerary={currentItinerary}
                        onRefresh={onRefresh}
                        onTabChange={handleTabChange}
                    />
                )}

            </div>
        </div>
    );
};

export default OffsetVendors;
