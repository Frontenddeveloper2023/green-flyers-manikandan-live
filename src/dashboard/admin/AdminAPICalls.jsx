import React, { useMemo, useState, useEffect, useRef } from "react";
import { Home, ArrowRight, Eye, Download, Plane, Calendar as FaRegCalendarAlt, Filter as FiFilter } from "lucide-react";
import DatePicker from "react-datepicker";
import {
  getFreshAPIDetails,
  getFreshAPIDetailsFromDB,
  getFreshAPICallsStats,
  getDeletedItineraryDetails,
} from "../../Redux";
import * as XLSX from "xlsx";
// airports.json is loaded lazily below to shrink the AdminAPICalls chunk

function AdminAPICalls() {
  const [freshAPI, setFreshAPI] = useState([]);
  const [dbData, setDbData] = useState([]);
  const [deletedData, setDeletedData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("api");
  const [filterOpen, setFilterOpen] = useState(false);
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [routeFilter, setRouteFilter] = useState({
    origin: "",
    destination: "",
    class: "",
  });
  const [apiCallsData, setApiCallsData] = useState(false);
  const [usageData, setUsageData] = useState(false);
  const [selectedData, setSelectedData] = useState({});
  const [stats, setStats] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage] = useState(10);

  const [originAirports, setOriginAirports] = useState([]);
  const [destinationAirports, setDestinationAirports] = useState([]);
  const [filteredOriginAirports, setFilteredOriginAirports] = useState([]);
  const [filteredDestinationAirports, setFilteredDestinationAirports] =
    useState([]);
  const [showOriginDropdown, setShowOriginDropdown] = useState(false);
  const [showDestinationDropdown, setShowDestinationDropdown] = useState(false);

  const filterRef = useRef(null);
  const originInputRef = useRef(null);
  const destinationInputRef = useRef(null);
  const originTimeoutRef = useRef(null);
  const destinationTimeoutRef = useRef(null);

  const formatDate = (dateString) => {
    if (!dateString) return "";
    try {
      // Split by 'T' or space to extract only the date part (YYYY-MM-DD or YYYY-MM-DD)
      const datePart = dateString.split(/[T ]/)[0];
      const parts = datePart.split("-");
      // Only reverse and join if we have a valid YYYY-MM-DD format
      if (parts.length === 3) {
        return parts.reverse().join("-");
      }
      return datePart;
    } catch (e) {
      return dateString;
    }
  };

  useEffect(() => {
    let intervalId;

    const fetchApiCalls = async (isInitial = false) => {
      if (!navigator.onLine) {
        if (isInitial) {
          setError("No Internet Connection. Please check your network settings.");
          setLoading(false);
        }
        return;
      }

      if (isInitial) setLoading(true);
      
      try {
        // parallel calls 🚀
        const [freshRes, reusedRes, statsRes, deletedRes] = await Promise.all([
          getFreshAPIDetails(),
          getFreshAPIDetailsFromDB(),
          getFreshAPICallsStats(),
          getDeletedItineraryDetails(),
        ]);

        // Normalize fresh API calls
        const normalizedFresh = (freshRes?.data?.data || []).map((item) => ({
          api_id: item.api_call_id,
          origin: item.origin,
          destination: item.destination,
          class: item.cabin_class,
          date: formatDate(item.travel_date),
        }));

        // Normalize reused API calls
        const normalizedDb = (reusedRes?.data?.data || []).map((item) => ({
          api_id: item.api_call_id,
          origin: item.origin?.[0] || "",
          destination: item.destination?.[0] || "",
          class: item.data?.[0]?.cabin_class || "",
          date: formatDate(item.travel_date?.[0]),
          reusable_count: item.reusable_count || 0,
          reuseHistory: item.data || [],
          api_fetch: [
            {
              api_id: item.api_call_id,
              date: formatDate(item.travel_date?.[0]),
            },
          ],
        }));

        setFreshAPI(normalizedFresh);
        setDbData(normalizedDb);
        const fetchedDeleted = (deletedRes?.data?.data || []).map((item) => ({
          ...item,
          deletedDate: formatDate(item.deleted_date),
        }));

        setDeletedData(fetchedDeleted);
        setStats(statsRes?.data || null);
        setError(null);
      } catch (err) {
        console.error("Failed to fetch API calls", err);
        if (isInitial) {
          if (!navigator.onLine) {
            setError(
              "No Internet Connection. Please check your network settings.",
            );
          } else {
            setError("Failed to load API usage data. Please try again later.");
          }
        }
      } finally {
        if (isInitial) setLoading(false);
      }
    };

    // Initial fetch with loading
    fetchApiCalls(true);

    // Background fetch every 10 seconds without loading
    intervalId = setInterval(() => {
      fetchApiCalls(false);
    }, 10000);

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, []);

  // Initialize airports lazily (split into its own cacheable chunk)
  useEffect(() => {
    let active = true;
    import("../../data/airports.json")
      .then((module) => {
        if (!active) return;
        const data = module.default || [];
        setOriginAirports(data);
        setDestinationAirports(data);
      })
      .catch((err) => {
        console.error("Failed to load airports data:", err);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleOriginChange = (e) => {
    const value = e.target.value;
    setRouteFilter({ ...routeFilter, origin: value });

    if (!value) {
      setFilteredOriginAirports([]);
      return;
    }

    const searchTerm = value.toLowerCase();
    const filtered = originAirports
      .filter(
        (airport) =>
          airport.iata?.toLowerCase().includes(searchTerm) ||
          airport.city?.toLowerCase().includes(searchTerm) ||
          airport.name?.toLowerCase().includes(searchTerm),
      )
      .slice(0, 50);

    setFilteredOriginAirports(filtered);
    setShowOriginDropdown(true);
  };

  const handleDestinationChange = (e) => {
    const value = e.target.value;
    setRouteFilter({ ...routeFilter, destination: value });

    if (!value) {
      setFilteredDestinationAirports([]);
      return;
    }

    const searchTerm = value.toLowerCase();
    const filtered = destinationAirports
      .filter(
        (airport) =>
          airport.iata?.toLowerCase().includes(searchTerm) ||
          airport.city?.toLowerCase().includes(searchTerm) ||
          airport.name?.toLowerCase().includes(searchTerm),
      )
      .slice(0, 50);

    setFilteredDestinationAirports(filtered);
    setShowDestinationDropdown(true);
  };

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (
        originInputRef.current &&
        !originInputRef.current.contains(event.target) &&
        originTimeoutRef.current &&
        !originTimeoutRef.current.contains(event.target)
      ) {
        setShowOriginDropdown(false);
      }
      if (
        destinationInputRef.current &&
        !destinationInputRef.current.contains(event.target) &&
        destinationTimeoutRef.current &&
        !destinationTimeoutRef.current.contains(event.target)
      ) {
        setShowDestinationDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Handle click outside to close filter
  useEffect(() => {
    function handleClickOutside(event) {
      if (filterRef.current && !filterRef.current.contains(event.target)) {
        setFilterOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Stats calculations
  const totalRequests = stats?.total_requests || 0;
  const freshCalls = stats?.fresh_api_calls || 0;
  const reusedCalls = stats?.reused_calls || 0;
  const savingsPercent = stats?.api_calls_saved || "0";
  const totalDeleted = stats?.deleted_itineraries_count || 0;
  const totalItineraries = stats?.total_itineraries || 0;

  // Filtered API and DB data
  const filteredFreshAPI = useMemo(() => {
    return freshAPI.filter((item) => {
      if (!item.date) return false;
      const [day, month, year] = item.date.split("-");
      const itemDate = new Date(year, month - 1, day);
      const matchesDateRange =
        (!fromDate || itemDate >= fromDate) && (!toDate || itemDate <= toDate);
      const matchesRoute =
        !routeFilter.origin || item.origin?.includes(routeFilter.origin);
      const matchesDest =
        !routeFilter.destination ||
        item.destination?.includes(routeFilter.destination);
      const matchesClass =
        !routeFilter.class || item.class?.includes(routeFilter.class);
      return matchesDateRange && matchesRoute && matchesDest && matchesClass;
    });
  }, [freshAPI, fromDate, toDate, routeFilter]);

  const filteredDbData = useMemo(() => {
    return dbData.filter((item) => {
      if (!item.date) return false;
      const [day, month, year] = item.date.split("-");
      const itemDate = new Date(year, month - 1, day);
      const matchesDateRange =
        (!fromDate || itemDate >= fromDate) && (!toDate || itemDate <= toDate);
      const matchesRoute =
        !routeFilter.origin || item.origin?.includes(routeFilter.origin);
      const matchesDest =
        !routeFilter.destination ||
        item.destination?.includes(routeFilter.destination);
      const matchesClass =
        !routeFilter.class || item.class?.includes(routeFilter.class);
      return matchesDateRange && matchesRoute && matchesDest && matchesClass;
    });
  }, [dbData, fromDate, toDate, routeFilter]);

  // Paginated / Unique data
  const paginatedData =
    activeTab === "api"
      ? filteredFreshAPI
      : activeTab === "db"
        ? filteredDbData
        : deletedData;

  const uniquePaginatedData = useMemo(() => {
    if (activeTab === "deleted") return deletedData; // Assuming deleted data is already unique or doesn't need this specific filter
    const seen = new Set();
    return paginatedData.filter((item) => {
      const key = `${item.origin}-${item.destination}-${item.class}-${item.date}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [paginatedData, activeTab, deletedData]);

  // View modal
  const handleView = (item) => {
    if (activeTab === "api") setApiCallsData(true);
    else setUsageData(true);
    setSelectedData(item);
  };

  const handleExport = () => {
    const dataToExport = uniquePaginatedData.map((item) => {
      if (activeTab === "api") {
        return {
          "API Call ID": item.api_id,
          Origin: item.origin,
          Destination: item.destination,
          Class: item.class,
          Date: item.date,
        };
      } else if (activeTab === "db") {
        return {
          // "API Call ID": item.api_id,
          Origin: item.origin,
          Destination: item.destination,
          Class: item.class,
          Date: item.date,
          "Total Reuses": item.reusable_count,
        };
      } else if (activeTab === "deleted") {
        return {
          UserName: item.userName,
          Origin: item.origin,
          "Origin City": item.originCity,
          Destination: item.destination,
          "Destination City": item.destinationCity,
          Class: item.class,
        };
      }
      return {};
    });

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      activeTab === "api"
        ? "Unique API Calls"
        : activeTab === "db"
          ? "Reused API Calls"
          : "Deleted Itineraries",
    );
    XLSX.writeFile(
      workbook,
      `API_Calls_${activeTab === "api" ? "Unique" : activeTab === "db" ? "Reused" : "Deleted"}_${new Date().toISOString().split("T")[0]}.xlsx`,
    );
  };

  if (loading) {
    return (
      <div className="admin-hero-panel flex justify-center items-center h-screen">
        <div className="text-xl font-semibold text-gray-600">
          Loading API Calls...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-hero-panel flex flex-col justify-center items-center h-screen">
        <div className="text-xl font-semibold text-red-600 mb-4">{error}</div>
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Retry
        </button>
      </div>
    );
  }

  const totalPages = Math.ceil(uniquePaginatedData.length / rowsPerPage);
  const currentTableData = uniquePaginatedData.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage,
  );

  return (
    <div className="admin-hero-panel">
      {/* Header */}
      <div className="admin-dashboard-header flex justify-between items-center">
        <h1>API Calls</h1>
        <div className="flex gap-2 items-center text-[12px]">
          <Home size={16} />
          <span>Dashboard</span>
          <ArrowRight size={14} />
          <span>API Calls</span>
        </div>
      </div>

      {/* Stats Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "1.5rem",
          marginBottom: "2rem",
          padding: "2rem",
          background: "linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)",
          borderRadius: "16px",
          boxShadow:
            "0 10px 40px rgba(0, 0, 0, 0.08), 0 2px 10px rgba(0, 0, 0, 0.04)",
          border: "1px solid rgba(255, 255, 255, 0.2)",
        }}
      >
        <StatCard
          color1="#f8f8fa"
          color2="#f4f2f7"
          value={`${totalItineraries} / ${totalDeleted}`}
          label="Total Itineraries / Deleted Itineraries"
        />
        <StatCard
          color1="#f8f8fa"
          color2="#f4f2f7"
          value={totalRequests}
          label="Total Requests"
        />
        <StatCard
          color1="#f8f8fa"
          color2="#f4f2f7"
          value={freshCalls}
          label="Fresh API Calls"
        />
        <StatCard
          color1="#f8f8fa"
          color2="#f4f2f7"
          value={reusedCalls}
          label="Reused Calls"
        />
        <StatCard
          color1="#f8f8fa"
          color2="#f4f2f7"
          value={`${savingsPercent}`}
          label="API Calls Saved"
        />
      </div>

      {/* Filter */}
      <div className="admin-section-header">
        <div className="admin-action-buttons" ref={filterRef}>
          {filterOpen && (
            <div className="filter-dropdown">
              <div className="filter-grid">
                {/* Date */}
                <FilterDate
                  fromDate={fromDate}
                  toDate={toDate}
                  setFromDate={setFromDate}
                  setToDate={setToDate}
                />
                <div className="filter-group relative">
                  <label className="filter-label">Origin</label>
                  <input
                    ref={originInputRef}
                    type="text"
                    value={routeFilter.origin}
                    onChange={handleOriginChange}
                    placeholder="City or Code (e.g. DXB)"
                    className="filter-input"
                    onFocus={() => {
                      if (routeFilter.origin) {
                        setShowOriginDropdown(true);
                      }
                    }}
                  />
                  {showOriginDropdown && filteredOriginAirports.length > 0 && (
                    <div
                      className="airport-dropdown"
                      ref={originTimeoutRef}
                      style={{
                        position: "absolute",
                        top: "100%",
                        left: 0,
                        right: 0,
                        background: "white",
                        border: "1px solid #ddd",
                        borderRadius: "4px",
                        zIndex: 10,
                        maxHeight: "200px",
                        overflowY: "auto",
                      }}
                    >
                      {filteredOriginAirports.map((airport, index) => (
                        <div
                          key={`${airport.iata}-${index}`}
                          className="airport-option"
                          style={{
                            padding: "8px",
                            cursor: "pointer",
                            borderBottom: "1px solid #eee",
                            fontSize: "13px",
                          }}
                          onClick={() => {
                            setRouteFilter((prev) => ({
                              ...prev,
                              origin: airport.iata,
                            }));
                            setShowOriginDropdown(false);
                          }}
                        >
                          <strong>{airport.iata}</strong> - {airport.city} (
                          {airport.name})
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="filter-group relative">
                  <label className="filter-label">Destination</label>
                  <input
                    ref={destinationInputRef}
                    type="text"
                    value={routeFilter.destination}
                    onChange={handleDestinationChange}
                    placeholder="City or Code (e.g. LHR)"
                    className="filter-input"
                    onFocus={() => {
                      if (routeFilter.destination) {
                        setShowDestinationDropdown(true);
                      }
                    }}
                  />
                  {showDestinationDropdown &&
                    filteredDestinationAirports.length > 0 && (
                      <div
                        className="airport-dropdown"
                        ref={destinationTimeoutRef}
                        style={{
                          position: "absolute",
                          top: "100%",
                          left: 0,
                          right: 0,
                          background: "white",
                          border: "1px solid #ddd",
                          borderRadius: "4px",
                          zIndex: 10,
                          maxHeight: "200px",
                          overflowY: "auto",
                        }}
                      >
                        {filteredDestinationAirports.map((airport, index) => (
                          <div
                            key={`${airport.iata}-${index}`}
                            className="airport-option"
                            style={{
                              padding: "8px",
                              cursor: "pointer",
                              borderBottom: "1px solid #eee",
                              fontSize: "13px",
                            }}
                            onClick={() => {
                              setRouteFilter((prev) => ({
                                ...prev,
                                destination: airport.iata,
                              }));
                              setShowDestinationDropdown(false);
                            }}
                          >
                            <strong>{airport.iata}</strong> - {airport.city} (
                            {airport.name})
                          </div>
                        ))}
                      </div>
                    )}
                </div>
                {/* Class */}
                <FilterSelect
                  label="Class"
                  value={routeFilter.class}
                  onChange={(val) =>
                    setRouteFilter({ ...routeFilter, class: val })
                  }
                />
                {/* Clear */}
                <div className="filter-actions">
                  <button
                    className="filter-btn filter-btn-clear"
                    onClick={() => {
                      setFromDate(null);
                      setToDate(null);
                      setRouteFilter({
                        origin: "",
                        destination: "",
                        class: "",
                      });
                    }}
                  >
                    Clear All
                  </button>
                </div>
              </div>
            </div>
          )}
          <button
            className="admin-btn-primary"
            onClick={() => setFilterOpen(!filterOpen)}
          >
            <FiFilter size={16} /> Filter
          </button>
          <button className="admin-btn-secondary" onClick={handleExport}>
            <Download size={16} /> Export Excel
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="admin-table-container">
        <div className="admin-controls">
          <div className="apicalls">
            <div className="verification-tabs-wrapper">
              <div className="verification-tabs-navigation">
                <button
                  className={`verification-tab-btn ${activeTab === "api" ? "verification-tab-active" : ""}`}
                  onClick={() => setActiveTab("api")}
                >
                  Unique API Calls
                </button>
                <button
                  className={`verification-tab-btn ${activeTab === "db" ? "verification-tab-active" : ""}`}
                  onClick={() => setActiveTab("db")}
                >
                  Reused API Calls
                </button>
                <button
                  className={`verification-tab-btn ${activeTab === "deleted" ? "verification-tab-active" : ""}`}
                  onClick={() => setActiveTab("deleted")}
                >
                  Deleted Itinerary
                </button>
              </div>
            </div>
          </div>

          <div className="admin-table-scroll mt-10">
            <table className="admin-table">
              <thead className="admin-table-header">
                <tr>
                  {activeTab === "deleted" ? (
                    <>
                      <th className="text-center">
                        Route (Origin, Destination)
                      </th>
                      <th className="text-center">Class</th>
                      <th className="text-center">Deleted Date</th>
                      <th className="text-center">User Name</th>
                    </>
                  ) : (
                    <>
                      <th
                        className="text-center"
                        style={{
                          maxWidth: "100px",
                        }}
                      >
                        Route (Origin, Destination)
                      </th>

                      <th className="text-center">Class</th>
                      <th className="text-center">Date</th>
                      {activeTab !== "api" && (
                        <th className="text-center">Total Reuses</th>
                      )}
                      {activeTab !== "api" && (
                        <th className="text-center">View</th>
                      )}
                    </>
                  )}
                </tr>
              </thead>
              <tbody className="admin-table-body">
                {currentTableData.length === 0 ? (
                  <tr>
                    <td
                      colSpan={
                        activeTab === "deleted"
                          ? "4"
                          : activeTab === "api"
                            ? "3"
                            : "5"
                      }
                      style={{ textAlign: "center" }}
                    >
                      No data found
                    </td>
                  </tr>
                ) : (
                  currentTableData.map((item, index) => (
                    <tr
                      key={
                        activeTab === "api"
                          ? item.api_id
                          : activeTab === "db"
                            ? item.usage_id
                            : index
                      }
                      className="admin-table-row"
                    >
                      {activeTab === "deleted" ? (
                        <>
                          <td className="text-left">
                            {item.origin} → {item.destination} (
                            {item.originCity} → {item.destinationCity})
                          </td>
                          <td className="text-center">{item.class}</td>
                          <td className="text-center">{item.deletedDate}</td>
                          <td className="text-center">{item.userName}</td>
                        </>
                      ) : (
                        <>
                          <td className="text-left">
                            {item.origin} → {item.destination}
                          </td>
                          <td className="text-center">{item.class}</td>
                          <td className="text-center">{item.date}</td>
                          {activeTab !== "api" && (
                            <td className="text-center">
                              {item.reusable_count}
                            </td>
                          )}

                          {activeTab !== "api" && (
                            <td className="flex justify-center">
                              <button
                                className="btn-view"
                                onClick={() => handleView(item)}
                                title="View Details"
                              >
                                <Eye size={18} /> View
                              </button>
                            </td>
                          )}
                        </>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="admin-pagination">
              <button
                className="admin-pagination-btn"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((prev) => prev - 1)}
              >
                Previous
              </button>

              <span className="admin-pagination-info">
                Page {currentPage} of {totalPages}
              </span>

              <button
                className="admin-pagination-btn"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((prev) => prev + 1)}
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {apiCallsData && (
        <Modal
          title="Unique API Call Details"
          onClose={() => setApiCallsData(false)}
        >
          <div className="admin-user-details">
            <div>
              <h4 className="sub-heading-color">API Information</h4>
              <div className="admin-detail-grid">
                <div className="admin-detail-item">
                  <strong>API Call ID:</strong> {selectedData.api_id}
                </div>
                <div className="admin-detail-item">
                  <strong>Called On:</strong> {selectedData.date}
                </div>
              </div>
            </div>

            <div>
              <h4 className="sub-heading-color">Route Information</h4>
              <div className="admin-detail-grid">
                <div className="admin-detail-item">
                  <strong>Origin:</strong> {selectedData.origin}
                </div>
                <div className="admin-detail-item">
                  <strong>Destination:</strong> {selectedData.destination}
                </div>
                <div className="admin-detail-item">
                  <strong>Class:</strong> {selectedData.class}
                </div>
              </div>
            </div>

            <div>
              <h4 className="sub-heading-color">Itinerary Details</h4>
            </div>
          </div>
          <div className="itinerary-details">
            <table>
              <thead>
                <tr>
                  <th>User Name</th>
                  <th>Route</th>
                  <th>Class</th>
                </tr>
              </thead>
              <tbody>
                {selectedData.reuseHistory?.map((reuse, index) => (
                  <tr key={index}>
                    <td>{reuse.user_name}</td>
                    <td>
                      {reuse.origin} → {reuse.destination}
                    </td>
                    <td>{reuse.class}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Modal>
      )}

      {usageData && (
        <Modal
          title={
            <div className="flex items-center gap-2">
              <Plane /> {selectedData.origin} → {selectedData.destination} (
              {selectedData.class})
            </div>
          }
          onClose={() => setUsageData(false)}
        >
          <div className="admin-user-details">
            <div>
              <h4 className="sub-heading-color">
                Original API Call Information
              </h4>
              <div className="admin-detail-grid">
                {/* <div className="admin-detail-item">
                                    <strong>API Call ID:</strong> {selectedData.api_fetch?.[0]?.api_id}
                                </div> */}
                <div className="admin-detail-item">
                  <strong>Original Date:</strong>{" "}
                  {selectedData.api_fetch?.[0]?.date}
                </div>
              </div>
            </div>

            <div>
              <h4 className="sub-heading-color">Route Information</h4>
              <div className="admin-detail-grid">
                <div className="admin-detail-item">
                  <strong>Origin:</strong> {selectedData.origin}
                </div>
                <div className="admin-detail-item">
                  <strong>Destination:</strong> {selectedData.destination}
                </div>
                <div className="admin-detail-item">
                  <strong>Class:</strong> {selectedData.class}
                </div>
              </div>
            </div>

            <div>
              <h4 className="sub-heading-color">
                Total Reuses: {selectedData.reuseHistory?.length || 0}
              </h4>
            </div>
          </div>

          <div className="itinerary-details">
            <table>
              <thead>
                <tr>
                  <th>User Name</th>
                  <th>Route</th>
                  <th>Class</th>
                </tr>
              </thead>
              <tbody>
                {selectedData.reuseHistory?.map((reuse, index) => (
                  <tr key={index}>
                    <td>{reuse.username}</td>
                    <td>
                      {reuse.originCity} → {reuse.destinationCity}
                    </td>
                    <td>{reuse.cabin_class}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Modal>
      )}
    </div>
  );
}

// Helper components
const StatCard = ({ color1, color2, value, label, icon }) => (
  <div
    style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: "1.5rem",
      background: `linear-gradient(135deg, ${color1} 0%, ${color2} 100%)`,
      borderRadius: "12px",
      color: "black",
      textAlign: "center",
      boxShadow: `0 8px 25px ${color1}33`,
      transition: "all 0.3s ease",
      cursor: "pointer",
      position: "relative",
      overflow: "hidden",
    }}
  >
    <div
      style={{
        fontSize: "3rem",
        fontWeight: "800",
        marginBottom: "0.5rem",
        letterSpacing: "-0.02em",
      }}
    >
      {value}
    </div>
    <div
      style={{
        fontSize: "0.875rem",
        fontWeight: "500",
        opacity: "0.95",
        textTransform: "uppercase",
        letterSpacing: "0.05em",
      }}
    >
      {label}
    </div>
    {/* <div style={{ position: 'absolute', top: '1rem', right: '1rem', width: '40px', height: '40px', background: 'rgba(255,255,255,0.2)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(10px)' }}>{icon}</div> */}
  </div>
);

const FilterDate = ({ fromDate, toDate, setFromDate, setToDate }) => (
  <div className="filter-group">
    <label className="filter-label">Date Range</label>
    <div className="relative data-range">
      <DatePicker
        selectsRange
        startDate={fromDate}
        endDate={toDate}
        onChange={(dates) => {
          const [start, end] = dates;
          setFromDate(start);
          setToDate(end);
        }}
        dateFormat="dd-MM-yyyy"
        placeholderText="Select date range"
        className="filter-input w-full"
        showMonthDropdown
        showYearDropdown
        dropdownMode="select"
        minDate={new Date(2026, 0, 1)}
        maxDate={new Date(new Date().getFullYear() + 2, 11, 31)}
      />
      <FaRegCalendarAlt className="calendar-icon absolute right-1 top-1/2 transform -translate-y-1/2" />
    </div>
  </div>
);

const FilterInput = ({ label, value, onChange }) => (
  <div className="filter-group">
    <label className="filter-label">{label}</label>
    <input
      type="text"
      placeholder={`e.g., ${label}`}
      className="filter-input"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  </div>
);

const FilterSelect = ({ label, value, onChange }) => (
  <div className="filter-group">
    <label className="filter-label">{label}</label>
    <select
      className="filter-input"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="">All Classes</option>
      <option value="First">First</option>
      <option value="Business">Business</option>
      <option value="Premium Economy">Premium Economy</option>
      <option value="Economy">Economy</option>
    </select>
  </div>
);

const Modal = ({ title, onClose, children }) => (
  <div className="admin-modal-overlay">
    <div className="admin-modal-container">
      <div className="admin-modal-header">
        <h3>{title}</h3>
        <button onClick={onClose}>×</button>
      </div>
      <div className="admin-modal-content">{children}</div>
      <div className="admin-modal-actions">
        <button className="admin-btn-secondary" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  </div>
);

export default AdminAPICalls;
