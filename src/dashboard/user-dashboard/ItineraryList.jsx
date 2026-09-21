// src/components/ItineraryList.jsx
import React, { useState, useEffect } from "react";
import {
  Plane,
  MapPin,
  Leaf,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Trash2,
  Edit2,
  Calendar,
} from "lucide-react";
import { FaArrowUp, FaArrowDown, FaUser } from "react-icons/fa";
import { DotLottieReact } from "@lottiefiles/dotlottie-react";
import { LuHistory } from "react-icons/lu";
import { showToast } from "../../utils/toast";
import MapView from "../../components/Mapview";
import OffsetProjectsTab from "./OffsetProjectsTab";
import UploadCertificateTab from "./UploadCertificateTab";
import Pastoffsets from "./Pastoffsets";
import { airportToState } from "../../constants/airportToState";

const ItineraryList = ({
  itineraries,
  onViewItinerary,
  onOpenVendorsTab,
  onOpenUploadTab,
  onUpdateItinerary,
  onOpenTripDetails,
  loading,
  currentPage,
  onPageChange,
  onDeleteItinerary,
  onRefresh,
  initialExpandedItineraryId,
  initialExpandedTab,
}) => {
  const [openDropdown, setOpenDropdown] = useState(null);
  const [expandedItineraryId, setExpandedItineraryId] = useState(null);
  const [expandedTab, setExpandedTab] = useState("details"); // "details" or "route"
  const [sortOrder, setSortOrder] = useState("asc");
  const [sortedItineraries, setSortedItineraries] = useState([]);
  const [isMobile, setIsMobile] = useState(false);
  const [selectedState, setSelectedState] = useState("all");
  const [rowsPerPage] = useState(10);
  const [lastScrolledItineraryId, setLastScrolledItineraryId] = useState(null);
  const [historySubTab, setHistorySubTab] = useState("history");

  // Reset tracking state if initialExpandedItineraryId becomes null
  useEffect(() => {
    if (!initialExpandedItineraryId) {
      setLastScrolledItineraryId(null);
    }
  }, [initialExpandedItineraryId]);

  // Handle initial expanded itinerary (from notifications)
  useEffect(() => {
    if (
      initialExpandedItineraryId &&
      sortedItineraries.length > 0 &&
      initialExpandedItineraryId !== lastScrolledItineraryId
    ) {
      const itemIndex = sortedItineraries.findIndex(
        (item) => item.ItineraryId === initialExpandedItineraryId
      );
      if (itemIndex !== -1) {
        const targetPage = Math.floor(itemIndex / rowsPerPage) + 1;
        if (currentPage !== targetPage) {
          onPageChange(targetPage);
        } else {
          setExpandedItineraryId(initialExpandedItineraryId);
          setLastScrolledItineraryId(initialExpandedItineraryId);
          // Scroll to the row after a brief delay to allow rendering
          setTimeout(() => {
            const rowElement = document.getElementById(`itinerary-row-${initialExpandedItineraryId}`);
            if (rowElement) {
              rowElement.scrollIntoView({ behavior: "smooth", block: "center" });
            }
          }, 300);
        }
      }
    }
  }, [
    initialExpandedItineraryId,
    sortedItineraries,
    currentPage,
    rowsPerPage,
    onPageChange,
    lastScrolledItineraryId,
  ]);

  useEffect(() => {
    if (initialExpandedTab) {
      setExpandedTab(initialExpandedTab);
      if (initialExpandedTab === "history") {
        setHistorySubTab("history");
      }
    }
  }, [initialExpandedTab]);

  // Trigger window resize on tab change to force Leaflet map to redraw correctly
  useEffect(() => {
    if (expandedTab === "route") {
      const timer = setTimeout(() => {
        window.dispatchEvent(new Event("resize"));
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [expandedTab]);
  // const [loading, setLoading] = useState(false);

  // Pagination state (Managed by parent)
  // const [currentPage, setCurrentPage] = useState(1);
  const canOffsetTrip = (tripDate) => {
    if (!tripDate) return false;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const itineraryDate = new Date(tripDate);
    itineraryDate.setHours(0, 0, 0, 0);

    return itineraryDate <= today; // ✅ past + today only
  };

  // Check if mobile on mount and resize
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Reset expanded itinerary when page changes (unless it matches initialExpandedItineraryId)
  useEffect(() => {
    if (expandedItineraryId && (!initialExpandedItineraryId || expandedItineraryId !== initialExpandedItineraryId)) {
      setExpandedItineraryId(null);
    }
  }, [currentPage]);

  function kmToMiles(km) {
    return (km * 0.621371).toFixed(2);
  }

  // Initialize and sort itineraries
  useEffect(() => {
    const allItineraries = itineraries; // ✅ use itineraries directly

    sortItineraries(allItineraries, sortOrder);
  }, [itineraries, sortOrder]);

  // Sort function
  const sortItineraries = (itinerariesToSort, order) => {
    const sorted = [...itinerariesToSort].sort((a, b) => {
      const dateA = new Date(a.date);
      const dateB = new Date(b.date);
      return order === "asc" ? dateA - dateB : dateB - dateA;
    });
    setSortedItineraries(sorted);
  };

  // Pagination calculations
  const indexOfLastRow = currentPage * rowsPerPage;
  const indexOfFirstRow = (currentPage - 1) * rowsPerPage;
  const currentRows = sortedItineraries.slice(indexOfFirstRow, indexOfLastRow);
  const totalPages = Math.ceil(sortedItineraries.length / rowsPerPage);

  // Pagination handlers
  const handleNextPage = () => {
    if (currentPage < totalPages) {
      onPageChange(currentPage + 1);
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      onPageChange(currentPage - 1);
    }
  };

  const handlePageClick = (pageNumber) => {
    onPageChange(pageNumber);
  };

  const handleCommit = () => {
    showToast.success(`Function not implemented yet`, {
      position: "top-right",
      autoClose: 3000,
    });
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (openDropdown && !event.target.closest(".offset-dropdown-container")) {
        setOpenDropdown(null);
      }
    };

    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, [openDropdown]);

  const getStatusColor = (status) => {
    const colors = {
      green: "#10b981", // Full Offset
      amber: "#f59e0b", // Partial Offset
      red: "#ef4444", // No Offset
      pending: "#6b7280", // Default
    };
    return colors[status] || colors.pending;
  };

  const getRAGStatus = (itinerary) => {
    const percentage = Number(itinerary.offsetPercentage) || 0;

    if (percentage === 0) return "red";
    if (percentage > 0 && percentage < 100) return "amber";
    if (percentage >= 100) return "green";

    return "red";
  };

  // Updated handlers to open separate pages instead of modals
  const scrollToExpandedRow = (id) => {
    setTimeout(() => {
      const rowElement = document.getElementById(`itinerary-row-${id}`);
      if (rowElement) {
        rowElement.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 150);
  };

  const handleFlightPathClick = (itinerary) => {
    if (expandedItineraryId === itinerary.ItineraryId && expandedTab === "route") {
      setExpandedItineraryId(null);
    } else {
      setExpandedItineraryId(itinerary.ItineraryId);
      setExpandedTab("route");
      scrollToExpandedRow(itinerary.ItineraryId);
    }
  };

  const handleDateClick = (itinerary) => {
    if (expandedItineraryId === itinerary.ItineraryId && expandedTab === "details") {
      setExpandedItineraryId(null);
    } else {
      setExpandedItineraryId(itinerary.ItineraryId);
      setExpandedTab("details");
      scrollToExpandedRow(itinerary.ItineraryId);
    }
  };

  const handleVendorsClick = (itinerary) => {
    if (expandedItineraryId === itinerary.ItineraryId && expandedTab === "vendors") {
      setExpandedItineraryId(null);
    } else {
      setExpandedItineraryId(itinerary.ItineraryId);
      setExpandedTab("vendors");
      setSelectedState("all");
      scrollToExpandedRow(itinerary.ItineraryId);
    }
  };

  const getItineraryStates = (itinerary) => {
    const statesList = ["Anywhere in India"];
    if (itinerary) {
      const originState = airportToState[itinerary.origin];
      const destinationState = airportToState[itinerary.destination];

      if (originState && !statesList.includes(originState)) {
        statesList.push(originState);
      }
      if (destinationState && !statesList.includes(destinationState)) {
        statesList.push(destinationState);
      }
    }
    return statesList;
  };

  const handleHistoryClick = (itinerary) => {
    if (expandedItineraryId === itinerary.ItineraryId && expandedTab === "history") {
      setExpandedItineraryId(null);
    } else {
      setExpandedItineraryId(itinerary.ItineraryId);
      setExpandedTab("history");
      setHistorySubTab("history");
      scrollToExpandedRow(itinerary.ItineraryId);
    }
  };

  const handleSortByDate = () => {
    const newOrder = sortOrder === "asc" ? "desc" : "asc";
    setSortOrder(newOrder);
    setExpandedItineraryId(null);
    onPageChange(1); // Reset to first page when sorting
  };

  // Generate page numbers for pagination
  const getPageNumbers = () => {
    const pageNumbers = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pageNumbers.push(i);
      }
    } else {
      const startPage = Math.max(1, currentPage - 2);
      const endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

      for (let i = startPage; i <= endPage; i++) {
        pageNumbers.push(i);
      }
    }

    return pageNumbers;
  };

  // Mobile Card Component - Two Row Layout
  const MobileItineraryCard = ({ itinerary, index }) => {
    const [hasAnimated, setHasAnimated] = useState(false);

    useEffect(() => {
      setHasAnimated(true);
    }, []);

    return (
      <div
        className={`mobile-itinerary-card ${itinerary.isDemo ? "demo-card" : "user-card"}`}
        style={{
          backgroundColor: "#fff",
          borderRadius: "16px",
          padding: "20px",
          marginBottom: "16px",
          boxShadow: "0 2px 10px rgba(0, 0, 0, 0.05)",
          position: "relative",
          border: "1px solid #f0f0f0"
        }}
      >
        {/* Absolute position S.No */}
        <div style={{ position: "absolute", top: "10px", left: "10px", opacity: 0.4, fontSize: "12px", color: "#666", fontWeight: "500" }}>
          #{indexOfFirstRow + index + 1}
        </div>

        {/* Header Row: Date & Badges */}
        <div className="flex justify-between items-center mb-5 mt-2">
          <div
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => handleDateClick(itinerary)}
          >
            <Calendar size={22} color="#16a34a" strokeWidth={2.5} />
            <span style={{ fontSize: "18px", fontWeight: "600", color: "#1f2937" }}>
              {new Date(itinerary.date).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric"
              })}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              backgroundColor: "#f0fdf4",
              color: "#15803d",
              padding: "4px 10px",
              borderRadius: "8px",
              fontSize: "14px",
              fontWeight: "600"
            }}>
              <Leaf size={14} strokeWidth={2.5} />
              <span>{itinerary.numberOfTrees} / {itinerary.totalTrees}</span>
            </div>

            <div style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              backgroundColor: "#f3f4f6",
              color: "#374151",
              padding: "4px 10px",
              borderRadius: "8px",
              fontSize: "14px",
              fontWeight: "600"
            }}>
              <FaUser size={12} />
              <span>{itinerary.passengers}</span>
            </div>
          </div>
        </div>

        {/* Stats Row: Route, Distance, Emission, Progress */}
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          padding: "16px 0",
          borderTop: "1px solid #f3f4f6",
          borderBottom: "1px solid #f3f4f6",
          marginBottom: "16px",
        }}>
          {/* Left Column: Route and Distance */}
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <div
              className="cursor-pointer hover:text-blue-600 transition-colors"
              onClick={() => handleFlightPathClick(itinerary)}
              style={{ display: "flex", alignItems: "center", gap: "6px", fontWeight: "700", fontSize: "16px", color: "#111827" }}
            >
              <Plane size={16} color="#6b7280" />
              <span>{itinerary.origin}</span>
              <span style={{ color: "#9ca3af", fontWeight: "400" }}>→</span>
              <span>{itinerary.destination}</span>
            </div>

            <div style={{ fontSize: "13px", fontWeight: "500", color: "#6b7280", paddingLeft: "22px" }}>
              {itinerary.distance} km / {kmToMiles(itinerary.distance)} miles
            </div>
          </div>

          {/* Right Column: Progress and Emission */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "6px" }}>
            {/* Progress */}
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <span style={{ fontSize: "14px", fontWeight: "700", color: "#1f2937" }}>{itinerary.offsetPercentage}%</span>
              <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                <div style={{
                  width: "60px",
                  height: "6px",
                  backgroundColor: "#e5e7eb",
                  borderRadius: "10px",
                  overflow: "hidden"
                }}>
                  <div style={{
                    height: "100%",
                    backgroundColor: "#10b981",
                    width: `${itinerary.offsetPercentage}%`
                  }}></div>
                </div>
                <div style={{
                  width: "8px",
                  height: "8px",
                  borderRadius: "50%",
                  backgroundColor: getStatusColor(getRAGStatus(itinerary))
                }}></div>
              </div>
            </div>

            {/* Emission below progress */}
            <div style={{ fontSize: "13px", fontWeight: "600", color: "#1f2937" }}>
              {itinerary.emission} kg <span style={{ color: "#6b7280", fontSize: "11px", fontWeight: "500" }}>CO<sub>2</sub></span>
            </div>
          </div>
        </div>

        {/* Actions Row */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
          <button
            onClick={() => {
              if (itinerary.status === "completed") {
                showToast.success("This trip is already fully offset.");
              } else if (!canOffsetTrip(itinerary.date)) {
                showToast.warning("You can only offset past or today's trips.");
              } else {
                handleOpenVendorsWithItinerary(itinerary);
              }
            }}
            style={{
              flex: 1,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: "8px",
              padding: "10px",
              borderRadius: "8px",
              border: "1px solid #16a34a",
              color: "#16a34a",
              backgroundColor: "white",
              fontWeight: "600",
              fontSize: "15px",
              opacity: (itinerary.status === "completed" || !canOffsetTrip(itinerary.date)) ? 0.5 : 1
            }}
          >
            <Leaf size={16} strokeWidth={2.5} /> Vendors
          </button>

          <button
            onClick={() => {
              if (!itinerary.offset_history) {
                showToast.info("No offset history available for this trip.");
              } else {
                handlePastOffsetsClick(itinerary);
              }
            }}
            style={{
              flex: 1,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: "8px",
              padding: "10px",
              borderRadius: "8px",
              border: "1px solid #2563eb",
              color: "#2563eb",
              backgroundColor: "white",
              fontWeight: "600",
              fontSize: "15px",
              opacity: !itinerary.offset_history ? 0.5 : 1
            }}
          >
            <LuHistory size={16} strokeWidth={2.5} /> History
          </button>

          <div style={{ width: "1px", height: "30px", backgroundColor: "#e5e7eb", margin: "0 4px" }}></div>

          <div style={{ display: "flex", gap: "10px" }}>
            <button
              onClick={() => onUpdateItinerary(itinerary)}
              disabled={!itinerary.is_pending}
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                width: "44px",
                height: "44px",
                borderRadius: "8px",
                backgroundColor: "#eef2ff",
                color: "#4f46e5",
                border: "none",
                opacity: itinerary.is_pending ? 1 : 0.5
              }}
            >
              <Edit2 size={18} strokeWidth={2.5} />
            </button>
            <button
              onClick={() => onDeleteItinerary(itinerary)}
              disabled={!itinerary.is_pending}
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                width: "44px",
                height: "44px",
                borderRadius: "8px",
                backgroundColor: "#fef2f2",
                color: "#ef4444",
                border: "none",
                opacity: itinerary.is_pending ? 1 : 0.5
              }}
            >
              <Trash2 size={18} strokeWidth={2.5} />
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Pagination Component
  const Pagination = () => {
    const pageNumbers = getPageNumbers();

    return (
      <div className="pagination-container">
        <div className="pagination-info">
          Showing {indexOfFirstRow + 1}-
          {Math.min(indexOfLastRow, sortedItineraries.length)} of{" "}
          {sortedItineraries.length} itineraries
        </div>

        <div className="pagination-controls">
          <button
            className="pagination-btn"
            onClick={handlePrevPage}
            disabled={currentPage === 1}
          >
            <ChevronLeft size={16} />
          </button>

          {pageNumbers.map((number) => (
            <button
              key={number}
              className={`pagination-page ${currentPage === number ? "active" : ""}`}
              onClick={() => handlePageClick(number)}
            >
              {number}
            </button>
          ))}

          <button
            className="pagination-btn"
            onClick={handleNextPage}
            disabled={currentPage === totalPages}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="itinerary-list">
      <style>{`
        .expanded-details-row td {
          padding: 0 !important;
        }
      `}</style>
      {/* Desktop Table View */}
      {!isMobile && (
        <>
          <div className="admin-table-scroll">
            <table className="itinerary-table">
              <thead>
                <tr>
                  <th style={{ width: "5%" }}>No.</th>
                  <th
                    onClick={handleSortByDate}
                    className="sortable-header"
                    style={{ width: "14%" }}
                  >
                    <div className="sortable-header-content">
                      <span>Travel Date</span>
                      <span className="sort-icon">
                        {sortOrder === "asc" ? (
                          <FaArrowUp style={{ fontSize: "12px" }} />
                        ) : (
                          <FaArrowDown style={{ fontSize: "12px" }} />
                        )}
                      </span>
                    </div>
                  </th>
                  <th style={{ width: "14%" }}>Route</th>
                  <th style={{ width: "13%" }}>Distance</th>
                  <th style={{ width: "15%" }}>
                    CO<sub>2</sub> Emissions
                  </th>

                  <th style={{ width: "17%" }}>Vendor & History</th>
                  <th className="number-of-trees" style={{ width: "8%" }}>Trees Reqd.</th>
                  <th className="offset-status-th" style={{ width: "7%" }}>Status</th>
                  <th style={{ width: "7%" }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="10">
                      <div className="itinerary-loader-cell">
                        <div class="spinner"></div>
                      </div>
                    </td>
                  </tr>
                ) : currentRows.length === 0 ? (
                  <tr>
                    <td colSpan="10" className="text-center no-data">
                      No Trips Found
                    </td>
                  </tr>
                ) : (
                  currentRows.map((itinerary, index) => {
                    const isExpanded = expandedItineraryId === itinerary.ItineraryId;
                    return (
                      <React.Fragment key={itinerary.id || itinerary.ItineraryId || index}>
                        <tr
                          id={`itinerary-row-${itinerary.ItineraryId}`}
                          className={`${itinerary.isDemo ? "demo-row" : "user-row"} ${isExpanded ? "expanded-parent-row" : ""}`}
                          data-demo={itinerary.isDemo}
                          style={{ scrollMarginTop: "120px" }}
                        >
                          <td>
                            <div className="id-cell">
                              <span className="itinerary-id">
                                {indexOfFirstRow + index + 1}
                              </span>
                            </div>
                          </td>

                          <td style={{ padding: "8px" }}>
                            <div
                              className={`group cursor-pointer transition-all duration-300 ${isExpanded && expandedTab === "details"
                                  ? "bg-[#f0fdf4] border-[#22c55e]"
                                  : "bg-transparent hover:bg-[#f8fafc] border-transparent hover:border-[#cbd5e1]"
                                }`}
                              onClick={() => handleDateClick(itinerary)}
                              style={{
                                display: "flex",
                                flexDirection: "column",
                                gap: "4px",
                                alignItems: "flex-start",
                                padding: "8px",
                                borderRadius: "8px",
                                borderWidth: "1px",
                                borderStyle: "solid",
                                position: "relative",
                                width: "100%",
                              }}
                            >
                              <button
                                className={`date-button clickable transition-colors text-sm md:text-base ${isExpanded && expandedTab === "details"
                                    ? "text-[#15803d]"
                                    : "text-blue-600 group-hover:text-blue-700"
                                  }`}
                                title="Click to view trip details"
                                style={{ background: 'none', border: 'none', padding: 0, display: 'flex', alignItems: 'center', gap: '4px', fontWeight: '600', textAlign: 'left' }}
                              >
                                <span className="whitespace-nowrap" style={{ whiteSpace: "nowrap" }}>{new Date(itinerary.date).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}</span>
                                <ChevronRight size={14} className={`date-chevron shrink-0 ${isExpanded && expandedTab === "details" ? "animate-move-y-active text-[#15803d]" : "animate-move-x text-blue-500"}`} style={{ opacity: 0.8, transition: "transform 0.3s ease" }} />
                              </button>

                              <small
                                className={`click-content transition-colors text-xs md:text-sm ${isExpanded && expandedTab === "details"
                                    ? "text-[#15803d]"
                                    : "text-slate-700 group-hover:text-blue-600"
                                  }`}
                                style={{ fontWeight: "700", display: "flex", alignItems: "center" }}
                              >
                                Trip details
                                <span className="w-0 overflow-hidden opacity-0 group-hover:w-4 group-hover:opacity-100 transition-all duration-300 ml-1 flex items-center">
                                  <ChevronRight size={10} />
                                </span>
                              </small>

                              {/*
                              <span
                                className="text-xs md:text-sm"
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "4px",
                                  color: "#d97706",
                                  fontWeight: "bold",
                                  marginTop: "4px"
                                }}
                                title="No. of Passengers"
                              >
                                <FaUser size={11} style={{ color: "#d97706" }} />
                                {itinerary.passengers}
                              </span>
                              */}
                            </div>
                          </td>

                          <td style={{ padding: "8px" }}>
                            <div
                              className={`group cursor-pointer transition-all duration-300 ${isExpanded && expandedTab === "route"
                                  ? "bg-[#f0fdf4] border-[#22c55e]"
                                  : "bg-transparent hover:bg-[#f8fafc] border-transparent hover:border-[#cbd5e1]"
                                }`}
                              onClick={() => handleFlightPathClick(itinerary)}
                              title="Click to view flight route"
                              style={{
                                display: "flex",
                                flexDirection: "column",
                                gap: "4px",
                                alignItems: "flex-start",
                                padding: "8px",
                                borderRadius: "8px",
                                borderWidth: "1px",
                                borderStyle: "solid",
                                width: "100%",
                              }}
                            >
                              <div
                                className={`date-button transition-colors text-sm md:text-base ${isExpanded && expandedTab === "route"
                                    ? "text-[#15803d]"
                                    : "text-blue-600 group-hover:text-blue-700"
                                  }`}
                                style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: '600' }}
                              >
                                <span>{itinerary.origin}</span>
                                <span style={{ color: "#60a5fa", fontWeight: "400" }}>→</span>
                                <span>{itinerary.destination}</span>
                                <ChevronRight size={14} className={`date-chevron ${isExpanded && expandedTab === "route" ? "animate-move-y-active text-[#15803d]" : "animate-move-x text-blue-500"}`} style={{ opacity: 0.8, transition: "transform 0.3s ease" }} />
                              </div>

                              <small
                                className={`click-content transition-colors text-xs md:text-sm ${isExpanded && expandedTab === "route"
                                    ? "text-[#15803d]"
                                    : "text-slate-700 group-hover:text-blue-600"
                                  }`}
                                style={{ fontWeight: "700", display: "flex", alignItems: "center" }}
                              >
                                Flight Path
                                <span className="w-0 overflow-hidden opacity-0 group-hover:w-4 group-hover:opacity-100 transition-all duration-300 ml-1 flex items-center">
                                  <MapPin size={10} />
                                </span>
                              </small>
                            </div>
                          </td>

                          <td className="distance" style={{ padding: "8px" }}>
                            <div className="miles text-[13px] md:text-[15px] font-semibold text-slate-700">
                              {itinerary.distance} km /{" "}
                              {kmToMiles(itinerary.distance)} miles
                            </div>
                          </td>

                          <td style={{ padding: "8px" }}>
                            <div className="flex flex-col justify-center gap-1 w-full pr-2">
                              <div className="flex justify-start w-full">
                                <span className="text-[11px] md:text-[13px]" style={{ fontWeight: "700", color: "#334155" }}>
                                  Offset: <span style={{ color: "#16a34a" }}>{itinerary.offsetPercentage}%</span>
                                </span>
                              </div>
                              <div
                                style={{ width: "100%", height: "6px", backgroundColor: "#e2e8f0", borderRadius: "9999px", overflow: "hidden", boxShadow: "inset 0 1px 2px rgba(0,0,0,0.1)" }}
                              >
                                <div
                                  className="transition-all duration-700 ease-out"
                                  style={{
                                    width: `${itinerary.offsetPercentage}%`,
                                    height: "100%",
                                    background: "linear-gradient(90deg, #16a34a 0%, #15803d 100%)",
                                    borderRadius: "9999px"
                                  }}
                                  role="progressbar"
                                  aria-valuenow={itinerary.offsetPercentage}
                                  aria-valuemin="0"
                                  aria-valuemax="100"
                                ></div>
                              </div>
                              <div className="flex justify-start w-full mt-0.5">
                                <span className="text-[11px] md:text-[12px]" style={{ fontWeight: "600", color: "#64748b" }}>
                                  {itinerary.emission} kg / {(itinerary.emission / 1000).toFixed(2)} t
                                </span>
                              </div>
                            </div>
                          </td>

                          <td>
                            <div className="action-buttons flex flex-col items-stretch justify-center gap-2 px-1">
                              {/* VENDORS BUTTON */}
                              <button
                                onClick={() => handleVendorsClick(itinerary)}
                                className={`group transition-all duration-500 ease-in-out flex items-center justify-center gap-2 text-xs md:text-sm relative ${
                                  isExpanded && expandedTab === "vendors"
                                    ? "bg-green-600 text-white shadow-md shadow-green-500/30 animate-swap-bottom"
                                    : "bg-[#f0fdf4] text-green-700 hover:bg-green-100 animate-swap-top"
                                }`}
                                style={{
                                  padding: "6px 12px",
                                  borderRadius: "6px",
                                  fontWeight: "600",
                                  border: isExpanded && expandedTab === "vendors" ? "1px solid transparent" : "1px solid #bbf7d0",
                                  width: "100%",
                                  order: isExpanded && expandedTab === "vendors" ? 2 : 1,
                                  transition: "all 0.65s cubic-bezier(0.25, 1, 0.5, 1)"
                                }}
                                title="View Offset Vendors"
                              >
                                <Leaf size={14} className={`transition-transform duration-500 group-hover:scale-110 ${isExpanded && expandedTab === "vendors" ? "text-white" : "text-green-600"}`} />
                                <span>Vendors</span>
                                {isExpanded && expandedTab === "vendors" && (
                                  <div style={{
                                    position: "absolute",
                                    bottom: "-7px",
                                    left: "50%",
                                    transform: "translateX(-50%)",
                                    width: 0,
                                    height: 0,
                                    borderLeft: "6px solid transparent",
                                    borderRight: "6px solid transparent",
                                    borderTop: "6px solid #16a34a",
                                    zIndex: 10
                                  }} />
                                )}
                              </button>

                              {/* OFFSET & HISTORY BUTTON */}
                              <button
                                onClick={() => handleHistoryClick(itinerary)}
                                className={`group transition-all duration-500 ease-in-out flex items-center justify-center gap-2 text-xs md:text-sm relative ${
                                  isExpanded && expandedTab === "vendors"
                                    ? "bg-[#eff6ff] text-blue-700 hover:bg-blue-100 animate-swap-top"
                                    : isExpanded && expandedTab === "history"
                                    ? "bg-blue-600 text-white shadow-md shadow-blue-500/30 animate-swap-bottom"
                                    : "bg-[#eff6ff] text-blue-700 hover:bg-blue-100 animate-swap-bottom"
                                }`}
                                style={{
                                  padding: "6px 12px",
                                  borderRadius: "6px",
                                  fontWeight: "600",
                                  border: isExpanded && expandedTab === "history" ? "1px solid transparent" : "1px solid #bfdbfe",
                                  width: "100%",
                                  order: isExpanded && expandedTab === "vendors" ? 1 : 2,
                                  transition: "all 0.65s cubic-bezier(0.25, 1, 0.5, 1)"
                                }}
                                title="Upload & View History"
                              >
                                <LuHistory size={14} className={`transition-transform duration-300 group-hover:-rotate-45 ${isExpanded && expandedTab === "history" ? "text-white" : "text-blue-600"}`} />
                                <span className="whitespace-nowrap">Offset & History</span>
                                {isExpanded && expandedTab === "history" && (
                                  <div style={{
                                    position: "absolute",
                                    bottom: "-7px",
                                    left: "50%",
                                    transform: "translateX(-50%)",
                                    width: 0,
                                    height: 0,
                                    borderLeft: "6px solid transparent",
                                    borderRight: "6px solid transparent",
                                    borderTop: "6px solid #2563eb",
                                    zIndex: 10
                                  }} />
                                )}
                              </button>
                            </div>
                          </td>

                          <td style={{ padding: "8px", textAlign: "center" }}>
                            <div className="inline-flex items-center justify-center gap-2">
                              <div className="flex items-center justify-center bg-emerald-50 rounded-md p-1.5">
                                <Leaf size={14} className="text-emerald-600" />
                              </div>
                              <span className="text-[13px] md:text-[15px]" style={{ fontWeight: "700", color: "#1e293b" }}>
                                {itinerary.numberOfTrees} <span style={{ color: "#94a3b8", fontWeight: "500", margin: "0 2px" }}>/</span> {itinerary.totalTrees}
                              </span>
                            </div>
                          </td>

                          <td style={{ padding: "8px" }}>
                            <div className="flex justify-center items-center h-full w-full">
                              <div
                                className={`rag-indicator ${getRAGStatus(itinerary)}`}
                                style={{ transform: "scale(0.85)" }}
                              ></div>
                            </div>
                          </td>

                          <td style={{ padding: "8px" }}>
                            <div className="flex justify-center items-center gap-2">
                              {/* Edit Button */}
                              <button
                                onClick={() => onUpdateItinerary(itinerary)}
                                className={`transition-all duration-300 flex items-center justify-center p-2 rounded-md border ${itinerary.is_pending
                                    ? "bg-[#eff6ff] text-blue-600 border-[#bfdbfe] hover:bg-blue-600 hover:text-white hover:border-blue-600 hover:shadow-md"
                                    : "bg-slate-50 text-slate-300 border-slate-100 cursor-not-allowed"
                                  }`}
                                title={
                                  !itinerary.is_pending
                                    ? "Cannot edit itinerary that has offsets"
                                    : "Edit Itinerary"
                                }
                                disabled={!itinerary.is_pending}
                              >
                                <Edit2 size={16} />
                              </button>

                              {/* Delete Button */}
                              <button
                                onClick={() => {
                                  if (itinerary.is_pending) {
                                    onDeleteItinerary(itinerary);
                                  } else {
                                    showToast.error(
                                      "This itinerary cannot be deleted as it has offsets."
                                    );
                                  }
                                }}
                                className={`transition-all duration-300 flex items-center justify-center p-2 rounded-md border ${itinerary.is_pending
                                    ? "bg-[#fef2f2] text-red-600 border-[#fecaca] hover:bg-red-600 hover:text-white hover:border-red-600 hover:shadow-md"
                                    : "bg-slate-50 text-slate-300 border-slate-100 cursor-not-allowed"
                                  }`}
                                title={
                                  !itinerary.is_pending
                                    ? "Cannot delete itinerary that has offsets"
                                    : "Delete Itinerary"
                                }
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>

                        {isExpanded && (
                          <tr className="expanded-details-row">
                            <td colSpan="9" style={{ padding: 0 }}>
                              <div
                                style={{
                                  position: "relative",
                                  backgroundColor: "#f8fafc",
                                  border: expandedTab === "vendors" ? "1px solid #16a34a" :
                                    expandedTab === "history" ? "1px solid #2563eb" :
                                      expandedTab === "details" ? "1px solid #15803d" :
                                        expandedTab === "route" ? "1px solid #15803d" : "1px solid #e2e8f0",
                                  padding: "24px 32px",
                                  width: "100%",
                                  boxShadow: "inset 0 4px 6px -4px rgba(0, 0, 0, 0.05)"
                                }}
                              >
                                <div className="flex flex-wrap items-center justify-between gap-4 mb-2">
                                  <h4 className="expanded-details-title" style={{ margin: "0", fontSize: "14px", display: "flex", alignItems: "center", gap: "8px", fontWeight: "700", color: "#1e293b" }}>
                                    {expandedTab === "details" && (
                                      <><Plane size={16} style={{ color: "#2563eb" }} /> Trip Details</>
                                    )}
                                    {expandedTab === "route" && (
                                      <><MapPin size={16} style={{ color: "#2563eb" }} /> Flight Route</>
                                    )}
                                    {expandedTab === "vendors" && (
                                      <><Leaf size={16} style={{ color: "#16a34a" }} /> Offset Vendors</>
                                    )}
                                    {/* Inline Offset / History pill tabs — no heading text for history */}
                                    {expandedTab === "history" && (
                                      <div style={{ display: "flex", gap: "6px" }}>
                                        <button
                                          onClick={() => setHistorySubTab("offset")}
                                          style={{
                                            padding: "4px 14px",
                                            fontWeight: "600",
                                            fontSize: "12px",
                                            borderRadius: "20px",
                                            border: "1.5px solid",
                                            borderColor: historySubTab === "offset" ? "#2563eb" : "#d1d5db",
                                            background: historySubTab === "offset" ? "#2563eb" : "#fff",
                                            color: historySubTab === "offset" ? "#fff" : "#6b7280",
                                            cursor: "pointer",
                                            transition: "all 0.2s"
                                          }}
                                        >Offset</button>
                                        <button
                                          onClick={() => setHistorySubTab("history")}
                                          style={{
                                            padding: "4px 14px",
                                            fontWeight: "600",
                                            fontSize: "12px",
                                            borderRadius: "20px",
                                            border: "1.5px solid",
                                            borderColor: historySubTab === "history" ? "#2563eb" : "#d1d5db",
                                            background: historySubTab === "history" ? "#2563eb" : "#fff",
                                            color: historySubTab === "history" ? "#fff" : "#6b7280",
                                            cursor: "pointer",
                                            transition: "all 0.2s"
                                          }}
                                        >History</button>
                                      </div>
                                    )}
                                  </h4>

                                  <div className="flex items-center gap-3 ms-auto">
                                    {expandedTab === "vendors" && (
                                      <div className="vendors-filter">
                                        <select
                                          value={selectedState}
                                          onChange={(e) => setSelectedState(e.target.value)}
                                          className="vendors-state-filter focus:ring-2 focus:ring-slate-400"
                                          style={{
                                            padding: "8px 16px",
                                            borderRadius: "8px",
                                            border: "1px solid #cbd5e1",
                                            backgroundColor: "#f8fafc",
                                            color: "#334155",
                                            fontWeight: "600",
                                            fontSize: "14px",
                                            cursor: "pointer",
                                            outline: "none",
                                            boxShadow: "0 1px 2px rgba(0,0,0,0.05)"
                                          }}
                                        >
                                          {getItineraryStates(itinerary).map((state) => (
                                            <option
                                              key={state}
                                              value={state === "Anywhere in India" ? "all" : state}
                                            >
                                              {state}
                                            </option>
                                          ))}
                                        </select>
                                      </div>
                                    )}

                                    <button
                                      onClick={() => setExpandedItineraryId(null)}
                                      style={{
                                        background: "#fef2f2",
                                        border: "1px solid #fecaca",
                                        borderRadius: "50%",
                                        minWidth: "32px",
                                        width: "32px",
                                        height: "32px",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        cursor: "pointer",
                                        color: "#ef4444",
                                        boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
                                        transition: "all 0.2s"
                                      }}
                                      onMouseEnter={(e) => { e.currentTarget.style.color = 'white'; e.currentTarget.style.background = '#ef4444'; e.currentTarget.style.borderColor = '#ef4444'; }}
                                      onMouseLeave={(e) => { e.currentTarget.style.color = '#ef4444'; e.currentTarget.style.background = '#fef2f2'; e.currentTarget.style.borderColor = '#fecaca'; }}
                                      title="Close details"
                                    >
                                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                                    </button>
                                  </div>
                                </div>

                                {expandedTab === "details" && (
                                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
                                    {[
                                      { label: "AIRLINE", value: itinerary.airline || "N/A" },
                                      { label: "CLASS", value: itinerary.class || "N/A" },
                                      { label: "NO. OF PASSENGERS", value: itinerary.passengers || 0 },
                                      { label: "TRIP TYPE", value: itinerary.tripType === "roundtrip" || itinerary.tripType === "round-trip" ? "Round Trip" : "One Way" },
                                      { label: "DISTANCE", value: `${itinerary.distance} km / ${kmToMiles(itinerary.distance)} miles` },
                                      { label: "EMISSION", value: `${itinerary.emission} kg / ${(itinerary.emission / 1000).toFixed(2)} tonnes` }
                                    ].map((item, idx) => (
                                      <div key={idx} style={{ display: "flex", flexDirection: "column", gap: "6px", backgroundColor: "white", padding: "16px", borderRadius: "12px", border: "1px solid #e2e8f0", boxShadow: "0 1px 2px rgba(0,0,0,0.02)" }}>
                                        <span className="text-[11px] md:text-[12px]" style={{ fontWeight: "700", color: "#94a3b8", letterSpacing: "0.5px" }}>{item.label}</span>
                                        <span className="text-sm md:text-base" style={{ fontWeight: "600", color: "#334155" }}>{item.value}</span>
                                      </div>
                                    ))}
                                  </div>
                                )}

                                {expandedTab === "route" && (
                                  <div className="expanded-route-map-container">
                                    <MapView
                                      originIATA={itinerary.origin}
                                      destinationIATA={itinerary.destination}
                                      originCity={itinerary.originCity}
                                      destinationCity={itinerary.destinationCity}
                                    />
                                  </div>
                                )}

                                {expandedTab === "vendors" && (
                                  <div className="expanded-vendors-container">
                                    <OffsetProjectsTab
                                      currentItineraryId={itinerary.ItineraryId}
                                      itineraries={itineraries}
                                      selectedState={selectedState}
                                    />
                                  </div>
                                )}

                                {expandedTab === "history" && (
                                  <div className="expanded-history-container">
                                    {historySubTab === "offset" ? (
                                      <div className="expanded-history-upload-section">
                                        <UploadCertificateTab
                                          currentItineraryId={itinerary.ItineraryId}
                                          itineraries={itineraries}
                                          onUpdateItinerary={onUpdateItinerary}
                                          onBack={() => setExpandedItineraryId(null)}
                                          onRefresh={onRefresh}
                                        />
                                      </div>
                                    ) : (
                                      <div className="expanded-history-list-section">
                                        <Pastoffsets
                                          currentItinerary={itinerary}
                                          onRefresh={onRefresh}
                                          onTabChange={(tab) => {
                                            if (tab === "upload" || tab === "offset") {
                                              setHistorySubTab("offset");
                                            }
                                          }}
                                        />
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {sortedItineraries.length > rowsPerPage && <Pagination />}
        </>
      )}

      {/* Mobile Card View - Two Row Layout */}
      {isMobile && (
        <div className="mobile-itinerary-list">
          {currentRows.length === 0 ? (
            <div className="mobile-itinerary-card demo-card no-data-mobile">
              No Trips Found
            </div>
          ) : (
            currentRows.map((itinerary, index) => {
              const isExpanded = expandedItineraryId === itinerary.ItineraryId;
              return (
                <div
                  key={itinerary.id || itinerary.ItineraryId || index}
                  id={`itinerary-row-${itinerary.ItineraryId}`}
                  style={{
                    scrollMarginTop: "120px",
                    backgroundColor: "#fff",
                    borderRadius: "16px",
                    padding: "18px 16px 14px",
                    marginBottom: "16px",
                    boxShadow: "0 4px 16px rgba(0, 0, 0, 0.12)",
                    border: "1px solid #e5e7eb",
                    position: "relative",
                  }}
                >
                  {!isExpanded && (
                    <>
                      {/* S.No — faint top-left badge */}
                      <div style={{ position: "absolute", top: "8px", left: "10px", opacity: 0.35, fontSize: "11px", color: "#555", fontWeight: "600", lineHeight: 1 }}>
                        #{indexOfFirstRow + index + 1}
                      </div>

                      {/* Row 1 — Calendar Date (left) + Leaf/User badges (right) */}
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px", marginTop: "6px" }}>
                        <div
                          style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer" }}
                          onClick={() => handleDateClick(itinerary)}
                        >
                          <Calendar size={20} color="#16a34a" strokeWidth={2.2} />
                          <span style={{ fontSize: "15px", fontWeight: "700", color: "#2563eb" }}>
                            {new Date(itinerary.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                          </span>
                          <ChevronRight size={14} color="#2563eb" strokeWidth={2.5} style={{ opacity: 0.7 }} />
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: "5px", backgroundColor: "#f0fdf4", color: "#15803d", padding: "4px 9px", borderRadius: "8px", fontSize: "13px", fontWeight: "700" }}>
                            <Leaf size={13} strokeWidth={2.5} />
                            <span>{itinerary.numberOfTrees} / {itinerary.totalTrees}</span>
                          </div>
                          <div style={{ display: "flex", alignItems: "center", gap: "5px", backgroundColor: "#f3f4f6", color: "#374151", padding: "4px 9px", borderRadius: "8px", fontSize: "13px", fontWeight: "700" }}>
                            <FaUser size={11} />
                            <span>{itinerary.passengers}</span>
                          </div>
                        </div>
                      </div>

                      {/* Row 2 — Responsive Stats Row */}
                      <div className="mobile-stats-row">
                        {/* Left Column: Route and Distance */}
                        <div className="stats-col-left">
                          <div
                            className="cursor-pointer hover:text-blue-600 transition-colors stats-route"
                            onClick={() => handleFlightPathClick(itinerary)}
                          >
                            <Plane size={18} color="#16a34a" strokeWidth={2.2} />
                            <span>{itinerary.origin}</span>
                            <span style={{ color: "#60a5fa", fontWeight: "400" }}>→</span>
                            <span>{itinerary.destination}</span>
                            <ChevronRight size={12} color="#2563eb" style={{ opacity: 0.7 }} />
                          </div>

                          <div className="stats-distance" style={{ lineHeight: "1.4" }}>
                            {itinerary.distance} km /<br />
                            <span style={{ fontSize: "10px", color: "#6b7280" }}>{kmToMiles(itinerary.distance)} miles</span>
                          </div>
                        </div>

                        {/* Right Column: Progress and Emission */}
                        <div className="stats-col-right">
                          {/* Progress (Stacked) */}
                          <div className="stats-progress" style={{ flexDirection: "column", alignItems: "flex-start", gap: "4px", alignSelf: "flex-end", marginBottom: "4px" }}>
                            <span style={{ fontSize: "12px", fontWeight: "700", color: "#4b5563", lineHeight: "1" }}>{itinerary.offsetPercentage}%</span>
                            <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                              <div className="stats-progress-bar" style={{ width: "90px", height: "8px", backgroundColor: "#e5e7eb", borderRadius: "10px", overflow: "hidden" }}>
                                <div style={{ height: "100%", backgroundColor: getStatusColor(getRAGStatus(itinerary)), width: `${itinerary.offsetPercentage}%` }}></div>
                              </div>
                            </div>
                          </div>

                          {/* Emission */}
                          <div className="stats-emission" style={{ textAlign: "right", lineHeight: "1.4" }}>
                            {itinerary.emission} kg /<br />
                            <span style={{ fontSize: "10px", color: "#6b7280" }}>{(itinerary.emission / 1000).toFixed(2)} tonnes</span>
                          </div>
                        </div>
                      </div>

                      {/* Row 3 — Actions: Vendors | History | divider | Edit | Delete */}
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <button
                          onClick={() => handleVendorsClick(itinerary)}
                          className="stats-action-btn vendors-btn"
                        >
                          <Leaf size={14} strokeWidth={2.5} /> <span>Vendors</span>
                        </button>

                        <button
                          onClick={() => handleHistoryClick(itinerary)}
                          className="stats-action-btn history-btn"
                        >
                          <LuHistory size={14} strokeWidth={2.5} /> <span>Offset</span>
                        </button>

                        <div style={{ width: "1px", height: "32px", backgroundColor: "#e5e7eb", margin: "0 2px" }} />

                        <button
                          onClick={() => onUpdateItinerary(itinerary)}
                          disabled={!itinerary.is_pending}
                          title="Edit Itinerary"
                          style={{
                            width: "40px", height: "40px", borderRadius: "8px", border: "none",
                            backgroundColor: "#eef2ff", color: "#4f46e5",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            opacity: itinerary.is_pending ? 1 : 0.45, cursor: itinerary.is_pending ? "pointer" : "not-allowed"
                          }}
                        >
                          <Edit2 size={16} strokeWidth={2.5} />
                        </button>

                        <button
                          onClick={() => {
                            if (itinerary.is_pending) {
                              onDeleteItinerary(itinerary);
                            } else {
                              showToast.error("This itinerary cannot be deleted as it has offsets.");
                            }
                          }}
                          title="Delete Itinerary"
                          style={{
                            width: "40px", height: "40px", borderRadius: "8px", border: "none",
                            backgroundColor: "#fef2f2", color: "#ef4444",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            opacity: itinerary.is_pending ? 1 : 0.45, cursor: itinerary.is_pending ? "pointer" : "not-allowed"
                          }}
                        >
                          <Trash2 size={16} strokeWidth={2.5} />
                        </button>
                      </div>
                    </>
                  )}

                  {/* Expanded trip details at the bottom of the card */}
                  {isExpanded && (
                    <div className="mobile-expanded-details-container" style={{ margin: 0, border: 'none', boxShadow: 'none', background: 'transparent' }}>
                      {/* Mobile Expanded Summary: Travel Date & Route Banner */}
                      <div style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: "8px",
                        backgroundColor: "#f8fafc",
                        border: "1px solid #e2e8f0",
                        borderRadius: "10px",
                        padding: "10px 14px",
                        marginBottom: "14px"
                      }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                          <Calendar size={16} color="#16a34a" strokeWidth={2.2} />
                          <span style={{ fontSize: "13px", fontWeight: "700", color: "#2563eb" }}>
                            {new Date(itinerary.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                          </span>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", fontWeight: "700", color: "#1e293b" }}>
                          <Plane size={15} color="#16a34a" strokeWidth={2.2} />
                          <span>{itinerary.origin}</span>
                          <span style={{ color: "#60a5fa", fontWeight: "400" }}>→</span>
                          <span>{itinerary.destination}</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-gray-200 w-full">
                        <div style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "8px",
                          backgroundColor: "#f0fdf4",
                          border: "1px solid #bbf7d0",
                          borderRadius: "8px",
                          padding: "6px 14px",
                          color: "#166534",
                          fontWeight: "600",
                          fontSize: "14px"
                        }}>
                          {expandedTab === "details" && (
                            <><Plane size={16} style={{ color: "#166534" }} /> Trip Details</>
                          )}
                          {expandedTab === "route" && (
                            <><MapPin size={16} style={{ color: "#166534" }} /> Flight Route</>
                          )}
                          {expandedTab === "vendors" && (
                            <><Leaf size={16} style={{ color: "#166534" }} /> Offset Vendors</>
                          )}
                          {expandedTab === "history" && (
                            <><LuHistory size={16} style={{ color: "#166534" }} /> {historySubTab === 'offset' ? 'Offset' : 'History'}</>
                          )}
                        </div>

                        <button
                          onClick={() => setExpandedItineraryId(null)}
                          className="flex items-center gap-1 text-gray-700 transition-colors shrink-0 font-semibold"
                          style={{
                            fontSize: "14px",
                            background: "#9d9d9d",
                            color: "#ffffff",
                            padding: "6px 16px",
                            borderRadius: "8px",
                            cursor: "pointer",
                            border: "1px solid #e5e7eb",
                            boxShadow: "0 1px 2px rgba(0, 0, 0, 0.05)",
                            transition: "all 0.2s"
                          }}
                          onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#e5e7eb'; }}
                          onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#f3f4f6'; }}
                        >
                          <ChevronLeft size={16} /> Back
                        </button>
                      </div>

                        {expandedTab === "vendors" && (
                          <select
                            value={selectedState}
                            onChange={(e) => setSelectedState(e.target.value)}
                            className="vendors-state-filter w-auto"
                            style={{
                              padding: "6px 8px",
                              borderRadius: "6px",
                              border: "1px solid #cbd5e1",
                              backgroundColor: "#f8fafc",
                              color: "#334155",
                              fontWeight: "600",
                              fontSize: "13px",
                              margin: "16px 0px"
                            }}
                          >
                            {getItineraryStates(itinerary).map((state) => (
                              <option
                                key={state}
                                value={state === "Anywhere in India" ? "all" : state}
                              >
                                {state}
                              </option>
                            ))}
                          </select>
                        )}

                      {expandedTab === "details" && (
                        <div className="mobile-expanded-details-grid">
                          <div className="mobile-expanded-details-item">
                            <span className="mobile-expanded-details-label">Airline</span>
                            <span className="mobile-expanded-details-value">{itinerary.airline || "N/A"}</span>
                          </div>
                          <div className="mobile-expanded-details-item">
                            <span className="mobile-expanded-details-label">Class</span>
                            <span className="mobile-expanded-details-value">{itinerary.class || "N/A"}</span>
                          </div>
                          <div className="mobile-expanded-details-item">
                            <span className="mobile-expanded-details-label">Passengers</span>
                            <span className="mobile-expanded-details-value">{itinerary.passengers || 0}</span>
                          </div>
                          <div className="mobile-expanded-details-item">
                            <span className="mobile-expanded-details-label">Trip Type</span>
                            <span className="mobile-expanded-details-value">
                              {itinerary.tripType === "roundtrip" || itinerary.tripType === "round-trip" ? "Round Trip" : "One Way"}
                            </span>
                          </div>
                          <div className="mobile-expanded-details-item">
                            <span className="mobile-expanded-details-label">Distance</span>
                            <span className="mobile-expanded-details-value" style={{ fontSize: "11px" }}>
                              {itinerary.distance} km / {kmToMiles(itinerary.distance)} mi
                            </span>
                          </div>
                          <div className="mobile-expanded-details-item">
                            <span className="mobile-expanded-details-label">Emission</span>
                            <span className="mobile-expanded-details-value" style={{ fontSize: "11px" }}>
                              {itinerary.emission} kg / {(itinerary.emission / 1000).toFixed(2)} t
                            </span>
                          </div>
                        </div>
                      )}

                      {expandedTab === "route" && (
                        <div className="expanded-route-map-container">
                          <MapView
                            originIATA={itinerary.origin}
                            destinationIATA={itinerary.destination}
                            originCity={itinerary.originCity}
                            destinationCity={itinerary.destinationCity}
                          />
                        </div>
                      )}

                      {expandedTab === "vendors" && (
                        <div className="expanded-vendors-container">
                          <OffsetProjectsTab
                            currentItineraryId={itinerary.ItineraryId}
                            itineraries={itineraries}
                            selectedState={selectedState}
                          />
                        </div>
                      )}

                      {expandedTab === "history" && (
                        <div className="expanded-history-container">
                          <div style={{ display: "flex", justifyContent: "center", gap: "16px", marginBottom: "20px", borderBottom: "1px solid #e5e7eb" }}>
                            <button
                              onClick={() => setHistorySubTab("offset")}
                              style={{
                                padding: "8px 16px",
                                fontWeight: "600",
                                color: historySubTab === "offset" ? "#2563eb" : "#6b7280",
                                borderBottom: historySubTab === "offset" ? "2px solid #2563eb" : "2px solid transparent",
                                background: "none",
                                borderTop: "none", borderLeft: "none", borderRight: "none",
                                cursor: "pointer",
                                transition: "all 0.3s"
                              }}
                            >
                              Offset
                            </button>
                            <button
                              onClick={() => setHistorySubTab("history")}
                              style={{
                                padding: "8px 16px",
                                fontWeight: "600",
                                color: historySubTab === "history" ? "#2563eb" : "#6b7280",
                                borderBottom: historySubTab === "history" ? "2px solid #2563eb" : "2px solid transparent",
                                background: "none",
                                borderTop: "none", borderLeft: "none", borderRight: "none",
                                cursor: "pointer",
                                transition: "all 0.3s"
                              }}
                            >
                              History
                            </button>
                          </div>
                          {historySubTab === "offset" ? (
                            <div className="expanded-history-upload-section">
                              <UploadCertificateTab
                                currentItineraryId={itinerary.ItineraryId}
                                itineraries={itineraries}
                                onUpdateItinerary={onUpdateItinerary}
                                onBack={() => setExpandedItineraryId(null)}
                                onRefresh={onRefresh}
                              />
                            </div>
                          ) : (
                            <div className="expanded-history-list-section">
                              <Pastoffsets
                                currentItinerary={itinerary}
                                onRefresh={onRefresh}
                                onTabChange={(tab) => {
                                  if (tab === "upload") {
                                    setHistorySubTab("offset");
                                  }
                                }}
                              />
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}

          {/* Pagination for Mobile */}
          {sortedItineraries.length > rowsPerPage && <Pagination />}
        </div>
      )}
    </div>
  );
};

export default ItineraryList;
